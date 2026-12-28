/* VCT AUTO CHESS — 战斗模拟与 Canvas 舞台渲染（支持确定性快速结算） */
(function (global) {
  'use strict';

  const DATA = global.VCT_DATA;
  const W = 1280, H = 620;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function round(v) { return Math.max(0, Math.round(v)); }

  class Engine {
    constructor(opts) {
      this.canvas = opts.canvas || null;
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.onSound = opts.onSound || function () {};
      this.onEnd = opts.onEnd || function () {};
      this.onLiveState = opts.onLiveState || function () {};
      this.finisher = DATA.getFinisher(opts.finisherId || 'reaver');
      this.round = opts.round || 1;
      this.myName = opts.myName || '你的阵容';
      this.enemyName = opts.enemyName || '敌方阵容';

      this.time = 0;
      this.finished = false;
      this.endFired = false;
      this.endAt = null;
      this.scheduled = [];
      this.projectiles = [];
      this.particles = [];
      this.floatTexts = [];
      this.skillToasts = [];
      this.finishers = [];
      this.killFeed = [];
      this.shockwaves = [];
      this.shake = 0;
      this.hitstop = 0;
      this.slowmoTimer = 0;
      this.suddenDeath = false;
      this.lastShotSound = -1;
      this.lastSkillBanner = 0;
      this.headless = false;
      this.startAllAt = -1;
      this.endOutcome = null;
      this.battleRound = 1;
      this.roundTimer = 0;
      this.comboBanner = [];

      this.sides = [
        { smokeUntil: 0, smokeMiss: 0, slowAllUntil: 0, slowAllPct: 0, detected: 0 },
        { smokeUntil: 0, smokeMiss: 0, slowAllUntil: 0, slowAllPct: 0, detected: 0 }
      ];

      this.images = {};
      this.whiteImages = {};
      this.summonCounters = [0, 0];

      this.units = [];
      this.allCombatants = [];
      this.initUnits(opts.myTeam || [], 0);
      this.initUnits(opts.enemyTeam || [], 1);

      // 阵营羁绊与 17 组现实联动（在开场技能之前生效）
      this.applySynergies(0);
      this.applySynergies(1);

      // 开场技能按 1→5 号位依次施放，随后进入对枪
      const starters = this.units.filter(u => !u.isSummon).sort((a, b) => (a.side - b.side) || (a.slotIdx - b.slotIdx));
      let sIdx = 0;
      starters.forEach(u => {
        const delay = 0.14 + sIdx * 0.07;
        sIdx++;
        this.schedule(delay, () => {
          if (!u.dead) this.runSkill(u, 'battleStart');
        });
      });

      if (this.ctx) this.buildBackdrop();
      this.pushToast(640, 165, '比赛开始 · ROUND ' + this.round, '#ece8e1', 1.3, true);
    }

    initUnits(teamList, side) {
      teamList.forEach((src, idx) => {
        const def = DATA.getPlayer(src.id);
        if (!def) return;
        const atk = Math.max(1, Math.round((src.atk || def.atk) + (src.tempAtk || 0)));
        const maxHp = Math.max(1, Math.round((src.hp || def.hp) + (src.tempHp || 0)));
        const slotIdx = src.slotIdx !== undefined ? src.slotIdx : idx;
        const baseX = side === 0 ? (112 + slotIdx * 87) : (W - (112 + slotIdx * 87));
        const y = 398 + (slotIdx % 2 === 1 ? 26 : -8);
        const gearIds = src.gearIds || (src.item ? [src.item] : []);
        const u = {
          uid: 'b_' + side + '_' + idx + '_' + Math.floor(Math.random() * 9999),
          ownerUid: src.uid || src.id,
          def, skill: def.skill, key: def.id, skillKey: def.skill.key,
          side, slotIdx, isSummon: false,
          name: def.name, cn: def.cn, role: def.role, team: def.team,
          level: src.level || 1,
          star: src.star === 2 || src.star === 3 ? src.star : 0,
          subLv: src.subLv || 0,
          gradePower: src.gradePower || def.gradePower || 1,
          combo: def.combo || null,
          bonds: def.bonds || [],
          links: def.links || [],
          atk, maxHp, hp: maxHp,
          initMaxHp: maxHp,
          shield: (src.startShield || 0) + (src.tempShield || 0) + (gearIds.includes('jersey') ? 5 : 0),
          shieldLayers: 0, taunt: false, hurted: false, firstStrike: false, firstStrikeUsed: false,
          markLayers: 0, weakenedRounds: 0, halfNextHit: false,
          limitCounters: {}, onceFlags: {}, flags: {}, bonusDmg: 0,
          extraAttacks: 0, roundKills: 0, lastAttackRound: -1,
          interval: (def.interval || 1.0) * 1.6,
          haste: (src.bonusHaste || 0) + (src.tempHaste || 0),
          skillBoost: src.skillBoost || 0,
          skillShield: (src.tempShield || 0) + (gearIds.includes('jersey') ? 5 : 0),
          shredImmune: gearIds.includes('headset') ? 1 : 0,
          item: src.item || (gearIds.length ? gearIds[gearIds.length - 1] : null),
          imgSrc: def.img,
          baseX, baseY: y, x: baseX, yPos: y,
          dir: side === 0 ? 1 : -1,
          drawH: 126 + (src.star === 3 ? 20 : (src.star === 2 ? 10 : 0)),
          // 攻击力高者先手；先攻技能会进一步压低首发延迟
          cooldown: Math.max(0.45, 1.75 - Math.min(0.95, atk * 0.032)) + slotIdx * 0.11 + rand(0, 0.06),
          attackCount: 0,
          atkStacks: 0, pulseStacks: 0,
          stunUntil: 0, slowUntil: 0, slowPct: 0,
          markedUntil: 0, markBonus: 0, markedBy: null,
          halfTriggered: false, aliveAtStart: true,
          dead: false, deathT: 0,
          hitFlash: 0, recoil: 0, knockOffset: 0, lungeOffset: 0, buffGlow: 0, debuffGlow: 0,
          phase: rand(0, Math.PI * 2),
          kills: 0, damage: 0,
          shotStyle: def.role === 'duelist' ? (def.tier >= 5 ? 'heavy' : 'rifle') : 'rifle'
        };
        this.units.push(u);
        this.allCombatants.push(u);
        if (typeof Image !== 'undefined') this.loadImage(u.imgSrc);
      });
    }

    loadImage(src) {
      if (this.images[src] || typeof Image === 'undefined') return;
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas');
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        const cx = c.getContext('2d');
        cx.drawImage(im, 0, 0);
        cx.globalCompositeOperation = 'source-in';
        cx.fillStyle = '#ffffff';
        cx.fillRect(0, 0, c.width, c.height);
        this.whiteImages[src] = c;
      };
      im.src = src;
      this.images[src] = im;
    }

    sv(u, arr, idx = 0) {
      const v = (arr && arr[idx !== undefined && arr.length > 1 ? idx : 0] !== undefined)
        ? (arr.length > 1 ? arr[clamp(idx, 0, arr.length - 1)] : arr[0])
        : (arr && arr[0]) || 0;
      // 等级倍率：vals 本身是 [1星,2星,3星]，因此取当前星级对应的元素
      void v;
      const raw = arr && arr.length ? arr[clamp(u.level - 1, 0, arr.length - 1)] : 0;
      return Math.max(arr && arr._allowZero ? 0 : 0, Math.round(raw * (1 + (u.skillBoost || 0))));
    }

    /** 现实档位越靠后（tier 越高）技能越强；升星再放大技能效果 */
    val(u, arr) {
      const raw = arr && arr.length ? arr[clamp(u.level - 1, 0, arr.length - 1)] : 0;
      const starMult = u.star === 3 ? 1.35 : (u.star === 2 ? 1.15 : 1);
      const grade = u.gradePower || (u.def && u.def.gradePower) || 1;
      return Math.max(Math.abs(raw) > 0.01 ? 1 : 0, Math.round(raw * grade * starMult * (1 + (u.skillBoost || 0))));
    }
    /** 受击连锁技能数值（同样随档位与星级单调递增） */
    comboVal(u, arr) {
      const raw = arr && arr.length ? arr[clamp(u.level - 1, 0, arr.length - 1)] : 0;
      const starMult = u.star === 3 ? 1.35 : (u.star === 2 ? 1.15 : 1);
      return Math.max(1, Math.round(raw * (u.gradePower || 1) * starMult * (1 + (u.skillBoost || 0))));
    }
    sharedBonds(a, b) {
      if (!a || !b || !a.bonds || !b.bonds) return 0;
      return a.bonds.filter(x => b.bonds.includes(x)).length;
    }
    bondMult(a, b) { return 1 + 0.35 * this.sharedBonds(a, b); }

    alive(side, includeSummons = true) {
      return this.units.filter(u => u.side === side && !u.dead && u.hp > 0 && (includeSummons || !u.isSummon)).sort((a, b) => a.slotIdx - b.slotIdx);
    }

    findTarget(u) {
      const foes = this.alive(1 - u.side, true);
      if (!foes.length) return null;
      // 嘲讽哨戒优先接敌
      const taunt = foes.filter(f => f.taunt || f.isSummon);
      if (taunt.length) {
        return taunt.slice().sort((a, b) => a.slotIdx - b.slotIdx || (u.side === 0 ? a.x - b.x : b.x - a.x))[0];
      }
      return foes.slice().sort((a, b) => a.slotIdx - b.slotIdx || (u.side === 0 ? a.x - b.x : b.x - a.x))[0];
    }

    schedule(delay, fn) {
      this.scheduled.push({ at: this.time + delay, fn });
    }

    /** 战斗轮次推进：触发所有轮末技能并清空每轮计数 */
    advanceBattleRound() {
      if (this.finished) return;
      const old = this.battleRound;
      this.battleRound++;
      this.units.forEach(u => {
        u.roundKills = 0;
        u.limitCounters = {};
        u.roundAttacked = false;
      });
      this.units.filter(u => !u.dead && u.skill && u.skill.handlers && u.skill.handlers.roundEnd)
        .sort((a, b) => a.side - b.side || a.slotIdx - b.slotIdx)
        .forEach(u => this.runSkill(u, 'roundEnd'));
      void old;
    }

    // ================= 羁绊：17 组现实联动 + 轻量定位/同队 =================
    applySynergies(side) {
      const us = this.alive(side, false);
      // 轻量定位倾向（不喧宾夺主，强度让位给现实联动）
      const counts = { duelist: 0, controller: 0, initiator: 0, sentinel: 0 };
      us.forEach(u => counts[u.role]++);
      if (counts.duelist >= 2) us.filter(u => u.role === 'duelist').forEach(u => { u.atk += counts.duelist >= 4 ? 4 : 2; });
      if (counts.controller >= 2) this.alive(1 - side).forEach(f => { f.atk = Math.max(1, f.atk - (counts.controller >= 4 ? 4 : 2)); });
      if (counts.initiator >= 2) us.forEach(u => { u.atk += counts.initiator >= 4 ? 2 : 1; });
      if (counts.sentinel >= 2) us.forEach(u => { const add = counts.sentinel >= 4 ? 5 : 3; u.maxHp += add; u.hp += add; });
      // 同队标签（选手手册中的队伍谱系）
      const tCounts = {};
      us.forEach(u => { tCounts[u.team] = (tCounts[u.team] || 0) + 1; });
      us.forEach(u => { if (tCounts[u.team] >= 2) u.atk += tCounts[u.team] >= 3 ? 3 : 1; });
      this.applyCombos(side);
      this.units.filter(x => x.side === side).forEach(u => { u.synergyChecked = true; });
    }

    /** C1–C17 五人联动：人数越多加成越高，且 T0/T1/T2 组合强度严格分级 */
    applyCombos(side) {
      const combos = global.VCT_SKILLS && global.VCT_SKILLS.COMBOS;
      if (!combos) return;
      const us = this.alive(side, false);
      const ids = new Set(us.map(u => u.key));
      Object.entries(combos).forEach(([cid, cb]) => {
        const present = cb.members.filter(id => ids.has(id));
        const n = present.length;
        if (n < 2) return;
        const mult = (global.VCT_SKILLS.COMBO_RATING_MULT[cb.rating] || 0.5);
        const group = us.filter(u => cb.members.includes(u.key));
        const perAtk = Math.round(2 * mult);
        group.forEach(u => { u.atk += perAtk; u.maxHp += perAtk; u.hp += perAtk; });
        if (n >= 3) group.forEach(u => { u.skillBoost = (u.skillBoost || 0) + 0.06 * mult; });
        if (n >= 4) group.forEach(u => this.addShieldLayer(u, 1));
        if (n >= 5) {
          const fullAtk = Math.round(4 * mult), fullHp = Math.round(8 * mult);
          us.forEach(u => {
            u.atk += fullAtk; u.maxHp += fullHp; u.hp += fullHp;
            u.firstStrike = true;
          });
          this.comboBanner.push({ side, cid, name: cb.name, rating: cb.rating, style: cb.style });
        }
      });
    }

    // ================= 主模拟循环 =================
    step(rawDt) {
      if (this.finished) return;
      if (!this.headless && this.hitstop > 0) {
        this.hitstop -= rawDt;
        this.shake *= Math.pow(0.05, rawDt);
        return;
      }
      let dt = rawDt;
      if (!this.headless && this.slowmoTimer > 0) {
        this.slowmoTimer -= rawDt;
        dt *= 0.30;
      }
      this.time += dt;
      this.roundTimer += dt;
      if (this.roundTimer >= 3.4) {
        this.roundTimer -= 3.4;
        this.advanceBattleRound();
      }

      // 定时任务
      if (this.scheduled.length) {
        const due = this.scheduled.filter(e => e.at <= this.time).sort((a, b) => a.at - b.at);
        if (due.length) {
          this.scheduled = this.scheduled.filter(e => e.at > this.time);
          due.forEach(e => e.fn());
        }
      }

      // 加时决胜，避免极端拖局
      if (this.time > 42 && !this.suddenDeath) {
        this.suddenDeath = true;
        if (!this.headless) {
          this.pushToast(640, 160, '加时决胜 · 双方持续掉血', '#ffcf40', 2.0, true);
          this.onSound('skill');
        }
      }
      if (this.suddenDeath && !this.endAt) {
        this.units.forEach(u => {
          if (!u.dead) this.dealDamage(u, 7 * dt, null, { kind: 'sudden', direct: false, depth: 99 });
        });
      }

      // 单位状态与攻击循环
      this.units.forEach(u => {
        u.hitFlash = Math.max(0, u.hitFlash - dt * 7.5);
        u.recoil *= Math.pow(0.002, dt);
        u.knockOffset *= Math.pow(0.0015, dt);
        u.lungeOffset *= Math.pow(0.001, dt);
        u.buffGlow = Math.max(0, u.buffGlow - dt * 1.8);
        u.debuffGlow = Math.max(0, u.debuffGlow - dt * 1.8);
        if (u.dead) { u.deathT += dt; return; }

        if (this.time < u.stunUntil) return;
        const sideSt = this.sides[u.side];
        let rate = 1 + (u.haste || 0);
        if (u.slowUntil > this.time) rate *= (1 - u.slowPct);
        if (sideSt.slowAllUntil > this.time) rate *= (1 - sideSt.slowAllPct);
        u.cooldown -= dt * rate;
        if (u.cooldown <= 0) {
          u.cooldown += u.interval;
          this.fireAttack(u);
        }
      });

      // 弹道推进（追踪目标位置，未命中则偏移出界）
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.t += dt;
        const k = clamp(p.t / p.dur, 0, 1);
        let tx = p.target && !p.target.dead ? p.target.x + p.target.knockOffset : p.tx;
        let ty = p.target && !p.target.dead ? p.target.yPos - p.target.drawH * 0.48 : p.ty;
        if (p.miss) { tx = p.missX; ty = p.missY; }
        p.cx = p.sx + (tx - p.sx) * k;
        p.cy = p.sy + (ty - p.sy) * k - Math.sin(k * Math.PI) * p.arc;
        if (p.t >= p.dur) {
          this.resolveProjectile(p);
          this.projectiles.splice(i, 1);
        }
      }

      // 视觉粒子、浮字、终结特效、播报衰减
      const vdt = this.headless ? dt : rawDt;
      this.shake *= Math.pow(0.012, vdt);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= vdt;
        pt.x += pt.vx * vdt; pt.y += pt.vy * vdt;
        pt.vy += (pt.gravity || 0) * vdt;
        pt.vx *= Math.pow(0.3, vdt);
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.life -= vdt; ft.y -= ft.vy * vdt;
        if (ft.life <= 0) this.floatTexts.splice(i, 1);
      }
      for (let i = this.skillToasts.length - 1; i >= 0; i--) {
        this.skillToasts[i].life -= vdt;
        if (this.skillToasts[i].life <= 0) this.skillToasts.splice(i, 1);
      }
      for (let i = this.finishers.length - 1; i >= 0; i--) {
        this.finishers[i].t += vdt;
        if (this.finishers[i].t >= this.finishers[i].dur) this.finishers.splice(i, 1);
      }
      this.layoutFinishers();
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        this.shockwaves[i].t += vdt;
        if (this.shockwaves[i].t >= this.shockwaves[i].dur) this.shockwaves.splice(i, 1);
      }
      for (let i = this.killFeed.length - 1; i >= 0; i--) {
        this.killFeed[i].t += vdt;
        if (this.killFeed[i].t > 6) this.killFeed.splice(i, 1);
      }

      if (this.endAt !== null && this.time >= this.endAt && !this.finished) {
        this.finish(this.endOutcome);
      }
    }

    fastForward() {
      this.headless = true;
      let guard = 0;
      while (!this.finished && guard < 40000) {
        this.step(1 / 60);
        guard++;
      }
      if (!this.finished) {
        const mHp = this.alive(0).reduce((s, u) => s + u.hp, 0);
        const eHp = this.alive(1).reduce((s, u) => s + u.hp, 0);
        this.finish(mHp > eHp ? 'win' : (mHp < eHp ? 'lose' : 'draw'));
      }
      this.headless = false;
    }

    // ================= 攻击与弹道 =================
    muzzlePos(u) {
      return {
        x: u.x + u.dir * 34 + u.lungeOffset + u.knockOffset,
        y: u.yPos - u.drawH * 0.52
      };
    }

    fireAttack(u, isExtra = false) {
      const target = this.findTarget(u);
      if (!target) return;
      u.attackCount++;
      u.recoil = 8;
      u.lungeOffset = u.dir * 15;
      u.lastAttackRound = this.battleRound;
      u.roundAttacked = true;
      u.hasAttacked = true;
      // 攻击前技能（先攻 / 加攻 / 攻击前伤害 / 额外伤害）
      const c = this.runSkill(u, 'beforeAttack', { target });
      const bonusDmg = c ? (c.bonusDmg || 0) : 0;
      const first = !u.firstStrikeUsed && u.firstStrike;
      if (first) u.firstStrikeUsed = true;
      const halve = u.halveNextHit;
      if (halve) u.halveNextHit = false;
      const m = this.muzzlePos(u);
      const tx = target.x, ty = target.yPos - target.drawH * 0.48;
      const dist = Math.hypot(tx - m.x, ty - m.y);
      const speed = first ? 3200 : 1850;
      this.projectiles.push({
        sx: m.x, sy: m.y, cx: m.x, cy: m.y,
        tx, ty, target, attacker: u,
        t: 0, dur: clamp(dist / speed, 0.05, 0.22), arc: first ? 0 : 6,
        bonusDmg, halve, crit: first || bonusDmg > 0,
        miss: false,
        missX: tx, missY: ty,
        heavy: u.tier >= 6 || isExtra,
        color: u.side === 0 ? '#5ef2df' : '#ff6b78'
      });
      this.spawnMuzzle(m.x, m.y, u.dir, u.side === 0 ? '#7ff7e7' : '#ffb07a');
      if (!this.headless && this.time - this.lastShotSound > 0.045) {
        this.lastShotSound = this.time;
        this.onSound(u.tier >= 6 ? 'heavyShot' : 'shot');
      }
      // 友方「友方攻击后」联动（nobody / MaKo / invy / 左侧友方首攻 / 标记增伤）
      this.units.filter(a => !a.dead && a.side === u.side && a.skill && a.skill.handlers)
        .sort((a, b) => a.slotIdx - b.slotIdx)
        .forEach(a => {
          if (a.skill.handlers.allyAttack) this.runSkill(a, 'allyAttack', { ally: u, target });
          if (a.skill.handlers.allyFirstAttack && a.once(a, 'allyFirstAtk')) this.runSkill(a, 'allyFirstAttack', { ally: u, target });
        });
    }

    resolveProjectile(p) {
      const u = p.attacker;
      if (u.dead) {
        // 已阵亡选手射出的最后一发依然结算伤害，但不触发普攻后自增益（符合直觉）
      }
      if (p.miss) {
        this.spawnSparks(p.cx, p.cy, '#a78bfa', 4);
        this.addFloatText(p.missX - u.dir * 80, p.missY + 40, 'MISS', '#ffb84d', 17);
        if (!this.headless && Math.random() < 0.4) this.onSound('miss');
        return;
      }
      let target = p.target;
      if (!target || target.dead) target = this.findTarget(u);
      if (!target) return;

      let dmg = u.atk + (p.bonusDmg || 0);
      if (p.halve) dmg *= 0.5;
      const crit = !!p.crit;
      // 标记增伤（PatMen / zhe / Yoyo 等友方技能结算）
      const markExtra = this.triggerMarkHit(u, target);
      dmg += markExtra;
      const dealt = this.dealDamage(target, dmg, u, { kind: 'attack', direct: true, crit: crit || markExtra > 0, depth: 0 });
      if (!this.headless) this.onSound((crit || markExtra > 0) ? 'critHit' : 'hit');
      void dealt;
    }

    /** 结算攻击者同侧所有「友方攻击标记目标」技能 */
    triggerMarkHit(attacker, target) {
      if (!target || target.dead || (target.markLayers || 0) <= 0) return 0;
      let extra = 0;
      const helpers = this.units.filter(a => !a.dead && a.side === attacker.side && a.skill && a.skill.handlers && a.skill.handlers.markHit)
        .sort((a, b) => a.slotIdx - b.slotIdx);
      helpers.forEach(a => {
        const c = this.runSkill(a, 'markHit', { target, attacker });
        if (c && c.bonusDmg) extra += c.bonusDmg;
      });
      return extra;
    }

    reduceAtk(target, amount) {
      if (target.shredImmune > 0) {
        target.shredImmune--;
        this.addFloatText(target.x, target.yPos - target.drawH - 14, '耳机隔音 · 免疫削弱', '#38f2ff', 13);
        this.spawnRing(target.x, target.yPos - 50, '#38f2ff', 45, 0.45);
        return false;
      }
      const real = Math.min(Math.max(1, target.atk - 1), Math.max(0, amount));
      target.atk = Math.max(1, target.atk - amount);
      target.shredTotal = (target.shredTotal || 0) + real;
      target.weakenedRounds = Math.max(target.weakenedRounds || 0, 1);
      target.debuffGlow = 1;
      return true;
    }

    // ================= 伤害与死亡 =================
    dealDamage(target, rawAmount, attacker, opts = {}) {
      if (!target || target.dead || rawAmount <= 0) return 0;
      const depth = opts.depth || 0;
      let amount = rawAmount;
      if (target.markedUntil > this.time) amount *= (1 + target.markBonus);
      amount = Math.max(opts.kind === 'sudden' ? amount : 1, amount);

      let remain = amount;
      const hadShield = target.shield > 0.01;
      if (target.shield > 0 && opts.kind !== 'sudden') {
        const absorbed = Math.min(target.shield, remain);
        target.shield -= absorbed;
        remain -= absorbed;
        if (absorbed > 0.5) {
          this.addFloatText(target.x + rand(-14, 14), target.yPos - target.drawH * 0.65, '-' + Math.round(absorbed) + '盾', '#67e8f9', 12);
        }
      }
      if (hadShield && target.shield <= 0.01) {
        target.shield = 0;
        target.shieldLayers = 0;
        this.units.filter(a => !a.dead && a.side === target.side && a.skill && a.skill.handlers && a.skill.handlers.shieldBreak)
          .forEach(a => this.runSkill(a, 'shieldBreak', { ally: target, attacker }));
      }
      const hpLoss = Math.min(target.hp, remain);
      target.hp = Math.max(0, target.hp - remain);
      if (opts.kind !== 'sudden') target.hitFlash = 1;
      if (attacker && attacker !== target) {
        if (opts.kind !== 'sudden') target.knockOffset += (target.side === 0 ? -1 : 1) * (opts.crit ? 18 : 10);
        attacker.damage += hpLoss;
      }
      if (opts.kind !== 'sudden') this.spawnSparks(target.x + rand(-10, 10), target.yPos - target.drawH * 0.45, opts.crit ? '#ffcf40' : (target.side === 0 ? '#38f2ff' : '#ff5c69'), opts.crit ? 14 : 8);
      if (remain >= 0.9) {
        this.addFloatText(target.x + rand(-16, 16), target.yPos - target.drawH * 0.82, '-' + (opts.crit ? '暴击 ' : '') + Math.round(remain), opts.crit ? '#ffcf40' : (target.side === 0 ? '#ffb4bc' : '#ffffff'), opts.crit ? 22 : 17);
      }
      if (!this.headless && opts.kind !== 'sudden') {
        this.shake = Math.min(13, this.shake + (opts.crit ? 6.5 : 3.2));
        if (opts.crit) this.hitstop = Math.max(this.hitstop, 0.032);
      }

      // 受击后（护盾完全吸收不算受伤）：手册「每当友方受击后」类技能
      if (remain > 0.4 && opts.kind !== 'sudden') {
        if (!target.hurted && target.attackCount === 0) {
          target.wasFirstStruck = true;
          this.setFlag(target, 'wasFirstStruck', true);
        }
        target.hurted = true;
        this.setFlag(target, 'hurted', true);
        this.units.filter(a => !a.dead && a.side === target.side && a.skill && a.skill.handlers && a.skill.handlers.afterHurt)
          .sort((a, b) => a.slotIdx - b.slotIdx)
          .forEach(a => this.runSkill(a, 'afterHurt', { ally: target, attacker }));
      }
      if (target.hp <= 0 && !target.dead) {
        this.killUnit(target, attacker, opts);
      }
      return hpLoss;
    }

    // ================= 手册战斗状态辅助 =================
    setFlag(u, k, v) { if (u) u.flags[k] = v; }
    getFlag(u, k) { return u ? u.flags[k] : undefined; }
    limit(u, k, maxPerRound) {
      if (!u) return false;
      const key = this.battleRound + ':' + k;
      const n = u.limitCounters[key] || 0;
      if (n >= maxPerRound) return false;
      u.limitCounters[key] = n + 1;
      return true;
    }
    once(u, k) {
      if (!u || u.onceFlags[k]) return false;
      u.onceFlags[k] = true;
      return true;
    }
    /** 护盾层数上限 3，每层吸收 6 点 */
    addShieldLayer(u, layers) {
      if (!u || u.dead || layers <= 0) return;
      const room = 3 - (u.shieldLayers || 0);
      const add = Math.min(room, layers);
      if (add <= 0) return;
      u.shieldLayers = (u.shieldLayers || 0) + add;
      u.shield += add * 6;
      u.buffGlow = 1;
      this.addFloatText(u.x + rand(-8, 8), u.yPos - u.drawH * 0.65, '+' + add + '层盾', '#67e8f9', 12);
    }
    markUnit(u, layers) {
      if (!u || u.dead) return;
      u.markLayers = Math.min(3, (u.markLayers || 0) + (layers || 1));
      u.markedUntil = this.time + 999;
      u.markBonus = 0;
      u.debuffGlow = 1;
      this.addFloatText(u.x, u.yPos - u.drawH - 16, '标记', '#ffcf40', 12);
    }
    isMarked(u) { return !!u && !u.dead && (u.markLayers || 0) > 0; }
    isWeakened(u) { return !!u && !u.dead && (u.weakenedRounds || 0) > 0; }

    killUnit(target, attacker, opts = {}) {
      target.dead = true;
      target.hp = 0;
      target.deathT = 0;
      const killer = attacker || (opts.credit || null) || this.alive(1 - target.side)[0] || null;
      if (killer && killer !== target) killer.kills++;
      this.killFeed.unshift({
        kName: killer ? killer.name : '战术伤害', vName: target.name,
        kColor: killer && killer.side === 0 ? '#7ff7e7' : '#ff9aa3',
        vColor: target.side === 0 ? '#7ff7e7' : '#ff9aa3',
        kSide: killer ? killer.side : 1 - target.side, t: 0
      });
      if (this.killFeed.length > 4) this.killFeed.pop();

      // 倒地粒子与烟雾爆散
      this.spawnSparks(target.x, target.yPos - 50, '#ff4655', 22);
      this.spawnRing(target.x, target.yPos - 6, target.side === 0 ? '#38f2ff' : '#ff4655', 70, 0.5);
      if (!this.headless) {
        this.shake = Math.max(this.shake, 7.5);
        this.hitstop = Math.max(this.hitstop, 0.06);
      }

      // 击杀者下方触发枪皮风终结特效
      if (killer && killer !== target) {
        this.spawnFinisher(killer, target);
      }

      // 阵亡技能（稍延迟 0.12s 让击杀横幅先弹出）
      if (target.skill && target.skill.handlers && target.skill.handlers.onFaint && (opts.depth || 0) < 8) {
        this.schedule(0.12, () => this.runSkill(target, 'onFaint'));
      }
      // 哨戒亡语
      if (target.isSummon && target.deathOps) {
        const owner = target.owner || target;
        this.schedule(0.10, () => { if (!this.finished) target.deathOps(this.makeCtx(owner)); });
      }
      // 击杀者技能（onKill / onFirstKill）与同侧友方击杀联动
      if (killer && !killer.dead && killer !== target) {
        killer.roundKills = (killer.roundKills || 0) + 1;
        const first = !killer.firstKillDone;
        killer.firstKillDone = true;
        const ex = { killer, victim: target };
        this.runSkill(killer, 'onKill', ex);
        if (first) this.runSkill(killer, 'onFirstKill', ex);
        this.units.filter(a => !a.dead && a.side === killer.side && a !== killer &&
          a.skill && a.skill.handlers && a.skill.handlers.onAllyKill)
          .forEach(a => this.runSkill(a, 'onAllyKill', ex));
      }
      // 敌方阵亡（nAts）与友方阵亡（Knight）响应
      this.units.filter(a => !a.dead && a.side !== target.side && a.skill && a.skill.handlers && a.skill.handlers.onEnemyFaint)
        .forEach(a => this.runSkill(a, 'onEnemyFaint', { victim: target }));
      this.units.filter(a => !a.dead && a.side === target.side && a.skill && a.skill.handlers && a.skill.handlers.onAllyFaint)
        .forEach(a => this.runSkill(a, 'onAllyFaint', { victim: target }));
      // 残局触发（我方仅剩 ≤2 人 / 仅剩自身）
      [0, 1].forEach(side => {
        const left = this.alive(side, false).length;
        if (left <= 2 && left > 0) this.units.filter(a => !a.dead && a.side === side && a.skill && a.skill.handlers && a.skill.handlers.lastTwo)
          .forEach(a => this.runSkill(a, 'lastTwo'));
        if (left === 1) this.units.filter(a => !a.dead && a.side === side && a.skill && a.skill.handlers && a.skill.handlers.lastAlive)
          .forEach(a => this.runSkill(a, 'lastAlive'));
      });

      // 最后一名选手倒下时慢动作与结束判定
      const myA = this.alive(0).length, enA = this.alive(1).length;
      if (!this.headless) this.onLiveState({ myAlive: myA, enemyAlive: enA });
      if (myA === 0 || enA === 0) {
        const outcome = (myA === 0 && enA === 0) ? 'draw' : (myA > 0 ? 'win' : 'lose');
        if (this.endAt === null) {
          this.endOutcome = outcome;
          this.endAt = this.time + 0.95;
          if (!this.headless) this.slowmoTimer = 0.85;
        } else if (outcome === 'draw') {
          this.endOutcome = 'draw';
        }
      }
    }

    // ================= 手册技能体系：触发调度与上下文 =================
    /** 按触发枚举执行对应选手技能处理器 */
    runSkill(u, trigger, extra) {
      if (!u || u.dead || !u.skill || !u.skill.handlers) return null;
      const fn = u.skill.handlers[trigger];
      if (!fn) return null;
      const c = this.makeCtx(u, extra);
      try { fn(c); } catch (err) { /* 单个技能异常不影响整场模拟 */ }
      if (!this.headless && ['battleStart', 'lastTwo', 'lastAlive', 'onFaint', 'roundEnd', 'onFirstKill'].includes(trigger)) {
        const color = (DATA.ROLES[u.role] && DATA.ROLES[u.role].color) || '#ff4655';
        this.addSkillToast(u, u.skill.name, c.sub || u.skill.style, color);
        this.spawnRing(u.x, u.yPos - 42, color, 62, 0.45);
      }
      return c;
    }

    /** 为技能处理器构造上下文 API */
    makeCtx(u, extra) {
      const eng = this;
      const e = extra || {};
      const side = u.side;
      const c = {
        eng, u, bonusDmg: 0, sub: '',
        attacker: e.attacker || null, target: e.target || null,
        ally: e.ally || null, victim: e.victim || null, killer: e.killer || null,
        round: this.battleRound,
        /** 星级倍率：0★1.0 / 2★1.25+0.08每级 / 3★1.7，另加战术笔记本与联动加成 */
        val(n) {
          const mult = u.star === 3 ? 1.7 : (u.star === 2 ? 1.25 : 1.0) + (u.star === 3 ? 0 : 0.08 * (u.subLv || 0));
          return Math.max(n > 0 ? 1 : 0, Math.round(n * mult * (1 + (u.skillBoost || 0))));
        },
        atk(t, n, quiet) { eng.gainAtk(t, n, quiet); },
        hp(t, n) { eng.gainHp(t, n); },
        heal(t, n) { eng.heal(t, n); },
        shield(t, layers) { eng.addShieldLayer(t, layers); },
        reduceAtk(t, n) { if (t) eng.reduceAtk(t, n); },
        damage(t, n, opts) { eng.dealDamage(t, n, u, Object.assign({ kind: 'skill', direct: false, depth: 1 }, opts || {})); },
        mark(t, layers) { eng.markUnit(t, layers || 1); },
        isMarked(t) { return eng.isMarked(t); },
        isWeakened(t) { return eng.isWeakened(t); },
        detect() {
          eng.sides[side].detected = eng.time + 8;
          eng.alive(side, false).forEach(a => { a.buffGlow = 1; });
          eng.spawnRing(1 - side === 0 ? 280 : 1000, 380, '#22d3a6', 320, 0.8);
          c.sub = '侦测敌方全体';
        },
        turret(owner, hp, layers, deathOps, slotIdx) {
          eng.summonTurret(owner, Math.max(1, Math.round(owner.atk * 0.45)), hp, layers || 0, deathOps, slotIdx);
        },
        stun(t, rounds) { if (t) { t.stunUntil = Math.max(t.stunUntil, eng.time + Math.max(1, rounds || 1) * 3.0); eng.addFloatText(t.x, t.yPos - t.drawH - 20, '眩晕', '#ffcf40', 13); } },
        firstStrike(t) { if (t) { t.firstStrike = true; if (t.attackCount > 0) t.cooldown = Math.min(t.cooldown, 0.2); } },
        extraAttack(t) {
          const who = t || u;
          if (eng.limit(who, 'extraAtk', 1)) {
            eng.schedule(0.16, () => { if (!who.dead && !eng.finished) eng.fireAttack(who, true); });
          }
        },
        halveNextHit(t) { if (t) { t.halveNextHit = true; eng.addFloatText(t.x, t.yPos - t.drawH - 20, '下击减半', '#c4a6ff', 12); } },
        copyLeft(who) {
          const l = c.left(who);
          if (!l || !l.skill || !l.skill.handlers) return;
          const h = l.skill.handlers.battleStart || l.skill.handlers.beforeAttack;
          if (h && l.skill.name !== who.skill.name) {
            c.sub = '复制 ' + l.skill.name;
            h(c);
          }
        },
        toast(title, sub, color) { if (!eng.headless) eng.addSkillToast(u, title, sub || '', color || '#ff4655'); },
        ring(t, color, radius) { eng.spawnRing(t ? t.x : u.x, (t ? t.yPos : u.yPos) - 40, color || '#ff4655', radius || 90, 0.6); },
        beam(a, b, color) { if (a && b) eng.spawnBeam(a.x, a.yPos - 50, b.x, b.yPos - 50, color || '#ff4655', 0.2); },
        schedule(delay, fn) { eng.schedule(delay, fn); },
        set(t, k, v) { eng.setFlag(t, k, v); },
        get(t, k) { return eng.getFlag(t, k); },
        limit(t, k, maxPerRound) { return eng.limit(t || u, k, maxPerRound); },
        once(t, k) { return eng.once(t || u, k); },
        allies(incSummon) { return eng.alive(side, !!incSummon); },
        foes(incSummon) { return eng.alive(1 - side, !!incSummon); },
        neighbors(t) { return eng.neighbors(t || u, eng.alive(side, false)); },
        left(t) {
          const arr = eng.alive(side, false); const i = arr.findIndex(a => a === (t || u));
          return i > 0 ? arr[i - 1] : null;
        },
        right(t) {
          const arr = eng.alive(side, false); const i = arr.findIndex(a => a === (t || u));
          return i >= 0 && i < arr.length - 1 ? arr[i + 1] : null;
        },
        behind(t) { return eng.alive(side, false).filter(a => a.slotIdx > (t || u).slotIdx); },
        front(s) { return eng.alive(s === undefined ? side : s, false)[0] || null; },
        back(s) { const arr = eng.alive(s === undefined ? side : s, false); return arr[arr.length - 1] || null; },
        lowestAlly() { return eng.alive(side, false).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0] || u; },
        highestAtkFoe() { return eng.alive(1 - side, false).sort((a, b) => b.atk - a.atk)[0] || null; },
        byUid(uid) { return eng.units.find(x => x.uid === uid) || null; },
        isLastAlive(t) { const arr = eng.alive(t.side, false); return arr.length === 1 && arr[0] === t; },
        isLastTwo(t) { return eng.alive(t.side, false).length <= 2; },
        roles(s) { return new Set(eng.alive(s === undefined ? side : s, false).map(a => a.role)); }
      };
      return c;
    }

    neighbors(u, allies) {
      const sorted = allies.filter(a => !a.isSummon).slice().sort((a, b) => a.slotIdx - b.slotIdx);
      const idx = sorted.findIndex(a => a === u);
      const res = [];
      if (idx > 0) res.push(sorted[idx - 1]);
      if (idx >= 0 && idx < sorted.length - 1) res.push(sorted[idx + 1]);
      // 若自身为召唤物未在列表中，按 slotIdx 找最近前后
      if (idx === -1) {
        const before = sorted.filter(a => a.slotIdx < u.slotIdx).pop();
        const after = sorted.find(a => a.slotIdx > u.slotIdx);
        if (before) res.push(before);
        if (after) res.push(after);
      }
      return res;
    }

    gainAtk(u, amount, quiet) {
      if (u.dead || amount <= 0) return;
      u.atk += amount;
      u.buffGlow = 1;
      this.spawnBuffChevrons(u, '#22d3a6');
      if (!quiet) this.addFloatText(u.x + rand(-8, 8), u.yPos - u.drawH - 12, '+' + amount + '攻', '#5ef2df', 13);
    }

    gainHp(u, amount) {
      if (u.dead || amount <= 0) return;
      u.maxHp += amount; u.hp = Math.min(u.maxHp, u.hp + amount);
      u.buffGlow = 1;
      this.addFloatText(u.x + rand(-8, 8), u.yPos - u.drawH * 0.7, '+' + amount + '生命', '#7bed9f', 12);
    }

    heal(u, amount) {
      if (u.dead || amount <= 0) return;
      const h = Math.min(u.maxHp - u.hp, amount);
      if (h <= 0) return;
      u.hp += h;
      this.addFloatText(u.x, u.yPos - u.drawH * 0.6, '+' + Math.round(h), '#7bed9f', 14);
      for (let i = 0; i < 5; i++) {
        this.particles.push({ x: u.x + rand(-24, 24), y: u.yPos - rand(10, 70), vx: rand(-8, 8), vy: rand(-60, -25), life: 0.8, maxLife: 0.8, color: '#7bed9f', size: 5, kind: 'plus', gravity: 0 });
      }
    }

    summonTurret(owner, atk, hp, shieldLayers, deathOps, slotIdx) {
      const n = this.summonCounters[owner.side]++;
      const side = owner.side;
      const x = side === 0 ? (58 + n * 34) : (W - 58 - n * 34);
      const layers = Math.min(3, shieldLayers || 0);
      const u = {
        uid: 'turret_' + side + '_' + this.time.toFixed(2) + '_' + n,
        ownerUid: owner.ownerUid, owner, def: owner.def, skill: null, key: 'turret', skillKey: 'turret',
        side, slotIdx: slotIdx !== undefined ? slotIdx : (5.6 + n * 0.1), isSummon: true,
        name: '哨戒炮台', cn: '', role: 'sentinel', team: owner.team, level: owner.level,
        star: owner.star || 0, subLv: owner.subLv || 0, gradePower: 1,
        atk, maxHp: hp, hp, initMaxHp: hp,
        shield: layers * 6, shieldLayers: layers, taunt: true, deathOps: deathOps || null,
        interval: 1.35, haste: 0, skillBoost: 0, shredImmune: 0, item: null, imgSrc: null,
        baseX: x, baseY: 360 + (n % 2) * 16, x, yPos: 360 + (n % 2) * 16,
        dir: side === 0 ? 1 : -1, drawH: 62,
        cooldown: 0.85, attackCount: 0, atkStacks: 0, pulseStacks: 0,
        stunUntil: 0, slowUntil: 0, slowPct: 0, markedUntil: 0, markBonus: 0, markLayers: 0,
        limitCounters: {}, onceFlags: {}, flags: {}, roundKills: 0, hurted: false,
        dead: false, deathT: 0, hitFlash: 0, recoil: 0, knockOffset: 0, lungeOffset: 0, buffGlow: 0, debuffGlow: 0,
        phase: 0, kills: 0, damage: 0
      };
      this.units.push(u);
      this.allCombatants.push(u);
      this.spawnRing(x, u.yPos - 10, '#38bdf8', 80, 0.5);
      this.addFloatText(x, u.yPos - 70, '哨戒部署', '#67e8f9', 12);
    }

    // ================= 特效数据生成 =================
    spawnFinisher(killer, victim) {
      // 同一杀手短时间连续击杀合并升级连杀横幅
      const existing = this.finishers.find(f => f.killerUid === killer.uid);
      if (existing) {
        existing.t = 0;
        existing.multi = Math.max(existing.multi + 1, killer.kills);
        existing.victimName = victim.name;
        existing.dur = 2.0;
      } else {
        this.finishers.push({
          killerUid: killer.uid,
          x: clamp(killer.x, 90, W - 90),
          groundY: killer.baseY + 2,
          slotIdx: killer.slotIdx,
          t: 0, dur: 2.0, multi: killer.kills || 1,
          victimName: victim.name, skin: this.finisher
        });
        // 最多同时展示 5 条导播位横幅，防止超高速团灭时堆叠
        if (this.finishers.length > 5) this.finishers.shift();
      }
      this.layoutFinishers();
      // 地面碎刃迸发
      for (let i = 0; i < 26; i++) {
        const ang = rand(-Math.PI, 0);
        const sp = rand(90, 340);
        this.particles.push({
          x: killer.x + rand(-20, 20), y: killer.baseY - 6,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * 0.8 - 40,
          life: rand(0.5, 1.1), maxLife: 1.1,
          color: i % 2 ? this.finisher.c1 : this.finisher.c2,
          size: rand(4, 9), kind: 'shard', gravity: 420, rot: rand(0, 6), spin: rand(-8, 8)
        });
      }
      this.spawnRing(killer.x, killer.baseY, this.finisher.c1, 150, 0.6, true);
      if (!this.headless) {
        this.onSound('finisher', { motif: this.finisher.motif });
        this.shake = Math.min(14, Math.max(this.shake, 8.5));
      }
    }

    spawnMuzzle(x, y, dir, color) {
      this.particles.push({ x, y, vx: dir * 20, vy: 0, life: 0.085, maxLife: 0.085, color: '#fff7d6', size: 22, kind: 'flash', dir, gravity: 0 });
      for (let i = 0; i < 4; i++) {
        this.particles.push({ x, y, vx: dir * rand(90, 240), vy: rand(-80, 80), life: 0.15, maxLife: 0.15, color, size: 3, kind: 'line', gravity: 0 });
      }
    }

    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 700) break;
        const a = rand(0, Math.PI * 2), sp = rand(60, 260);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.18, 0.42), maxLife: 0.42, color, size: rand(2, 4.5), kind: 'line', gravity: 360 });
      }
    }

    spawnRing(x, y, color, radius, dur, flat) {
      this.shockwaves.push({ x, y, r: radius, color, t: 0, dur, flat: !!flat });
    }

    spawnBeam(x1, y1, x2, y2, color, dur) {
      this.particles.push({ x: x1, y: y1, x2, y2, vx: 0, vy: 0, life: dur, maxLife: dur, color, size: 4, kind: 'beam', gravity: 0 });
    }

    spawnBuffChevrons(u, color) {
      for (let i = 0; i < 4; i++) {
        this.particles.push({ x: u.x + rand(-32, 32), y: u.yPos - rand(0, 60), vx: 0, vy: rand(-95, -60), life: 0.65, maxLife: 0.65, color, size: 7, kind: 'chev', gravity: 0 });
      }
    }

    spawnSkillOrb(from, to, color) {
      this.particles.push({ x: from.x, y: from.yPos - 60, x2: to.x, y2: to.yPos - 50, sx: from.x, sy: from.yPos - 60, tx: to.x, ty: to.yPos - 50, vx: 0, vy: 0, life: 0.24, maxLife: 0.24, color, size: 10, kind: 'orb', gravity: 0 });
    }

    spawnSmokePatch(sideObj, targets) {
      sideObj.smokeVisualUntil = Math.max(sideObj.smokeVisualUntil || 0, this.time + 3.2);
      targets.forEach(t => this.spawnRing(t.x, t.yPos - 30, '#b388ff', 90, 0.6));
    }

    addFloatText(x, y, text, color, size) {
      this.floatTexts.push({ x, y, text, color, size, life: 0.95, maxLife: 0.95, vy: 46 });
      if (this.floatTexts.length > 90) this.floatTexts.shift();
    }

    addSkillToast(u, title, sub, color) {
      const listForU = this.skillToasts.filter(t => t.uid === u.uid);
      const offsetY = listForU.length * 26;
      this.skillToasts.push({ uid: u.uid, x: u.x, y: u.yPos - u.drawH - 38 - offsetY, title, sub, color, life: 1.35, maxLife: 1.35 });
      if (this.skillToasts.length > 10) this.skillToasts.shift();
    }

    pushToast(x, y, text, color, dur, center) {
      this.skillToasts.push({ center: !!center, uid: 'global', x, y, title: text, sub: '', color, life: dur, maxLife: dur });
    }

    buildResult(outcome) {
      const packSide = side => {
        // 只统计首发真人选手，汇总到 ownerUid
        const map = new Map();
        this.allCombatants.filter(u => u.side === side && !u.isSummon).forEach(u => {
          map.set(u.ownerUid, { uid: u.ownerUid, id: u.key, name: u.name, cn: u.cn, level: u.level, kills: u.kills, damage: Math.round(u.damage), survived: !u.dead, hpLeft: Math.round(u.hp) });
        });
        // 炮台伤害归到部署者身上，符合赛场面板习惯
        this.allCombatants.filter(u => u.side === side && u.isSummon).forEach(t => {
          const owner = map.get(t.ownerUid);
          if (owner) { owner.damage += Math.round(t.damage); owner.kills += t.kills; }
        });
        return Array.from(map.values()).sort((a, b) => b.damage - a.damage);
      };
      return {
        outcome, duration: this.time,
        myStats: packSide(0), enemyStats: packSide(1),
        myAlive: this.alive(0).length, enemyAlive: this.alive(1).length
      };
    }

    finish(outcome) {
      if (this.endFired) return;
      this.finished = true;
      this.endFired = true;
      if (!this.headless) this.onSound(outcome === 'win' ? 'win' : (outcome === 'lose' ? 'lose' : 'draw'));
      this.onEnd(this.buildResult(outcome));
    }

    // ================= Canvas 绘制 =================
    buildBackdrop() {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      // 夜空/场馆暗色背景
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070b14'); bg.addColorStop(0.48, '#131c30'); bg.addColorStop(0.62, '#101828'); bg.addColorStop(1, '#080c15');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);

      // 背景斜切 LED 灯带
      for (let i = -2; i < 14; i++) {
        g.save();
        g.translate(i * 125, 0);
        g.transform(1, 0, -0.35, 1, 0, 0);
        g.fillStyle = i % 3 === 0 ? 'rgba(255,70,85,0.08)' : 'rgba(10,200,185,0.035)';
        g.fillRect(0, 0, 58, 335);
        g.restore();
      }

      // 顶部灯架
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, 38);
      for (let x = 60; x < W; x += 120) {
        const lg = g.createLinearGradient(x, 38, x, 420);
        lg.addColorStop(0, 'rgba(236,232,225,0.07)'); lg.addColorStop(1, 'rgba(236,232,225,0)');
        g.fillStyle = lg;
        g.beginPath(); g.moveTo(x - 10, 38); g.lineTo(x + 10, 38); g.lineTo(x + 95, 420); g.lineTo(x - 95, 420); g.closePath(); g.fill();
        g.fillStyle = 'rgba(236,232,225,0.5)'; g.fillRect(x - 12, 34, 24, 4);
      }

      // 大屏 VCT 字样
      g.save();
      g.font = '700 118px Rajdhani, Impact, sans-serif';
      g.textAlign = 'center';
      g.strokeStyle = 'rgba(236,232,225,0.07)'; g.lineWidth = 2;
      g.strokeText('VCT // CHAMPIONS', W / 2, 205);
      g.fillStyle = 'rgba(255,70,85,0.06)';
      g.fillText('VCT', W / 2 - 220, 205);
      g.restore();

      // 左右背景战队灯牌
      g.fillStyle = 'rgba(10,200,185,0.12)'; g.fillRect(30, 88, 165, 4);
      g.fillStyle = 'rgba(255,70,85,0.14)'; g.fillRect(W - 195, 88, 165, 4);

      // 舞台地平线
      g.fillStyle = '#121a2b'; g.fillRect(0, 330, W, H - 330);
      const fg = g.createLinearGradient(0, 330, 0, H);
      fg.addColorStop(0, 'rgba(20,30,48,0.3)'); fg.addColorStop(0.5, 'rgba(14,22,36,0.9)'); fg.addColorStop(1, '#080c14');
      g.fillStyle = fg; g.fillRect(0, 330, W, H - 330);

      // 透视网格线
      g.strokeStyle = 'rgba(120,160,200,0.09)'; g.lineWidth = 1;
      const vx = W / 2, vy = 325;
      for (let x = -200; x <= W + 200; x += 80) {
        g.beginPath(); g.moveTo(vx + (x - vx) * 0.25, vy); g.lineTo(x, H); g.stroke();
      }
      for (let y = 340; y < H; y += (y - 300) * 0.15 + 8) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      }

      // 中线与左右半场光带
      g.strokeStyle = 'rgba(236,232,225,0.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(W / 2, 334); g.lineTo(W / 2, H); g.stroke();
      const lgL = g.createLinearGradient(0, 0, W / 2, 0);
      lgL.addColorStop(0, 'rgba(10,200,185,0.16)'); lgL.addColorStop(1, 'rgba(10,200,185,0.02)');
      g.fillStyle = lgL; g.fillRect(0, 334, W / 2 - 2, H - 334);
      const lgR = g.createLinearGradient(W, 0, W / 2, 0);
      lgR.addColorStop(0, 'rgba(255,70,85,0.16)'); lgR.addColorStop(1, 'rgba(255,70,85,0.02)');
      g.fillStyle = lgR; g.fillRect(W / 2 + 2, 334, W / 2 - 2, H - 334);

      // 舞台前方 VCT 包边条
      g.fillStyle = '#0a0f18'; g.fillRect(0, H - 16, W, 16);
      g.fillStyle = '#ff4655'; g.fillRect(0, H - 17, W * 0.5, 2);
      g.fillStyle = '#0ac8b9'; g.fillRect(W * 0.5, H - 17, W * 0.5, 2);
      this.backdrop = c;
    }

    getDrawPos(u) {
      const bob = u.dead ? 0 : Math.sin(this.time * 3.2 + u.phase) * 2.2;
      return {
        x: u.x + u.knockOffset + u.lungeOffset - u.recoil * u.dir,
        y: u.yPos + bob + (u.dead ? Math.min(22, u.deathT * 40) : 0)
      };
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.save();
      if (!this.headless && this.shake > 0.2) {
        ctx.translate(rand(-this.shake, this.shake), rand(-this.shake, this.shake));
      }
      if (this.backdrop) ctx.drawImage(this.backdrop, 0, 0);
      else { ctx.fillStyle = '#0e1524'; ctx.fillRect(0, 0, W, H); }

      this.drawSmoke(ctx);
      this.drawShockwaves(ctx);

      // 地面终结法阵（位于所有角色下方）
      this.finishers.forEach(f => this.drawFinisherGround(ctx, f));

      // 角色与召唤物按纵深排序绘制
      const drawList = this.units.filter(u => !(u.dead && u.deathT > 0.8)).sort((a, b) => a.yPos - b.yPos || a.x - b.x);
      drawList.forEach(u => this.drawUnit(ctx, u));

      this.drawProjectiles(ctx);
      this.drawParticles(ctx);
      this.drawFloatTexts(ctx);

      // 击杀者下方枪皮风横幅（绘制于场景上层）
      this.finishers.forEach(f => this.drawFinisherBanner(ctx, f));

      this.drawSkillToasts(ctx);
      this.drawRadar(ctx);
      this.drawKillFeed(ctx);

      if (this.time < 2.2) {
        const a = clamp(1 - this.time / 2.2, 0, 1);
        ctx.save(); ctx.globalAlpha = a;
        ctx.font = '700 44px Rajdhani, Impact, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#ece8e1'; ctx.fillText('ROUND ' + this.round + ' // FIGHT', W / 2, 118);
        ctx.restore();
      }
      ctx.restore();
    }

    drawSmoke(ctx) {
      for (let s = 0; s < 2; s++) {
        const st = this.sides[s];
        const active = st.smokeUntil > this.time;
        const temp = (st.smokeVisualUntil || 0) > this.time;
        if (!active && !temp) continue;
        const alpha = active ? clamp((st.smokeUntil - this.time) * 0.8, 0, 0.5) : 0.22;
        const cx = s === 1 ? 1010 : 270;
        ctx.save();
        for (let i = 0; i < 22; i++) {
          const ox = Math.sin(i * 2.3 + this.time * 0.5) * 190 + Math.cos(i * 5.1) * 70;
          const oy = Math.cos(i * 1.7 + this.time * 0.4) * 48 - 55;
          const r = 55 + (i % 5) * 11;
          const g = ctx.createRadialGradient(cx + ox, 390 + oy, 5, cx + ox, 390 + oy, r);
          g.addColorStop(0, `rgba(150,165,200,${alpha * 0.65})`);
          g.addColorStop(1, 'rgba(90,110,150,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx + ox, 390 + oy, r, 0, Math.PI * 2); ctx.fill();
        }
        if (active) {
          ctx.font = '700 12px Rajdhani, Microsoft YaHei, sans-serif'; ctx.textAlign = 'center';
          const label = 'SMOKE SCREEN // 烟幕持续 ' + Math.ceil(st.smokeUntil - this.time) + 's';
          ctx.fillStyle = 'rgba(14,10,28,0.82)';
          ctx.fillRect(cx - 105, 445, 210, 20);
          ctx.fillStyle = 'rgba(216,196,255,0.92)';
          ctx.fillText(label, cx, 459);
        }
        ctx.restore();
      }
    }

    drawShockwaves(ctx) {
      this.shockwaves.forEach(sw => {
        const k = sw.t / sw.dur;
        ctx.save();
        ctx.globalAlpha = (1 - k) * 0.85;
        ctx.strokeStyle = sw.color; ctx.lineWidth = (1 - k) * 6 + 1;
        ctx.beginPath();
        if (sw.flat) ctx.ellipse(sw.x, sw.y, sw.r * (0.25 + k * 0.75), sw.r * (0.25 + k * 0.75) * 0.3, 0, 0, Math.PI * 2);
        else ctx.arc(sw.x, sw.y, sw.r * (0.15 + k * 0.85), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    drawUnit(ctx, u) {
      const p = this.getDrawPos(u);
      ctx.save();
      if (u.dead) {
        ctx.globalAlpha = clamp(1 - u.deathT * 1.35, 0, 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(u.dir * Math.min(1.45, u.deathT * 3.4));
        ctx.translate(-p.x, -p.y);
      }

      // 脚下光环（非卡片地台）
      ctx.save();
      ctx.globalAlpha = u.dead ? 0.25 : 0.85;
      const ringG = ctx.createRadialGradient(p.x, u.yPos + 2, 4, p.x, u.yPos + 2, 52);
      const teamC = u.side === 0 ? '10,200,185' : '255,70,85';
      ringG.addColorStop(0, `rgba(${teamC},0.34)`); ringG.addColorStop(1, `rgba(${teamC},0)`);
      ctx.fillStyle = ringG;
      ctx.beginPath(); ctx.ellipse(p.x, u.yPos + 2, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = u.dead ? 'rgba(120,120,120,.4)' : (u.side === 0 ? 'rgba(34,211,166,.65)' : 'rgba(255,70,85,.65)');
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(p.x, u.yPos + 2, 38, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      if (u.isSummon) {
        this.drawTurret(ctx, u, p);
      } else {
        const im = this.images[u.imgSrc];
        if (im && im.complete && im.naturalWidth) {
          const h = u.drawH;
          const w = h * (im.naturalWidth / im.naturalHeight);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(u.side === 0 ? 1 : -1, 1);
          ctx.drawImage(im, -w / 2, -h, w, h);
          if (u.hitFlash > 0.02 && this.whiteImages[u.imgSrc]) {
            ctx.globalAlpha = u.hitFlash * 0.85;
            ctx.drawImage(this.whiteImages[u.imgSrc], -w / 2, -h, w, h);
          }
          ctx.restore();
        } else {
          // 图片尚未加载完成时的剪影占位
          ctx.fillStyle = u.side === 0 ? '#1c4f4a' : '#52232a';
          ctx.fillRect(p.x - 22, p.y - u.drawH, 44, u.drawH - 8);
        }

        // 护盾六边形护罩
        if (!u.dead && u.shield > 0) {
          ctx.save();
          ctx.translate(p.x, p.y - u.drawH * 0.48);
          ctx.strokeStyle = 'rgba(103,232,249,0.78)'; ctx.lineWidth = 1.6;
          ctx.fillStyle = 'rgba(56,189,248,0.08)';
          ctx.beginPath();
          const r = u.drawH * 0.43;
          for (let i = 0; i < 6; i++) {
            const a = Math.PI / 3 * i + Math.PI / 6;
            const xx = Math.cos(a) * r * 0.78, yy = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        // 技能增益/削弱色晕
        if (!u.dead && (u.buffGlow > 0.02 || u.debuffGlow > 0.02)) {
          ctx.save();
          ctx.globalAlpha = Math.max(u.buffGlow, u.debuffGlow) * 0.45;
          ctx.strokeStyle = u.buffGlow >= u.debuffGlow ? '#5ef2df' : '#b388ff';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(p.x, u.yPos - u.drawH * 0.4, 42, u.drawH * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        // Sacy 集火标记框
        if (!u.dead && u.markedUntil > this.time) {
          ctx.save();
          const pulse = 1 + Math.sin(this.time * 10) * 0.08;
          ctx.translate(p.x, p.y - u.drawH * 0.55);
          ctx.scale(pulse, pulse);
          ctx.strokeStyle = '#ffcf40'; ctx.lineWidth = 2.2;
          const bw = 40, bh = 44;
          [[-bw, -bh], [bw, -bh], [-bw, bh], [bw, bh]].forEach(([sx, sy]) => {
            ctx.beginPath();
            ctx.moveTo(sx, sy - Math.sign(sy) * 14); ctx.lineTo(sx, sy); ctx.lineTo(sx - Math.sign(sx) * 14, sy);
            ctx.stroke();
          });
          ctx.restore();
        }
        // 眩晕星星
        if (!u.dead && u.stunUntil > this.time) {
          for (let i = 0; i < 3; i++) {
            const a = this.time * 6 + i * (Math.PI * 2 / 3);
            ctx.fillStyle = '#ffcf40';
            ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('★', p.x + Math.cos(a) * 24, p.y - u.drawH - 22 + Math.sin(a) * 6);
          }
        }
      }

      ctx.restore();

      if (!u.dead) this.drawUnitHud(ctx, u, p);
    }

    drawTurret(ctx, u, p) {
      ctx.save();
      ctx.translate(p.x, u.yPos);
      if (u.hitFlash > 0) { ctx.globalAlpha = 0.7; }
      // 底座
      ctx.fillStyle = '#162235';
      ctx.strokeStyle = u.side === 0 ? '#38f2ff' : '#ff6b78';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-20, -16); ctx.lineTo(20, -16); ctx.lineTo(28, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 机身
      ctx.fillStyle = '#25334a';
      ctx.fillRect(-18, -44, 36, 28);
      // 炮管
      const aimX = u.dir * 38 - u.recoil * u.dir;
      ctx.fillStyle = '#38f2ff';
      ctx.fillRect(u.dir === 1 ? 10 : -34, -40, 24, 7);
      ctx.fillRect(-8, -52, 16, 6);
      ctx.fillStyle = u.side === 0 ? '#5ef2df' : '#ff4655';
      ctx.beginPath(); ctx.arc(0, -30, 6, 0, Math.PI * 2); ctx.fill();
      void aimX;
      ctx.restore();
    }

    drawUnitHud(ctx, u, p) {
      // 头顶血条 + 护盾条
      const bw = u.isSummon ? 48 : 66, bh = 6;
      const bx = p.x - bw / 2, by = p.y - u.drawH - 14;
      ctx.save();
      ctx.fillStyle = 'rgba(5,8,14,0.85)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      const ratio = clamp(u.hp / u.maxHp, 0, 1);
      ctx.fillStyle = u.side === 0 ? '#1ee3b5' : '#ff4655';
      ctx.fillRect(bx, by, bw * ratio, bh);
      if (u.shield > 0) {
        const sr = clamp(u.shield / u.maxHp, 0, 0.65);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(bx, by - 4, bw * sr, 3);
      }
      // 星级小标
      if (!u.isSummon) {
        ctx.font = '700 9px sans-serif'; ctx.textAlign = 'right';
        ctx.fillStyle = '#ffcf40';
        ctx.fillText('★'.repeat(u.level), bx - 4, by + 7);
      }

      // 脚下窄名牌（细条而非卡片）
      if (!u.isSummon) {
        const nw = 84, nh = 23, nx = p.x - nw / 2, ny = u.yPos + 9;
        ctx.fillStyle = 'rgba(8,12,20,0.88)';
        ctx.beginPath(); ctx.moveTo(nx + 5, ny); ctx.lineTo(nx + nw, ny); ctx.lineTo(nx + nw - 5, ny + nh); ctx.lineTo(nx, ny + nh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = DATA.ROLES[u.role].color;
        ctx.fillRect(nx + 3, ny, 2, nh);
        ctx.font = '600 10px Rajdhani, Microsoft YaHei, sans-serif';
        ctx.fillStyle = '#ece8e1'; ctx.textAlign = 'left';
        ctx.fillText(u.name.slice(0, 9), nx + 8, ny + 11);
        ctx.font = '700 11px Rajdhani, sans-serif';
        ctx.fillStyle = '#ff9aa3';
        ctx.fillText('⚔' + u.atk, nx + 8, ny + 21);
        ctx.fillStyle = '#7ff7e7';
        ctx.fillText('♥' + Math.ceil(u.hp), nx + 46, ny + 21);
      }
      ctx.restore();
    }

    drawProjectiles(ctx) {
      this.projectiles.forEach(p => {
        ctx.save();
        const tailT = Math.max(0, p.t - 0.035) / p.dur;
        const k0 = clamp(tailT, 0, 1);
        let tx = p.target && !p.target.dead ? p.target.x : p.tx;
        let ty = p.target && !p.target.dead ? p.target.yPos - p.target.drawH * 0.48 : p.ty;
        if (p.miss) { tx = p.missX; ty = p.missY; }
        const x0 = p.sx + (tx - p.sx) * k0;
        const y0 = p.sy + (ty - p.sy) * k0 - Math.sin(k0 * Math.PI) * p.arc;
        const grad = ctx.createLinearGradient(x0, y0, p.cx, p.cy);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, p.miss ? 'rgba(167,139,250,0.7)' : p.color);
        ctx.strokeStyle = grad; ctx.lineWidth = p.heavy ? 5 : 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(p.cx, p.cy); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.cx, p.cy, p.heavy ? 3.6 : 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    drawParticles(ctx) {
      this.particles.forEach(pt => {
        const k = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = k;
        if (pt.kind === 'flash') {
          ctx.translate(pt.x, pt.y);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const r = i % 2 === 0 ? pt.size * k : pt.size * 0.35 * k;
            const xx = Math.cos(a) * r * (i % 2 === 0 && Math.cos(a) > 0 ? 1.3 : 1);
            const yy = Math.sin(a) * r * 0.7;
            if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
          }
          ctx.closePath(); ctx.fill();
        } else if (pt.kind === 'line') {
          ctx.strokeStyle = pt.color; ctx.lineWidth = pt.size * 0.7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - pt.vx * 0.03, pt.y - pt.vy * 0.03); ctx.stroke();
        } else if (pt.kind === 'beam') {
          ctx.strokeStyle = pt.color; ctx.lineWidth = pt.size * k;
          ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x2, pt.y2); ctx.stroke();
        } else if (pt.kind === 'shard') {
          ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot + (1 - k) * (pt.spin || 3));
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.moveTo(0, -pt.size); ctx.lineTo(pt.size * 0.55, 0); ctx.lineTo(0, pt.size); ctx.lineTo(-pt.size * 0.4, 0); ctx.closePath(); ctx.fill();
        } else if (pt.kind === 'plus') {
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x - pt.size / 2, pt.y - 1.5, pt.size, 3);
          ctx.fillRect(pt.x - 1.5, pt.y - pt.size / 2, 3, pt.size);
        } else if (pt.kind === 'chev') {
          ctx.strokeStyle = pt.color; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(pt.x - 7, pt.y + 4); ctx.lineTo(pt.x, pt.y - 4); ctx.lineTo(pt.x + 7, pt.y + 4); ctx.stroke();
        } else if (pt.kind === 'orb') {
          const prog = 1 - k;
          const xx = pt.sx + (pt.tx - pt.sx) * prog, yy = pt.sy + (pt.ty - pt.sy) * prog - Math.sin(prog * Math.PI) * 50;
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.arc(xx, yy, pt.size * k, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
    }

    drawFloatTexts(ctx) {
      this.floatTexts.forEach(ft => {
        const a = clamp(ft.life / ft.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = Math.min(1, a * 1.5);
        ctx.font = `800 ${ft.size}px Rajdhani, Microsoft YaHei, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(5,8,14,0.9)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
    }

    drawSkillToasts(ctx) {
      this.skillToasts.forEach(t => {
        const a = clamp(t.life / 0.35, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        if (t.center) {
          ctx.font = '700 26px Microsoft YaHei, sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
          ctx.strokeText(t.title, t.x, t.y);
          ctx.fillStyle = t.color; ctx.fillText(t.title, t.x, t.y);
          ctx.restore(); return;
        }
        ctx.font = '700 12px Microsoft YaHei, sans-serif';
        const txt = t.title + (t.sub ? ' · ' + t.sub : '');
        const w = ctx.measureText(txt).width + 18;
        ctx.fillStyle = 'rgba(8,12,20,0.86)';
        ctx.fillRect(t.x - w / 2, t.y - 15, w, 21);
        ctx.fillStyle = t.color; ctx.fillRect(t.x - w / 2, t.y - 15, 3, 21);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ece8e1';
        ctx.fillText(txt, t.x + 2, t.y);
        ctx.restore();
      });
    }

    // ================= 枪皮风击杀终结特效 =================
    layoutFinishers() {
      // 按击杀方在首发中的站位排序分配下方导播位，保证互不遮挡
      const list = this.finishers.slice().sort((a, b) => a.slotIdx - b.slotIdx);
      const n = list.length;
      list.forEach((f, i) => {
        if (n <= 3) {
          const xs = n === 1 ? [640] : (n === 2 ? [350, 930] : [225, 640, 1055]);
          f.bannerX = xs[i]; f.bannerY = 580;
        } else {
          const topCount = n === 4 ? 2 : 3;
          if (i < topCount) {
            f.bannerX = topCount === 2 ? (i === 0 ? 330 : 950) : (i === 0 ? 250 : (i === 1 ? 640 : 1030));
            f.bannerY = 532;
          } else {
            const bi = i - topCount, bottomCount = n - topCount;
            const xs = bottomCount === 1 ? [640] : (bottomCount === 2 ? [350, 930] : [225, 640, 1055]);
            f.bannerX = xs[bi]; f.bannerY = 588;
          }
        }
      });
    }

    drawFinisherGround(ctx, f) {
      const s = f.skin, t = f.t, lifeK = clamp(1 - Math.max(0, t - (f.dur - 0.4)) / 0.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = lifeK;
      ctx.translate(f.x, f.groundY - 2);
      // 透视压扁到舞台地面
      ctx.scale(1, 0.3);
      const grow = clamp(t / 0.22, 0, 1);
      const ease = 1 - Math.pow(1 - grow, 3);

      // 外圈光环与光束
      const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 175 * ease);
      rg.addColorStop(0, s.c1 + '55'); rg.addColorStop(0.6, s.c1 + '22'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 175 * ease, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = s.c1; ctx.lineWidth = 6 / 0.3 * 0.3;
      ctx.lineWidth = 3;
      ctx.save(); ctx.rotate(t * 0.9);
      ctx.beginPath(); ctx.arc(0, 0, 118 * ease, 0, Math.PI * 1.65); ctx.stroke();
      ctx.strokeStyle = s.c2;
      ctx.beginPath(); ctx.arc(0, 0, 96 * ease, Math.PI * 1.1, Math.PI * 2.85); ctx.stroke();

      // 中心徽章与不同枪皮母题
      ctx.rotate(-t * 1.8);
      if (s.motif === 'dark') {
        ctx.fillStyle = s.c1;
        for (let i = 0; i < 8; i++) {
          ctx.save(); ctx.rotate((i * Math.PI) / 4 + t * 0.5);
          ctx.beginPath(); ctx.moveTo(32, -10); ctx.lineTo(140 * ease, 0); ctx.lineTo(32, 10); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      } else if (s.motif === 'hex') {
        ctx.strokeStyle = s.c2; ctx.lineWidth = 3;
        for (let r = 36; r <= 100; r += 32) {
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3 + t;
            if (i === 0) ctx.moveTo(Math.cos(a) * r * ease, Math.sin(a) * r * ease);
            else ctx.lineTo(Math.cos(a) * r * ease, Math.sin(a) * r * ease);
          }
          ctx.closePath(); ctx.stroke();
        }
      } else if (s.motif === 'chevron') {
        ctx.strokeStyle = s.c1; ctx.lineWidth = 7;
        for (let i = 0; i < 3; i++) {
          const rr = (35 + i * 28) * ease;
          ctx.beginPath(); ctx.moveTo(-rr, -rr * 0.4); ctx.lineTo(0, rr * 0.7); ctx.lineTo(rr, -rr * 0.4); ctx.stroke();
        }
      } else if (s.motif === 'flame') {
        for (let i = 0; i < 12; i++) {
          ctx.save(); ctx.rotate(i * Math.PI / 6 - t);
          const len = (80 + Math.sin(t * 18 + i) * 30) * ease;
          const fg = ctx.createLinearGradient(20, 0, len, 0);
          fg.addColorStop(0, s.c2); fg.addColorStop(1, s.c1);
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.moveTo(20, -14); ctx.quadraticCurveTo(len * 0.7, -18, len, 0); ctx.quadraticCurveTo(len * 0.6, 18, 20, 14); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      } else if (s.motif === 'glitch') {
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = i % 2 ? s.c1 : s.c2;
          const a = i * 1.7 + t * 3;
          const rr = (20 + ((i * 19 + Math.floor(t * 30) * 7) % 110)) * ease;
          ctx.fillRect(Math.cos(a) * rr - 12, Math.sin(a) * rr - 6, 24, 12);
        }
      }
      // 中心棱形
      ctx.fillStyle = s.c1;
      ctx.beginPath(); ctx.moveTo(0, -34 * ease); ctx.lineTo(26 * ease, 0); ctx.lineTo(0, 34 * ease); ctx.lineTo(-26 * ease, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(0, -16 * ease); ctx.lineTo(12 * ease, 0); ctx.lineTo(0, 16 * ease); ctx.lineTo(-12 * ease, 0); ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.restore();

      // 地面向上喷发的竖向能量光柱（前 0.45s）
      if (t < 0.45) {
        ctx.save();
        const k = 1 - t / 0.45;
        const lg = ctx.createLinearGradient(f.x, f.groundY, f.x, f.groundY - 220);
        lg.addColorStop(0, s.c1 + Math.floor(150 * k).toString(16).padStart(2, '0'));
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lg;
        const bw = 36 * k + 6;
        ctx.beginPath(); ctx.moveTo(f.x - bw, f.groundY); ctx.lineTo(f.x - bw * 0.25, f.groundY - 220 * k); ctx.lineTo(f.x + bw * 0.25, f.groundY - 220 * k); ctx.lineTo(f.x + bw, f.groundY); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    drawFinisherBanner(ctx, f) {
      const s = f.skin, t = f.t;
      const enter = clamp(t / 0.18, 0, 1);
      const exit = clamp((f.dur - t) / 0.32, 0, 1);
      const alpha = Math.min(enter, exit);
      const pop = t < 0.24 ? (0.4 + 0.6 * (1 - Math.pow(1 - t / 0.24, 3))) * (1 + Math.sin((t / 0.24) * Math.PI) * 0.12) : 1;

      const multiLabels = ['', '', '双杀 DOUBLE KILL', '三杀 TRIPLE KILL', '四杀 QUADRA KILL', 'ACE 五杀超凡'];
      const mText = f.multi >= 2 ? (multiLabels[Math.min(f.multi, 5)] || 'ACE') : '';
      const bx = f.bannerX || f.x, by = f.bannerY || 576;

      ctx.save();
      // 从击杀者脚下法阵连到其专属下方横幅的导光索（明确归属关系）
      ctx.globalAlpha = alpha * 0.45;
      ctx.strokeStyle = s.c1; ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(f.x, f.groundY + 6); ctx.lineTo(f.x, Math.min(by - 24, f.groundY + 44)); ctx.lineTo(bx, by - 23); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = alpha;

      // 横幅位于击杀者下方导播区，避开角色本体立绘
      ctx.translate(bx, by);
      ctx.scale(pop * 0.86, pop * 0.86);

      const bw = 154, bh = 50;
      // 左右掠翼（类似无畏契约枪皮击杀横幅的锋利双翼）
      const wingGrad = ctx.createLinearGradient(-bw, 0, bw, 0);
      wingGrad.addColorStop(0, s.c1); wingGrad.addColorStop(0.5, s.c2); wingGrad.addColorStop(1, s.c1);
      ctx.fillStyle = wingGrad;
      // 左翼多层刀片
      ctx.beginPath(); ctx.moveTo(-26, -bh / 2); ctx.lineTo(-bw, -bh / 2 + 4); ctx.lineTo(-bw + 36, 2); ctx.lineTo(-bw - 8, bh / 2 - 6); ctx.lineTo(-26, bh / 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26, -bh / 2); ctx.lineTo(bw, -bh / 2 + 4); ctx.lineTo(bw - 36, 2); ctx.lineTo(bw + 8, bh / 2 - 6); ctx.lineTo(26, bh / 2); ctx.closePath(); ctx.fill();

      ctx.fillStyle = s.dark;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.88, -bh / 2 + 9); ctx.lineTo(-bw * 0.68, -2); ctx.lineTo(-bw * 0.86, bh / 2 - 12);
      ctx.lineTo(-42, bh / 2 - 4); ctx.lineTo(-42, -bh / 2 + 4); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bw * 0.88, -bh / 2 + 9); ctx.lineTo(bw * 0.68, -2); ctx.lineTo(bw * 0.86, bh / 2 - 12);
      ctx.lineTo(42, bh / 2 - 4); ctx.lineTo(42, -bh / 2 + 4); ctx.closePath(); ctx.fill();

      // 中央深色核心板与金属边框
      ctx.fillStyle = 'rgba(10,12,20,0.94)';
      ctx.strokeStyle = s.c2; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-116, -bh / 2); ctx.lineTo(116, -bh / 2); ctx.lineTo(128, 0); ctx.lineTo(116, bh / 2); ctx.lineTo(-116, bh / 2); ctx.lineTo(-128, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

      // 顶部贯穿亮线与两侧连杀菱片
      ctx.fillStyle = s.c1; ctx.fillRect(-110, -bh / 2 + 4, 220, 2.5);
      for (let i = 0; i < Math.min(f.multi, 5); i++) {
        const xx = (i - (Math.min(f.multi, 5) - 1) / 2) * 14;
        ctx.save(); ctx.translate(xx, -bh / 2 - 9); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = i === f.multi - 1 ? '#ffffff' : s.c2;
        ctx.fillRect(-4, -4, 8, 8); ctx.restore();
      }

      // 中央武器风棱形徽章 + 极简步枪剪影
      ctx.save();
      ctx.translate(-92, 0);
      ctx.fillStyle = s.c1;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(17, 0); ctx.lineTo(0, 18); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0b0e16';
      ctx.fillRect(-10, -3, 20, 4); ctx.fillRect(-5, 1, 5, 6); ctx.fillRect(4, -6, 6, 3);
      ctx.restore();

      // 文字：击杀者 + 枪皮名 + 连杀
      ctx.textAlign = 'left';
      ctx.font = '700 10px Rajdhani, sans-serif';
      ctx.fillStyle = s.c1;
      ctx.fillText(s.en + ' // KILL BANNER', -68, -10);
      ctx.font = '700 15px Rajdhani, Microsoft YaHei, sans-serif';
      ctx.fillStyle = '#ffffff';
      const mainTxt = f.multi >= 2 ? mText : ('击杀 · ' + f.victimName);
      ctx.fillText(mainTxt.slice(0, 14), -68, 12);

      // 右侧击杀数与击杀者名字
      ctx.textAlign = 'right';
      ctx.font = '700 22px Rajdhani, sans-serif';
      ctx.fillStyle = s.c2;
      ctx.fillText('×' + f.multi, 108, 11);
      ctx.font = '600 10px Rajdhani, Microsoft YaHei, sans-serif';
      ctx.fillStyle = s.c1;
      const killerUnit = this.units.find(u => u.uid === f.killerUid);
      ctx.fillText((killerUnit ? killerUnit.name : 'KILLER').slice(0, 10), 108, -10);

      // 全息故障皮肤额外横向错位色条
      if (s.motif === 'glitch') {
        for (let i = 0; i < 4; i++) {
          const gy = -24 + ((Math.floor(t * 40) * 13 + i * 17) % 48);
          ctx.fillStyle = i % 2 ? s.c2 : s.c1;
          ctx.globalAlpha = alpha * 0.55;
          ctx.fillRect(-bw + ((Math.floor(t * 25) * 31 + i * 50) % 120), gy, 50 + i * 14, 3);
        }
      }

      ctx.restore();
    }

    drawRadar(ctx) {
      // 左上角战术雷达
      ctx.save();
      const x = 20, y = 18, rw = 138, rh = 96;
      ctx.fillStyle = 'rgba(7,11,19,0.82)'; ctx.fillRect(x, y, rw, rh);
      ctx.strokeStyle = 'rgba(236,232,225,0.18)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, rw, rh);
      ctx.font = '700 9px Rajdhani, sans-serif'; ctx.fillStyle = '#8d98ab'; ctx.textAlign = 'left';
      ctx.fillText('TAC MAP // LIVE RADAR', x + 7, y + 12);
      // 地图线路示意
      ctx.strokeStyle = 'rgba(236,232,225,0.09)';
      ctx.strokeRect(x + 14, y + 24, 42, 26); ctx.strokeRect(x + 82, y + 24, 40, 26); ctx.strokeRect(x + 42, y + 56, 52, 24);
      ctx.font = '700 9px Rajdhani, sans-serif'; ctx.fillStyle = 'rgba(236,232,225,0.22)';
      ctx.fillText('B', x + 29, y + 41); ctx.fillText('A', x + 97, y + 41);
      this.units.forEach(u => {
        if (u.dead) return;
        const nx = x + 14 + (u.x / W) * (rw - 28);
        const ny = y + 24 + ((u.yPos - 340) / 120) * (rh - 36);
        ctx.fillStyle = u.side === 0 ? '#2bf5ea' : '#ff4655';
        ctx.beginPath(); ctx.arc(clamp(nx, x + 5, x + rw - 5), clamp(ny, y + 18, y + rh - 4), 2.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    drawKillFeed(ctx) {
      ctx.save();
      ctx.textAlign = 'left';
      this.killFeed.forEach((kf, i) => {
        const a = clamp((6 - kf.t) / 0.6, 0, 1);
        ctx.globalAlpha = a;
        const y = 18 + i * 27, w = 246, x = W - w - 18;
        ctx.fillStyle = kf.kSide === 0 ? 'rgba(10,60,58,0.85)' : 'rgba(80,20,28,0.85)';
        ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 10, y + 23); ctx.lineTo(x, y + 23); ctx.closePath(); ctx.fill();
        ctx.fillStyle = kf.kSide === 0 ? '#2bf5ea' : '#ff4655';
        ctx.fillRect(x + 2, y, 3, 23);
        ctx.font = '700 12px Rajdhani, Microsoft YaHei, sans-serif';
        ctx.fillStyle = kf.kColor; ctx.fillText(kf.kName.slice(0, 9), x + 12, y + 16);
        // 小步枪图标
        ctx.fillStyle = '#ece8e1';
        ctx.fillRect(x + 104, y + 9, 22, 3); ctx.fillRect(x + 109, y + 12, 5, 5);
        // 准星击杀标记
        ctx.strokeStyle = '#ff4655'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(x + 142, y + 11.5, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = kf.vColor;
        ctx.fillText(kf.vName.slice(0, 9), x + 156, y + 16);
      });
      ctx.restore();
    }
  }

  global.VCTBattle = { Engine };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.VCTBattle;
})(typeof window !== 'undefined' ? window : globalThis);
