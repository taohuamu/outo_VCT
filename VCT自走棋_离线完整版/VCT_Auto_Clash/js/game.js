/* VCT AUTO CHESS — 六阶段解锁、0★/2★/3★ 升星、升星提前解锁槽位、经济与对手生成 */
(function (global) {
  'use strict';

  const D = global.VCT_DATA;
  const SAVE_KEY = 'vct_auto_clash_save_v1';

  function randPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { return arr.slice().sort(() => Math.random() - 0.5); }

  class GameState {
    constructor() {
      this.mode = 'campaign';
      this.round = 1;
      this.gold = 10;
      this.life = 10;
      this.maxLife = 10;
      this.trophies = 0;
      this.targetTrophies = 10;
      this.streak = 0;
      this.team = [];
      this.bench = [];
      this.shop = [];
      this.bonusOffers = []; // 升星触发的商店右侧 2 个下一阶段提前解锁槽位
      this.itemShop = [];
      this.opponent = null;
      this.selectedUid = null;
      this.inspect = null;
      this.itemTargeting = null;
      this.lockedAll = false;
      this.logs = [];
      this.stats = { merges: 0, buys: 0, starUps: 0, kills: 0, damage: 0, wins: 0, losses: 0, draws: 0 };
      this._uidSeq = 1;
    }

    nextUid() { return 'u' + (this._uidSeq++) + '_' + Math.floor(Math.random() * 1e5).toString(36); }

    // 每经过 3 个回合解锁下一等级：R1-3=T1 ... R16+=T6
    maxShopTier() {
      return this.mode === 'sandbox' ? 6 : Math.min(6, Math.floor((this.round - 1) / 3) + 1);
    }
    nextShopTier() { return Math.min(6, this.maxShopTier() + 1); }

    sellPrice(u) { return 2 + (u.star === 3 ? 2 : (u.star === 2 ? 1 : 0)); }

    log(text, cls = '') {
      this.logs.unshift({ text, cls });
      if (this.logs.length > 8) this.logs.pop();
    }

    /** 0星0级起步；每次升级攻血各+1；0星3级→2星0级；2星4级→3星（满级） */
    makeUnit(playerId, star = 0, subLv = 0) {
      const def = D.getPlayer(playerId);
      star = star === 2 || star === 3 ? star : 0;
      subLv = Math.max(0, Math.min(star === 2 ? 3 : 2, subLv));
      const upsBefore = (star === 2 ? 3 : (star === 3 ? 7 : 0)) + subLv;
      return {
        uid: this.nextUid(), id: playerId,
        star, subLv,
        level: star === 3 ? 3 : (star === 2 ? 2 : 1), // 技能档位索引：0星→1，2星→2，3星→3
        atk: def.atk + upsBefore, hp: def.hp + upsBefore,
        item: null, gearIds: [],
        bonusHaste: 0, skillBoost: 0, startShield: 0,
        tempAtk: 0, tempHp: 0, tempHaste: 0, tempShield: 0
      };
    }

    unitLabel(u) {
      if (u.star === 3) return '3★满级';
      return (u.star === 2 ? '2★' : '0★') + '·Lv' + (u.subLv || 0);
    }

    /** 一次升级：攻+1 血+1；达到阈值则升星并强化技能、触发右侧额外槽位 */
    applyOneLevel(u, absorbedSrc) {
      if (u.star === 3) return { ok: false, starUp: false, reason: '3星已满级，无法再升级。' };
      u.atk += 1;
      u.hp += 1;
      u.subLv = (u.subLv || 0) + 1;
      let starUp = false;
      if (u.star === 0 && u.subLv >= 3) {
        u.star = 2; u.subLv = 0; u.level = 2; starUp = true;
      } else if (u.star === 2 && u.subLv >= 4) {
        u.star = 3; u.subLv = 0; u.level = 3; starUp = true;
      }
      if (absorbedSrc) this.absorbGear(u, absorbedSrc);
      if (starUp) {
        this.stats.starUps = (this.stats.starUps || 0) + 1;
        this.grantBonusNextTierOffers();
      }
      return { ok: true, starUp, star: u.star, subLv: u.subLv };
    }

    absorbGear(tgt, src) {
      tgt.bonusHaste = (tgt.bonusHaste || 0) + (src.bonusHaste || 0);
      tgt.skillBoost = (tgt.skillBoost || 0) + (src.skillBoost || 0);
      tgt.startShield = Math.max(tgt.startShield || 0, src.startShield || 0);
      tgt.tempAtk = (tgt.tempAtk || 0) + (src.tempAtk || 0);
      tgt.tempHp = (tgt.tempHp || 0) + (src.tempHp || 0);
      tgt.tempHaste = (tgt.tempHaste || 0) + (src.tempHaste || 0);
      tgt.tempShield = (tgt.tempShield || 0) + (src.tempShield || 0);
      tgt.gearIds = Array.from(new Set([...(tgt.gearIds || []), ...(src.gearIds || [])]));
      tgt.item = src.item || tgt.item || null;
    }

    clearTempBuffs() {
      [...this.team, ...this.bench].forEach(u => {
        u.tempAtk = 0; u.tempHp = 0; u.tempHaste = 0; u.tempShield = 0;
      });
    }

    // ================= 开局 =================
    newRun(mode = 'campaign') {
      this.mode = mode;
      this.round = 1;
      this.life = 10;
      this.maxLife = 10;
      this.trophies = 0;
      this.streak = 0;
      this.team = [];
      this.bench = [];
      this.bonusOffers = [];
      this.selectedUid = null;
      this.inspect = null;
      this.itemTargeting = null;
      this.lockedAll = false;
      this.logs = [];
      this.stats = { merges: 0, buys: 0, starUps: 0, kills: 0, damage: 0, wins: 0, losses: 0, draws: 0 };

      this.rollAllShop(true);
      this.gold = mode === 'sandbox' ? 35 : 10;

      // 首阶段 T1 随机给予 3 名起手选手（不强行凑体系）
      const starterPool = D.PLAYERS.filter(p => p.tier === 1).map(p => p.id);
      shuffle(starterPool).slice(0, 3).forEach(pid => this.team.push(this.makeUnit(pid, 0, 0)));
      if (this.team.length) {
        this.selectedUid = this.team[0].uid;
        this.inspect = { kind: 'unit', uid: this.team[0].uid, zone: 'team', idx: 0 };
      }
      this.opponent = this.generateOpponent(this.round);
      this.log(mode === 'sandbox'
        ? '表演赛开始：全 6 阶段 60 人解锁，每回合 35 点券！'
        : '巡回赛开始：每 3 回合解锁下一阶段，越靠后选手技能越强；升星可在右侧提前解锁下一阶段！', 'good');
      this.save();
    }

    // ================= 商店 =================
    rollUnitOffer(maxT, exactTier) {
      const pool = exactTier
        ? D.PLAYERS.filter(p => p.tier === exactTier)
        : D.PLAYERS.filter(p => p.tier <= maxT);
      if (!pool.length) return D.PLAYERS[0].id;
      const weights = pool.map(p => exactTier ? 1.0 : (p.tier === maxT ? 2.2 : 1.0));
      let total = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * total;
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) return pool[i].id;
      }
      return pool[0].id;
    }

    rollItemOffer() {
      const pool = D.ITEMS.filter(it => !it.minRound || this.mode === 'sandbox' || this.round >= it.minRound);
      return randPick(pool).id;
    }

    /** 升星奖励：右侧出现 2 名下一阶段选手；已冰冻的保留，其余刷新时消失 */
    grantBonusNextTierOffers() {
      const nextT = this.nextShopTier();
      const prev = this.bonusOffers || [];
      const usedIds = new Set();
      this.bonusOffers = Array.from({ length: 2 }, (_, i) => {
        const old = prev[i];
        if (old && old.locked && !old.sold) {
          usedIds.add(old.playerId);
          return old;
        }
        let pid = this.rollUnitOffer(0, nextT);
        let guard = 0;
        while (usedIds.has(pid) && guard++ < 30) pid = this.rollUnitOffer(0, nextT);
        usedIds.add(pid);
        return { offerUid: this.nextUid(), playerId: pid, sold: false, locked: false, bonusTier: nextT };
      });
      this.log(`⭐ 升星触发：商店右侧提前出现 2 名下一阶段 <b>T${nextT}</b> 选手！`, 'gold');
    }

    /** 刷新/进入下回合时结算升星额外槽位：未冰冻消失；已冰冻占用一个原商店槽位 */
    promoteBonusOffers() {
      const remain = [];
      for (const b of (this.bonusOffers || [])) {
        if (b.sold || !b.locked) continue;
        const idx = this.shop.findIndex(s => !s.locked && !s.sold);
        if (idx >= 0) {
          this.shop[idx] = { offerUid: b.offerUid, playerId: b.playerId, sold: false, locked: true, promotedFromBonus: true };
        } else {
          remain.push(b); // 5 个原栏位全锁时暂留在右侧
        }
      }
      this.bonusOffers = remain;
    }

    rollAllShop(initial = false) {
      const prevShop = initial ? [] : this.shop;
      const idCounts = {};
      this.shop = Array.from({ length: D.SHOP_SIZE }, (_, i) => {
        if (!initial && prevShop[i] && prevShop[i].locked && !prevShop[i].sold) {
          idCounts[prevShop[i].playerId] = (idCounts[prevShop[i].playerId] || 0) + 1;
          return prevShop[i];
        }
        let pid = this.rollUnitOffer(this.maxShopTier(), false);
        let guard = 0;
        while ((idCounts[pid] || 0) >= 2 && guard++ < 20) pid = this.rollUnitOffer(this.maxShopTier(), false);
        idCounts[pid] = (idCounts[pid] || 0) + 1;
        return { offerUid: this.nextUid(), playerId: pid, sold: false, locked: false };
      });
      const prevItems = initial ? [] : this.itemShop;
      const chosenIds = new Set();
      this.itemShop = Array.from({ length: D.ITEM_SHOP_SIZE }, (_, i) => {
        if (!initial && prevItems[i] && prevItems[i].locked && !prevItems[i].sold) {
          chosenIds.add(prevItems[i].itemId);
          return prevItems[i];
        }
        let iid = this.rollItemOffer();
        let guard = 0;
        while (chosenIds.has(iid) && guard++ < 20) iid = this.rollItemOffer();
        chosenIds.add(iid);
        return { offerUid: this.nextUid(), itemId: iid, sold: false, locked: false };
      });
    }

    reroll() {
      if (this.gold < 1) return { ok: false, reason: '点券不足，刷新需要 1 点券。' };
      this.gold -= 1;
      this.promoteBonusOffers(); // 未冰冻的升星额外槽位直接消失，已冰冻的占位进原商店
      this.rollAllShop(false);
      return { ok: true };
    }

    toggleSlotLock(kind, idx) {
      const arr = kind === 'bonus' ? this.bonusOffers : (kind === 'item' ? this.itemShop : this.shop);
      const s = arr[idx];
      if (!s || s.sold) return;
      s.locked = !s.locked;
    }

    toggleLockAll() {
      const all = [...this.shop, ...this.itemShop, ...this.bonusOffers].filter(s => !s.sold);
      const allLocked = all.every(s => s.locked);
      all.forEach(s => { s.locked = !allLocked; });
      this.lockedAll = !allLocked;
    }

    // ================= 购买与升级 =================
    findOwnedNotMax(id) {
      const list = [...this.team.map((u, i) => ({ u, zone: 'team', idx: i })), ...this.bench.map((u, i) => ({ u, zone: 'bench', idx: i }))];
      return list.filter(x => x.u.id === id && x.u.star < 3).sort((a, b) => (a.u.star * 10 + a.u.subLv) - (b.u.star * 10 + b.u.subLv))[0] || null;
    }

    buyOffer(offerIdx, targetInfo, fromBonus = false) {
      const arr = fromBonus ? this.bonusOffers : this.shop;
      const slot = arr[offerIdx];
      if (!slot || slot.sold) return { ok: false, reason: '该栏位已经签约。' };
      if (this.gold < 3) return { ok: false, reason: '点券不足！签约选手需要 3 点券。' };
      const def = D.getPlayer(slot.playerId);

      // 已有同名未满星 -> 直接升 1 级（0星0级→0星1级→0星2级→2星0级→…→3星）
      const same = this.findOwnedNotMax(def.id);
      if (same) {
        this.gold -= 3;
        slot.sold = true;
        this.stats.buys++;
        const res = this.applyOneLevel(same.u);
        this.selectedUid = same.u.uid;
        this.inspect = { kind: 'unit', uid: same.u.uid, zone: same.zone, idx: same.idx };
        this.log(`签约 <b>${def.name}</b> 升级至 <b>${this.unitLabel(same.u)}</b>（攻+1 血+1${res.starUp ? '，升星强化技能！' : ''}）。`, res.starUp ? 'gold' : 'good');
        this.save();
        return Object.assign({ ok: true, leveled: true, zone: same.zone, idx: same.idx, uid: same.u.uid }, res);
      }

      if (this.team.length >= D.TEAM_MAX && this.bench.length >= D.BENCH_MAX) {
        return { ok: false, reason: '首发与替补席已满！请先出售或升级选手。' };
      }
      const u = this.makeUnit(def.id, 0, 0);
      this.gold -= 3;
      slot.sold = true;
      let zone = 'team';
      if (targetInfo && targetInfo.zone) {
        zone = targetInfo.zone;
        if (zone === 'team' && this.team.length >= D.TEAM_MAX) zone = 'bench';
        if (zone === 'bench' && this.bench.length >= D.BENCH_MAX) zone = this.team.length < D.TEAM_MAX ? 'team' : 'bench';
      } else {
        zone = this.team.length < D.TEAM_MAX ? 'team' : 'bench';
      }
      this[zone].push(u);
      const idx = this[zone].length - 1;
      this.stats.buys++;
      this.selectedUid = u.uid;
      this.inspect = { kind: 'unit', uid: u.uid, zone, idx };
      this.log(`花费 3 点券签约 <b>${def.name}</b>（0★·Lv0）${zone === 'team' ? '并直接上阵' : '至替补席'}。`, 'good');
      this.save();
      return { ok: true, leveled: false, zone, idx, uid: u.uid };
    }

    /** 拖拽同名单位：吸收一份，目标升 1 级（攻+1 血+1，满足阈值升星） */
    moveOrMerge(srcZone, srcIdx, dstZone, dstIdx) {
      const srcArr = this[srcZone], dstArr = this[dstZone];
      if (!srcArr || !dstArr || !srcArr[srcIdx]) return { type: 'invalid' };
      if (srcZone === dstZone && srcIdx === dstIdx) return { type: 'noop' };
      const moving = srcArr[srcIdx], target = dstArr[dstIdx];

      if (target) {
        if (moving.id === target.id && target.star < 3) {
          srcArr.splice(srcIdx, 1);
          const realIdx = dstArr.indexOf(target);
          const res = this.applyOneLevel(target, moving);
          this.stats.merges++;
          this.selectedUid = target.uid;
          this.inspect = { kind: 'unit', uid: target.uid, zone: dstZone, idx: realIdx };
          this.log(`<b>${D.getPlayer(target.id).name}</b> 吸收同名选手至 <b>${this.unitLabel(target)}</b>${res.starUp ? '，升星强化技能！' : ''}`, res.starUp ? 'gold' : 'good');
          this.save();
          return { type: res.starUp ? 'starUp' : 'merge', zone: dstZone, idx: realIdx, uid: target.uid, starUp: res.starUp };
        }
        srcArr[srcIdx] = target;
        dstArr[dstIdx] = moving;
        this.selectedUid = moving.uid;
        this.inspect = { kind: 'unit', uid: moving.uid, zone: dstZone, idx: dstIdx };
        this.save();
        return { type: 'swap' };
      }
      if (dstArr.length >= (dstZone === 'team' ? D.TEAM_MAX : D.BENCH_MAX)) {
        return { type: 'invalid', reason: '目标区域已满员。' };
      }
      srcArr.splice(srcIdx, 1);
      dstArr.push(moving);
      this.selectedUid = moving.uid;
      this.inspect = { kind: 'unit', uid: moving.uid, zone: dstZone, idx: dstArr.length - 1 };
      this.save();
      return { type: 'move' };
    }

    sellUnit(zone, idx) {
      const arr = this[zone];
      const u = arr && arr[idx];
      if (!u) return { ok: false };
      const refund = this.sellPrice(u);
      arr.splice(idx, 1);
      this.gold += refund;
      this.selectedUid = null;
      this.inspect = null;
      this.itemTargeting = null;
      this.log(`出售 <b>${D.getPlayer(u.id).name}</b>（${this.unitLabel(u)}），返还 <b>${refund} 点券</b>。`);
      this.save();
      return { ok: true, refund };
    }
    sellByUid(uid) {
      for (const zone of ['team', 'bench']) {
        const idx = this[zone].findIndex(u => u.uid === uid);
        if (idx >= 0) return this.sellUnit(zone, idx);
      }
      return { ok: false };
    }
    findUnitByUid(uid) {
      for (const zone of ['team', 'bench']) {
        const idx = this[zone].findIndex(u => u.uid === uid);
        if (idx >= 0) return { zone, idx, unit: this[zone][idx] };
      }
      return null;
    }
    frontUnit(zone, idx) {
      const arr = this[zone];
      if (!arr || !arr[idx]) return;
      const [u] = arr.splice(idx, 1);
      if (zone === 'team') this.team.unshift(u);
      else if (this.team.length < D.TEAM_MAX) this.team.unshift(u);
      else { const last = this.team.pop(); this.team.unshift(u); arr.push(last); }
      this.selectedUid = u.uid;
      this.inspect = { kind: 'unit', uid: u.uid, zone: 'team', idx: 0 };
      this.save();
    }
    autoFillAndOrganize() {
      while (this.team.length < D.TEAM_MAX && this.bench.length > 0) {
        this.bench.sort((a, b) => ((b.star * 10 + b.subLv) * 10 + b.atk) - ((a.star * 10 + a.subLv) * 10 + a.atk));
        this.team.push(this.bench.shift());
      }
      const rolePriority = { sentinel: 0, duelist: 1, controller: 2, initiator: 3 };
      this.team.sort((a, b) => (rolePriority[a.role] - rolePriority[b.role]) || ((b.hp + b.atk) - (a.hp + a.atk)));
      this.save();
    }

    // ================= 道具 =================
    selectItemTargetMode(itemSlotIdx) {
      const slot = this.itemShop[itemSlotIdx];
      if (!slot || slot.sold) return { ok: false };
      if (this.gold < D.getItem(slot.itemId).cost) return { ok: false, reason: '点券不足，无法购买该道具。' };
      if (this.itemTargeting === itemSlotIdx) { this.itemTargeting = null; return { ok: true, cancelled: true }; }
      this.itemTargeting = itemSlotIdx;
      this.inspect = { kind: 'item', id: slot.itemId };
      return { ok: true, targeting: true, itemId: slot.itemId };
    }
    applyItemToUnit(unitUid) {
      if (this.itemTargeting === null) return { ok: false };
      const slotIdx = this.itemTargeting;
      const slot = this.itemShop[slotIdx];
      if (!slot || slot.sold) { this.itemTargeting = null; return { ok: false }; }
      const item = D.getItem(slot.itemId);
      if (this.gold < item.cost) { this.itemTargeting = null; return { ok: false, reason: '点券不足。' }; }
      const found = this.findUnitByUid(unitUid);
      if (!found) return { ok: false, reason: '请点击首发或替补席上的选手进行装备。' };
      const u = found.unit;
      this.gold -= item.cost;
      slot.sold = true;
      this.itemTargeting = null;
      switch (item.id) {
        case 'energy': u.atk += 1; u.hp += 3; break;
        case 'headset': u.atk += 2; u.hp += 5; u.item = 'headset'; if (!u.gearIds.includes('headset')) u.gearIds.push('headset'); break;
        case 'mouse': u.atk += 4; u.bonusHaste = (u.bonusHaste || 0) + 0.12; u.item = 'mouse'; if (!u.gearIds.includes('mouse')) u.gearIds.push('mouse'); break;
        case 'jersey': u.hp += 12; u.startShield = Math.max(u.startShield || 0, 5); u.item = 'jersey'; if (!u.gearIds.includes('jersey')) u.gearIds.push('jersey'); break;
        case 'notebook': u.skillBoost = (u.skillBoost || 0) + 0.25; u.hp += 2; u.item = 'notebook'; if (!u.gearIds.includes('notebook')) u.gearIds.push('notebook'); break;
        case 'mvp': u.atk += 6; u.hp += 6; u.item = 'mvp'; if (!u.gearIds.includes('mvp')) u.gearIds.push('mvp'); break;
        case 'tac_pause': u.tempAtk = (u.tempAtk || 0) + 10; u.tempHp = (u.tempHp || 0) + 14; break;
        case 'tech_pause': u.tempHaste = (u.tempHaste || 0) + 0.35; u.tempShield = (u.tempShield || 0) + 8; break;
      }
      this.selectedUid = u.uid;
      this.inspect = { kind: 'unit', uid: u.uid, zone: found.zone, idx: found.idx };
      this.log(`为 <b>${D.getPlayer(u.id).name}</b> 使用 <b>${item.name}</b>：${item.short}。`, 'good');
      this.save();
      return { ok: true, itemId: item.id, unit: u };
    }

    // ================= 羁绊查询（定位 + 同队 + 现实羁绊组）=================
    getSynergyInfo() {
      const counts = { duelist: 0, controller: 0, initiator: 0, sentinel: 0 };
      this.team.forEach(u => { counts[D.getPlayer(u.id).role]++; });
      const roles = Object.keys(counts).map(key => {
        const n = counts[key];
        return { key, role: D.ROLES[key], count: n, activeTier: n >= 4 ? 2 : (n >= 2 ? 1 : 0), tiers: D.ROLE_SYNERGIES[key] };
      });
      const tMap = {};
      this.team.forEach(u => { const t = D.getPlayer(u.id).team; tMap[t] = (tMap[t] || 0) + 1; });
      const teamChems = Object.entries(tMap).map(([team, n]) => ({ team, n, bonus: n >= 3 ? 4 : 2, active: n >= 2 }))
        .sort((a, b) => b.n - a.n);
      const bMap = {};
      this.team.forEach(u => (D.getPlayer(u.id).bonds || []).forEach(b => { bMap[b] = (bMap[b] || 0) + 1; }));
      const bondChems = Object.entries(bMap).filter(([, n]) => n >= 2).map(([bond, n]) => ({
        bond, n, name: (D.BONDS[bond] && D.BONDS[bond].name) || bond
      })).sort((a, b) => b.n - a.n);
      return { roles, teamChems, bondChems };
    }

    // ================= 对手生成 =================
    generateOpponent(round) {
      const presets = D.AI_PRESETS;
      const maxT = this.maxShopTier();
      let preset;
      if (round <= 3) preset = presets[0];
      else preset = presets[(round - 1) % presets.length];

      let poolIds = preset.pool ? preset.pool.slice() : shuffle(D.PLAYERS.filter(p => p.tier <= maxT).map(p => p.id));
      if (round <= 3) poolIds = shuffle(D.PLAYERS.filter(p => p.tier === 1).map(p => p.id)).slice(0, 3);
      else if (round <= 6) poolIds = shuffle(D.PLAYERS.filter(p => p.tier <= Math.min(2, maxT)).map(p => p.id)).slice(0, 4);

      const defs = poolIds.map(id => D.getPlayer(id)).filter(Boolean);
      const uniqueDefs = [], seen = new Set();
      defs.forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); uniqueDefs.push(d); } });
      const teamSize = round <= 3 ? 3 : (round <= 6 ? 4 : 5);
      let guard = 0;
      while (uniqueDefs.length < teamSize && guard++ < 100) {
        const cand = D.getPlayer(this.rollUnitOffer(maxT, false));
        if (cand && !seen.has(cand.id)) { seen.add(cand.id); uniqueDefs.push(cand); }
      }
      let pickedDefs = uniqueDefs.slice(0, teamSize);
      const roleOrder = preset.bias === 'aggressive' || preset.bias === 'prx' || preset.bias === 'duelist'
        ? { duelist: 0, controller: 2, initiator: 3, sentinel: 1 }
        : { sentinel: 0, duelist: 1, controller: 2, initiator: 3 };
      if (round > 3) pickedDefs = pickedDefs.slice().sort((a, b) => roleOrder[a.role] - roleOrder[b.role] || b.hp - a.hp);

      const statMult = 1 + Math.max(0, round - 1) * 0.035;
      const units = pickedDefs.map((def, idx) => {
        const up = Math.floor((round - 1) / 2);
        const star = up >= 7 ? 3 : (up >= 3 ? 2 : 0);
        const subLv = star === 3 ? 0 : (star === 2 ? Math.min(3, up - 3) : Math.min(2, up));
        const u = this.makeUnit(def.id, star, subLv);
        u.atk = Math.max(1, Math.round(u.atk * statMult));
        u.hp = Math.max(1, Math.round(u.hp * statMult));
        if (round >= 6 && Math.random() < 0.32) {
          const g = randPick(['headset', 'mouse', 'jersey', 'energy']);
          u.item = g === 'energy' ? null : g;
          if (g === 'headset') { u.atk += 2; u.hp += 5; u.gearIds.push('headset'); }
          if (g === 'mouse') { u.atk += 4; u.bonusHaste += 0.12; u.gearIds.push('mouse'); }
          if (g === 'jersey') { u.hp += 12; u.startShield = 5; u.gearIds.push('jersey'); }
          if (g === 'energy') { u.atk += 1; u.hp += 3; }
        }
        return u;
      });

      const rc = { duelist: 0, controller: 0, initiator: 0, sentinel: 0 };
      units.forEach(u => rc[D.getPlayer(u.id).role]++);
      const compText = [
        rc.duelist ? `${rc.duelist} 决斗` : '', rc.controller ? `${rc.controller} 烟位` : '',
        rc.initiator ? `${rc.initiator} 先锋` : '', rc.sentinel ? `${rc.sentinel} 哨位` : ''
      ].filter(Boolean).join(' · ');
      const avgLv = (units.reduce((s, u) => s + (u.star === 3 ? 7 : (u.star === 2 ? 3 + u.subLv : u.subLv)), 0) / Math.max(1, units.length)).toFixed(1);
      return {
        name: round >= 12 ? '总决赛决胜局 · ' + preset.name : (preset.pool ? preset.name : randPick(D.AI_TEAMS)),
        tag: preset.tag, bias: preset.bias, units,
        summary: `阵容构成：${compText} ｜ 平均升级次数：${avgLv} ｜ 解锁阶段：T${maxT}`
      };
    }

    // ================= 回合结算 =================
    applyBattleOutcome(outcome, resultStats) {
      if (outcome === 'win') {
        this.trophies = Math.min(this.targetTrophies, this.trophies + 1);
        this.streak++;
        this.stats.wins++;
      } else if (outcome === 'lose') {
        this.streak = 0;
        this.stats.losses++;
        if (this.mode === 'campaign') this.life = Math.max(0, this.life - 1);
      } else this.stats.draws++;
      if (resultStats) resultStats.myStats.forEach(s => { this.stats.kills += s.kills; this.stats.damage += s.damage; });
      const wonChamp = this.trophies >= this.targetTrophies;
      const deadRun = this.mode === 'campaign' && this.life <= 0;
      return { wonChamp, deadRun, gameOver: wonChamp || deadRun };
    }

    advanceToNextRound() {
      this.clearTempBuffs();
      this.round++;
      const prevTier = this.maxShopTier() - (this.round % 3 === 1 ? 1 : 0);
      const curTier = this.maxShopTier();
      const streakBonus = this.streak >= 2 ? 1 : 0;
      this.gold = (this.mode === 'sandbox' ? 35 : 10) + streakBonus;
      this.promoteBonusOffers(); // 未冰冻的升星额外槽位消失，已冰冻占位进原商店
      this.rollAllShop(false);
      this.itemTargeting = null;
      this.lockedAll = false;
      this.opponent = this.generateOpponent(this.round);
      if (streakBonus) this.log(`连胜补给触发：本回合额外 <b>+1 点券</b>！`, 'gold');
      this.log(`进入第 <b>${this.round}</b> 回合备战，当前解锁 <b>T${curTier} · ${D.GRADE_LABELS[curTier]}</b>。`);
      void prevTier;
      this.save();
      return { tierUnlocked: curTier > Math.max(1, Math.floor((this.round - 2 - 1) / 3) + 1) };
    }

    // ================= 存档 =================
    toJSON() {
      return {
        v: 2, mode: this.mode, round: this.round, gold: this.gold, life: this.life, maxLife: this.maxLife,
        trophies: this.trophies, targetTrophies: this.targetTrophies, streak: this.streak,
        team: this.team, bench: this.bench, shop: this.shop, bonusOffers: this.bonusOffers, itemShop: this.itemShop,
        opponent: this.opponent, selectedUid: this.selectedUid, stats: this.stats, _uidSeq: this._uidSeq,
        logs: this.logs.slice(0, 6)
      };
    }
    save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.toJSON())); } catch (e) { /* ignore */ }
    }
    static hasSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const j = JSON.parse(raw);
        return !!(j && (j.v === 1 || j.v === 2) && j.trophies < 10 && (j.mode !== 'campaign' || j.life > 0));
      } catch (e) { return false; }
    }
    static load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        const j = JSON.parse(raw);
        if (!j || (j.v !== 1 && j.v !== 2)) return null;
        const g = new GameState();
        Object.keys(g.toJSON()).forEach(k => { if (j[k] !== undefined) g[k] = j[k]; });
        g.bonusOffers = (g.bonusOffers || []).filter(s => D.getPlayer(s.playerId));
        g.itemTargeting = null; g.inspect = null; g.lockedAll = false; g.selectedUid = null;
        // 旧版 level 1/2/3 → 新版 0★ / 2★ / 3★；剔除已下池选手
        const migrate = u => {
          if (u.star === undefined) {
            const old = u.level || 1;
            u.star = old >= 3 ? 3 : (old === 2 ? 2 : 0);
            u.subLv = 0;
            u.level = u.star === 3 ? 3 : (u.star === 2 ? 2 : 1);
          }
          return u;
        };
        g.team = (g.team || []).filter(u => D.getPlayer(u.id)).slice(0, D.TEAM_MAX).map(migrate);
        g.bench = (g.bench || []).filter(u => D.getPlayer(u.id)).slice(0, D.BENCH_MAX).map(migrate);
        (g.shop || []).forEach(s => { if (!D.getPlayer(s.playerId)) s.sold = true; });
        g.log('卡池已升级为 60 人 / 六等档位版本，旧存档已自动迁移。', 'gold');
        g.opponent = g.generateOpponent(g.round);
        if (g.team.length) { g.selectedUid = g.team[0].uid; g.inspect = { kind: 'unit', uid: g.team[0].uid, zone: 'team', idx: 0 }; }
        return g;
      } catch (e) { return null; }
    }
    static clearSave() {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    }
  }

  global.VCTGame = { GameState, SAVE_KEY };
})(typeof window !== 'undefined' ? window : globalThis);
