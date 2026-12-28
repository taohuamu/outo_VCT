/* VCT AUTO CHESS — 前端交互、音效合成、舞台 UI 与战斗调度 */
(function () {
  'use strict';

  const D = window.VCT_DATA;
  const GameState = window.VCTGame.GameState;
  const BattleEngine = window.VCTBattle.Engine;
  const $ = id => document.getElementById(id);

  const SKILL_NAMES = id => {
    const p = D.getPlayer(id);
    return (p && p.skill && p.skill.name) || '招牌技能';
  };

  const SHORT_ROLE = { duelist: '决斗', controller: '烟位', initiator: '先锋', sentinel: '哨位' };

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ================= SVG 道具图标 =================
  function itemSvg(icon) {
    const common = 'fill="none" stroke="#ece8e1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    const red = 'fill="none" stroke="#ff4655" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
    const cyan = 'fill="none" stroke="#2bf5ea" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    const gold = 'fill="none" stroke="#ffcf40" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    const map = {
      headset: `<path ${common} d="M10 28V21a14 14 0 0 1 28 0v7"/><rect x="7" y="25" width="8" height="14" rx="2" fill="rgba(255,70,85,.25)" ${red}/><rect x="33" y="25" width="8" height="14" rx="2" fill="rgba(255,70,85,.25)" ${red}/><path ${cyan} d="M36 38c0 5-6 6-11 5"/><circle cx="23" cy="43" r="2.5" fill="#2bf5ea"/>`,
      tac: `<path ${common} d="M24 4L42 14v20L24 44 6 34V14z" fill="rgba(255,70,85,.1)"/><path ${red} d="M19 16v16M29 16v16"/><path ${gold} d="M24 1v5M24 42v5M1 24h5M42 24h5"/>`,
      tech: `<rect x="7" y="9" width="34" height="26" rx="3" fill="rgba(56,189,248,.1)" ${cyan}/><path ${gold} d="M26 14l-8 11h8l-4 8 10-12h-8z" fill="rgba(255,207,64,.2)"/><path ${common} d="M18 41h12M24 35v6"/>`,
      energy: `<path ${cyan} d="M15 8h18l2 7v25l-4 3H17l-4-3V15z" fill="rgba(34,211,166,.12)"/><path ${common} d="M15 8l3-4h12l3 4M13 19h22M13 35h22"/><path ${gold} d="M26 21l-6 8h6l-4 7" fill="none"/>`,
      mouse: `<path ${common} d="M15 16c0-8 18-8 18 0v18a9 9 0 0 1-18 0z" fill="rgba(255,255,255,.06)"/><path ${red} d="M24 9v11M15 22h18"/><path ${cyan} d="M17 37c4 3 10 3 14 0"/><path ${gold} d="M33 10c8-5 10-3 8-8"/>`,
      jersey: `<path ${common} d="M17 6l7 6 7-6 10 7-5 9-4-2v22H16V20l-4 2-5-9z" fill="rgba(255,70,85,.14)"/><path ${red} d="M19 22l5 6 5-6"/><path ${cyan} d="M17 6l7 6 7-6"/>`,
      book: `<rect x="11" y="8" width="28" height="34" rx="2" fill="rgba(255,255,255,.05)" ${common}/><rect x="19" y="4" width="12" height="7" rx="1" fill="#ffcf40"/><circle cx="19" cy="21" r="3" ${red}/><circle cx="31" cy="30" r="3" ${cyan}/><path ${gold} d="M21 22l8 6M26 23l4 5-6 1"/>`,
      trophy: `<path ${gold} d="M14 8h20v12a10 10 0 0 1-20 0z" fill="rgba(255,207,64,.2)"/><path ${common} d="M14 11H8v5a6 6 0 0 0 6 6M34 11h6v5a6 6 0 0 1-6 6M24 30v7M16 41h16M18 37h12"/><path ${red} d="M24 12l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#ff4655" stroke="none"/>`
    };
    return `<svg viewBox="0 0 48 48" aria-hidden="true">${map[icon] || map.tac}</svg>`;
  }

  // ================= Web Audio 合成音效 =================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.noiseBuf = null;
      this.muted = false;
      try { this.muted = localStorage.getItem('vct_sound_muted') === '1'; } catch (e) { /* ignore */ }
      this.master = null;
    }
    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.65;
        this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 1.2);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    tone(freq, type, dur, vol, endFreq, delay = 0) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.02);
    }
    noise(dur, vol, filterFreq, type = 'bandpass', delay = 0) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx || !this.noiseBuf) return;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = type; f.frequency.setValueAtTime(filterFreq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
    }
    play(type, data) {
      if (this.muted) return;
      switch (type) {
        case 'shot':
          this.noise(0.065, 0.14, 1700, 'bandpass');
          this.tone(145 + Math.random() * 25, 'triangle', 0.075, 0.1, 48);
          break;
        case 'heavyShot':
          this.noise(0.14, 0.22, 950, 'lowpass');
          this.tone(110, 'sawtooth', 0.16, 0.14, 34);
          break;
        case 'hit': this.tone(180, 'sine', 0.05, 0.08, 70); break;
        case 'critHit':
          this.noise(0.1, 0.18, 1200, 'bandpass');
          this.tone(260, 'square', 0.09, 0.09, 65);
          break;
        case 'miss': this.tone(1900, 'sine', 0.13, 0.04, 820); break;
        case 'skill':
          this.tone(300, 'triangle', 0.22, 0.09, 820);
          this.tone(450, 'sine', 0.25, 0.06, 1100, 0.04);
          break;
        case 'explosion':
          this.noise(0.48, 0.3, 520, 'lowpass');
          this.tone(95, 'sawtooth', 0.42, 0.2, 28);
          break;
        case 'buy':
          this.tone(660, 'sine', 0.09, 0.11); this.tone(990, 'sine', 0.14, 0.11, null, 0.06); break;
        case 'sell': this.tone(560, 'triangle', 0.16, 0.1, 330); break;
        case 'merge':
          [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 'triangle', 0.24, 0.1, null, i * 0.055));
          this.noise(0.3, 0.06, 4200, 'highpass', 0.16);
          break;
        case 'equip':
          this.noise(0.05, 0.12, 3200, 'highpass'); this.tone(280, 'square', 0.09, 0.06, 680, 0.03); break;
        case 'reroll':
          this.noise(0.14, 0.12, 2600, 'bandpass'); this.tone(480, 'sine', 0.1, 0.06, 920, 0.05); break;
        case 'lock': this.tone(840, 'square', 0.04, 0.05, 620); break;
        case 'click': this.tone(720, 'sine', 0.035, 0.045, 500); break;
        case 'finisher': {
          const motif = (data && data.motif) || 'dark';
          // 重低音下潜 + 主题和弦 + 金属泛音，模拟枪皮终结音效
          this.tone(120, 'sine', 0.42, 0.28, 32);
          this.noise(0.2, 0.16, 800, 'lowpass');
          if (motif === 'dark') {
            [146.8, 220, 293.7, 440].forEach((f, i) => this.tone(f, 'sawtooth', 0.65, 0.06, f * 0.98, 0.02 + i * 0.03));
            this.tone(1174, 'sine', 0.8, 0.06, 1170, 0.14);
          } else if (motif === 'hex') {
            this.tone(420, 'sine', 0.5, 0.1, 1260, 0.03);
            [587, 880, 1174].forEach((f, i) => this.tone(f, 'triangle', 0.5, 0.07, f, 0.06 + i * 0.06));
          } else if (motif === 'chevron') {
            [523, 659, 784, 1046].forEach(f => this.tone(f, 'sawtooth', 0.55, 0.04, f));
            this.tone(1568, 'sine', 0.9, 0.08, 1560, 0.12);
          } else if (motif === 'flame') {
            this.noise(0.65, 0.22, 600, 'lowpass', 0.05);
            this.tone(98, 'sawtooth', 0.7, 0.1, 196, 0.04);
            this.tone(196, 'sawtooth', 0.6, 0.07, 392, 0.16);
          } else {
            for (let i = 0; i < 6; i++) this.tone(400 + (i * 317) % 1400, 'square', 0.055, 0.055, null, i * 0.045);
            this.tone(1318, 'triangle', 0.45, 0.08, 1975, 0.28);
          }
          break;
        }
        case 'win':
          [392, 523.25, 659.25, 784].forEach((f, i) => this.tone(f, 'sawtooth', 0.45 + i * 0.1, 0.065, f, i * 0.1));
          break;
        case 'lose':
          [392, 349, 311, 246].forEach((f, i) => this.tone(f, 'sawtooth', 0.4, 0.06, f * 0.95, i * 0.14));
          break;
        case 'draw': this.tone(440, 'triangle', 0.3, 0.1); this.tone(440, 'triangle', 0.3, 0.1, null, 0.25); break;
        case 'champion':
          [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 'sawtooth', 0.9, 0.06, f, i * 0.11));
          break;
      }
    }
  }
  const sfx = new SoundFX();

  // ================= 全局 UI 状态 =================
  const state = {
    game: new GameState(),
    started: false,
    finisherId: 'reaver',
    battle: null,
    battleActive: false,
    speed: 1,
    paused: false,
    lastTs: 0,
    raf: 0,
    moveSource: null,
    dragData: null,
    pendingSell: null,
    pendingSellTimer: 0,
    pendingRestart: null,
    pendingRestartTimer: 0,
    codexFilter: 'all',
    pendingGameOver: null,
    heroFxRaf: 0
  };

  try { state.finisherId = localStorage.getItem('vct_finisher_id') || 'reaver'; } catch (e) { /* ignore */ }

  function saveSettings() {
    try {
      localStorage.setItem('vct_finisher_id', state.finisherId);
      localStorage.setItem('vct_sound_muted', sfx.muted ? '1' : '0');
    } catch (e) { /* ignore */ }
  }

  function toast(msg, cls = '') {
    const stack = $('toastStack');
    if (!stack) return;
    while (stack.children.length >= 4) stack.firstChild.remove();
    const el = document.createElement('div');
    el.className = 'toast ' + cls;
    el.innerHTML = msg;
    stack.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2800);
  }

  function openModal(id) { $(id).style.display = 'flex'; }
  function closeModal(id) { $(id).style.display = 'none'; }

  // ================= 顶栏与面板渲染 =================
  function renderHud() {
    const g = state.game;
    $('hudRound').textContent = String(g.round).padStart(2, '0');
    $('hudTrophyText').textContent = `${g.trophies} / ${g.targetTrophies}`;
    $('trophyPips').innerHTML = Array.from({ length: g.targetTrophies }, (_, i) => `<i class="${i < g.trophies ? 'won' : ''}"></i>`).join('');
    $('hudLife').textContent = g.life;
    $('lifeBarFill').style.width = `${Math.max(0, g.life / g.maxLife * 100)}%`;
    $('hudStreak').textContent = g.streak;
    $('hudGold').textContent = g.gold;

    const fin = D.getFinisher(state.finisherId);
    $('finisherDot').style.background = fin.c1;
    $('finisherDot').style.boxShadow = `0 0 8px ${fin.c1}`;
    if ($('finisherSelect').value !== state.finisherId) $('finisherSelect').value = state.finisherId;

    $('btnSound').textContent = sfx.muted ? '🔇' : '🔊';
    $('startBtnMain').textContent = g.team.length ? `开始比赛 · ROUND ${String(g.round).padStart(2, '0')}` : '请先上阵选手';
    $('btnStartBattle').disabled = g.team.length === 0;
    $('btnReroll').disabled = g.gold < 1;

    const unlockedT = g.maxShopTier();
    const left = 3 - ((g.round - 1) % 3);
    const nextText = unlockedT >= 6
      ? '全 6 阶段已解锁'
      : `${left} 回合后解锁 T${unlockedT + 1} · ${D.GRADE_LABELS[unlockedT + 1]}`;
    $('tierUnlockLabel').textContent = `第${unlockedT}阶段 T${unlockedT} · ${D.GRADE_LABELS[unlockedT]}(${D.GRADE_TAGS[unlockedT]}) · ${nextText}`;
    $('btnLockAll').classList.toggle('locked', g.lockedAll);
    $('teamCountHint').textContent = `${g.team.length} / 5 已上阵`;
  }

  function renderSynergies() {
    const info = state.game.getSynergyInfo();
    $('roleSynergies').innerHTML = info.roles.map(r => {
      const s1 = r.count >= 2, s2 = r.count >= 4;
      const desc = r.activeTier === 2 ? r.tiers[1].text : (r.activeTier === 1 ? r.tiers[0].text : `2人：${r.tiers[0].text}；4人解锁更强档`);
      return `<div class="synergy-row ${r.activeTier ? 'active' : ''}" style="--role-c:${r.role.color};--role-rgb:${hexToRgb(r.role.color)}">
        <div class="syn-top"><span class="syn-name"><i class="syn-dot"></i>${r.role.name}</span><span class="syn-count">${r.count}<small style="font-size:11px;color:#8d98ab">/4</small></span></div>
        <div class="syn-steps"><span class="${s1 ? 'on' : ''}"></span><span class="${s2 ? 'on' : ''}"></span></div>
        <div class="syn-desc">${desc}</div>
      </div>`;
    }).join('');
    const teamHtml = info.teamChems.length
      ? info.teamChems.map(c => `<span class="chem-chip ${c.active ? 'active' : ''}" title="${c.team} 同队谱系 ≥2 激活加成">${c.team} ×${c.n} ${c.active ? '+' + c.bonus + '攻' : ''}</span>`).join('')
      : '<span class="empty-hint">上阵 2 名同队谱系选手激活攻击加成</span>';
    const bondHtml = info.bondChems.length
      ? `<div class="sub-head" style="margin-top:8px;color:#5ef2df">17 组 5 人现实联动（集齐 5 人触发组合技）</div>` + info.bondChems.map(b => {
          const cb = D.COMBOS && D.COMBOS[b.bond];
          const tip = cb ? `${cb.rating} · ${cb.basis}\n协同链：${cb.chain}` : '';
          return `<span class="chem-chip active" title="${esc(tip)}">${esc(b.name)} ×${b.n}${b.n >= 5 ? ' ★组合技' : ''}</span>`;
        }).join('')
      : '';
    $('teamChems').innerHTML = teamHtml + bondHtml;
  }

  function renderScout() {
    const g = state.game, opp = g.opponent;
    if (!opp) return;
    $('scoutTier').textContent = 'R' + String(g.round).padStart(2, '0');
    $('scoutName').textContent = opp.name;
    $('scoutTag').textContent = `战术标签：${opp.tag}`;
    $('scoutLineup').innerHTML = opp.units.map(u => {
      const def = D.getPlayer(u.id);
      return `<div class="scout-unit" data-scout-id="${def.id}">
        <span class="s-star">${u.star === 3 ? '3★满' : (u.star === 2 ? '2★·Lv' + u.subLv : '0★·Lv' + u.subLv)}</span>
        <img src="${def.img}" alt="${esc(def.name)}">
        <span class="s-name">${esc(def.name)}</span>
        <span class="s-stat">${u.atk}/${u.hp}</span>
      </div>`;
    }).join('');
    $('scoutSummary').textContent = opp.summary;
  }

  function standHTML(opts) {
    // opts: {u, kind, zone, idx, selected, priceText, sold}
    const u = opts.u, def = D.getPlayer(u.id), role = D.ROLES[def.role];
    const atk = (u.atk || def.atk) + (u.tempAtk || 0);
    const hp = (u.hp || def.hp) + (u.tempHp || 0);
    const hasTemp = (u.tempAtk || 0) || (u.tempHp || 0);
    const gearDef = u.item ? D.getItem(u.item) : null;
    const gearBadge = gearDef ? `<span class="gear-mini" title="随身装备：${gearDef.name}">${gearDef.icon === 'headset' ? '🎧' : '✦'}</span>` : '';
    const tempMark = hasTemp ? `<span title="包含本场临时加成" style="color:#ffcf40">*</span>` : '';
    const attrs = opts.kind === 'owned'
      ? `draggable="true" data-uid="${u.uid}" data-zone="${opts.zone}" data-idx="${opts.idx}"`
      : (opts.kind === 'offer' ? `draggable="${!opts.sold}" data-offer-idx="${opts.offerIdx}"${opts.fromBonus ? ' data-from-bonus="1"' : ''}` : `data-codex-peek="${def.id}"`);
    const starTxt = u.star === 3 ? '3★满级' : (u.star === 2 ? '2★·Lv' + (u.subLv || 0) : '0★·Lv' + (u.subLv || 0));
    return `<div class="unit-stand ${opts.selected ? 'selected' : ''} ${opts.sold ? 'sold-out' : ''}"
        style="--role-c:${role.color};--role-rgb:${hexToRgb(role.color)}" ${attrs} title="${esc(def.name)} · ${def.gradeName}(${def.gradeTag}) · ${esc(SKILL_NAMES(def.id))} · ${esc(def.combo.name)}">
      <span class="stand-badge">${SHORT_ROLE[def.role]}</span>
      <span class="grade-tag g-${def.gradeTag}">${def.gradeTag}${def.tier}</span>
      <span class="star-strip">${starTxt}</span>
      <div class="fig-wrap"><img class="fig-img" src="${def.img}" alt="${esc(def.name)}" draggable="false"></div>
      <div class="plinth"></div>
      <div class="nameplate">
        <div class="np-name">${esc(def.name)}</div>
        <div class="np-stats"><span class="stat-atk">⚔${atk}</span><span class="stat-hp">♥${hp}</span>${tempMark}${gearBadge}</div>
      </div>
      ${opts.kind === 'offer' ? `<div class="price-tag ${opts.sold ? 'sold' : ''}">${opts.sold ? '已签约' : `<i class="vp-coin small"></i> 3`}</div><div class="skill-tag-mini">${esc(def.combo.name)}</div>` : ''}
    </div>`;
  }

  function renderStages() {
    const g = state.game;
    const renderZone = (zone, max, isTeam) => {
      const arr = zone === 'team' ? g.team : g.bench;
      let html = '';
      for (let i = 0; i < max; i++) {
        const u = arr[i];
        const sel = u && (g.selectedUid === u.uid || (state.moveSource && state.moveSource.uid === u.uid));
        html += `<div class="slot-cell" data-zone="${zone}" data-idx="${i}">`;
        if (u) {
          html += standHTML({ u, kind: 'owned', zone, idx: i, selected: sel });
        } else {
          html += `<div class="empty-slot" data-zone="${zone}" data-idx="${i}"><span class="empty-code">${isTeam ? '0' + (i + 1) : '+'}</span><div class="empty-ring"></div><div class="empty-label">${isTeam ? (i === 0 ? '前排接敌位' : '空位置') : '替补空位'}</div></div>`;
        }
        html += '</div>';
      }
      return html;
    };
    $('teamSlots').innerHTML = renderZone('team', D.TEAM_MAX, true);
    $('benchSlots').innerHTML = renderZone('bench', D.BENCH_MAX, false);

    // 商店主栏（5 个常规槽位）
    $('shopSlots').innerHTML = g.shop.map((s, i) => {
      if (s.sold) {
        return `<div class="slot-cell" data-shop-cell="${i}"><div class="empty-slot"><div class="empty-code">—</div><div class="empty-ring"></div><div class="empty-label">已签约离店</div></div></div>`;
      }
      const def = D.getPlayer(s.playerId);
      const u = { id: s.playerId, level: 1, star: 0, subLv: 0, atk: def.atk, hp: def.hp };
      return `<div class="slot-cell" data-shop-cell="${i}">
        <button class="slot-lock-btn ${s.locked ? 'locked' : ''}" data-lock-kind="shop" data-lock-idx="${i}" title="${s.locked ? '取消锁定（也可右键栏位）' : '锁定此选手（下回合保留，也可右键栏位）'}">${s.locked ? '🔒' : '🔓'}</button>
        ${standHTML({ u, kind: 'offer', offerIdx: i, sold: false })}
      </div>`;
    }).join('');

    // 升星触发的右侧额外两槽：提前解锁下一阶段选手
    $('bonusHead').textContent = `升星提前解锁 · T${g.nextShopTier()} ${D.GRADE_LABELS[g.nextShopTier()]}`;
    const bonus = g.bonusOffers || [];
    $('bonusSlots').innerHTML = [0, 1].map(i => {
      const b = bonus[i];
      if (!b || b.sold) {
        return `<div class="bonus-slot empty"><div class="bonus-empty-ic">✦</div><div class="bonus-empty-txt">升星后<br>提前解锁下一阶段</div></div>`;
      }
      const def = D.getPlayer(b.playerId);
      const u = { id: b.playerId, level: 1, star: 0, subLv: 0, atk: def.atk, hp: def.hp };
      return `<div class="bonus-slot" data-bonus-cell="${i}">
        <button class="slot-lock-btn ${b.locked ? 'locked' : ''}" data-lock-kind="bonus" data-lock-idx="${i}" title="${b.locked ? '已冰冻：刷新时占用一个原商店槽位（也可右键栏位切换）' : '冰冻保留：刷新时占用一个原商店槽位，否则刷新消失（也可右键栏位）'}">${b.locked ? '🔒' : '🔓'}</button>
        ${standHTML({ u, kind: 'offer', offerIdx: i, fromBonus: true, sold: false })}
      </div>`;
    }).join('');

    // 道具
    $('itemOffers').innerHTML = g.itemShop.map((s, idx) => {
      const it = D.getItem(s.itemId);
      const modeLabel = it.id === 'tac_pause' || it.id === 'tech_pause' ? '战术消耗 · 仅本场生效' : (it.slotGear ? '随身装备 · 永久属性' : '能量补给 · 永久属性');
      const targeting = g.itemTargeting === idx;
      return `<div class="item-offer ${s.sold ? 'sold' : ''} ${targeting ? 'targeting' : ''}" data-item-slot="${idx}" draggable="${!s.sold}">
        <div class="io-icon">${itemSvg(it.icon)}</div>
        <div class="io-body">
          <div class="io-name"><span>${it.name}</span><span class="io-cost"><i class="vp-coin small"></i>${it.cost}</span></div>
          <div class="io-short">${s.sold ? '本回合已售出' : it.short}</div>
          <div class="io-mode">${targeting ? '➜ 请点击一名选手装备（再次点击取消）' : modeLabel}</div>
        </div>
        <button class="io-lock" data-lock-kind="item" data-lock-idx="${idx}" title="锁定此道具">${s.locked ? '🔒' : '🔓'}</button>
      </div>`;
    }).join('');

    const sellZone = $('sellDropzone');
    if (state.dragData && state.dragData.type === 'owned') sellZone.classList.add('active');
    else sellZone.classList.remove('active');
  }

  function renderInspector() {
    const g = state.game;
    const panel = $('inspectorPanel');
    const insp = g.inspect;

    if (insp && insp.kind === 'item') {
      const it = D.getItem(insp.id);
      const targeting = g.itemTargeting !== null;
      panel.innerHTML = `<div class="panel-head compact"><h2>赛场补给详情</h2><span class="panel-kicker">SUPPLY ITEM</span></div>
        <div style="display:flex;align-items:center;gap:16px;padding:18px 8px;background:radial-gradient(circle at 30%,rgba(255,207,64,.15),transparent 70%)">
          <div style="width:76px;height:76px">${itemSvg(it.icon)}</div>
          <div><div style="font-size:21px;font-weight:800;color:var(--gold)">${it.name}</div><div style="font-size:12px;color:#8d98ab;margin-top:4px">价格 ${it.cost} 点券 · ${it.slotGear ? '随身装备' : '即时补给'}</div></div>
        </div>
        <div class="insp-skill-box" style="--role-c:#ffcf40"><div class="isb-desc">${it.desc}</div></div>
        <div class="insp-tagline">${targeting ? '当前正在选择装备目标：点击任意我方选手立即生效。' : '点击商店里的道具即可为选手配备。'}</div>
        ${targeting ? `<div class="insp-actions"><button class="ia-btn" id="btnCancelItemTarget">取消道具选择</button></div>` : ''}`;
      return;
    }

    let def = null, level = 1, stats = null, u = null, ownedZone = null, mergeHint = '';
    if (insp && insp.kind === 'unit') {
      const found = g.findUnitByUid(insp.uid);
      if (found) { u = found.unit; ownedZone = found.zone; def = D.getPlayer(u.id); level = u.level; stats = { atk: u.atk + (u.tempAtk || 0), hp: u.hp + (u.tempHp || 0) }; }
    } else if (insp && insp.kind === 'offer') {
      const arr = insp.fromBonus ? g.bonusOffers : g.shop;
      const slot = arr[insp.offerIdx];
      if (slot && !slot.sold) {
        def = D.getPlayer(slot.playerId);
        const cand = g.findOwnedNotMax(def.id);
        stats = { atk: def.atk, hp: def.hp };
        if (cand) mergeHint = `已有 <b>${g.unitLabel(cand.u)}</b> 的 ${def.name}：再买 1 份将升 1 级（攻+1 血+1${cand.u.star === 0 && cand.u.subLv === 2 ? '，并晋升 2★·Lv0 触发右侧提前解锁槽位' : ''}）`;
      }
    }

    if (!def) {
      panel.innerHTML = `<div class="panel-head compact"><h2>战术详情</h2><span class="panel-kicker">INSPECTOR</span></div>
        <div class="insp-default"><span class="big-ic">✛</span>点击任意选手查看现实档位、手册专属技能与 5 人联动组合<br>重复购买同名选手可逐级升星（0★→2★→3★）<br><br>升星会在商店右侧提前刷出 2 名下一阶段选手，冰冻即可保留占位。</div>`;
      return;
    }

    const role = D.ROLES[def.role];
    const rgb = hexToRgb(role.color);
    const skillTitle = SKILL_NAMES(def.id);
    const gearName = u && u.item ? D.getItem(u.item).name : (u && !u.item ? '无' : '');
    const starTxt = u ? g.unitLabel(u) : '0★·Lv0';
    const starMult = u ? (u.star === 3 ? 1.7 : (u.star === 2 ? 1.25 : 1) + (u.star === 3 ? 0 : 0.08 * (u.subLv || 0))) : 1;
    const pow = (starMult * (1 + (u ? u.skillBoost || 0 : 0))).toFixed(2);
    const skillStar = u ? u.star : 0;
    const progressHint = u ? (u.star === 3
      ? '3星满级，无法再升级。'
      : (u.star === 0 ? `再升 <b>${3 - u.subLv}</b> 级晋升 <b>2★·Lv0</b>；升星强化技能并触发右侧提前解锁槽位。`
        : `再升 <b>${4 - u.subLv}</b> 级晋升 <b>3星</b>（满级），升星强化技能并触发右侧提前解锁槽位。`)) : '';

    panel.innerHTML = `<div class="panel-head compact"><h2>选手战术详情</h2><span class="panel-kicker">${u ? 'ROSTER UNIT' : 'SHOP PREVIEW'}</span></div>
      <div style="--role-c:${role.color};--role-rgb:${rgb}">
        <div class="insp-hero">
          <div class="insp-fig"><img src="${def.img}" alt="${esc(def.name)}"></div>
          <div class="insp-meta">
            <span class="insp-role">${role.name} · ${def.gradeName}(${def.gradeTag}) · T${def.tier} · 现实第${def.rank}名</span>
            <div class="insp-name">${esc(def.name)}</div>
            <div class="insp-cn">${esc(def.cn)}</div>
            <div class="insp-cn" style="color:#5ef2df;font-size:11px;line-height:1.35">${esc(def.teamNow || def.team)}</div>
            <div class="insp-stars" style="font-size:12px">${starTxt} ｜ 技能强度 ×${pow}</div>
          </div>
        </div>
        <div class="insp-stats-row">
          <div class="insp-stat-box atk"><span>攻击 ATK</span><strong>${stats.atk}</strong></div>
          <div class="insp-stat-box hp"><span>生命 HP</span><strong>${stats.hp}</strong></div>
        </div>
        <div class="insp-skill-box" style="border-left-color:#ffcf40;background:linear-gradient(135deg,rgba(255,207,64,.12),rgba(255,255,255,.02))">
          <div class="isb-head"><span class="isb-name">${esc(skillTitle)}</span><span class="isb-trigger">${esc(def.skill.style)} · ${esc(def.skill.triggerLabel)}</span></div>
          <div class="isb-desc">${D.skillDesc(def, skillStar)}</div>
          <div class="insp-next" style="color:#ffcf40">升星强化：${esc(def.starPerk)}</div>
        </div>
        <div class="insp-next" style="color:#a8b6c8">2026 评级依据：${esc(def.evidence)}</div>
        ${def.bonds && def.bonds.length ? `<div class="insp-next">现实 5 人联动：${def.bonds.map(b => {
          const cb = D.COMBOS && D.COMBOS[b];
          const tip = cb ? `${cb.rating} · ${cb.basis}\n协同链：${cb.chain}` : '';
          return `<span class="chem-chip active" style="margin-right:4px" title="${esc(tip)}">${esc(cb ? cb.name : b)}</span>`;
        }).join('')}</div>` : ''}
        ${progressHint ? `<div class="insp-next" style="color:#5ef2df">${progressHint}</div>` : ''}
        ${mergeHint ? `<div class="insp-next" style="color:#ffcf40">${mergeHint}</div>` : ''}
        ${skillStar < 3 ? `<div class="insp-next"><b style="color:#fff">${skillStar === 0 ? '2★' : '3★'} 强化预览：</b>${D.skillDesc(def, skillStar === 0 ? 2 : 3)}</div>` : '<div class="insp-next" style="color:#ffcf40">技能已达 3★ 最高档！</div>'}
        ${u ? `<div class="insp-gear"><span>随身装备：<b>${gearName}</b></span><span>攻速加成 +${Math.round((u.bonusHaste || 0) * 100)}%</span></div>` : ''}
        ${u && ((u.tempAtk || 0) || (u.tempHp || 0) || (u.tempHaste || 0)) ? `<div class="insp-next" style="color:#ffcf40">本回合战术/技术暂停生效中，下场备战自动清除。</div>` : ''}
        <div class="insp-tagline">${esc(def.tagline)}</div>
        ${u ? `<div class="insp-actions">
            <button class="ia-btn" id="btnInspFront" title="移到首发最左侧前排，或从替补调入首发">⚡ 提到前排</button>
            <button class="ia-btn sell" id="btnInspSell">${state.pendingSell === u.uid ? '确认出售？' : `出售 +${g.sellPrice(u)} 点券`}</button>
          </div>` : `<div class="insp-actions"><button class="ia-btn" id="btnInspBuy">立即签约 · 3 点券</button></div>`}
      </div>`;

    const bf = $('btnInspFront');
    if (bf) bf.onclick = () => {
      if (!u) return;
      g.frontUnit(ownedZone, g[ownedZone].indexOf(u));
      sfx.play('equip');
      renderAll();
    };
    const bs = $('btnInspSell');
    if (bs) bs.onclick = () => {
      if (!u) return;
      if (state.pendingSell !== u.uid) {
        state.pendingSell = u.uid;
        clearTimeout(state.pendingSellTimer);
        state.pendingSellTimer = setTimeout(() => { state.pendingSell = null; if (state.started && !state.battleActive) renderInspector(); }, 2600);
        renderInspector();
        return;
      }
      clearTimeout(state.pendingSellTimer);
      state.pendingSell = null;
      state.moveSource = null;
      const r = g.sellUnit(ownedZone, g[ownedZone].indexOf(u));
      if (r.ok) { sfx.play('sell'); toast(`出售成功，返还 <b>${r.refund} 点券</b>`); }
      renderAll();
    };
    const bb = $('btnInspBuy');
    if (bb && insp && insp.offerIdx !== undefined) bb.onclick = () => buyShopSlot(insp.offerIdx, null, !!insp.fromBonus);
  }

  function renderLogs() {
    $('eventLog').innerHTML = state.game.logs.slice(0, 5).map(l => `<li class="${l.cls}">${l.text}</li>`).join('');
  }

  function renderStatusBar() {
    const el = $('statusText');
    if (state.game.itemTargeting !== null) {
      const it = D.getItem(state.game.itemShop[state.game.itemTargeting].itemId);
      el.innerHTML = `<b style="color:#ffcf40">道具装配中：</b>请点击任意选手使用「${it.name}」（再次点击道具可取消）`;
    } else if (state.moveSource) {
      const u = state.game.findUnitByUid(state.moveSource.uid);
      if (u) el.innerHTML = `<b style="color:#ffcf40">已拿起：</b>${esc(D.getPlayer(u.unit.id).name)} —— 点击目标选手交换/合成，点击空位移动，再点本人取消`;
      else state.moveSource = null;
    }
    if (!state.game.itemTargeting && !state.moveSource && !el.dataset.lockedHint) {
      el.textContent = '每 3 回合解锁下一阶段；重复购买同名选手逐级升星（0★→2★→3★），升星在右侧提前刷出 2 名下一阶段选手！';
    }
  }

  function renderAll() {
    if (!state.game) return;
    renderHud();
    renderSynergies();
    renderScout();
    renderStages();
    renderInspector();
    renderLogs();
    renderStatusBar();
  }

  // ================= 买卖与交互动作 =================
  function buyShopSlot(idx, dropZone, fromBonus = false) {
    const g = state.game;
    const arr = fromBonus ? g.bonusOffers : g.shop;
    const slot = arr[idx];
    if (!slot || slot.sold) return;
    state.moveSource = null;
    const r = g.buyOffer(idx, dropZone ? { zone: dropZone } : null, fromBonus);
    if (!r.ok) { sfx.play('lock'); toast(r.reason, 'warn'); return; }
    if (r.starUp) {
      sfx.play('merge');
      toast(`⭐ 升星成功！<b>${esc(D.getPlayer(slot.playerId).name)}</b> 技能强化，商店右侧已提前刷出下一阶段选手！`, 'gold');
    } else if (r.leveled) {
      sfx.play('equip');
      const same = g.findUnitByUid(r.uid);
      toast(`升级至 <b>${same ? g.unitLabel(same.unit) : ''}</b>（攻+1 血+1）`, 'good');
    } else {
      sfx.play('buy');
      toast(`已签约 <b>${esc(D.getPlayer(slot.playerId).name)}</b>（0★·Lv0）`);
    }
    renderAll();
  }

  function handleUnitClick(zone, idx) {
    const g = state.game;
    const u = g[zone][idx];
    if (!u) return;

    // 优先处理道具装备目标
    if (g.itemTargeting !== null) {
      const r = g.applyItemToUnit(u.uid);
      if (r.ok) { sfx.play('equip'); toast(`已为 <b>${esc(D.getPlayer(u.id).name)}</b> 装备道具！`); }
      else toast(r.reason || '装备失败', 'warn');
      renderAll();
      return;
    }

    // 点击移动模式
    if (state.moveSource) {
      const src = state.moveSource;
      if (src.uid === u.uid) {
        state.moveSource = null;
        g.selectedUid = u.uid;
        g.inspect = { kind: 'unit', uid: u.uid, zone, idx };
        renderAll();
        return;
      }
      const res = g.moveOrMerge(src.zone, src.idx, zone, idx);
      state.moveSource = null;
      if (res.type === 'starUp') { sfx.play('merge'); toast('⭐ 升星成功！商店右侧提前解锁下一阶段选手！', 'gold'); }
      else if (res.type === 'merge') { sfx.play('equip'); toast('升级成功（攻+1 血+1）', 'good'); }
      else sfx.play('equip');
      renderAll();
      return;
    }

    state.moveSource = { zone, idx, uid: u.uid };
    g.selectedUid = u.uid;
    g.inspect = { kind: 'unit', uid: u.uid, zone, idx };
    sfx.play('click');
    renderAll();
  }

  // 右键快速锁定 / 解冻商店栏位（含升星触发的右侧额外两槽）
  document.addEventListener('contextmenu', e => {
    const cell = e.target.closest && e.target.closest('.slot-cell[data-shop-cell], .bonus-slot[data-bonus-cell]');
    if (!cell) return;
    e.preventDefault();
    const g = state.game;
    const isBonus = cell.hasAttribute('data-bonus-cell');
    const idx = Number(isBonus ? cell.dataset.bonusCell : cell.dataset.shopCell);
    const slot = isBonus ? (g.bonusOffers || [])[idx] : g.shop[idx];
    if (!slot || slot.sold) return;
    g.toggleSlotLock(isBonus ? 'bonus' : 'shop', idx);
    sfx.play('lock');
    toast(slot.locked
      ? (isBonus ? '❄️ 已冰冻：刷新后占用一个原商店槽位' : '🔒 已锁定：该选手下回合保留')
      : (isBonus ? '已解除冰冻：下次刷新将消失' : '🔓 已解除锁定'));
    renderAll();
  });

  // 事件委托
  document.addEventListener('click', e => {
    const closeBtn = e.target.closest('[data-close]');
    if (closeBtn) { closeModal(closeBtn.dataset.close); sfx.play('click'); return; }

    // 商店锁按钮
    const lockBtn = e.target.closest('[data-lock-kind]');
    if (lockBtn) {
      e.stopPropagation();
      state.game.toggleSlotLock(lockBtn.dataset.lockKind, Number(lockBtn.dataset.lockIdx));
      sfx.play('lock');
      renderAll();
      return;
    }

    // 道具点击
    const itemEl = e.target.closest('[data-item-slot]');
    if (itemEl && !e.target.closest('[data-lock-kind]')) {
      const idx = Number(itemEl.dataset.itemSlot);
      const g = state.game;
      const slot = g.itemShop[idx];
      if (!slot || slot.sold) return;
      state.moveSource = null;
      const r = g.selectItemTargetMode(idx);
      if (!r.ok) { toast(r.reason || '点券不足', 'warn'); sfx.play('lock'); }
      else if (r.cancelled) { sfx.play('click'); toast('已取消道具装配'); }
      else { sfx.play('click'); toast(`已选中「${D.getItem(r.itemId).name}」，请点击一名我方选手完成装备`); }
      renderAll();
      return;
    }

    // 商店选手点击（不是拖拽）
    const offerEl = e.target.closest('.unit-stand[data-offer-idx]');
    if (offerEl) {
      buyShopSlot(Number(offerEl.dataset.offerIdx), null, offerEl.dataset.fromBonus === '1');
      return;
    }

    // 已拥有选手点击
    const ownedEl = e.target.closest('.unit-stand[data-zone]');
    if (ownedEl) {
      handleUnitClick(ownedEl.dataset.zone, Number(ownedEl.dataset.idx));
      return;
    }

    // 空位点击移动
    const cell = e.target.closest('.slot-cell[data-zone]');
    if (cell && state.moveSource) {
      const zone = cell.dataset.zone, idx = Number(cell.dataset.idx);
      const src = state.moveSource;
      state.moveSource = null;
      const r = state.game.moveOrMerge(src.zone, src.idx, zone, idx);
      if (r.type === 'invalid') { toast(r.reason || '无法移动到该位置', 'warn'); sfx.play('lock'); }
      else sfx.play('equip');
      renderAll();
      return;
    }

    // 图鉴选手侦察点击 -> 在右侧打开详情预览
    const scoutU = e.target.closest('[data-scout-id]');
    if (scoutU) {
      state.game.inspect = { kind: 'offerById', id: scoutU.dataset.scoutId };
      // 直接在面板查看对手该选手技能：构造临时预览
      showQuickPlayerInfo(scoutU.dataset.scoutId);
    }
  });

  function showQuickPlayerInfo(playerId) {
    const def = D.getPlayer(playerId);
    const role = D.ROLES[def.role], rgb = hexToRgb(role.color);
    $('inspectorPanel').innerHTML = `<div class="panel-head compact"><h2>敌方选手情报</h2><span class="panel-kicker">OPPONENT INTEL</span></div>
      <div style="--role-c:${role.color};--role-rgb:${rgb}">
        <div class="insp-hero"><div class="insp-fig"><img src="${def.img}"></div>
          <div class="insp-meta"><span class="insp-role">${role.name} · ${def.gradeName}(${def.gradeTag}) · T${def.tier}</span><div class="insp-name">${esc(def.name)}</div><div class="insp-cn">${esc(def.cn)}</div><div class="insp-cn" style="color:#5ef2df;font-size:11px">${esc(def.teamNow || def.team)}</div></div>
        </div>
        <div class="insp-skill-box"><div class="isb-head"><span class="isb-name">${esc(SKILL_NAMES(def.id))}</span><span class="isb-trigger">${esc(def.skill.style)} · ${esc(def.skill.triggerLabel)}</span></div><div class="isb-desc">${D.skillDesc(def, 0)}</div></div>
        <div class="insp-next">联动组合：${def.bonds.map(b => esc(D.COMBOS && D.COMBOS[b] ? D.COMBOS[b].name : b)).join(' / ')}</div>
        <div class="insp-tagline">${esc(def.tagline)}</div>
      </div>`;
  }

  // ================= HTML5 拖拽 =================
  document.addEventListener('dragstart', e => {
    const owned = e.target.closest && e.target.closest('.unit-stand[data-uid]');
    if (owned) {
      const zone = owned.dataset.zone, idx = Number(owned.dataset.idx);
      state.dragData = { type: 'owned', zone, idx, uid: owned.dataset.uid };
      owned.classList.add('dragging');
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', state.dragData.uid); }
      $('sellDropzone').classList.add('active');
      return;
    }
    const offer = e.target.closest && e.target.closest('.unit-stand[data-offer-idx]');
    if (offer) {
      state.dragData = { type: 'shop', offerIdx: Number(offer.dataset.offerIdx), fromBonus: offer.dataset.fromBonus === '1' };
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'shop:' + state.dragData.offerIdx); }
      return;
    }
    const item = e.target.closest && e.target.closest('[data-item-slot]');
    if (item && !e.target.closest('[data-lock-kind]')) {
      state.dragData = { type: 'item', itemSlotIdx: Number(item.dataset.itemSlot) };
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'item'); }
    }
  });

  document.addEventListener('dragend', e => {
    const dragging = document.querySelectorAll('.unit-stand.dragging');
    dragging.forEach(el => el.classList.remove('dragging'));
    document.querySelectorAll('.drop-hover, .sell-dropzone.over').forEach(el => el.classList.remove('drop-hover', 'over'));
    $('sellDropzone').classList.remove('active');
    setTimeout(() => { state.dragData = null; }, 30);
  });

  document.addEventListener('dragover', e => {
    if (!state.dragData) return;
    const cell = e.target.closest('.slot-cell[data-zone]');
    const unitEl = e.target.closest('.unit-stand[data-zone]');
    const sellZ = e.target.closest('#sellDropzone');
    if (cell || unitEl || sellZ) e.preventDefault();
    document.querySelectorAll('.slot-cell.drop-hover').forEach(el => { if (el !== cell) el.classList.remove('drop-hover'); });
    if (cell && state.dragData.type !== 'item') cell.classList.add('drop-hover');
    if (sellZ && state.dragData.type === 'owned') sellZ.classList.add('over');
  });

  document.addEventListener('drop', e => {
    if (!state.dragData) return;
    const d = state.dragData;
    const sellZ = e.target.closest('#sellDropzone');
    if (sellZ && d.type === 'owned') {
      e.preventDefault();
      const r = state.game.sellByUid(d.uid);
      if (r.ok) { sfx.play('sell'); toast(`出售成功，返还 <b>${r.refund} 点券</b>`); }
      cleanupDrag();
      renderAll();
      return;
    }
    const unitEl = e.target.closest('.unit-stand[data-zone]');
    const cell = e.target.closest('.slot-cell[data-zone]') || (unitEl ? unitEl.closest('.slot-cell') : null);
    if (cell) {
      e.preventDefault();
      const zone = cell.dataset.zone, idx = Number(cell.dataset.idx);
      const g = state.game;
      state.moveSource = null;
      if (d.type === 'owned') {
        const r = g.moveOrMerge(d.zone, d.idx, zone, idx);
        if (r.type === 'merge') { sfx.play('merge'); toast('⭐ 合成升星！', 'gold'); }
        else if (r.type === 'invalid') toast(r.reason || '无法移动', 'warn');
        else sfx.play('equip');
      } else if (d.type === 'shop') {
        buyShopSlot(d.offerIdx, zone, !!d.fromBonus);
      } else if (d.type === 'item') {
        g.itemTargeting = d.itemSlotIdx;
        const r = g.applyItemToUnit(g[zone][idx] ? g[zone][idx].uid : '');
        if (r.ok) { sfx.play('equip'); toast('道具装备成功！'); }
        else { g.itemTargeting = null; toast('请拖到一名有效选手身上使用道具', 'warn'); }
      }
      cleanupDrag();
      renderAll();
    }
  });

  function cleanupDrag() {
    state.dragData = null;
    document.querySelectorAll('.dragging, .drop-hover, .sell-dropzone.over, .sell-dropzone.active').forEach(el => el.classList.remove('dragging', 'drop-hover', 'over', 'active'));
  }

  // ================= 顶部与底部按钮 =================
  $('btnReroll').onclick = () => {
    const r = state.game.reroll();
    if (!r.ok) { toast(r.reason, 'warn'); sfx.play('lock'); return; }
    state.moveSource = null;
    sfx.play('reroll');
    renderAll();
  };
  $('btnLockAll').onclick = () => { state.game.toggleLockAll(); sfx.play('lock'); renderAll(); };
  $('btnAutoFill').onclick = () => { state.game.autoFillAndOrganize(); state.moveSource = null; sfx.play('equip'); toast('已自动补满空位并按前排哨位 → 决斗 → 烟位/先锋整理站位'); renderAll(); };
  $('btnCancelItemTarget') && ($('btnCancelItemTarget').onclick = () => { state.game.itemTargeting = null; renderAll(); });
  document.addEventListener('click', e => {
    if (e.target && e.target.id === 'btnCancelItemTarget') { state.game.itemTargeting = null; sfx.play('click'); renderAll(); }
  });

  $('finisherSelect').onchange = e => {
    state.finisherId = e.target.value;
    saveSettings();
    const f = D.getFinisher(state.finisherId);
    $('finisherDot').style.background = f.c1;
    sfx.play('finisher', { motif: f.motif });
    toast(`枪皮终结特效已切换为：<b>${f.name}</b>`);
    syncLandingSwatches();
  };
  $('btnSound').onclick = () => { sfx.muted = !sfx.muted; saveSettings(); renderHud(); if (!sfx.muted) sfx.play('click'); };
  $('btnCodex').onclick = () => { renderCodex(); openModal('codexModal'); sfx.play('click'); };
  $('btnGuide').onclick = () => { openModal('guideModal'); sfx.play('click'); };

  function armTwoStepRestart(key, defaultHtml, confirmHtml, fn) {
    const btn = key === 'campaign' ? $('btnRestartRun') : $('btnSandboxFromRun');
    if (state.pendingRestart === key) {
      clearTimeout(state.pendingRestartTimer);
      state.pendingRestart = null;
      btn.textContent = defaultHtml;
      fn();
      return;
    }
    state.pendingRestart = key;
    btn.textContent = confirmHtml;
    clearTimeout(state.pendingRestartTimer);
    state.pendingRestartTimer = setTimeout(() => {
      state.pendingRestart = null;
      btn.textContent = defaultHtml;
    }, 2800);
  }

  $('btnRestartRun').onclick = () => armTwoStepRestart('campaign', '重开巡回赛', '确认重开？再点一次', () => startNewRun('campaign'));
  $('btnSandboxFromRun').onclick = () => armTwoStepRestart('sandbox', '表演赛模式', '切换表演赛？再点一次', () => startNewRun('sandbox'));

  // ================= 开局与模式 =================
  function startNewRun(mode) {
    cancelBattleLoop();
    closeModal('runEndModal');
    closeModal('battleModal');
    state.game = new GameState();
    state.game.newRun(mode);
    state.started = true;
    state.moveSource = null;
    state.pendingGameOver = null;
    closeModal('landingModal');
    renderAll();
    sfx.play('merge');
    toast(mode === 'sandbox' ? '表演赛已开启：全卡池 T1–T6 解锁，每回合 35 点券！' : '巡回赛开始！祝武运昌隆，冲击 10 座胜场奖杯！');
  }

  function continueSavedRun() {
    const loaded = GameState.load();
    if (!loaded) { toast('未找到有效存档，已为你开启新局', 'warn'); startNewRun('campaign'); return; }
    state.game = loaded;
    state.started = true;
    closeModal('landingModal');
    renderAll();
    sfx.play('buy');
    toast(`继续巡回赛：第 ${state.game.round} 回合备战阶段`);
  }

  // ================= 图鉴 =================
  function renderCodex() {
    const f = state.codexFilter;
    document.querySelectorAll('.filter-chip').forEach(b => b.classList.toggle('active', b.dataset.role === f));
    const rankFilter = f.startsWith('grade');
    const grade = rankFilter ? Number(f.slice(5)) : 0;
    const list = rankFilter ? D.PLAYERS : D.PLAYERS.filter(p => f === 'all' || p.role === f);
    const shown = rankFilter ? list.filter(p => p.tier === grade) : list;
    $('codexGrid').innerHTML = shown.map(p => {
      const r = D.ROLES[p.role], rgb = hexToRgb(r.color);
      const link = p.sourceUrl ? `<a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">查看原出处 ↗</a>` : '';
      return `<div class="codex-entry" style="--role-c:${r.color};--role-rgb:${rgb}">
        <div class="ce-fig"><img src="${p.img}" alt="${esc(p.name)}"></div>
        <div class="ce-info">
          <div class="ce-name"><strong>#${p.rank} ${esc(p.name)}</strong><span>${esc(p.cn)}</span><span class="grade-tag g-${p.gradeTag}">${p.gradeName}(${p.gradeTag}) · T${p.tier} · ×${p.gradePower}</span></div>
          <div class="ce-badges"><span class="ce-badge">${r.name}</span><span class="ce-badge">基础 ${p.atk}攻/${p.hp}血</span><span class="ce-badge">羁绊:${esc(p.team)}</span></div>
          <div class="ce-skill" style="margin-bottom:3px;color:#5ef2df">现效力/状态：${esc(p.teamNow || p.team)} ｜ ${esc(p.evidence)}</div>
          <div class="ce-skill" style="margin-bottom:3px;color:#ffcf40"><b>${esc(SKILL_NAMES(p.id))}</b> · ${esc(p.skill.style)}（${esc(p.skill.triggerLabel)}）：${D.skillDesc(p, 0)}</div>
          <div class="ce-skill" style="margin-bottom:3px;color:#5ef2df">联动组合：${p.bonds.map(b => {
            const cb = D.COMBOS && D.COMBOS[b];
            return cb ? `<span title="${esc(cb.basis + ' / ' + cb.chain)}">${b} ${esc(cb.name)}(${cb.rating})</span>` : esc(b);
          }).join(' · ')} ｜ 升星：${esc(p.starPerk)}</div>
          <div class="ce-pose">摆拍版本：${esc(p.poseNote)}${link}</div>
        </div>
      </div>`;
    }).join('');
  }

  document.querySelectorAll('.filter-chip').forEach(b => {
    b.onclick = () => { state.codexFilter = b.dataset.role; renderCodex(); sfx.play('click'); };
  });
  $('btnLandingCodex').onclick = () => { renderCodex(); openModal('codexModal'); };
  $('btnLandingGuide').onclick = () => { openModal('guideModal'); };

  // ================= 首屏终结特效预览 =================
  function syncLandingSwatches() {
    $('landingFinishers').innerHTML = D.FINISHERS.map(f => `<button class="fin-swatch ${state.finisherId === f.id ? 'active' : ''}" data-hero-fin="${f.id}"><i style="background:${f.c1};box-shadow:0 0 8px ${f.c1}"></i>${f.name}</button>`).join('');
    document.querySelectorAll('[data-hero-fin]').forEach(b => {
      b.onclick = () => {
        state.finisherId = b.dataset.heroFin;
        saveSettings();
        if ($('finisherSelect')) $('finisherSelect').value = state.finisherId;
        syncLandingSwatches();
        const fin = D.getFinisher(state.finisherId);
        $('finisherDot').style.background = fin.c1;
        playHeroFinisherDemo(fin);
      };
    });
  }

  function playHeroFinisherDemo(fin) {
    cancelAnimationFrame(state.heroFxRaf);
    sfx.play('finisher', { motif: fin.motif });
    const cv = $('heroFxCanvas');
    const host = cv.parentElement;
    cv.width = host.clientWidth || 900;
    cv.height = host.clientHeight || 590;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const cx = W * 0.5, groundY = H - 68, by = H - 26;
    const t0 = performance.now();
    function frame(now) {
      const t = (now - t0) / 1000;
      if (t > 2.0) { ctx.clearRect(0, 0, W, H); return; }
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = clamp01(Math.min(t / 0.15, (2 - t) / 0.35));
      // 脚下光环
      ctx.save(); ctx.translate(cx, groundY); ctx.scale(1, 0.28);
      ctx.strokeStyle = fin.c1; ctx.lineWidth = 6;
      const r = 50 + Math.min(1, t / 0.2) * 90;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = fin.c2; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, t, t + Math.PI * 1.5); ctx.stroke();
      ctx.restore();
      // 地面光束
      const lg = ctx.createLinearGradient(0, groundY, 0, groundY - 200);
      lg.addColorStop(0, fin.c1 + '88'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(cx - 40, groundY); ctx.lineTo(cx - 10, groundY - 190 * Math.min(1, t * 5)); ctx.lineTo(cx + 10, groundY - 190 * Math.min(1, t * 5)); ctx.lineTo(cx + 40, groundY); ctx.fill();
      // 下方击杀横幅
      const s = Math.min(1, t / 0.18) * (t < 0.22 ? 0.8 + t * 1 : 1);
      ctx.translate(cx, by - 20); ctx.scale(s, s);
      ctx.fillStyle = fin.c1;
      ctx.beginPath(); ctx.moveTo(-30, -20); ctx.lineTo(-165, -15); ctx.lineTo(-140, 0); ctx.lineTo(-165, 16); ctx.lineTo(-30, 20); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(30, -20); ctx.lineTo(165, -15); ctx.lineTo(140, 0); ctx.lineTo(165, 16); ctx.lineTo(30, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(10,12,20,0.95)'; ctx.strokeStyle = fin.c2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-115, -22); ctx.lineTo(115, -22); ctx.lineTo(125, 0); ctx.lineTo(115, 22); ctx.lineTo(-115, 22); ctx.lineTo(-125, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fin.c2; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(fin.en + ' · 枪皮风击杀特效预览', 0, -4);
      ctx.fillStyle = '#fff'; ctx.font = '700 16px "Microsoft YaHei", sans-serif';
      ctx.fillText('终结 · 在击杀者下方触发', 0, 15);
      ctx.restore();
      state.heroFxRaf = requestAnimationFrame(frame);
    }
    state.heroFxRaf = requestAnimationFrame(frame);
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  // ================= 战斗流程 =================
  $('btnStartBattle').onclick = () => startBattle();

  function startBattle() {
    const g = state.game;
    if (!g.team.length) { toast('请至少上阵 1 名选手再开始比赛！', 'warn'); return; }
    g.itemTargeting = null;
    state.moveSource = null;
    state.pendingGameOver = null;
    state.battleActive = true;
    state.paused = false;
    state.speed = 1;
    $('btnPauseBattle').textContent = '⏸ 暂停';
    $('battleResult').style.display = 'none';
    $('btnCloseResult').style.display = 'none';
    document.querySelectorAll('.speed-btn').forEach(b => b.classList.toggle('active', b.dataset.speed === '1'));

    $('btMyName').textContent = '你的首发阵容';
    $('btEnemyName').textContent = g.opponent.name;
    $('btMyAlive').textContent = g.team.length;
    $('btEnemyAlive').textContent = g.opponent.units.length;
    $('btRoundLabel').textContent = `ROUND ${String(g.round).padStart(2, '0')} · ${g.opponent.tag}`;
    $('btClock').textContent = '00:00';

    const myPack = g.team.map((u, i) => Object.assign({}, u, { slotIdx: i }));
    const enPack = g.opponent.units.map((u, i) => Object.assign({}, u, { slotIdx: i }));

    openModal('battleModal');
    sfx.unlock();

    state.battle = new BattleEngine({
      canvas: $('battleCanvas'),
      myTeam: myPack,
      enemyTeam: enPack,
      round: g.round,
      finisherId: state.finisherId,
      myName: '你的首发阵容',
      enemyName: g.opponent.name,
      onSound: (t, d) => sfx.play(t, d),
      onLiveState: s => {
        $('btMyAlive').textContent = s.myAlive;
        $('btEnemyAlive').textContent = s.enemyAlive;
      },
      onEnd: handleBattleEnd
    });
    state.lastTs = performance.now();
    cancelAnimationFrame(state.raf);
    state.raf = requestAnimationFrame(tickBattle);
  }

  function tickBattle(now) {
    if (!state.battle || !state.battleActive) return;
    const rawDt = Math.min(0.06, (now - state.lastTs) / 1000);
    state.lastTs = now;
    const b = state.battle;
    if (!state.paused && !b.finished) {
      const simDt = rawDt * state.speed;
      const steps = Math.min(30, Math.max(1, Math.ceil(simDt / (1 / 60))));
      for (let i = 0; i < steps && !b.finished; i++) b.step(simDt / steps);
      $('btClock').textContent = fmtClock(b.time);
      $('btMyAlive').textContent = b.alive(0).length;
      $('btEnemyAlive').textContent = b.alive(1).length;
    }
    b.draw();
    if (!b.finished) state.raf = requestAnimationFrame(tickBattle);
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function cancelBattleLoop() {
    state.battleActive = false;
    cancelAnimationFrame(state.raf);
    state.battle = null;
  }

  function handleBattleEnd(res) {
    if (!state.battle) return;
    state.battle.draw();
    const g = state.game;
    const outcome = g.applyBattleOutcome(res.outcome, res);
    state.pendingGameOver = outcome.gameOver ? outcome : null;

    const boxCls = res.outcome === 'win' ? 'win' : (res.outcome === 'lose' ? 'lose' : 'draw');
    const banner = res.outcome === 'win' ? 'VICTORY' : (res.outcome === 'lose' ? 'DEFEAT' : 'DRAW');
    const cnBanner = res.outcome === 'win' ? '回合获胜' : (res.outcome === 'lose' ? '回合失利' : '战术平局');
    let sub = '';
    if (res.outcome === 'win') sub = `胜场奖杯 +1（当前 ${g.trophies}/${g.targetTrophies}）${g.streak >= 2 ? ' · 触发连胜奖励：下回合额外 +1 点券' : ''}`;
    else if (res.outcome === 'lose') sub = g.mode === 'campaign' ? `赛点生命 -1（剩余 ${g.life}/${g.maxLife}）` : '表演赛模式：不扣除赛点生命';
    else sub = '双方战平，胜场与赛点生命均保持不变';
    sub += ` ｜ 对决用时 ${res.duration.toFixed(1)}s`;

    const allRows = [
      ...res.myStats.map(s => ({ ...s, sideTxt: '我方', sideColor: '#2bf5ea' })),
      ...res.enemyStats.map(s => ({ ...s, sideTxt: '敌方', sideColor: '#ff8a94' }))
    ].sort((a, b) => b.damage - a.damage);
    const maxDmg = allRows.length ? allRows[0].damage : 0;

    const tableRows = allRows.map(r => `<tr>
      <td><span style="color:${r.sideColor};font-size:11px">[${r.sideTxt}]</span> <b>${esc(r.name)}</b> <span style="color:#ffcf40;font-size:10px">${r.level === 3 ? '3★满' : (r.level === 2 ? '2★' : '0★')}</span> ${r.damage === maxDmg && maxDmg > 0 ? '<span class="br-mvp">MVP</span>' : ''}</td>
      <td>${r.kills}</td><td>${r.damage}</td><td style="color:${r.survived ? '#5ef2df' : '#ff8a94'}">${r.survived ? '存活 ' + r.hpLeft + '血' : '阵亡'}</td>
    </tr>`).join('');

    const nextGold = g.mode === 'sandbox' ? 35 : 10 + (g.streak >= 2 ? 1 : 0);
    $('battleResult').innerHTML = `<div class="br-box ${boxCls}">
      <div style="font-family:Rajdhani;font-size:12px;letter-spacing:2px;color:#8d98ab">ROUND ${String(g.round).padStart(2, '0')} POST-MATCH // ${cnBanner}</div>
      <div class="br-banner">${banner}</div>
      <div class="br-sub">${sub}</div>
      <table class="br-stats"><thead><tr><th>选手数据面板</th><th>击杀 K</th><th>伤害 DMG</th><th>状态</th></tr></thead><tbody>${tableRows}</tbody></table>
      <div class="br-sub" style="margin-top:12px;font-size:12px;color:#7ff7e7">${outcome.gameOver ? '本场巡回赛已到达终局条件，点击查看终局结算！' : `下一回合补给预算：<b>${nextGold} 点券</b>（未花完的本回合点券不会保留）`}</div>
    </div>`;
    $('battleResult').style.display = 'flex';
    $('btnCloseResult').style.display = 'inline-block';
    $('btnCloseResult').textContent = outcome.gameOver ? '查看终局结算 →' : '进入下一回合备战 →';
    $('btMyAlive').textContent = res.myAlive;
    $('btEnemyAlive').textContent = res.enemyAlive;

    if (outcome.gameOver) sfx.play(outcome.wonChamp ? 'champion' : 'lose');
    renderHud();
  }

  $('btnPauseBattle').onclick = () => {
    if (!state.battle || state.battle.finished) return;
    state.paused = !state.paused;
    state.lastTs = performance.now();
    $('btnPauseBattle').textContent = state.paused ? '▶ 继续' : '⏸ 暂停';
  };
  document.querySelectorAll('.speed-btn').forEach(b => {
    b.onclick = () => {
      state.speed = parseFloat(b.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach(x => x.classList.toggle('active', x === b));
      sfx.play('click');
    };
  });
  $('btnSkipBattle').onclick = () => {
    if (!state.battle || state.battle.finished) return;
    state.battle.fastForward();
  };

  $('btnCloseResult').onclick = () => {
    cancelBattleLoop();
    closeModal('battleModal');
    const g = state.game;
    if (state.pendingGameOver) {
      const og = state.pendingGameOver;
      state.pendingGameOver = null;
      if (!og.wonChamp) GameState.clearSave();
      showRunEnd(og.wonChamp, og.wonChamp && g.mode === 'sandbox');
    } else {
      const prevTier = g.maxShopTier();
      g.advanceToNextRound();
      const newTier = g.maxShopTier();
      state.moveSource = null;
      renderAll();
      if (newTier > prevTier) toast(`🔓 解锁第${newTier}阶段 T${newTier} · ${D.GRADE_LABELS[newTier]}：技能强度 ×${D.GRADE_POWER[newTier]}，越靠后越强！`, 'gold');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  function showRunEnd(champion, allowContinueSandbox) {
    const g = state.game;
    const best = [...g.team].sort((a, b) => b.atk - a.atk)[0];
    $('runEndContent').innerHTML = `
      <div class="re-icon">${champion ? '🏆' : '💥'}</div>
      <div class="re-title" style="color:${champion ? '#ffcf40' : '#ff6b78'}">${champion ? 'CHAMPIONS' : 'RUN ENDED'}</div>
      <div class="re-sub">${champion ? '恭喜夺得 VCT 巡回赛冠军！10 座胜场奖杯收入囊中！' : '战队赛点生命归零，本次巡回赛止步于此。调整阵容再战一届！'}</div>
      <div class="re-grid">
        <div class="re-stat"><strong>${g.trophies}</strong><span>胜场奖杯</span></div>
        <div class="re-stat"><strong>${g.stats.merges}</strong><span>合成升星次数</span></div>
        <div class="re-stat"><strong>${g.stats.kills}</strong><span>总击杀数 K</span></div>
        <div class="re-stat"><strong>${g.round}</strong><span>征战回合</span></div>
        <div class="re-stat"><strong>${(g.stats.damage / 1000).toFixed(1)}k</strong><span>累计造成伤害</span></div>
        <div class="re-stat"><strong>${best ? esc(D.getPlayer(best.id).name) : '-'}</strong><span>收官王牌</span></div>
      </div>
      <div class="re-actions">
        <button class="mode-btn primary" id="btnReCampaign" style="max-width:230px"><strong style="font-size:16px">再来一局巡回赛</strong></button>
        <button class="mode-btn" id="btnReSandbox" style="max-width:230px"><strong style="font-size:16px">全解锁表演赛</strong></button>
        ${allowContinueSandbox ? `<button class="mode-btn" id="btnReContinue" style="max-width:230px"><strong style="font-size:16px">继续当前表演赛</strong></button>` : ''}
      </div>`;
    openModal('runEndModal');
    if (champion) sfx.play('champion');
    $('btnReCampaign').onclick = () => { GameState.clearSave(); startNewRun('campaign'); };
    $('btnReSandbox').onclick = () => { startNewRun('sandbox'); };
    if (allowContinueSandbox) $('btnReContinue').onclick = () => {
      closeModal('runEndModal');
      g.trophies = 0;
      g.advanceToNextRound();
      renderAll();
    };
  }

  // ================= 背景弹窗点击外部关闭 & 键盘 =================
  document.querySelectorAll('.sub-modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m && m.id !== 'runEndModal') closeModal(m.id); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      ['codexModal', 'guideModal'].forEach(id => { if ($(id).style.display !== 'none') closeModal(id); });
    }
    if (e.key === ' ' && state.battleActive && state.battle && !state.battle.finished) {
      e.preventDefault();
      $('btnPauseBattle').click();
    }
  });
  document.addEventListener('pointerdown', () => sfx.unlock(), { once: true });

  // ================= 首屏按钮 =================
  $('btnStartCampaign').onclick = () => startNewRun('campaign');
  $('btnStartSandbox').onclick = () => startNewRun('sandbox');
  $('btnContinueSave').onclick = () => continueSavedRun();

  // 轻量调试句柄（便于自动化测试与排查，不影响正常游玩）
  window.__VCT_APP = { state, renderAll, startNewRun, startBattle, buyShopSlot, sfx };

  // 初始化
  (function init() {
    const sel = $('finisherSelect');
    sel.innerHTML = D.FINISHERS.map(f => `<option value="${f.id}">终结：${f.name}</option>`).join('');
    sel.value = state.finisherId;
    syncLandingSwatches();
    const fin = D.getFinisher(state.finisherId);
    $('finisherDot').style.background = fin.c1;

    if (GameState.hasSave()) {
      $('continueSaveWrap').style.display = 'block';
      try {
        const j = JSON.parse(localStorage.getItem('vct_auto_clash_save_v1'));
        $('saveRoundLabel').textContent = j.round || 1;
      } catch (e) { /* ignore */ }
    }
    renderAll();
    // 首屏展示一次康康脚下特效预览
    setTimeout(() => { if ($('landingModal').style.display !== 'none') playHeroFinisherDemo(fin); }, 900);
  })();
})();
