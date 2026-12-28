/* VCT AUTO CHESS — 《选手技能图鉴与联动手册》60 技能 + C1~C17 五人联动
 * 触发枚举：battleStart / beforeAttack / afterAttack / afterHurt / onFaint /
 *          onKill / onFirstKill / onAllyFaint / onEnemyFaint / roundEnd /
 *          lastAlive / lastTwo / shieldBreak / turretFaint / allyAttack /
 *          allyFirstAttack / allyKill / allyFirstKill
 * 所有数值为 0★ 基线，引擎按星级（0★×1 / 2★×1.25 / 3★×1.5）与战术笔记本加成放大。
 */
(function (global) {
  'use strict';

  const DATA = global.VCT_DATA;
  if (!DATA) throw new Error('skills.js must load after data.js');

  // ============ 17 组 5 人联动组合 ============
  const COMBOS = {
    C1: { name: 'PRX 2023 混沌王朝', rating: 'T0', members: ['something', 'jinggg', 'f0rsaken', 'd4v41', 'mindfreak'],
      basis: 'Paper Rex 2023 全球冠军赛亚军核心', chain: 'f0rsakeN 标记前排并喂给 something 先攻与 +6；Jinggg 压血补刀；d4v41 与 Mindfreak 兜住残局。',
      style: '进攻爆发 / 残局双保险' },
    C2: { name: 'PRX 2026 侦查推进', rating: 'T0', members: ['something', 'f0rsaken', 'patmen', 'invy', 'primmie'],
      basis: 'Paper Rex 2026 新阵（PatMen / invy 加入）', chain: 'PatMen 与 f0rsakeN 双重标记前排，标记增伤被先攻与满血斩杀同时计价；invy 与 Primmie 形成边线双核。',
      style: '信息转化 / 精准集火' },
    C3: { name: 'EDG 2024 冠军五核', rating: 'T0', members: ['zmjjkk', 'nobody', 'smoggy', 'chichoo', 's1mon'],
      basis: 'EDward Gaming 2024 首尔夺冠阵容', chain: 'Smoggy 压低敌方输出，nobody 与 S1Mon 喂康康先攻；CHICHOO 嘲讽留哨戒，五人共保康康活着打完第二枪。',
      style: '标准体系 / 攻守闭环' },
    C4: { name: 'EDG 2026 续约骨架', rating: 'T1', members: ['zmjjkk', 'nobody', 'smoggy', 'jieni7', 'stew'],
      basis: 'EDG 2026 冠军班底 + Jieni7 / stew 续约', chain: 'Jieni7 识别阵容给康康 +3，stew 吃左侧联动补枪，把固定分工改成弹性补位。',
      style: '稳健运营 / 双补枪' },
    C5: { name: 'XLG 三哨暴力平推', rating: 'T0', members: ['rarga', 'wsleo', 'lysoar', 'happywei', 'd4v41'],
      basis: 'XLG 2026-2027 阵容（d4v41 加盟）', chain: '三哨铺出多层护盾与嘲讽哨戒，破盾触发 Lysoar 反击与 happywei 反伤，防守资源变成 Rarga/WsLeo 的推进燃料。',
      style: '护盾压进 / 残局兜底' },
    C6: { name: 'TYL 2026 年度冠军', rating: 'T0', members: ['splash', 'slowly', 'siufatbb', 'erv', 'yoyo'],
      basis: 'TYL 2026 VCT CN 年度总冠军阵容', chain: 'slowly 与 Yoyo 双标记，把先攻、击杀全队增益全喂给 Splash；Erv 补刀，SiuFatBB 保节奏不断档。',
      style: '先手滚雪球 / 双核驱动' },
    C7: { name: 'TYL 中坚补枪链', rating: 'T1', members: ['erv', 'splash', 'slowly', 'siufatbb', 'zhe'],
      basis: 'TYL 2026 同队，侧重 slowly 与中坚位衔接', chain: 'Erv 压血、Splash 收割，zhe 标记敌方后排高攻，SiuFatBB 轮末治疗稳住回合。',
      style: '低资源补枪 / 轮次稳定' },
    C8: { name: 'LOUD 两代冠军谱系', rating: 'T0', members: ['aspas', 'lukxo', 'erde', 'babybay', 'delb'],
      basis: 'LOUD 2022（aspas）与 2026（erde / lukxo）俱乐部谱系', chain: 'erde 与 BABYBAY 叠减攻，deLb 给 aspas 首攻 +3，aspas 与 lukxo 用美洲枪法吃满容错。',
      style: '冠军指挥 / 美洲火力' },
    C9: { name: 'Vitality / FNC 三冠谱系', rating: 'T0', members: ['chronicle', 'boaster', 'alfajer', 'nats', 'sayonara'],
      basis: 'Chronicle（Gambit/FNC/VIT）、Boaster/Alfajer（FNC）、nAts（Gambit）', chain: 'Boaster 全队增益、Alfajer 放哨戒，Chronicle 复制吃满多定位奖励；nAts 与 Sayonara 接管残局反打。',
      style: '体系兼容 / 残局控制' },
    C10: { name: 'G2 / 美洲指挥链', rating: 'T1', members: ['marteen', 'crashies', 'trent', 'valyn', 'tenz'],
      basis: 'G2 2026（valyn / trent）+ 美洲同赛区 Crashies / TenZ / marteenn', chain: 'Crashies 与 valyn 把先攻、减攻、护盾集中给 marteenn；trent/TenZ 负责首波未终结时的转局。',
      style: '先手开点 / 高梯护航' },
    C11: { name: '韩国瞄准与兜底链', rating: 'T1', members: ['dambi', 'xross', 'izu', 'mako', 'k1ra'],
      basis: 'Gen.G / NS / T1 / DRX 韩国赛区主力谱系', chain: 'MaKo 标记固定集火目标，Dambi 开、iZu 接、Xross 收，K1ra 兜底，形成瞄准接力。',
      style: '首杀继承 / 残局兜底' },
    C12: { name: 'XLG / DRG 轮换防线', rating: 'T2', members: ['life', 'kai', 'vo0kashu', 'lysoar', 'happywei'],
      basis: 'XLG 与 DRG/CN 轮换位', chain: '三哨铺出两座哨戒与两层护盾，Kai 先手、Life 补枪，靠定位互补成型。',
      style: '低资源守线 / 可替换' },
    C13: { name: 'FNC 2026 指挥传承', rating: 'T1', members: ['chronicle', 'valyn', 'boaster', 'alfajer', 'trent'],
      basis: 'valyn 2026 年 11 月加盟 FNC，与 Boaster / Alfajer / Chronicle 同队谱系', chain: 'valyn 与 Boaster 前后排双向减攻，Chronicle 复制不空转，Alfajer 与 trent 兜住后半段。',
      style: '双指挥 / 减攻叠加' },
    C14: { name: '冠军残局博物馆', rating: 'T2', members: ['sayonara', 'chronicle', 'boaster', 'alfajer', 'nats'],
      basis: '跨队「残局 / 兜底」主题组合', chain: '把被先手变成触发条件，Chronicle 复制 Sayonara 反打使收益翻倍，Alfajer 与 nAts 锁死残局。',
      style: '主题联动 / 反打专精' },
    C15: { name: 'BLG 2025-2026 冠军核心', rating: 'T1', members: ['whzy', 'nephh', 'knight', 'smoggy', 'yosemite'],
      basis: 'BLG 2025 CN 年度冠军核心 + Smoggy / yosemite', chain: '三层控场把敌方前排压到 -9 起，Knight 给 whzy 套盾，全部资源集中于 whzy 进场。',
      style: '钢枪指挥 / 决斗爆发' },
    C16: { name: '南美火力与指挥补位', rating: 'T1', members: ['aspas', 'demon1', 'kingg', 'bang', 'stax'],
      basis: 'LEVIATÁN 的 KiNgg / aspas 谱系 + 美洲同赛区', chain: 'KiNgg 减攻挂标记同时服务 aspas 与 Demon1，bang/stax 兜住 Demon1 过载后的回落空档。',
      style: '高波动爆发 / 双指挥兜底' },
    C17: { name: 'T1-T2 替补实验阵', rating: 'T2', members: ['razziss', 'life', 'aaaay', 'heybay', 'satoshi'],
      basis: '无一级数据 / 替补新人跨队主题阵', chain: '一个开点、一个补枪、一个减攻、一个布置、一个残局，五项齐全但数值严格压在 T1。',
      style: '低数值 / 教学样本' }
  };
  const COMBO_RATING_MULT = { T0: 1, T1: 0.75, T2: 0.5 };

  // ============ 60 人技能元数据与处理器 ============
  // desc 三档：0★ / 2★ / 3★（升星数值约 ×1.25 / ×1.5）
  const SKILLS = {
    // ---------- T6 · 一等 S ----------
    something: {
      name: '即兴甩枪', style: '数值叠加', team: 'Paper Rex', role: 'duelist', links: ['C1', 'C2'], triggerLabel: '开场 / 攻击前 / 首杀',
      desc: [
        '开场 <b>+8 攻</b>并获得<b>先攻</b>；攻击前若自身攻击低于目标，再 <b>+4 攻</b>；本场首次击杀后立即获得 <b>1 次额外攻击</b>。',
        '开场 <b>+10 攻</b>并获得<b>先攻</b>；攻击前若自身攻击低于目标，再 <b>+5 攻</b>；本场首次击杀后立即获得 <b>1 次额外攻击</b>。',
        '开场 <b>+12 攻</b>并获得<b>先攻</b>；攻击前若自身攻击低于目标，再 <b>+6 攻</b>；本场首次击杀后立即获得 <b>1 次额外攻击</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(8)); c.firstStrike(c.u); },
        beforeAttack(c) { if (c.u.atk < c.target.atk) c.atk(c.u, c.val(4)); },
        onFirstKill(c) { c.extraAttack(c.u); }
      }
    },
    erde: {
      name: '圣域指令', style: '削弱对手', team: 'LOUD', role: 'controller', links: ['C8', 'C9'], triggerLabel: '开场 / 残局',
      desc: [
        '开场使敌方全体 <b>-4 攻</b>，己方最前排获得 <b>2 层护盾</b>；我方仅剩 ≤2 人时，敌全体再 <b>-3 攻</b>，治疗生命最低友方 <b>12</b>。',
        '开场敌全体 <b>-5 攻</b>，前排 <b>2 层护盾</b>；残局敌全体再 <b>-4 攻</b>，治疗最低血友方 <b>15</b>。',
        '开场敌全体 <b>-6 攻</b>，前排 <b>3 层护盾</b>；残局敌全体再 <b>-5 攻</b>，治疗最低血友方 <b>18</b>。'
      ],
      on: {
        battleStart(c) { c.foes().forEach(f => c.reduceAtk(f, c.val(4))); c.shield(c.front(0), 2); },
        lastTwo(c) { c.foes().forEach(f => c.reduceAtk(f, c.val(3))); c.heal(c.lowestAlly(), c.val(12)); }
      }
    },
    zmjjkk: {
      name: '回头望', style: '数值叠加', team: 'EDward Gaming', role: 'duelist', links: ['C3', 'C4'], triggerLabel: '开场 / 攻击前 / 击杀',
      desc: [
        '开场 <b>+7 攻</b>与 <b>1 层护盾</b>；攻击前若本场受过伤，额外 <b>+6 攻</b>；每次击杀自身 <b>+3 攻</b>（可叠加）。',
        '开场 <b>+9 攻</b>与 <b>1 层护盾</b>；受伤后攻击额外 <b>+8 攻</b>；每次击杀 <b>+4 攻</b>。',
        '开场 <b>+11 攻</b>与 <b>2 层护盾</b>；受伤后攻击额外 <b>+9 攻</b>；每次击杀 <b>+5 攻</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(7)); c.shield(c.u, 1); },
        beforeAttack(c) { if (c.get(c.u, 'hurted')) c.atk(c.u, c.val(6)); },
        onKill(c) { c.atk(c.u, c.val(3)); }
      }
    },
    marteen: {
      name: '捷克快枪', style: '首杀突破', team: 'GMT / 捷克', role: 'duelist', links: ['C10'], triggerLabel: '开场 / 首攻 / 首杀',
      desc: [
        '开场 <b>+6 攻</b>；本场首次攻击<b>必定先手</b>并额外造成 <b>8 点伤害</b>；若首杀成功，给左侧相邻友方 <b>+5 攻</b>。',
        '开场 <b>+8 攻</b>；首攻必先手且额外 <b>10 伤</b>；首杀后左侧友方 <b>+6 攻</b>。',
        '开场 <b>+9 攻</b>；首攻必先手且额外 <b>12 伤</b>；首杀后左侧友方 <b>+8 攻</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(6)); c.firstStrike(c.u); },
        beforeAttack(c) { if (c.once(c.u, 'firstShot')) c.bonusDmg = c.val(8); },
        onFirstKill(c) { const l = c.left(c.u); if (l) c.atk(l, c.val(5)); }
      }
    },
    slowly: {
      name: '终局线圈', style: '增强队友', team: 'TYL', role: 'initiator', links: ['C6', 'C7'], triggerLabel: '开场 / 友方击杀',
      desc: [
        '开场<b>侦测敌方全体</b>并<b>标记敌方前排</b>；己方最前排首次攻击 <b>+7 攻且先攻</b>；我方每完成一次击杀，全队 <b>+2 攻</b>（每轮最多 3 次）。',
        '侦测并标记前排；前排首攻 <b>+9 攻且先攻</b>；每次友方击杀全队 <b>+3 攻</b>（每轮 3 次）。',
        '侦测并标记前排；前排首攻 <b>+11 攻且先攻</b>；每次友方击杀全队 <b>+3 攻</b>（每轮 3 次）。'
      ],
      on: {
        battleStart(c) {
          c.detect(); c.mark(c.front(1));
          const f = c.front(0);
          if (f) { c.set(f, 'firstAtkBonus', c.val(7)); c.firstStrike(f); }
        },
        onAllyKill(c) {
          if (c.limit(c.u, 'teamKill', 3) && c.u.side === c.killer.side) {
            c.allies().forEach(a => c.atk(a, c.val(2), true));
          }
        }
      }
    },
    dambi: {
      name: '首杀脉冲', style: '首杀突破', team: 'Gen.G', role: 'duelist', links: ['C11'], triggerLabel: '开场 / 首杀',
      desc: [
        '开场 <b>+5 攻</b>与<b>先攻</b>；本场第一次击杀后，获得 <b>+8 攻</b>、<b>1 层护盾</b>与 <b>1 次额外攻击</b>。',
        '开场 <b>+6 攻</b>与先攻；首杀后 <b>+10 攻</b>、1 层护盾与额外攻击。',
        '开场 <b>+8 攻</b>与先攻；首杀后 <b>+12 攻</b>、2 层护盾与额外攻击。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(5)); c.firstStrike(c.u); },
        onFirstKill(c) { c.atk(c.u, c.val(8)); c.shield(c.u, 1); c.extraAttack(c.u); }
      }
    },
    happywei: {
      name: '高敏防线', style: '开局触发', team: 'XLG', role: 'sentinel', links: ['C5', 'C12'], triggerLabel: '开场 / 友方受击 / 哨戒亡语',
      desc: [
        '开场在自身位置布置 <b>哨戒（0/12，嘲讽，2 层盾）</b>；每当友方受击后，对敌方前排造成 <b>7 伤</b>；哨戒阵亡时对敌方全体造成 <b>5 伤</b>。',
        '哨戒 <b>0/15·嘲讽·2 盾</b>；友方受击反伤 <b>9</b>；哨戒亡语敌全体 <b>6 伤</b>。',
        '哨戒 <b>0/18·嘲讽·3 盾</b>；友方受击反伤 <b>11</b>；哨戒亡语敌全体 <b>8 伤</b>。'
      ],
      on: {
        battleStart(c) {
          c.turret(c.u, c.val(12), 2, (tc) => tc.foes(false).forEach(f => tc.damage(f, tc.val(5))));
        },
        afterHurt(c) { const f = c.front(1 - c.ally.side); if (f) c.damage(f, c.val(7)); }
      }
    },
    splash: {
      name: 'ACS 爆发', style: '数值叠加', team: 'TYL', role: 'duelist', links: ['C6', 'C7'], triggerLabel: '攻击前 / 击杀',
      desc: [
        '每轮攻击前 <b>+6 攻</b>；若本轮我方无人阵亡，再 <b>+5 攻</b>；击杀敌方前排立即获得 <b>1 次额外攻击</b>（每轮一次）。',
        '攻击前 <b>+8 攻</b>；无人阵亡再 <b>+6 攻</b>；击杀前排额外攻击 ×1。',
        '攻击前 <b>+9 攻</b>；无人阵亡再 <b>+8 攻</b>；击杀前排额外攻击 ×1。'
      ],
      on: {
        beforeAttack(c) {
          c.atk(c.u, c.val(6));
          if (c.get(c.u, 'allyDiedRound') !== c.eng.battleRound) c.atk(c.u, c.val(5));
        },
        onKill(c) {
          if (c.victim.slotIdx <= 1 && c.limit(c.u, 'frontExec', 1)) c.extraAttack(c.u);
        }
      }
    },
    d4v41: {
      name: '残局锚点', style: '残局兜底', team: 'PRX → XLG', role: 'sentinel', links: ['C1', 'C5', 'C12'], triggerLabel: '开场 / 仅剩自身 / 阵亡',
      desc: [
        '开场给自身与右侧相邻友方各 <b>1 层护盾</b>；我方仅剩自身时 <b>+9 攻、+12 生命、2 层护盾</b>；阵亡时给身后友方 <b>+6/+6</b>。',
        '开场各 <b>1 层护盾</b>；残局 <b>+11 攻、+15 生命、2 层护盾</b>；阵亡身后 <b>+8/+8</b>。',
        '开场各 <b>2 层护盾</b>；残局 <b>+14 攻、+18 生命、3 层护盾</b>；阵亡身后 <b>+9/+9</b>。'
      ],
      on: {
        battleStart(c) { c.shield(c.u, 1); const r = c.right(c.u); if (r) c.shield(r, 1); },
        lastAlive(c) { if (c.once(c.u, 'lastAnchor')) { c.atk(c.u, c.val(9)); c.hp(c.u, c.val(12)); c.shield(c.u, 2); } },
        onFaint(c) { c.behind(c.u).forEach(a => { c.atk(a, c.val(6)); c.hp(a, c.val(6)); }); }
      }
    },
    kingg: {
      name: '暗潮统御', style: '削弱对手', team: 'LEVIATÁN / G2', role: 'controller', links: ['C9', 'C10', 'C16'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方前排 <b>-5 攻</b>并施加 <b>1 层标记</b>；每轮结束对所有标记中的敌人造成 <b>7 伤</b>；己方最前排获得 <b>1 层护盾</b>。',
        '敌方前排 <b>-6 攻</b>并标记；轮末标记目标 <b>9 伤</b>；前排 1 层护盾。',
        '敌方前排 <b>-8 攻</b>并标记；轮末标记目标 <b>11 伤</b>；前排 2 层护盾。'
      ],
      on: {
        battleStart(c) { const f = c.front(1); if (f) { c.reduceAtk(f, c.val(5)); c.mark(f, 1); } c.shield(c.front(0), 1); },
        roundEnd(c) { c.foes().filter(f => c.isMarked(f)).forEach(f => c.damage(f, c.val(7))); }
      }
    },

    // ---------- T5 · 二等 A ----------
    xross: {
      name: '准星锁定', style: '数值叠加', team: 'Nongshim RedForce', role: 'duelist', links: ['C11'], triggerLabel: '攻击前',
      desc: [
        '攻击前若本轮已攻击过同一目标，获得 <b>+6 攻</b>；连续 2 次攻击同一目标后，额外造成 <b>6 点伤害</b>。',
        '同目标再攻击 <b>+8 攻</b>；二连额外 <b>8 伤</b>。',
        '同目标再攻击 <b>+9 攻</b>；二连额外 <b>9 伤</b>。'
      ],
      on: {
        beforeAttack(c) {
          const last = c.get(c.u, 'lastTarget');
          if (last === c.target.uid) {
            c.atk(c.u, c.val(6));
            const streak = (c.get(c.u, 'sameStreak') || 0) + 1;
            c.set(c.u, 'sameStreak', streak);
            if (streak >= 2) c.bonusDmg = c.val(6);
          } else c.set(c.u, 'sameStreak', 0);
          c.set(c.u, 'lastTarget', c.target.uid);
        }
      }
    },
    izu: {
      name: '反神突进', style: '首杀突破', team: 'T1', role: 'duelist', links: ['C11'], triggerLabel: '开场 / 攻击前 / 首杀',
      desc: [
        '开场 <b>+5 攻</b>；攻击前若目标带有标记，额外造成 <b>7 伤</b>并<b>必定先手</b>；首杀后全队 <b>+2 攻</b>（每轮限一次）。',
        '开场 <b>+6 攻</b>；标记目标额外 <b>9 伤</b>且先手；首杀后全队 <b>+3 攻</b>。',
        '开场 <b>+8 攻</b>；标记目标额外 <b>11 伤</b>且先手；首杀后全队 <b>+3 攻</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(5)); },
        beforeAttack(c) { if (c.isMarked(c.target)) { c.bonusDmg = c.val(7); c.firstStrike(c.u); } },
        onFirstKill(c) { if (c.limit(c.u, 'izuFirst', 1)) c.allies().forEach(a => c.atk(a, c.val(2), true)); }
      }
    },
    f0rsaken: {
      name: '定位闪击', style: '增强队友', team: 'Paper Rex', role: 'initiator', links: ['C1', 'C2'], triggerLabel: '开场 / 每轮首杀',
      desc: [
        '开场<b>标记敌方前排</b>，使左侧相邻友方获得 <b>+6 攻与先攻</b>；每轮首次击杀后，所有友方 <b>+2 攻</b>。',
        '标记前排，左侧友方 <b>+8 攻与先攻</b>；每轮首杀后全队 <b>+3 攻</b>。',
        '标记前排，左侧友方 <b>+9 攻与先攻</b>；每轮首杀后全队 <b>+3 攻</b>。'
      ],
      on: {
        battleStart(c) { c.mark(c.front(1)); const l = c.left(c.u); if (l) { c.atk(l, c.val(6)); c.firstStrike(l); } },
        onKill(c) { if (c.limit(c.u, 'prxFirst', 1)) c.allies().forEach(a => c.atk(a, c.val(2), true)); }
      }
    },
    nephh: {
      name: '钢枪协议', style: '指挥调度', team: 'BLG', role: 'controller', links: ['C15'], triggerLabel: '开场',
      desc: [
        '开场使敌方全体 <b>-3 攻</b>、己方全体 <b>+3 攻</b>；己方每有一名哨位或控场位，额外使敌方前排 <b>-1 攻</b>（最多 -3）。',
        '敌全体 <b>-4 攻</b>、己全体 <b>+4 攻</b>；定位减攻最多额外 <b>-4</b>。',
        '敌全体 <b>-5 攻</b>、己全体 <b>+5 攻</b>；定位减攻最多额外 <b>-5</b>。'
      ],
      on: {
        battleStart(c) {
          c.foes().forEach(f => c.reduceAtk(f, c.val(3)));
          c.allies().forEach(a => c.atk(a, c.val(3), true));
          const n = Math.min(3, c.allies().filter(a => a.role === 'sentinel' || a.role === 'controller').length);
          if (n > 0) c.reduceAtk(c.front(1), c.val(n));
        }
      }
    },
    jinggg: {
      name: '爆冲开点', style: '首杀突破', team: 'Paper Rex', role: 'duelist', links: ['C1'], triggerLabel: '攻击前 / 击杀',
      desc: [
        '攻击前对目标造成 <b>6 点伤害</b>；每轮第一次攻击额外 <b>+4 攻</b>；若目标因此阵亡，立即获得 <b>1 次额外攻击</b>（每轮一次）。',
        '攻击前 <b>8 伤</b>；每轮首攻额外 <b>+5 攻</b>；击杀再动 ×1。',
        '攻击前 <b>9 伤</b>；每轮首攻额外 <b>+6 攻</b>；击杀再动 ×1。'
      ],
      on: {
        beforeAttack(c) {
          if (c.limit(c.u, 'firstShotR', 1)) c.atk(c.u, c.val(4));
          c.damage(c.target, c.val(6));
          if (c.target.dead && c.limit(c.u, 'boomExec', 1)) c.extraAttack(c.u);
        }
      }
    },
    vo0kashu: {
      name: '零号哨戒', style: '开局触发', team: 'DRG', role: 'sentinel', links: ['C12'], triggerLabel: '开场 / 哨戒亡语',
      desc: [
        '开场布置 <b>哨戒（0/10，嘲讽，1 层盾）</b>并使敌方前排 <b>-3 攻</b>；哨戒阵亡时使敌方前排<b>眩晕 1 轮</b>。',
        '哨戒 <b>0/13·嘲讽·1 盾</b>；敌方前排 <b>-4 攻</b>；亡语眩晕 1 轮。',
        '哨戒 <b>0/15·嘲讽·2 盾</b>；敌方前排 <b>-5 攻</b>；亡语眩晕 1 轮。'
      ],
      on: {
        battleStart(c) {
          c.turret(c.u, c.val(10), 1, (tc) => { const f = tc.front(1); if (f) tc.stun(f, 1); });
          c.reduceAtk(c.front(1), c.val(3));
        }
      }
    },
    aspas: {
      name: '顶级掠食', style: '数值叠加', team: 'LEVIATÁN / MIBR → FUT', role: 'duelist', links: ['C8', 'C16'], triggerLabel: '开场 / 击杀',
      desc: [
        '开场 <b>+7 攻</b>与 <b>1 层护盾</b>；每完成一次击杀，自身 <b>+4 攻</b>并恢复 <b>6 点生命</b>（每轮最多 3 次）。',
        '开场 <b>+9 攻</b>与 1 层护盾；击杀 <b>+5 攻</b>并回 <b>8 血</b>（每轮 3 次）。',
        '开场 <b>+11 攻</b>与 2 层护盾；击杀 <b>+6 攻</b>并回 <b>9 血</b>（每轮 3 次）。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(7)); c.shield(c.u, 1); },
        onKill(c) { if (c.limit(c.u, 'predator', 3)) { c.atk(c.u, c.val(4)); c.heal(c.u, c.val(6)); } }
      }
    },
    valyn: {
      name: '战术烟幕', style: '指挥调度', team: 'G2 → FNC', role: 'controller', links: ['C10', 'C13'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方后排 <b>-4 攻</b>；每轮结束给己方生命最低友方 <b>1 层护盾</b>；若己方有先锋位，再给其 <b>+3 攻</b>。',
        '敌方后排 <b>-5 攻</b>；轮末最低血 1 层护盾；先锋位 <b>+4 攻</b>。',
        '敌方后排 <b>-6 攻</b>；轮末最低血 2 层护盾；先锋位 <b>+5 攻</b>。'
      ],
      on: {
        battleStart(c) { c.reduceAtk(c.back(1), c.val(4)); c.allies().filter(a => a.role === 'initiator').forEach(a => c.atk(a, c.val(3))); },
        roundEnd(c) { c.shield(c.lowestAlly(), 1); }
      }
    },
    chronicle: {
      name: '全能档案', style: '残局兜底', team: 'FNC → Team Vitality', role: 'initiator', links: ['C9', 'C13', 'C14'], triggerLabel: '开场',
      desc: [
        '开场<b>复制左侧相邻友方</b>的一个「攻击前」或「开场」技能（按自身星级结算，不复制复制类）；若本队有 <b>3 种不同定位</b>，自身额外 <b>+4/+4</b>。',
        '复制左侧技能；3 种定位额外 <b>+5/+5</b>。',
        '复制左侧技能；3 种定位额外 <b>+6/+6</b>。'
      ],
      on: {
        battleStart(c) {
          c.copyLeft(c.u);
          if (new Set(c.allies().map(a => a.role)).size >= 3) { c.atk(c.u, c.val(4)); c.hp(c.u, c.val(4)); }
        }
      }
    },
    wsleo: {
      name: '无笑连杀', style: '数值叠加', team: 'XLG', role: 'duelist', links: ['C5'], triggerLabel: '击杀',
      desc: [
        '每击杀一名敌人自身 <b>+5 攻</b>；若本轮连续击杀 ≥2 人，额外获得 <b>1 层护盾与 1 次额外攻击</b>（每轮一次）。',
        '每次击杀 <b>+6 攻</b>；连杀 ≥2 得 1 层护盾与额外攻击。',
        '每次击杀 <b>+8 攻</b>；连杀 ≥2 得 2 层护盾与额外攻击。'
      ],
      on: {
        onKill(c) {
          c.atk(c.u, c.val(5));
          const k = c.get(c.u, 'roundKills') || 0;
          if (k >= 2 && c.limit(c.u, 'noSmile', 1)) { c.shield(c.u, 1); c.extraAttack(c.u); }
        }
      }
    },

    // ---------- T4 · 三等 B ----------
    patmen: {
      name: '猎枭侦查', style: '情报开团', team: 'Paper Rex', role: 'initiator', links: ['C2'], triggerLabel: '开场 / 攻击标记',
      desc: [
        '开场<b>侦测敌方全体</b>并<b>标记敌方前排</b>；友方攻击带标记目标时额外造成 <b>4 点伤害</b>（每轮最多 3 次）。',
        '侦测并标记前排；标记增伤 <b>5</b>（每轮 3 次）。',
        '侦测并标记前排；标记增伤 <b>6</b>（每轮 3 次）。'
      ],
      on: {
        battleStart(c) { c.detect(); c.mark(c.front(1)); },
        markHit(c) { if (c.limit(c.u, 'sovaDmg', 3)) c.bonusDmg = c.val(4); }
      }
    },
    trent: {
      name: '残局猎手', style: '残局兜底', team: 'G2 Esports', role: 'initiator', links: ['C10', 'C13'], triggerLabel: '残局 / 友方受击',
      desc: [
        '我方仅剩 ≤2 人时，获得 <b>+6 攻</b>并治疗生命最低友方 <b>8</b>；每当友方受击后，给该友方 <b>+2 攻</b>（每轮最多 2 次）。',
        '残局 <b>+8 攻</b>并治疗 <b>10</b>；受击友方 <b>+3 攻</b>（每轮 2 次）。',
        '残局 <b>+9 攻</b>并治疗 <b>12</b>；受击友方 <b>+3 攻</b>（每轮 2 次）。'
      ],
      on: {
        lastTwo(c) { if (c.once(c.u, 'clutchHunt')) { c.atk(c.u, c.val(6)); c.heal(c.lowestAlly(), c.val(8)); } },
        afterHurt(c) { if (c.limit(c.u, 'clutchHelp', 2)) c.atk(c.ally, c.val(2)); }
      }
    },
    invy: {
      name: '岛屿防线', style: '开局触发', team: 'Team Secret → Paper Rex', role: 'sentinel', links: ['C2'], triggerLabel: '开场 / 右侧友方攻击',
      desc: [
        '开场给右侧相邻友方 <b>1 层护盾</b>；该友方每次攻击后，自身获得 <b>+3 攻</b>（每轮最多 2 次）。',
        '右侧友方 1 层护盾；其攻击后自身 <b>+4 攻</b>（每轮 2 次）。',
        '右侧友方 2 层护盾；其攻击后自身 <b>+5 攻</b>（每轮 2 次）。'
      ],
      on: {
        battleStart(c) { const r = c.right(c.u); if (r) { c.shield(r, 1); c.set(c.u, 'partner', r.uid); } },
        allyAttack(c) {
          if (c.ally.uid === c.get(c.u, 'partner') && c.limit(c.u, 'islandAtk', 2)) c.atk(c.u, c.val(3));
        }
      }
    },
    primmie: {
      name: '亚服准度', style: '数值叠加', team: 'Talon → Paper Rex', role: 'duelist', links: ['C2'], triggerLabel: '攻击前 / 击杀',
      desc: [
        '攻击前若目标为满血，获得 <b>+6 攻</b>；若本次攻击击杀目标，立即获得 <b>1 次额外攻击</b>（每轮限一次）。',
        '满血目标 <b>+8 攻</b>；击杀额外攻击 ×1。',
        '满血目标 <b>+9 攻</b>；击杀额外攻击 ×1。'
      ],
      on: {
        beforeAttack(c) { if (c.target.hp >= c.target.maxHp - 0.01) c.atk(c.u, c.val(6)); },
        onKill(c) { if (c.limit(c.u, 'asiaExec', 1)) c.extraAttack(c.u); }
      }
    },
    chichoo: {
      name: '最后防线', style: '残局兜底', team: 'EDward Gaming', role: 'sentinel', links: ['C3'], triggerLabel: '开场 / 阵亡',
      desc: [
        '开场获得<b>嘲讽与 1 层护盾</b>；阵亡时给身后所有友方 <b>+4/+4</b>，并在原位置召唤 <b>哨戒（0/8）</b>。',
        '嘲讽 + 2 层护盾；阵亡身后 <b>+5/+5</b>，哨戒 <b>0/10</b>。',
        '嘲讽 + 2 层护盾；阵亡身后 <b>+6/+6</b>，哨戒 <b>0/12</b>。'
      ],
      on: {
        battleStart(c) { c.set(c.u, 'taunt', true); c.shield(c.u, 1); },
        onFaint(c) {
          c.behind(c.u).forEach(a => { c.atk(a, c.val(4)); c.hp(a, c.val(4)); });
          c.turret(c.u, c.val(8), 0, null, c.u.slotIdx);
        }
      }
    },
    smoggy: {
      name: '烟幕封锁', style: '削弱对手', team: 'EDG → BLG', role: 'controller', links: ['C3', 'C4', 'C15'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方前排 <b>-4 攻</b>且其下一次攻击伤害<b>减半</b>；每轮结束对所有被削弱敌人造成 <b>3 伤</b>。',
        '敌方前排 <b>-5 攻</b>且下击减半；轮末 <b>4 伤</b>。',
        '敌方前排 <b>-6 攻</b>且下击减半；轮末 <b>5 伤</b>。'
      ],
      on: {
        battleStart(c) { const f = c.front(1); if (f) { c.reduceAtk(f, c.val(4)); c.halveNextHit(f); } },
        roundEnd(c) { c.foes().filter(f => c.isWeakened(f)).forEach(f => c.damage(f, c.val(3))); }
      }
    },
    nobody: {
      name: '无人区开点', style: '增强队友', team: 'EDward Gaming', role: 'initiator', links: ['C3', 'C4'], triggerLabel: '开场 / 左侧友方攻击',
      desc: [
        '开场使左侧相邻友方获得 <b>+5 攻与先攻</b>；该友方攻击后，<b>标记目标</b>并给自身 <b>+3 攻</b>（每轮限一次）。',
        '左侧友方 <b>+6 攻与先攻</b>；其攻击后标记目标并自身 <b>+4 攻</b>。',
        '左侧友方 <b>+8 攻与先攻</b>；其攻击后标记目标并自身 <b>+5 攻</b>。'
      ],
      on: {
        battleStart(c) { const l = c.left(c.u); if (l) { c.atk(l, c.val(5)); c.firstStrike(l); c.set(c.u, 'partner', l.uid); } },
        allyAttack(c) {
          if (c.ally.uid === c.get(c.u, 'partner') && c.limit(c.u, 'noOne', 1)) {
            c.mark(c.target, 1); c.atk(c.u, c.val(3));
          }
        }
      }
    },
    whzy: {
      name: '松鼠突袭', style: '首杀突破', team: 'BLG', role: 'duelist', links: ['C15'], triggerLabel: '攻击前 / 击杀',
      desc: [
        '攻击前 <b>+5 攻</b>；若目标带有标记，额外 <b>+4 攻</b>；若本次击杀目标，获得 <b>1 次额外攻击</b>（每轮限一次）。',
        '攻击前 <b>+6 攻</b>；标记目标再 <b>+5 攻</b>；击杀再动 ×1。',
        '攻击前 <b>+8 攻</b>；标记目标再 <b>+6 攻</b>；击杀再动 ×1。'
      ],
      on: {
        beforeAttack(c) { c.atk(c.u, c.val(5)); if (c.isMarked(c.target)) c.atk(c.u, c.val(4)); },
        onKill(c) { if (c.limit(c.u, 'squirrel', 1)) c.extraAttack(c.u); }
      }
    },
    siufatbb: {
      name: '船长调度', style: '指挥调度', team: 'WOL → TYL', role: 'controller', links: ['C6', 'C7'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场给己方全体 <b>+2 攻</b>，并使敌方<b>同位置</b>选手 <b>-2 攻</b>；每轮结束治疗生命最低友方 <b>4</b>。',
        '己方全体 <b>+3 攻</b>，对位 <b>-3 攻</b>；轮末治疗 <b>5</b>。',
        '己方全体 <b>+3 攻</b>，对位 <b>-4 攻</b>；轮末治疗 <b>6</b>。'
      ],
      on: {
        battleStart(c) {
          c.allies().forEach(a => c.atk(a, c.val(2), true));
          c.foes(false).forEach(f => { if (f.slotIdx === c.u.slotIdx) c.reduceAtk(f, c.val(2)); });
        },
        roundEnd(c) { c.heal(c.lowestAlly(), c.val(4)); }
      }
    },
    knight: {
      name: '骑士誓约', style: '开局触发', team: 'BLG', role: 'sentinel', links: ['C15'], triggerLabel: '开场 / 友方阵亡',
      desc: [
        '开场给自己与左右相邻友方各 <b>1 层护盾</b>；每当友方阵亡后，使己方最前排获得 <b>1 层护盾</b>（每轮限一次）。',
        '开场各 <b>1 层护盾</b>；友方阵亡补前排 <b>1 层护盾</b>（每轮 2 次）。',
        '开场各 <b>2 层护盾</b>；友方阵亡补前排 <b>2 层护盾</b>（每轮 2 次）。'
      ],
      on: {
        battleStart(c) {
          c.shield(c.u, 1); c.neighbors(c.u).forEach(a => c.shield(a, 1));
        },
        onAllyFaint(c) { c.shield(c.front(c.u.side), c.u.star >= 3 ? 2 : 1); }
      }
    },

    // ---------- T3 · 四等 C ----------
    rarga: {
      name: '决斗模板', style: '数值叠加', team: 'XLG', role: 'duelist', links: ['C5'], triggerLabel: '攻击前 / 首杀',
      desc: [
        '攻击前 <b>+4 攻</b>；本场首次击杀后获得 <b>+4 攻与 1 层护盾</b>。',
        '攻击前 <b>+5 攻</b>；首杀后 <b>+5 攻与 1 层护盾</b>。',
        '攻击前 <b>+6 攻</b>；首杀后 <b>+6 攻与 2 层护盾</b>。'
      ],
      on: {
        beforeAttack(c) { c.atk(c.u, c.val(4)); },
        onFirstKill(c) { c.atk(c.u, c.val(4)); c.shield(c.u, 1); }
      }
    },
    k1ra: {
      name: 'K 队兜底', style: '残局兜底', team: '韩国赛区', role: 'sentinel', links: ['C11'], triggerLabel: '仅剩自身 / 残局击杀',
      desc: [
        '我方仅剩自身时，获得 <b>+6 攻、+8 生命与 1 层护盾</b>；若此时击杀目标，额外恢复 <b>6 点生命</b>。',
        '残局 <b>+8 攻、+10 生命与 1 层护盾</b>；残局击杀回 <b>8 血</b>。',
        '残局 <b>+9 攻、+12 生命与 2 层护盾</b>；残局击杀回 <b>9 血</b>。'
      ],
      on: {
        lastAlive(c) { if (c.once(c.u, 'kClutch')) { c.atk(c.u, c.val(6)); c.hp(c.u, c.val(8)); c.shield(c.u, 1); } },
        onKill(c) { if (c.isLastAlive(c.u)) c.heal(c.u, c.val(6)); }
      }
    },
    zhe: {
      name: '折线侦查', style: '情报开团', team: 'TYLOO / CN', role: 'initiator', links: ['C7'], triggerLabel: '开场 / 攻击标记',
      desc: [
        '开场<b>标记敌方后排攻击力最高者</b>；友方攻击该目标时额外造成 <b>4 伤</b>（每轮限 2 次）。',
        '标记敌方后排最高攻；集火增伤 <b>5</b>（每轮 2 次）。',
        '标记敌方后排最高攻；集火增伤 <b>6</b>（每轮 2 次）。'
      ],
      on: {
        battleStart(c) { const t = c.foes(false).slice(2).sort((a, b) => b.atk - a.atk)[0] || c.foes(false).slice(-1)[0]; if (t) { c.mark(t, 1); c.set(c.u, 'markId', t.uid); } },
        markHit(c) { if (c.target.uid === c.get(c.u, 'markId') && c.limit(c.u, 'zheDmg', 2)) c.bonusDmg = c.val(4); }
      }
    },
    sayonara: {
      name: '回旋镖', style: '首杀突破', team: 'Vitality / 国际赛区', role: 'duelist', links: ['C9', 'C14'], triggerLabel: '攻击前 / 被先手',
      desc: [
        '攻击前若目标已攻击过我方，获得 <b>+6 攻</b>；若本场先被敌方先手，则<b>首次反击额外造成 5 点伤害</b>。',
        '被针对后 <b>+8 攻</b>；首次反击额外 <b>6 伤</b>。',
        '被针对后 <b>+9 攻</b>；首次反击额外 <b>8 伤</b>。'
      ],
      on: {
        beforeAttack(c) {
          if (c.get(c.target, 'hasAttacked')) c.atk(c.u, c.val(6));
          if (c.get(c.u, 'wasFirstStruck') && c.once(c.u, 'boomerang')) c.bonusDmg = c.val(5);
        }
      }
    },
    alfajer: {
      name: '机械哨戒', style: '开局触发', team: 'Fnatic', role: 'sentinel', links: ['C9', 'C13', 'C14'], triggerLabel: '开场 / 哨戒亡语',
      desc: [
        '开场布置 <b>哨戒（0/9，嘲讽，1 层盾）</b>；哨戒阵亡时对敌方前排造成 <b>5 伤</b>并给己方后排 <b>1 层护盾</b>。',
        '哨戒 <b>0/11·嘲讽·1 盾</b>；亡语前排 <b>6 伤</b> + 后排 1 层护盾。',
        '哨戒 <b>0/14·嘲讽·2 盾</b>；亡语前排 <b>8 伤</b> + 后排 2 层护盾。'
      ],
      on: {
        battleStart(c) {
          c.turret(c.u, c.val(9), 1, (tc) => {
            const f = tc.front(1); if (f) tc.damage(f, tc.val(5));
            tc.shield(tc.back(0), tc.u.star >= 3 ? 2 : 1);
          });
        }
      }
    },
    babybay: {
      name: '低温烟幕', style: '削弱对手', team: 'MIBR / 美洲', role: 'controller', links: ['C8'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方全体 <b>-2 攻</b>；每轮结束时，若敌方有单位处于减攻，使其再受到 <b>3 伤</b>。',
        '敌全体 <b>-3 攻</b>；轮末减攻目标 <b>4 伤</b>。',
        '敌全体 <b>-4 攻</b>；轮末减攻目标 <b>5 伤</b>。'
      ],
      on: {
        battleStart(c) { c.foes().forEach(f => c.reduceAtk(f, c.val(2))); },
        roundEnd(c) { c.foes().filter(f => c.isWeakened(f)).forEach(f => c.damage(f, c.val(3))); }
      }
    },
    nats: {
      name: '残局读秒', style: '残局兜底', team: 'Team Liquid', role: 'sentinel', links: ['C9', 'C14'], triggerLabel: '敌方阵亡 / 仅剩自身',
      desc: [
        '每当任意敌方阵亡时，自身 <b>+3 攻</b>并<b>标记新的敌方前排</b>；我方仅剩自身时，额外获得 <b>1 层护盾</b>。',
        '敌方阵亡 <b>+4 攻</b>并标记；残局 <b>1 层护盾</b>。',
        '敌方阵亡 <b>+5 攻</b>并标记；残局 <b>2 层护盾</b>。'
      ],
      on: {
        onEnemyFaint(c) { c.atk(c.u, c.val(3)); c.mark(c.front(1)); },
        lastAlive(c) { c.shield(c.u, c.u.star >= 3 ? 2 : 1); }
      }
    },
    boaster: {
      name: '大本营指挥', style: '指挥调度', team: 'Fnatic', role: 'controller', links: ['C9', 'C13', 'C14'], triggerLabel: '开场 / 友方受击',
      desc: [
        '开场给己方全体 <b>+2 攻</b>，使敌方前排 <b>-3 攻</b>；每当友方受击后，给该友方 <b>+1 攻</b>（每轮最多 3 次）。',
        '己全体 <b>+3 攻</b>、前排 <b>-4 攻</b>；受击友方 <b>+2 攻</b>（每轮 3 次）。',
        '己全体 <b>+3 攻</b>、前排 <b>-5 攻</b>；受击友方 <b>+2 攻</b>（每轮 3 次）。'
      ],
      on: {
        battleStart(c) { c.allies().forEach(a => c.atk(a, c.val(2), true)); c.reduceAtk(c.front(1), c.val(3)); },
        afterHurt(c) { if (c.limit(c.u, 'bigBase', 3)) c.atk(c.ally, c.val(1)); }
      }
    },
    mako: {
      name: '龙之眼', style: '增强队友', team: 'DRX', role: 'initiator', links: ['C11'], triggerLabel: '开场 / 左侧友方攻击',
      desc: [
        '开场<b>标记敌方前排</b>，使左侧相邻友方 <b>+4 攻</b>；该友方攻击后，全队 <b>+1 攻</b>（每轮限一次）。',
        '标记前排，左侧友方 <b>+5 攻</b>；其攻击后全队 <b>+2 攻</b>。',
        '标记前排，左侧友方 <b>+6 攻</b>；其攻击后全队 <b>+2 攻</b>。'
      ],
      on: {
        battleStart(c) { c.mark(c.front(1)); const l = c.left(c.u); if (l) { c.atk(l, c.val(4)); c.set(c.u, 'partner', l.uid); } },
        allyAttack(c) { if (c.ally.uid === c.get(c.u, 'partner') && c.limit(c.u, 'dragonEye', 1)) c.allies().forEach(a => c.atk(a, c.val(1), true)); }
      }
    },
    lysoar: {
      name: '黎明哨线', style: '开局触发', team: 'XLG', role: 'sentinel', links: ['C5', 'C12'], triggerLabel: '开场 / 护盾击破',
      desc: [
        '开场给己方最前排 <b>1 层护盾</b>；每当己方护盾被击破时，对敌方前排造成 <b>4 伤</b>（每轮限一次）。',
        '最前排 <b>1 层护盾</b>；破盾反击 <b>5 伤</b>（每轮一次）。',
        '最前排 <b>2 层护盾</b>；破盾反击 <b>6 伤</b>（每轮一次）。'
      ],
      on: {
        battleStart(c) { c.shield(c.front(0), c.u.star >= 3 ? 2 : 1); },
        shieldBreak(c) { if (c.limit(c.u, 'dawnLine', 1)) { const f = c.front(1 - c.u.side); if (f) c.damage(f, c.val(4)); } }
      }
    },

    // ---------- T2 · 五等 D ----------
    lukxo: {
      name: '单兵火力', style: '数值叠加', team: 'Galorys → LOUD', role: 'duelist', links: ['C8'], triggerLabel: '攻击前 / 击杀后',
      desc: [
        '攻击前 <b>+3 攻</b>；若本场已击杀过敌人，再获得 <b>+2 攻与 1 层护盾</b>。',
        '攻击前 <b>+4 攻</b>；击杀后 <b>+3 攻与 1 层护盾</b>。',
        '攻击前 <b>+5 攻</b>；击杀后 <b>+3 攻与 2 层护盾</b>。'
      ],
      on: {
        beforeAttack(c) {
          c.atk(c.u, c.val(3));
          if (c.u.kills > 0 && c.once(c.u, 'soloFire')) { c.atk(c.u, c.val(2)); c.shield(c.u, 1); }
        }
      }
    },
    bang: {
      name: '边线岗哨', style: '开局触发', team: '100 Thieves', role: 'sentinel', links: ['C16'], triggerLabel: '开场 / 哨戒亡语',
      desc: [
        '开场布置 <b>哨戒（0/7，嘲讽）</b>；哨戒阵亡时给身后友方 <b>1 层护盾</b>。',
        '哨戒 <b>0/9·嘲讽</b>；亡语身后 <b>1 层护盾</b>。',
        '哨戒 <b>0/11·嘲讽</b>；亡语身后 <b>2 层护盾</b>。'
      ],
      on: {
        battleStart(c) {
          c.turret(c.u, c.val(7), 0, (tc) => tc.behind(tc.u).forEach(a => tc.shield(a, tc.u.star >= 3 ? 2 : 1)));
        }
      }
    },
    yosemite: {
      name: '谷雾', style: '削弱对手', team: 'EDG / CN', role: 'controller', links: ['C15'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方前排 <b>-2 攻</b>；每轮结束时若敌方前排未阵亡，再使其 <b>-1 攻</b>（最多叠加 2 轮）。',
        '开场前排 <b>-3 攻</b>；轮末再 <b>-1 攻</b>（最多 2 轮）。',
        '开场前排 <b>-3 攻</b>；轮末再 <b>-2 攻</b>（最多 2 轮）。'
      ],
      on: {
        battleStart(c) { c.reduceAtk(c.front(1), c.val(2)); },
        roundEnd(c) {
          const f = c.front(1); const n = c.get(c.u, 'fogRounds') || 0;
          if (f && n < 2) { c.set(c.u, 'fogRounds', n + 1); c.reduceAtk(f, c.val(1)); }
        }
      }
    },
    delb: {
      name: '闪光接力', style: '增强队友', team: '美洲赛区', role: 'initiator', links: ['C8'], triggerLabel: '开场 / 左侧友方首杀',
      desc: [
        '开场使左侧相邻友方<b>首次攻击 +3 攻</b>；该友方首次击杀后，自身 <b>+2 攻</b>。',
        '左侧友方首攻 <b>+4 攻</b>；其首杀后自身 <b>+3 攻</b>。',
        '左侧友方首攻 <b>+5 攻</b>；其首杀后自身 <b>+3 攻</b>。'
      ],
      on: {
        battleStart(c) { const l = c.left(c.u); if (l) { c.set(l, 'firstAtkBonus', c.val(3)); c.set(c.u, 'partner', l.uid); } },
        allyFirstKill(c) { if (c.ally.uid === c.get(c.u, 'partner')) c.atk(c.u, c.val(2)); }
      }
    },
    erv: {
      name: '锋线补枪', style: '首杀突破', team: 'TYL / WBG', role: 'duelist', links: ['C6', 'C7'], triggerLabel: '攻击前',
      desc: [
        '攻击前若目标生命值低于自身攻击力，获得 <b>+3 攻</b>并额外造成 <b>3 点伤害</b>。',
        '残血目标 <b>+4 攻</b>并额外 <b>4 伤</b>。',
        '残血目标 <b>+5 攻</b>并额外 <b>5 伤</b>。'
      ],
      on: {
        beforeAttack(c) { if (c.target.hp < c.u.atk) { c.atk(c.u, c.val(3)); c.bonusDmg = c.val(3); } }
      }
    },
    jieni7: {
      name: '自由人补位', style: '增强队友', team: 'EDward Gaming', role: 'initiator', links: ['C4'], triggerLabel: '开场',
      desc: [
        '开场若己方有决斗位，使其 <b>+3 攻</b>；若己方有哨位，使最前排获得 <b>1 层护盾</b>；<b>两者只触发其一（优先攻击）</b>。',
        '有决斗则 <b>+4 攻</b>；否则哨位前排 <b>1 层护盾</b>。',
        '有决斗则 <b>+5 攻</b>；否则哨位前排 <b>2 层护盾</b>。'
      ],
      on: {
        battleStart(c) {
          const duelists = c.allies().filter(a => a.role === 'duelist');
          if (duelists.length) duelists.forEach(a => c.atk(a, c.val(3), true));
          else if (c.allies().some(a => a.role === 'sentinel')) c.shield(c.front(0), c.u.star >= 3 ? 2 : 1);
        }
      }
    },
    demon1: {
      name: '过载爆发', style: '数值叠加', team: 'NRG / LEVIATÁN', role: 'duelist', links: ['C16'], triggerLabel: '开场 / 首攻',
      desc: [
        '开场 <b>+4 攻</b>；本场第一次攻击额外造成 <b>4 点伤害</b>，之后自身攻击力 <b>-1</b>（战斗内）。',
        '开场 <b>+5 攻</b>；首攻额外 <b>5 伤</b>，之后 <b>-1 攻</b>。',
        '开场 <b>+6 攻</b>；首攻额外 <b>6 伤</b>，之后 <b>-1 攻</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(4)); },
        beforeAttack(c) {
          if (c.once(c.u, 'overload')) { c.bonusDmg = c.val(4); c.schedule(0, () => { if (!c.u.dead) c.atk(c.u, -1, true); }); }
        }
      }
    },
    crashies: {
      name: '闪光开团', style: '增强队友', team: 'NRG / Sentinels', role: 'initiator', links: ['C10'], triggerLabel: '开场 / 每轮首杀',
      desc: [
        '开场使左侧相邻友方获得 <b>+3 攻与先攻</b>；每轮首次击杀后，给该友方 <b>1 层护盾</b>。',
        '左侧友方 <b>+4 攻与先攻</b>；每轮首杀给该友方 <b>1 层护盾</b>。',
        '左侧友方 <b>+5 攻与先攻</b>；每轮首杀给该友方 <b>2 层护盾</b>。'
      ],
      on: {
        battleStart(c) { const l = c.left(c.u); if (l) { c.atk(l, c.val(3)); c.firstStrike(l); c.set(c.u, 'partner', l.uid); } },
        onKill(c) { const p = c.byUid(c.get(c.u, 'partner')); if (p && c.limit(c.u, 'flashOpen', 1)) c.shield(p, c.u.star >= 3 ? 2 : 1); }
      }
    },
    stax: {
      name: '节拍器', style: '指挥调度', team: 'DRX → T1', role: 'controller', links: ['C16'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方全体 <b>-1 攻</b>；每轮结束给己方最前排 <b>+2 生命</b>（战斗内）。',
        '敌全体 <b>-2 攻</b>；轮末最前排 <b>+3 生命</b>。',
        '敌全体 <b>-2 攻</b>；轮末最前排 <b>+4 生命</b>。'
      ],
      on: {
        battleStart(c) { c.foes().forEach(f => c.reduceAtk(f, c.val(1))); },
        roundEnd(c) { c.hp(c.front(0), c.val(2)); }
      }
    },
    tenz: {
      name: '老将烟幕', style: '削弱对手', team: 'Sentinels → T1', role: 'controller', links: ['C10', 'C13'], triggerLabel: '开场',
      desc: [
        '开场给己方全体 <b>+1 攻</b>，使敌方前排 <b>-2 攻</b>；若己方有 T6 或 T5 选手，该减攻再 <b>-1</b>。',
        '己全体 <b>+2 攻</b>、敌方前排 <b>-3 攻</b>（有高梯再 -1）。',
        '己全体 <b>+2 攻</b>、敌方前排 <b>-3 攻</b>（有高梯再 -2）。'
      ],
      on: {
        battleStart(c) {
          c.allies().forEach(a => c.atk(a, c.val(1), true));
          const hi = c.allies().some(a => a.tier >= 5);
          c.reduceAtk(c.front(1), c.val(hi ? 3 : 2));
        }
      }
    },

    // ---------- T1 · 六等 E ----------
    life: {
      name: '续航突进', style: '数值叠加', team: 'DRG / TE', role: 'duelist', links: ['C12', 'C17'], triggerLabel: '攻击前 / 击杀',
      desc: [
        '攻击前 <b>+2 攻</b>；若本场击杀过敌人，恢复 <b>4 点生命</b>。',
        '攻击前 <b>+3 攻</b>；击杀后回 <b>5 血</b>。',
        '攻击前 <b>+3 攻</b>；击杀后回 <b>6 血</b>。'
      ],
      on: {
        beforeAttack(c) { c.atk(c.u, c.val(2)); },
        onKill(c) { c.heal(c.u, c.val(4)); }
      }
    },
    kai: {
      name: '年轻冲点', style: '首杀突破', team: 'Trace Esports', role: 'duelist', links: ['C12'], triggerLabel: '开场 / 首攻',
      desc: [
        '开场 <b>+2 攻与先攻</b>；本场首次攻击额外造成 <b>2 点伤害</b>。',
        '开场 <b>+3 攻与先攻</b>；首攻额外 <b>3 伤</b>。',
        '开场 <b>+3 攻与先攻</b>；首攻额外 <b>4 伤</b>。'
      ],
      on: {
        battleStart(c) { c.atk(c.u, c.val(2)); c.firstStrike(c.u); },
        beforeAttack(c) { if (c.once(c.u, 'youngRush')) c.bonusDmg = c.val(2); }
      }
    },
    aaaay: {
      name: '薄雾', style: '削弱对手', team: 'TEC', role: 'controller', links: ['C17'], triggerLabel: '开场 / 轮末',
      desc: [
        '开场使敌方前排 <b>-1 攻</b>；每轮结束时若敌方前排仍有护盾，再使其 <b>-1 攻</b>。',
        '开场 <b>-1 攻</b>；轮末有盾再 <b>-2 攻</b>。',
        '开场 <b>-2 攻</b>；轮末有盾再 <b>-2 攻</b>。'
      ],
      on: {
        battleStart(c) { c.reduceAtk(c.front(1), c.val(1)); },
        roundEnd(c) { const f = c.front(1); if (f && f.shield > 0) c.reduceAtk(f, c.val(1)); }
      }
    },
    stew: {
      name: '稳枪', style: '数值叠加', team: 'EDward Gaming', role: 'duelist', links: ['C4'], triggerLabel: '攻击前',
      desc: [
        '攻击前 <b>+2 攻</b>；若左侧相邻友方本轮攻击过，再获得 <b>+1 攻</b>。',
        '攻击前 <b>+3 攻</b>；左侧联动再 <b>+2 攻</b>。',
        '攻击前 <b>+3 攻</b>；左侧联动再 <b>+2 攻</b>。'
      ],
      on: {
        beforeAttack(c) {
          c.atk(c.u, c.val(2));
          const l = c.left(c.u);
          if (l && c.get(l, 'lastAttackRound') === c.eng.battleRound) c.atk(c.u, c.val(1));
        }
      }
    },
    s1mon: {
      name: '冠军余温', style: '增强队友', team: 'EDward Gaming', role: 'initiator', links: ['C3'], triggerLabel: '开场 / 左侧友方击杀',
      desc: [
        '开场使左侧相邻友方 <b>+2 攻</b>；若该友方本轮击杀，给己方最前排 <b>1 层护盾</b>。',
        '左侧友方 <b>+3 攻</b>；其击杀后前排 <b>1 层护盾</b>。',
        '左侧友方 <b>+3 攻</b>；其击杀后前排 <b>2 层护盾</b>。'
      ],
      on: {
        battleStart(c) { const l = c.left(c.u); if (l) { c.atk(l, c.val(2)); c.set(c.u, 'partner', l.uid); } },
        allyKill(c) { if (c.ally.uid === c.get(c.u, 'partner')) c.shield(c.front(c.u.side), c.u.star >= 3 ? 2 : 1); }
      }
    },
    mindfreak: {
      name: '老将烟线', style: '开局触发', team: 'Paper Rex', role: 'controller', links: ['C1'], triggerLabel: '开场',
      desc: [
        '开场给己方最前排 <b>1 层护盾</b>；若己方有 T6 选手，再使敌方前排 <b>-1 攻</b>。',
        '前排 <b>1 层护盾</b>；有 T6 时敌方前排 <b>-2 攻</b>。',
        '前排 <b>2 层护盾</b>；有 T6 时敌方前排 <b>-2 攻</b>。'
      ],
      on: {
        battleStart(c) {
          c.shield(c.front(0), c.u.star >= 3 ? 2 : 1);
          if (c.allies().some(a => a.tier >= 6)) c.reduceAtk(c.front(1), c.u.star >= 2 ? 2 : 1);
        }
      }
    },
    yoyo: {
      name: '接力信号', style: '增强队友', team: 'TYL / JDG', role: 'initiator', links: ['C6'], triggerLabel: '开场 / 攻击标记',
      desc: [
        '开场<b>标记敌方前排</b>；友方攻击该目标时，给攻击者 <b>+2 攻</b>（每轮限 2 次）。',
        '标记前排；攻击者 <b>+3 攻</b>（每轮 2 次）。',
        '标记前排；攻击者 <b>+3 攻</b>（每轮 3 次）。'
      ],
      on: {
        battleStart(c) { const f = c.front(1); if (f) { c.mark(f, 1); c.set(c.u, 'markId', f.uid); } },
        markHit(c) { if (c.target.uid === c.get(c.u, 'markId') && c.limit(c.u, 'relay', c.u.star >= 3 ? 3 : 2)) c.atk(c.attacker, c.val(2)); }
      }
    },
    heybay: {
      name: '静默岗哨', style: '开局触发', team: 'Trace Esports', role: 'sentinel', links: ['C17'], triggerLabel: '开场 / 哨戒亡语',
      desc: [
        '开场布置 <b>哨戒（0/6，嘲讽）</b>；哨戒阵亡时给自身 <b>+2 生命</b>。',
        '哨戒 <b>0/8·嘲讽</b>；亡语自身 <b>+3 生命</b>。',
        '哨戒 <b>0/9·嘲讽</b>；亡语自身 <b>+3 生命</b>。'
      ],
      on: {
        battleStart(c) { c.turret(c.u, c.val(6), 0, (tc) => tc.hp(tc.u, tc.val(2))); }
      }
    },
    satoshi: {
      name: '残火', style: '残局兜底', team: 'TEC', role: 'sentinel', links: ['C17'], triggerLabel: '仅剩自身 / 残局击杀',
      desc: [
        '我方仅剩自身时，获得 <b>+3 攻与 1 层护盾</b>；若此时击杀目标，恢复 <b>4 点生命</b>。',
        '残局 <b>+4 攻与 1 层护盾</b>；残局击杀回 <b>5 血</b>。',
        '残局 <b>+5 攻与 2 层护盾</b>；残局击杀回 <b>6 血</b>。'
      ],
      on: {
        lastAlive(c) { if (c.once(c.u, 'ember')) { c.atk(c.u, c.val(3)); c.shield(c.u, c.u.star >= 3 ? 2 : 1); } },
        onKill(c) { if (c.isLastAlive(c.u)) c.heal(c.u, c.val(4)); }
      }
    },
    razziss: {
      name: '首次亮枪', style: '首杀突破', team: '新人 / 无一级数据', role: 'duelist', links: ['C17'], triggerLabel: '首攻 / 击杀',
      desc: [
        '本场首次攻击<b>必定先手</b>并额外造成 <b>3 点伤害</b>；若击杀目标，获得 <b>+2 攻</b>。',
        '首攻必先手且额外 <b>4 伤</b>；击杀 <b>+3 攻</b>。',
        '首攻必先手且额外 <b>5 伤</b>；击杀 <b>+3 攻</b>。'
      ],
      on: {
        beforeAttack(c) { if (c.once(c.u, 'debut')) { c.firstStrike(c.u); c.bonusDmg = c.val(3); } },
        onKill(c) { c.atk(c.u, c.val(2)); }
      }
    }
  };

  // ============ 将技能元数据写回 VCT_DATA ============
  const COMBO_BY_ID = {};
  Object.entries(COMBOS).forEach(([cid, cb]) => cb.members.forEach(id => {
    if (!COMBO_BY_ID[id]) COMBO_BY_ID[id] = [];
    COMBO_BY_ID[id].push(cid);
  }));

  DATA.PLAYERS.forEach(p => {
    const s = SKILLS[p.id];
    if (!s) throw new Error('Missing handbook skill for ' + p.id);
    p.role = s.role;
    p.team = s.team;
    p.style = s.style;
    p.links = s.links;
    p.bonds = s.links; // 兼容商店羁绊计算：C1–C17 现实联动
    p.skill = {
      key: p.id,
      name: s.name,
      style: s.style,
      triggerLabel: s.triggerLabel,
      desc: s.desc,
      handlers: s.on
    };
    p.combo = {
      type: 'handbook',
      name: s.name,
      vals: [1, 1.25, 1.5],
      text: s.desc[0]
    };
    p.starPerk = '2★ 技能数值 ×1.25，3★ ×1.5（按技能描述档位结算）';
  });
  DATA.COMBOS = COMBOS;
  DATA.BONDS = COMBOS; // 兼容既有 UI 读取
  DATA.skillDesc = (player, star) => {
    if (!player || !player.skill) return '';
    const idx = (star === 3 || star === 2) ? ((star === 3) ? 2 : 1) : 0;
    return player.skill.desc[idx];
  };
  DATA.comboDesc = (player) => player ? (player.skill ? player.skill.desc[0] : '') : '';
  DATA.AI_PRESETS = Object.entries(COMBOS).map(([cid, cb]) => ({
    name: cb.name,
    tag: cid + ' · ' + cb.rating + ' · ' + cb.style,
    pool: cb.members.slice(),
    bias: cb.rating === 'T0' ? 'finals' : 'aggressive'
  }));

  global.VCT_SKILLS = { COMBOS, COMBO_RATING_MULT, SKILLS, COMBO_BY_ID };
})(typeof window !== 'undefined' ? window : global);
