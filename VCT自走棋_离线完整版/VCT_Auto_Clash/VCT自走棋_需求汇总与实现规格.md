# VCT 赛场自走棋 · 用户需求与完整实现规格说明书

> **文档版本**：v4.1（2026-12-28 22:55 GMT+8）
> **文档目的**：让任何 AI 仅凭本文档即可独立实现一个玩法、数值、技能、联动、交互与视觉均一致的相同程序。
> **项目目录**：`C:/Users/21487/WorkBuddy AI\2026-12-26-16-57-15`
> **权威口径**：本文档的数据表由当前可运行代码自动导出，与 `js/data.js`、`js/skills.js`、`js/battle.js`、`js/game.js`、`js/app.js` 完全一致。

---

## 0. 本次审查结论（八维度逐项核对与补齐）

| 维度 | 审查前状态 | 发现的具体缺失 / 模糊 | 本次补充说明位置 |
|---|---|---|---|
| **需求背景** | 部分覆盖 | 缺用户动机、参考手册路径与优先级、2026-12-28 转会期时间口径、迭代反馈原话 | 第 1 章 |
| **功能范围** | 部分覆盖 | 缺 In/Out of Scope、界面区域清单、两种模式精确参数、60 人数值/定位、17 组组员、60 技能效果、8 种道具与 5 种特效精确属性 | 第 2 章 + 附录 A–D |
| **输入输出** | **完全缺失** | 缺操作映射、存档 JSON schema、渲染/音频输出、核心数据结构与 API 契约 | 第 3 章 + 附录 E |
| **技术约束** | 部分覆盖 | 缺脚本加载顺序、file:// 与单文件约束、Canvas 逻辑尺寸、颜色变量、素材规格、性能上限 | 第 4 章 |
| **边界条件** | 部分覆盖 | 缺经济/栏位/星级/商店重复/护盾层数/轮次/加时/递归深度/胜负终局等量化边界 | 第 6 章 |
| **异常处理** | **完全缺失** | 缺坏档迁移、破图、技能异常隔离、快速结算保护、toast 空节点、音频策略、localStorage 失败等 | 第 7 章 |
| **验收标准** | 仅有结果记录 | 缺可执行的判定条件、测试命令与逐项 checklist | 第 8 章 |
| **实现步骤** | **完全缺失** | 缺按依赖顺序的实施路径、文件职责与关键函数契约 | 第 9 章 |

**顺带发现并修复的两处实际缺陷**（本次审查不仅补文档，也核对了文档与代码的真实一致性）：
1. **严重战斗缺陷**：新增的 24 位选手在 `js/data.js` 中缺少 `interval` 字段，导致 `js/battle.js` 的 `def.interval * 1.6` 得到 `NaN`，`cooldown += NaN` 后永不满足 `<=0` —— **这 24 人在实战中从不开火**。已在 `data.js` 末尾加规范化兜底（决斗 0.84 / 控场 1.06 / 先锋 0.98 / 哨位 1.08）、在 `battle.js` 加 `(def.interval || 1.0)` 防护，并在 `tools/test_logic.js` 新增「60 人 `interval` 有限正数」与「60 人逐一战斗 hero `attackCount>0`」两条断言；修复后 100 场 AI 平均战斗时长由 4.9s 降为 3.9s，测试 0 失败。
2. **文案与数值不一致**：左栏「定位羁绊」展示文案（旧版大额加成）与 `battle.js` 实际生效的轻量定位羁绊不一致，已将 `ROLE_SYNERGIES` 对齐实际数值（决斗 +2/+4 攻；控场敌 -2/-4 攻；先锋全队 +1/+2 攻；哨位全队 +3/+5 生命），并重新生成单文件版 HTML。

---

## 1. 需求背景与迭代沿革

### 1.1 背景与动机
用户希望制作一款类似 Steam《Super Auto Pets》的自走棋，但把动物替换为 **VCT（无畏契约冠军巡回赛）知名职业选手**，并满足以下核心诉求：
- 中国玩家对原版 26 人名单「不太熟悉」，需按中国社区认知度、讨论热度与现役状态重新选人并扩池。
- 角色**不使用卡片**，采用赛前摆拍照片裁剪抠出的人形立绘，站在聚光灯地台上；整体画风贴合 VCT 赛场转播。
- 食物道具替换为赛场元素；对撞要有打击感与轻微震动；击杀时在**击杀者下方**出现无畏契约枪皮风格击杀特效。
- 技能必须按**2026 赛季真实职业水平分级**（排名越高技能越强），并重点实现**现实羁绊选手之间的技能配合**。

### 1.2 输入资料与优先级（冲突时按序取高）
1. **用户逐轮对话要求（最高优先级）**：名单范围、立绘选片铁律、经济/解锁/升星/右侧两槽、右键锁定、界面外观需先确认等。
2. **`C:/Users/21487/WorkBuddy AI\2026-12-28-18-14-05\选手技能图鉴与联动手册.md`（技能与联动唯一权威）**：6 档 × 10 人、强度系数、60 个选手技能、C1–C17 五人联动、关键词（先攻/标记/侦测/减攻/哨戒/残局/复制/额外攻击）、「攻击力高者先手、阵亡补位、护盾上限 3 层」。用户明确指定「用这个技能」。
3. **`C:/Users/21487/WorkBuddy AI\2026-12-28-18-14-05\星坠牧场_技能清单与阵容手册.md`（早期灵感来源）**：提出「受伤反击 / 减伤传导给后一位队友」等联动思路；v4 按新手册全量替换后，其通用 combo/传导逻辑已不再生效。

### 1.3 时间口径与数据来源
- **数据截止 2026-12-28**（年底大转会期）：选手现役与队伍以 VLR `Current Teams`、Liquipedia 为准；竞技水平依据 VALO2ASIA Awards 2026（CN/Pacific TOP20、最佳新秀、People's Choice）、Riot VCT 2026 九大赛季奖项、虎扑/B 站/知乎博主赛事分析。
- **分级是「2026 赛季竞技水平」**，不是历史地位或人气排名：如 TenZ 全年退役、复出 T1 后待验证列 T2；S1Mon 在 AQ 客座回归列 T1；康康按 VALO2ASIA CN #1 列 T6 一等。

### 1.4 迭代时间线
| 版本 | 人数 | 关键变化与用户反馈 |
|---|---|---|
| v1 | 26 | 4 决斗 / 6 控场 / 6 先锋 / 6 哨位初版；用户反馈「选手整体不太熟悉」 |
| v2 | 36 | 17 保留 + 9 移出 + 19 新入；补入原 LEV/PRX、AQ 勋哥 S1Mon、WBG 官方 7 人全员；用户要求「至少 50」「每阶段 10 人」「越到后面技能越强」 |
| v3 | 60 | 6 等 × 每等 10 人；按真实水平分级、每 3 回合解锁、0★→2★→3★ 升星、右侧提前解锁两槽、星坠式受击连锁 |
| v4 | 60 | 用户提供《选手技能图鉴与联动手册》：「用这个技能」→ 全量替换为 60 个手册技能 + 17 组五人联动 |
| v4.1 | 60 | 追加「右键锁定商店栏位」需求并实装；产出需求文档、zip 分文件包、单文件离线 HTML；本次补齐完整实现规格 |

---

## 2. 功能范围

### 2.1 In Scope（必须实现）
1. 两种游玩模式：巡回赛征途（campaign）、全解锁表演赛（sandbox）。
2. 备战商店：5 个常规选手槽 + 2 个赛场道具槽 + 升星触发的右侧 2 个提前解锁槽；刷新、锁定/冰冻、右键快捷锁定、购买、出售、同名逐级升级与升星。
3. 阵容管理：首发 5 人 + 替补 5 人，拖拽与点击两种换位/合成/装备方式，提到前排与出售。
4. 道具系统：8 种赛场道具（永久属性、随身装备徽章、本场临时增益、技能强化）。
5. 自动战斗：5v5（前期 3v3 / 4v4）、60 个专属技能、17 组联动羁绊、定位与同队轻量羁绊、哨戒召唤物、先攻/标记/残局等机制。
6. 战斗表现：枪口焰、曳光弹、命中白闪、飘字、粒子、hitstop、慢动作、轻微震屏、击杀播报、战术雷达、5 种枪皮风击杀终结特效、Web Audio 合成音效。
7. 赛后结算：VCT 风格 K/DMG/MVP 计分板、奖杯/赛点生命结算、10 胜夺冠或生命归零终局弹窗。
8. 辅助界面：选手详情面板、60 人图鉴（按定位与六等筛选、出处链接与现效力标注）、战术指南、顶栏设置（静音/终结特效切换/变速/暂停/快速结算）。
9. 存档：localStorage 自动保存与续玩，旧版本存档迁移、下池选手清洗。
10. 交付：分文件离线版 + 单文件完全离线版 + zip 包。

### 2.2 Out of Scope（明确不做）
- 联网对战、账号系统、后端/数据库、排行榜、实时匹配。
- 战斗过程中的玩家手动施法或走位（战斗完全自动，只能调倍速/暂停/快速结算）。
- 卡牌式人物框、比赛进行中或电脑前抓拍照、队标占位图、外部字体/图片/CDN 强依赖。
- 移动端触控适配（面向桌面浏览器鼠标操作）。

### 2.3 界面区域清单
| 区域 | 作用 |
|---|---|
| 首屏 Landing | 品牌标题、模式入口（巡回赛 / 表演赛）、续玩入口、5 种枪皮特效预览切换、图鉴与指南入口 |
| 顶栏 HUD | 回合、点券、奖杯、赛点生命、连胜、静音、终结特效下拉选择、规则/图鉴按钮 |
| 左栏 Synergy / Scout | 四定位羁绊进度、17 组联动激活标签、同队谱系标签、对手阵容侦察（点击可看敌方选手情报） |
| 主舞台 Team / Bench | 首发 5 格 + 替补 5 格，聚光灯地台 + 立绘 + 星级/档位/姓名条 |
| 商店 Shop / Bonus / Item | 5 个选手槽（含锁按钮）+ 升星右侧 2 个提前解锁槽 + 2 个道具槽 |
| 右侧 Inspector | 当前点击选手的档位、技能三档描述、联动组合、升星进度预览、装备与操作按钮 |
| 战斗 Canvas | 1280×620 逻辑画布：背景、雷达、双方立绘、血条/护盾、弹道、粒子、技能横幅、击杀播报、枪皮终结法阵与双翼横幅 |
| 战斗控制条 | 暂停、0.5x/1x/2x/3x 变速、⚡ 快速结算 |
| 结算 / 终局弹窗 | 赛后 K/DMG/MVP 计分板与继续按钮；夺冠/淘汰终局 |
| 图鉴 / 指南弹窗 | 60 人按定位或六等筛选，展示立绘、出处、现效力、技能与联动；玩法规则说明 |

### 2.4 两种模式精确参数
| 参数 | 巡回赛征途 `campaign` | 全解锁表演赛 `sandbox` |
|---|---|---|
| 初始点券 / 每回合补给 | 10（连胜 ≥2 额外 +1；未用完清零） | 35（连胜 +1；未用完清零） |
| 商店阶段解锁 | R1–3=T1，每 3 回合 +1，R16+=T6 | 开局全 T1–T6 |
| 赛点生命 | 10，败一场 -1，归零终局 | 不扣生命 |
| 起手阵容 | T1 随机 3 人（不强行凑体系） | T1 随机 3 人 |
| 胜利条件 | 10 座奖杯夺冠 | 10 座奖杯夺冠 |
| 终局后 | 展示终局弹窗并可重新开局 | 同左 |

### 2.5 主流程
`首屏选择模式 → 备战（领点券 / 刷商店 / 买人升级 / 装备道具 / 站位 / 锁定）→ 点击开始比赛 → 自动战斗（可变速/暂停/快结）→ 结算弹窗 → 应用胜负（奖杯/生命/连胜）→ 清空临时道具、推进回合、结算升星额外槽位、生成新对手、自动存档 → 循环至夺冠或淘汰`

---

## 3. 输入输出规范

### 3.1 用户操作输入映射
| 输入 | 目标 | 行为 |
|---|---|---|
| 左键点击商店选手 | `.unit-stand[data-offer-idx]` | 花费 3 点券签约；若已有同名未满星则逐级升级/升星 |
| 左键点击选手（我方） | `.unit-stand[data-uid]` | 选中并在 Inspector 显示详情；若处于道具目标模式则装备该道具；若已选中另一名我方单位则交换位置（同名未满星可合成） |
| 拖拽商店选手 → 首发/替补 | HTML5 drag | 购买并放入目标区域（自动处理升级/升星） |
| 拖拽我方选手 → 我方格 | HTML5 drag | 交换站位；拖到同名未满星单位上合成升级 |
| 拖拽我方选手 → 出售区 | HTML5 drag | 出售返还点券 |
| 拖拽道具 / 点击道具再点选手 | `.item-offer` | 进入目标模式并装备；再次点击同一道具取消 |
| **右键点击商店槽 / 升星额外槽** | `.slot-cell[data-shop-cell]` / `.bonus-slot[data-bonus-cell]` | 切换锁定/冰冻，`preventDefault()` 屏蔽浏览器菜单；已售出槽不响应；播放 lock 音效并 toast |
| 点击 🔒/🔓 按钮 | `[data-lock-kind]` | 与右键等价（kind=`shop`/`bonus`/`item`） |
| 一键全锁 | 顶栏/商店按钮 | 切换全部未售出槽锁定 |
| 刷新按钮 | `#btnReroll` | 花费 1 点券；先结算升星额外槽（未冰冻消失、冰冻占位），再重掷商店与道具 |
| 开始比赛 / 快速结算 / 暂停 / 变速 | 战斗控制条 | 启动 Engine；快速结算 `fastForward()`；空格暂停；0.5x/1x/2x/3x |
| 终结特效下拉 / 首屏预览 | `#finisherSelect` / `[data-hero-fin]` | 切换 5 种枪皮风格 |
| 静音按钮 | 顶栏 | 开关 Web Audio |
| 图鉴筛选按钮 | `[data-role]` | `all`、四定位、`grade1`–`grade6` |
| 点击侦察对手单位 | `[data-scout-id]` | Inspector 临时显示敌方选手技能情报 |

### 3.2 存档输入 / 输出
- **键名**：`localStorage['vct_auto_clash_save_v1']`（常量 `SAVE_KEY`）。
- **写入时机**：`newRun`、每次购买/出售/升级/装备/锁定/刷新、每回合推进。
- **v2 JSON Schema**：
```json
{
  "v": 2, "mode": "campaign|sandbox", "round": 1, "gold": 10,
  "life": 10, "maxLife": 10, "trophies": 0, "targetTrophies": 10, "streak": 0,
  "team": [UnitState], "bench": [UnitState],
  "shop": [{"offerUid":"...","playerId":"...","sold":false,"locked":false,"promotedFromBonus":false}],
  "bonusOffers": [{"offerUid":"...","playerId":"...","sold":false,"locked":false,"bonusTier":2}],
  "itemShop": [{"offerUid":"...","itemId":"...","sold":false,"locked":false}],
  "opponent": {"name":"...","tag":"...","bias":"...","units":[UnitState],"summary":"..."},
  "selectedUid": "...", "stats": {"buys":0,"merges":0,"starUps":0,"kills":0,"damage":0,"wins":0,"losses":0,"draws":0},
  "_uidSeq": 1, "logs": ["..."]
}
```
- `UnitState`：`{uid, id, star:0|2|3, subLv:0..4, level:1|2|3, atk, hp, item, gearIds[], bonusHaste, skillBoost, startShield, tempAtk, tempHp, tempHaste, tempShield}`。
- **迁移规则**：`v===1` 或 `v===2` 才加载；旧 `level:1/2/3` 映射为 `star:0/2/3` 且 `subLv=0`；过滤掉不在当前 60 人池的 `team/bench/bonusOffers`，下池的 `shop` 项标记 `sold=true`；清空临时装备目标与选中态；重新生成 `opponent`；校验 `trophies<10` 且（campaign 时 `life>0`）才视为有效存档。

### 3.3 系统输出
- **DOM**：舞台商店/阵容/详情/图鉴/指南/结算弹窗/toast。
- **Canvas（1280×620）**：背景、战术雷达、角色白闪立绘、血条与护盾层、飘字、粒子、曳光弹、枪口焰、技能横幅、右上角击杀播报、击杀者脚下法阵与下方双翼击杀横幅。
- **Web Audio**：合成枪声、暴击命中、MISS、技能、合成升星、终结和弦；可静音。
- **存档**：localStorage 自动写入。

### 3.4 核心数据结构与 API 契约
- `window.VCT_DATA`：`ROLES, PLAYERS[60], GRADE_POWER, GRADE_LABELS, GRADE_TAGS, BONDS(=COMBOS), COMBOS, COMBO_BY_ID, COMBO_RATING_MULT, COMBO_NAMES, ROLE_SYNERGIES, ITEMS[8], FINISHERS[5], AI_PRESETS[17], AI_TEAMS, TEAM_MAX=5, BENCH_MAX=5, SHOP_SIZE=5, ITEM_SHOP_SIZE=2, getPlayer(id), getItem(id), getFinisher(id), skillDesc(player, star), comboDesc(player)`。
- `window.VCT_SKILLS`：`SKILLS`（60 个 `{name, style, team, role, links, triggerLabel, desc[3], on:{trigger:fn(ctx)}}`）、`COMBOS`（C1–C17）、`COMBO_RATING_MULT`。
- `window.VCTGame.GameState`：`newRun(mode), maxShopTier(), nextShopTier(), makeUnit(id, star, subLv), applyOneLevel(u, absorbedSrc), rollUnitOffer(maxT, exactTier), rollItemOffer(), grantBonusNextTierOffers(), promoteBonusOffers(), rollAllShop(initial), reroll(), toggleSlotLock(kind, idx), toggleLockAll(), buyOffer(idx, targetInfo, fromBonus), moveOrMerge(...), sellUnit(zone, idx), applyItemToUnit(uid), selectItemTargetMode(idx), clearTempBuffs(), getSynergyInfo(), generateOpponent(round), applyBattleOutcome(outcome, resultStats), advanceToNextRound(), toJSON(), save(), static hasSave(), static load(), static clearSave()`。
- `window.VCTBattle.Engine`：`constructor({canvas, myTeam, enemyTeam, finisherId, round, myName, enemyName, onSound, onEnd, onLiveState})`，`step(dt), fastForward(), draw(), runSkill(u, trigger, extra), makeCtx(u, extra), dealDamage(target, amount, attacker, opts), killUnit(target, attacker, opts), summonTurret(owner, atk, hp, shieldLayers, deathOps, slotIdx)`。

---

## 4. 技术约束

1. **技术栈**：纯原生 HTML5 + CSS3 + ES6 JavaScript + Canvas 2D + Web Audio API；**零第三方运行依赖、零构建步骤、零后端**。
2. **脚本加载顺序（非模块，必须严格）**：`js/data.js → js/skills.js → js/battle.js → js/game.js → js/app.js`。`skills.js` 在加载时覆盖 `VCT_DATA` 的 `role/team/skill/bonds/links/BONDS/skillDesc/AI_PRESETS`。
3. **离线兼容**：不得使用 `fetch`/`XHR`/ES Module `import`；`file://` 双击必须可运行；单文件版把所有 CSS、JS、60 张 PNG 以 base64 `data:image/png;base64,...` 内联，移除 Google Fonts 外链（字体使用本地回退），保证零外部网络请求。
4. **Canvas 逻辑分辨率**：`W=1280, H=620`；双方 5 个槽位基准 X 坐标 `112 + slotIdx*87`（右侧镜像 `W-(112+slotIdx*87)`），Y=`398 ± (slotIdx%2)`；哨戒部署于 `58 + n*34`（右侧镜像）。
5. **视觉变量（`:root`）**：`--bg:#090c12, --red:#ff4655, --red-dark:#c9303e, --teal:#0ac8b9, --teal-bright:#22d3a6, --cyan:#38bdf8, --gold:#ffcf40, --purple:#b388ff, --line:rgba(236,232,225,.11)`；英文字体回退 `'Rajdhani','Teko','Arial Narrow',sans-serif`，中文字体 `'Microsoft YaHei','PingFang SC','Noto Sans SC',system-ui,sans-serif`。
6. **角色呈现**：禁止人物卡片边框；商店/首发/替补均用「聚光灯 + 发光地台 + 透明立绘 + 窄姓名条 + 档位角标 + 星级条」，立绘 `img` 指针事件不拖拽，人物高度随星级略增。
7. **素材规范**：60 张 PNG 位于 `assets/players/<id>.png`，透明背景、裁紧包围盒、去除 alpha 噪点与残字；图鉴每条含 `poseNote`（摆拍版本说明）与 `sourceUrl`（来源链接）。
8. **性能与兼容**：实测浏览器 Microsoft Edge（Chromium），单文件版约 6.0 MB；无动画帧强依赖（快速结算以 1/60 秒步进，最多 40000 步）；音频需容忍浏览器自动播放限制。

---

## 5. 详细功能规则

### 5.1 选手与分档
- 60 人 = 6 档 × 10 人，`rank` 1–60；`tier` 6→1 对应一等 S 到六等 E，`GRADE_POWER` = `1.45 / 1.20 / 1.00 / 0.85 / 0.70 / 0.55`。
- 基础 `atk/hp/interval` 与「档位→技能数值」均随档位单调递增（自动化单调校验）。**手册技能数值本身已按梯队校准，引擎不再额外乘 `gradePower`**。
- 完整 60 人 `id / 姓名 / 定位 / 基础攻血 / 攻速间隔 / 现效力 / 技能名 / 所属联动组 / 名次 / 评级依据` 见**附录 A**；60 个技能的触发点与三档效果见**附录 B**。

### 5.2 经济、商店、解锁、升星与额外槽位
| 规则 | 精确定义 |
|---|---|
| 每 3 回合解锁 | `maxShopTier() = min(6, floor((round-1)/3)+1)`；sandbox 恒为 6 |
| 商店抽样权重 | 已解锁池中，最高阶权重 2.2，其余权重 1.0；未锁定槽位「同次同名最多 2 个」；道具槽不重复 |
| 购买 | 3 点券；若我方（首发+替补）存在同名且 `star<3`，取 `star*10+subLv` 最小者执行 `applyOneLevel`，并继承装备/临时增益；否则加入替补席（满员则拒绝） |
| 升级 | `applyOneLevel`：`atk+=1, hp+=1, subLv+=1`；`star===0 && subLv>=3 → star=2, subLv=0`；`star===2 && subLv>=4 → star=3, subLv=0`；`star===3` 拒绝 |
| 升星奖励 | 每次 `starUp` 调用 `grantBonusNextTierOffers()`，在商店右侧生成 2 个 `nextShopTier()` 选手（已冰冻且未售出的旧额外槽保留） |
| 额外槽生命周期 | `reroll()` 或 `advanceToNextRound()` 先调用 `promoteBonusOffers()`：已冰冻的写入第一个未锁定未售出的原商店槽并置 `locked=true, promotedFromBonus=true`；若 5 个原槽全锁则暂留右侧；未冰冻的直接消失 |
| 右键锁定 | 主商店与右侧额外槽右键切换 `locked`，屏蔽默认菜单；已售出不响应 |
| 出售 | 拖到出售区或点出售按钮；返还 `2 + (star===3?2:star===2?1:0) + subLv` 点券（上限按实现） |
| 胜负 | 胜 `trophies+1, streak+1`；负 `streak=0`，campaign `life-1`；平局不变；`trophies>=10` 夺冠，`campaign && life<=0` 淘汰 |
| 回合补给 | campaign 10、sandbox 35；`streak>=2` 再 +1；回合开始清空 `tempAtk/tempHp/tempHaste/tempShield` |

### 5.3 战斗引擎规范
**初始化顺序**：`initUnits(myTeam,0) → initUnits(enemyTeam,1) → applySynergies(0) → applySynergies(1)`（含 17 组联动）`→ 按 side/slotIdx 依次调度 battleStart 技能（delay=0.14+i*0.07）→ 进入主循环`。

**攻击先手**：初始 `cooldown = max(0.45, 1.75 - min(0.95, atk*0.032)) + slotIdx*0.11 + rand(0,0.06)`（攻击力高者先开枪）；带 `firstStrike` 者首发弹道速度 3200（普通 1850），保证必先命中。

**战斗轮次**：`roundTimer` 每 3.4 秒 +1（`battleRound`），清空每轮限次计数与 `roundKills`，触发所有存活单位 `roundEnd`。

**伤害结算顺序**（`dealDamage`）：
1. 若目标带标记，`amount *= (1+markBonus)`；标记本身只作为友方技能额外伤害的触发器，`markBonus=0`。
2. 护盾吸收（`shield` 数值池）；从有盾扣至 ≤0 时 `shieldLayers=0` 并触发同侧 `shieldBreak` 技能。
3. 扣 HP、受击白闪、击退、火花、飘字、震屏/hitstop（非 headless）。
4. `remain>0.4` 且非加时伤害视为「受伤」：首次受伤且未攻击过设 `wasFirstStruck=true`；置 `hurted=true`、`flags.hurted=true`；触发同侧 `afterHurt` 技能。
5. `hp<=0` 触发 `killUnit`。

**击杀结算顺序**（`killUnit`）：标记死亡 → 计数/击杀播报 → 倒地粒子与震屏 → 击杀者脚下枪皮终结特效 → 延迟 0.12s 触发目标 `onFaint` → 哨戒 `deathOps` → 击杀者 `onKill` 与本场首次 `onFirstKill` → 同侧其他单位 `onAllyKill` → 对侧 `onEnemyFaint` → 同侧 `onAllyFaint` → 双方残局 `lastTwo`（≤2 人）与 `lastAlive`（=1 人）→ 全灭时设 `endAt=time+0.95` 与慢动作。

**触发枚举与调用点**：
| 触发器 | 调用时机 |
|---|---|
| `battleStart` | 开场按位次依次调度 |
| `beforeAttack` | 每次开火前（含额外攻击），返回 `ctx.bonusDmg` 叠加到弹道 |
| `allyAttack` / `allyFirstAttack` | 我方任一单位开火后，对其同侧其他单位触发（传 `ally`,`target`） |
| `markHit` | 攻击命中带标记目标前，对攻击者同侧所有具此处理器者结算额外伤害 |
| `afterHurt` | 单位实际掉血后，对其同侧具此处理器者触发（传 `ally`=受击者） |
| `shieldBreak` | 护盾被击破时，对同侧触发（传 `ally`=破盾者） |
| `onKill` / `onFirstKill` | 击杀者触发（后者本场仅一次） |
| `onAllyKill` | 同侧其他单位触发（传 `killer`,`victim`） |
| `onEnemyFaint` / `onAllyFaint` | 敌方/友方任一单位阵亡时，对对应侧存活单位触发 |
| `onFaint` | 自身阵亡后延迟 0.12s 触发 |
| `lastTwo` / `lastAlive` | 己方存活 ≤2 / =1 人时触发 |
| `roundEnd` | 每 3.4s 战斗轮次结束时触发 |

**星级倍率公式**（`ctx.val(n)`）：
`mult = star===3 ? 1.7 : (star===2 ? 1.25 : 1.0) + (star===3 ? 0 : 0.08*(subLv||0))`，
`return max(n>0?1:0, round(n * mult * (1 + skillBoost)))`。`skillBoost` 含战术笔记本（+0.25/本）与联动 ≥3 人加成（+0.06×评级系数）。

**联动羁绊公式**（`applyCombos`）：对 C1–C17，取首发中组成员数 `n`，评级系数 `m = {T0:1, T1:0.75, T2:0.5}`：
- `n>=2`：组内每人 `atk += round(2m), maxHp/hp += round(2m)`
- `n>=3`：组内每人 `skillBoost += 0.06m`
- `n>=4`：组内每人 `addShieldLayer(1)`
- `n>=5`：全队 `atk += round(4m), maxHp/hp += round(8m), firstStrike=true`，并记录组合技横幅。

**轻量定位/同队羁绊**（弱于联动）：决斗 ≥2/4 → 决斗 +2/+4 攻；控场 ≥2/4 → 敌全体 -2/-4 攻；先锋 ≥2/4 → 我方 +1/+2 攻；哨位 ≥2/4 → 我方 +3/+5 生命；同 `team` ≥2 → 每人 +1 攻，≥3 → +3 攻。

**关键词规则**：护盾最多 3 层，每层吸收 6 点；哨戒默认嘲讽（`taunt=true`），`findTarget` 优先攻击嘲讽/召唤物，自身视为前排占位；标记最多 3 层，仅用于友方 `markHit`/定向增伤；额外攻击每轮每只最多 1 次（`limit(u,'extraAtk',1)`）；Chronicle 的 `copyLeft` 取左侧相邻友方 `battleStart`（否则 `beforeAttack`）以自身星级重算执行，不复制同名技能。

### 5.4 技能与联动
- 60 个技能以 `SKILLS[id].on[trigger](ctx)` 函数式实现，附 `desc[0/1/2]` 三档展示文案；完整效果（0★基线 + 2★/3★ 倍率规则）见**附录 B**。
- 17 组联动完整成员、评级、关系依据与协同链见**附录 C**，覆盖全部 60 人；同一选手可属多个组。
- `ctx` API 契约见**附录 E**。

### 5.5 道具与终结特效
- 8 种道具的成本、永久/临时属性、装备槽与解锁回合见**附录 D.1**。
- 5 种枪皮效果的名称、英文标识与双主色见**附录 D.2**；每次击杀在击杀者脚下画能量地阵 + 光柱，下方导播位画双翼横幅与连杀/ACE 数字，多条横幅按击杀者槽位分排不重叠。

---

## 6. 边界条件（量化）

| 编号 | 场景 | 精确边界 |
|---|---|---|
| B1 | 商店池 | 5 选手 + 2 道具 + 2 升星额外槽；未锁定栏位同次同名最多 2 个；额外两槽同名去重 |
| B2 | 冰冻占位 | 5 个原商店槽全锁时，已冰冻的额外槽暂留右侧，待有空位再占位 |
| B3 | 经济 | 点券下限 0；刷新需 ≥1；签约需 ≥3；道具成本 1–4；FMVP 奖杯 `minRound=4` 才刷出（sandbox 例外） |
| B4 | 阵容 | 首发 ≤5、替补 ≤5；满员购买被拒绝并提示；空阵容仍可开战但立即判负 |
| B5 | 星级 | `0★Lv0→Lv2→2★Lv0→Lv3→3★`；3★ 不可再升；同名合成优先选 `star*10+subLv` 最小者 |
| B6 | 解锁 | R1–3=T1 … R16+=T6；sandbox 全解锁；升星额外槽固定为 `nextShopTier()`（T6 时为 6） |
| B7 | 护盾 | 层数上限 3；每层 6 点吸收；护盾完全吸收伤害不算受伤，不触发 `afterHurt` |
| B8 | 战斗轮次 | 每 3.4 秒推进 1 轮；`limit` 与 `once` 计数按 `battleRound` 隔离；额外攻击每轮每只 ≤1 |
| B9 | 战斗时长 | `time>42` 进入加时决胜，所有存活单位每秒受 7 点 `sudden` 伤害；`fastForward` 最多 40000 步（≈666 秒）后按总血量裁决 |
| B10 | 伤害下限 | 普攻/技能伤害至少 1（加时伤害除外）；减攻后攻击最低保留 1 |
| B11 | 标记与哨戒 | 标记最多 3 层；哨戒不占首发 5 格，可被优先攻击；亡语在阵亡后 0.10s 结算 |
| B12 | 胜负 | 10 奖杯夺冠；campaign 生命 10→0 淘汰；平局不扣命不加杯；连胜 ≥2 额外 +1 点券 |
| B13 | 阶段对手 | R1–3 对手 3 人且仅 T1；R4–6 对手 4 人且仅 T1–T2；R7+ 5 人；`statMult=1+(round-1)*0.035`；`up=floor((round-1)/2)` 决定星级 |
| B14 | 递归与连锁 | 技能伤害 `depth` 受控，`onFaint` 延迟 0.12s，避免同帧无限自触发；`runSkill` 单体异常被 try/catch 隔离 |

---

## 7. 异常处理与容错

| 编号 | 异常场景 | 处理方式 |
|---|---|---|
| E1 | localStorage 不可用 / 写入抛错 | `save/clearSave` 用 `try/catch` 静默忽略，游戏内存态照常运行 |
| E2 | 存档 JSON 损坏 / 版本未知 | `hasSave()`/`load()` 返回 `false`/`null`，首屏不显示「续玩」，可正常新开 |
| E3 | 旧 v1 存档 / 已下池选手 | 按 3.2 迁移规则升级星级字段并清洗下池单位，重生成对手，日志提示已迁移 |
| E4 | 图片加载失败 / 破图 | 图鉴与舞台 `<img>` 走 `alt` 文本；验收要求 60 张全量 `naturalWidth>0`；单文件版 base64 消除路径失效风险 |
| E5 | 单个技能处理器报错 | `runSkill` 内 `try/catch` 包裹 `fn(c)`，记录但不中断战斗 |
| E6 | 战斗僵持不结束 | 42 秒加时掉血 + `fastForward` 40000 步上限后按我方/敌方剩余总 HP 裁决 |
| E7 | toast 容器被误删（历史 bug） | 淡出必须用 `el.remove()`，**禁止 `el.parentNode.remove()`**（后者会删除整个 toastStack） |
| E8 | 浏览器阻止音频自动播放 | Web Audio 在用户首次点击后惰性初始化；初始化失败静默降级为无声 |
| E9 | 非法拖拽 / 满员 / 点券不足 | `buyOffer`/`moveOrMerge`/`reroll`/`applyItemToUnit` 返回 `{ok:false,reason}`，前端弹 warn toast |
| E10 | 右键菜单 | 商店与额外槽 `contextmenu` 调用 `preventDefault()`；已售出槽直接忽略 |
| E11 | 商店 404 / 外链字体失败 | 单文件版零外部请求；分文件版 favicon 用内联 SVG，字体有本地回退 |
| E12 | 页面脚本报错 | 验收要求浏览器 `pageerror` 与 `console.error` 均为 0，HTTP 4xx/5xx 为 0 |
| E13 | 数值字段缺失导致 `NaN`（已发生过的真实缺陷） | `data.js` 规范化兜底所有选手 `interval/atk/hp`；`battle.js` 用 `(def.interval \|\| 1.0)` 防护；回归断言 60 人 `interval` 有限正数且逐一战斗 `attackCount>0` |

---

## 8. 验收标准（可执行 Checklist）

### 8.1 自动化逻辑验收
运行 `node tools/test_logic.js`，**必须 0 失败**，覆盖：
1. 60 名选手、60 个技能处理器、17 组联动完整存在；每等 10 人；17 组覆盖全部 60 人；技能描述无 `undefined` 或「星兽」残留；60 张立绘文件存在。
2. 六等基础攻血与 `GRADE_POWER` 从 T1→T6 严格单调递增。
3. 每 3 回合解锁：`R1..18 → min(6,floor((r-1)/3)+1)`；R1 商店仅 T1。
4. 升星路径：`0★Lv0 → Lv1(+1/+1) → Lv2 → 2★Lv0（触发 2 个下一阶段右侧槽）→ Lv3 → 3★（封顶）`；星级倍率 `val(8)` 在 0★<2★<3★ 严格递增。
5. 额外槽生命周期：未冰冻刷新消失；均冰冻后刷新占用 2 个原商店槽并保留锁定。
6. 旧存档迁移：脏数据含已下池 `derke` 与 `v:1` 时能清洗并加载。
7. 手册技能精确单测：something 开场 +8 攻与先攻；erde 敌全体 -4 攻与前排 2 层盾/残局治疗；ZmjjKK 受伤后攻击 +6；happywei 哨戒 0/12 嘲讽 2 层盾与友方受击反伤 7；Chronicle 复制左侧 + 3 定位加成；C3 五人满员激活全队先攻。
8. 60 人逐一战斗全部 `finished`；核心触发器计数 `battleStart>=600, beforeAttack>500, onKill>100`。
9. 100 场 AI 对局全部正常结算。

### 8.2 浏览器端到端验收（Edge / Chromium）
1. `pageerror=0`、`console.error=0`、`HTTP>=400` 为 0、`request`（单文件版）中非 `file://`/`data:` 为 0。
2. 图鉴 60 条目，按 `grade6` 筛选得 10 条；60 张 `<img>` 全部 `naturalWidth>0`；页面 HTML 无 `undefined`。
3. 商店技能标签与选手详情显示手册技能名（如「即兴甩枪」「回头望」「圣域指令」）与 5 人联动组合。
4. 右键主商店槽：锁定→解锁；右键升星额外槽：冰冻后刷新占位成功。
5. 构造 C3 EDG 2024 五核对 C8 LOUD 组合技：`comboBanner` 含 `C3` 与 `C8`，技能横幅出现手册技能名，击杀触发枪皮终结特效。
6. 快速结算、结算弹窗、进入下一回合正常；`file://` 双击直开与单文件版均通过。
7. 视觉验收：无人物卡片框、立绘为赛前摆拍抠图、康康为「以下犯上」原图、商店/首发/替补在 1600×1000 与 1440×900 下道具栏不被底栏遮挡。

### 8.3 交付物验收
- `VCT自走棋_单文件版.html` ≈ 6.0 MB，内联 60 张 PNG，零字面本地资源引用、零外部请求。
- `VCT自走棋_离线完整版.zip` 完整性 `testzip() is None`，含 71 条目（60 立绘 + 5 JS + HTML/CSS/BAT + 海报 + 需求文档 + README）。

---

## 9. 实现步骤（依赖顺序，共 10 步）

| 步骤 | 目标 | 产出文件 | 关键实现要点 | 完成判定 |
|---|---|---|---|---|
| 1 | 建立目录与素材 | `assets/players/*.png` | 60 张赛前摆拍透明立绘，裁紧包围盒、去噪点残字；康康锁定「以下犯上」原图；按 `id.png` 命名 | 60 张人工核验无抓拍/队标/白框 |
| 2 | 写静态数据与常量 | `js/data.js` | 60 人六等档案（附录 A）、`GRADE_POWER`、`ROLES`、`ROLE_SYNERGIES`（轻量版）、`ITEMS`（附录 D.1）、`FINISHERS`（附录 D.2）、`TEAM_MAX=5/BENCH_MAX=5/SHOP_SIZE=5/ITEM_SHOP_SIZE=2`、`getPlayer/skillDesc` | 六等各 10 人且攻血单调 |
| 3 | 写技能与联动系统 | `js/skills.js` | `SKILLS[60]` 的 `name/style/triggerLabel/desc[3]/on`；`COMBOS` C1–C17（成员/评级/依据/协同链）；加载时覆盖 `VCT_DATA` 的 `role/team/skill/bonds/links/BONDS/AI_PRESETS/skillDesc` | 60 技能 + 17 组完整、覆盖全员 |
| 4 | 写战斗引擎骨架 | `js/battle.js` | `Engine` 初始化、攻击力高者先手、`cooldown` 公式、弹道、`dealDamage` 与 `killUnit` 顺序、`advanceBattleRound`（3.4s）、加时（42s）、`fastForward`（40000 步） | 无技能也能 5v5 跑完 |
| 5 | 接入触发调度与 ctx | `js/battle.js` | `runSkill(u,trigger,extra)`、`makeCtx(u,extra)`（附录 E）、全触发点埋设、`applySynergies/applyCombos`、`summonTurret`（嘲讽/护盾层/亡语）、`addShieldLayer`（上限 3） | 60 人逐一战斗 0 异常 |
| 6 | 写战斗渲染与特效 | `js/battle.js` | Canvas 1280×620 背景/雷达/白闪立绘/血条盾层/枪口焰/曳光/粒子/飘字/hitstop/慢动作/震屏/击杀播报/5 种枪皮地阵与双翼横幅 | 5 种特效视觉验收通过 |
| 7 | 写经济与商店状态机 | `js/game.js` | `newRun/maxShopTier/rollUnitOffer/rollAllShop/reroll/toggleSlotLock/applyOneLevel/grantBonusNextTierOffers/promoteBonusOffers/buyOffer/moveOrMerge/sellUnit/道具装备/generateOpponent/applyBattleOutcome/advanceToNextRound/存档 v2 与迁移` | 升级路径、额外槽消失/占位、旧存档迁移测试通过 |
| 8 | 写页面骨架与样式 | `index.html` / `styles.css` | 第 2.3 节 10 个区域；VCT 颜色变量；聚光灯地台非卡片舞台；响应式 1600×1000 与 1440×900；内联 SVG favicon | 首屏可见道具栏，无遮挡 |
| 9 | 写前端交互与音效 | `js/app.js` | 第 3.1 节操作映射、HTML5 拖拽、右键 `contextmenu` 锁定、详情/图鉴/指南/结算渲染、Web Audio 合成音效、toast（用 `el.remove()`） | E2E 全流程 0 报错 |
| 10 | 测试与打包交付 | `tools/test_logic.js`、`VCT自走棋_单文件版.html`、`VCT自走棋_离线完整版.zip` | 第 8 章全量验收；用脚本内联 CSS/JS/base64 图片并剥离外链生成单文件版；zip 打分文件包 | 全部 checklist 通过 |

---

## 10. 交付物与维护约定

| 文件 | 说明 |
|---|---|
| `VCT自走棋_单文件版.html` | 单文件完全离线版（~6.0 MB，零外部请求，直接转发即玩） |
| `VCT自走棋_离线完整版.zip` | 分文件完整包（4.3 MB，含源码、立绘、说明书、README） |
| `index.html` / `styles.css` / `start_game.bat` | 分文件版入口、样式、本地服务启动脚本 |
| `js/data.js` / `js/skills.js` / `js/battle.js` / `js/game.js` / `js/app.js` | 数据 / 技能联动 / 战斗 / 经济 / 交互 |
| `assets/players/*.png` / `assets/roster60_preview.jpg` | 60 张立绘 / 六等总览海报 |
| `assets/screenshots/hb_*.png`、`single_html_battle.png` | 实机验收截图 |
| `tools/test_logic.js`、`tools/build_single_html.py` | 逻辑回归测试 / 单文件打包脚本 |
| 本文档 | 需求与完整实现规格说明书 |

**维护约定**：
1. 改源码后自动重生成 `VCT自走棋_单文件版.html` 与 zip 包，不让用户手动打包。
2. 界面外观改动须先给出具体方案并等用户确认；功能/bug 修复可直接做。
3. 任何名单、档位、技能或联动改动后必须重跑第 8 章验收并更新附录对应表格。
4. 图片版权归属原摄影机构、赛事方与战队；本项目为非商业粉丝同人作品。

---

## 附录 A：60 名选手完整数据表（权威）

> `interval` 为攻击基准间隔（秒，实战 ×1.6）；实战基础 `atk/hp` 按 `makeUnit` 加升级次数。`现效力/状态` 为 2026-12-28 口径，可能与立绘队服时期不同。

| 名次 | 档位(系数) | ID | 显示名 | 定位 | 攻 | 血 | 间隔 | 立绘队服/归属 | 现效力/状态 | 技能名 | 联动组 | 评级依据 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T6 一等(S)(×1.45) | `something` | something | 决斗位 | 9 | 11 | 0.78 | Paper Rex | Paper Rex（现役） | 即兴甩枪 | C1,C2 | VALO2ASIA Pacific #1 + People's Choice；双大师赛亚军核心 |
| 2 | T6 一等(S)(×1.45) | `erde` | erde | 控场 · 烟位 | 9 | 11 | 1.08 | LOUD | LOUD（2026 上海冠军赛冠军） | 圣域指令 | C8,C9 | 2026 上海全球冠军赛冠军 + 总决赛 MVP；美洲年度最佳选手/指挥 |
| 3 | T6 一等(S)(×1.45) | `zmjjkk` | ZmjjKK | 决斗位 | 9 | 11 | 1.05 | EDward Gaming | XLG（2026.12 重磅加盟） | 回头望 | C3,C4 | VALO2ASIA CN #1 + Riot CN 年度最佳决斗；上海冠军赛唯一正 KD CN 选手 |
| 4 | T6 一等(S)(×1.45) | `marteen` | marteen | 决斗位 | 9 | 11 | 0.84 | GMT / 捷克 | Fnatic（2026 EMEA 年度最佳选手） | 捷克快枪 | C10 | Riot EMEA 年度最佳选手 + 最佳决斗；BO5 单场 126 杀历史纪录 |
| 5 | T6 一等(S)(×1.45) | `slowly` | slowly | 先锋 · 信息位 | 9 | 11 | 1.05 | TYL | TYLOO（现役，2026 CN 年度 MVP） | 终局线圈 | C6,C7 | VALO2ASIA CN #2 + Riot CN 年度最佳选手 + Stage 2 FMVP |
| 6 | T6 一等(S)(×1.45) | `dambi` | Dambi | 决斗位 | 8 | 10 | 0.84 | Gen.G | Gen.G（原 NS 圣地亚哥冠军） | 首杀脉冲 | C11 | VALO2ASIA Pacific #2 + Pacific 年度最佳选手；Masters Santiago 冠军 |
| 7 | T6 一等(S)(×1.45) | `happywei` | happywei | 哨位 | 8 | 10 | 1.1 | XLG | XLG（现役主烟，与康康同队） | 高敏防线 | C5,C12 | VALO2ASIA CN #3 + Riot CN 年度最佳控场，全季 1.14 rating |
| 8 | T6 一等(S)(×1.45) | `splash` | Splash | 决斗位 | 8 | 10 | 0.84 | TYL | TYLOO（2026 CN 最佳决斗） | ACS 爆发 | C6,C7 | VALO2ASIA CN #4 + Riot CN 年度最佳决斗；2026 CN 总击败第一（1283） |
| 9 | T6 一等(S)(×1.45) | `d4v41` | d4v41 | 哨位 | 8 | 10 | 1 | PRX → XLG | XLG（2026.12 来华加盟，与康康同队） | 残局锚点 | C1,C5,C12 | VALO2ASIA Pacific #3 + Riot Pacific 年度最佳哨卫，2027 加盟 XLG |
| 10 | T6 一等(S)(×1.45) | `kingg` | KiNgg | 控场 · 烟位 | 8 | 10 | 1.05 | LEVIATÁN / G2 | G2 Esports（原 LEV 队长） | 暗潮统御 | C9,C10,C16 | LEV 2026 伦敦大师赛冠军队长（VCT 最年轻冠军班底核心） |
| 11 | T5 二等(A)(×1.2) | `xross` | Xross | 决斗位 | 7 | 9 | 0.84 | Nongshim RedForce | Nongshim RedForce（Santiago 冠军） | 准星锁定 | C11 | Masters Santiago 全胜冠军；VALO2ASIA Pacific #8 + 最佳新秀 #1 |
| 12 | T5 二等(A)(×1.2) | `izu` | iZu | 决斗位 | 7 | 9 | 0.98 | T1 | T1（原 NS 圣地亚哥冠军） | 反神突进 | C11 | VALO2ASIA Pacific #5；Masters Santiago 冠军，2027 留队 T1 |
| 13 | T5 二等(A)(×1.2) | `f0rsaken` | f0rsakeN | 先锋 · 信息位 | 7 | 9 | 1 | Paper Rex | PRX（现役） | 定位闪击 | C1,C2 | VALO2ASIA Pacific #10；VCT 历史首位全年使用全部英雄 |
| 14 | T5 二等(A)(×1.2) | `nephh` | nephh | 控场 · 烟位 | 7 | 9 | 1.08 | BLG | BLG（前 DRG 主力） | 钢枪协议 | C15 | 前 DRG 主力，2026 加盟 BLG 并续战 2027 VCT CN 合作伙伴阵容 |
| 15 | T5 二等(A)(×1.2) | `jinggg` | Jinggg | 决斗位 | 7 | 9 | 0.98 | Paper Rex | AG（2026.11 来华加盟） | 爆冲开点 | C1 | VALO2ASIA Pacific #6；Stage 1 rating 1.18，2027 来华加盟 AG |
| 16 | T5 二等(A)(×1.2) | `vo0kashu` | vo0kashu | 哨位 | 7 | 9 | 1.08 | DRG | 自由身 / 原 DRG（CN #6） | 零号哨戒 | C12 | VALO2ASIA CN #6；2026 CN 年度最佳哨卫第 2（DRG） |
| 17 | T5 二等(A)(×1.2) | `aspas` | aspas | 决斗位 | 7 | 9 | 1 | LEVIATÁN / MIBR → FUT | FUT（2026.11 加盟，原 LEV 头牌） | 顶级掠食 | C8,C16 | 2026 个人 rating 99 分位（213 ACS / 1.14 K/D），团队缺席国际赛 |
| 18 | T5 二等(A)(×1.2) | `valyn` | valyn | 控场 · 烟位 | 7 | 9 | 1.1 | G2 → FNC | Fnatic（2026.11 加盟） | 战术烟幕 | C10,C13 | G2 美洲 Stage 1 冠军 + 上海冠军赛四强；美洲最佳控场/指挥第 3 |
| 19 | T5 二等(A)(×1.2) | `chronicle` | Chronicle | 先锋 · 信息位 | 7 | 9 | 1.05 | FNC → Team Vitality | Team Vitality（现役） | 全能档案 | C9,C13,C14 | Riot EMEA 年度最佳哨卫；随 VIT 获上海冠军赛亚军 |
| 20 | T5 二等(A)(×1.2) | `wsleo` | WsLeo | 决斗位 | 7 | 9 | 1.05 | XLG | XLG（现役先锋/指挥，与康康同队） | 无笑连杀 | C5 | VALO2ASIA CN #10 + CN 年度最佳先锋 + 最佳新秀 #1 |
| 21 | T4 三等(B)(×1) | `patmen` | PatMen | 先锋 · 信息位 | 6 | 8 | 0.98 | Paper Rex | Paper Rex（2027 回归） | 猎枭侦查 | C2 | VALO2ASIA Pacific #4；多伦多大师赛冠军功勋，2027 回归 PRX |
| 22 | T4 三等(B)(×1) | `trent` | trent | 先锋 · 信息位 | 6 | 8 | 0.98 | G2 Esports | G2（2026 美洲最佳先锋） | 残局猎手 | C10,C13 | Riot 美洲年度最佳先锋；G2 2026 Stage 1 冠军 + 上海冠军赛四强 |
| 23 | T4 三等(B)(×1) | `invy` | invy | 哨位 | 6 | 8 | 1.06 | Team Secret → Paper Rex | Paper Rex（2026/2027 主力） | 岛屿防线 | C2 | VALO2ASIA Pacific #7；PRX 2026/2027 主力控场/先锋 |
| 24 | T4 三等(B)(×1) | `primmie` | Primmie | 决斗位 | 6 | 8 | 0.84 | Talon → Paper Rex | Paper Rex（2027 新决斗） | 亚服准度 | C2 | VALO2ASIA Pacific #11；2026 多伦多大师赛话题新人，2027 加盟 PRX |
| 25 | T4 三等(B)(×1) | `chichoo` | CHICHOO | 哨位 | 6 | 8 | 1.05 | EDward Gaming | TE（2026.11 加盟） | 最后防线 | C3 | VALO2ASIA CN #13 + Riot CN 年度最佳哨卫；伦敦大师赛季军 |
| 26 | T4 三等(B)(×1) | `smoggy` | Smoggy | 控场 · 烟位 | 6 | 7 | 1.1 | EDG → BLG | BLG（2026.11 加盟） | 烟幕封锁 | C3,C4,C15 | VALO2ASIA CN #11；2026 Stage 1 总决赛 FMVP（EDG 3-2 XLG） |
| 27 | T4 三等(B)(×1) | `nobody` | nobody | 先锋 · 信息位 | 6 | 7 | 1.05 | EDward Gaming | TE（2026.11 加盟） | 无人区开点 | C3,C4 | VALO2ASIA CN #15；EDG 长期指挥、2024 冠军五人组 |
| 28 | T4 三等(B)(×1) | `whzy` | whzy | 决斗位 | 6 | 7 | 0.9 | BLG | BLG（现役核心，续约至 2029） | 松鼠突袭 | C15 | VALO2ASIA CN #16；全季 1.07 rating / 229 ACS，续约 BLG 至 2029 |
| 29 | T4 三等(B)(×1) | `siufatbb` | SiuFatBB | 控场 · 烟位 | 6 | 7 | 1.05 | WOL → TYL | TYLOO（现役指挥，2026 最佳 IGL） | 船长调度 | C6,C7 | VALO2ASIA CN #17 + Riot CN 年度最佳指挥；TYLOO 第二阶段冠军 |
| 30 | T4 三等(B)(×1) | `knight` | Knight | 哨位 | 6 | 7 | 1.05 | BLG | BLG（现役先锋） | 骑士誓约 | C15 | VALO2ASIA CN #20；Perfect Run 2026 全球先锋第 2 |
| 31 | T3 四等(C)(×0.85) | `rarga` | Rarga | 决斗位 | 5 | 6 | 0.84 | XLG | 自由身 / 原 XLG（CN #7） | 决斗模板 | C5 | VALO2ASIA CN #7；2026 XLG 菲律宾外援决斗，上海冠军赛正赛 |
| 32 | T3 四等(C)(×0.85) | `k1ra` | K1ra | 哨位 | 5 | 6 | 1.06 | 韩国赛区 | All Gamers（CN #8） | K 队兜底 | C11 | VALO2ASIA CN #8；AG 2026 主力决斗/控场 |
| 33 | T3 四等(C)(×0.85) | `zhe` | zhe | 先锋 · 信息位 | 5 | 6 | 0.98 | TYLOO / CN | JD Gaming（CN 年度最佳新秀） | 折线侦查 | C7 | VALO2ASIA CN #9 + Riot CN 年度最佳新秀（JDG） |
| 34 | T3 四等(C)(×0.85) | `sayonara` | Sayonara | 决斗位 | 5 | 6 | 0.98 | Vitality / 国际赛区 | Team Vitality（EMEA 最佳先锋/新秀） | 回旋镖 | C9,C14 | Riot EMEA 年度最佳先锋 + 最佳新秀（VIT） |
| 35 | T3 四等(C)(×0.85) | `alfajer` | Alfajer | 哨位 | 5 | 6 | 1.05 | Fnatic | Gentle Mates / M8（现役） | 机械哨戒 | C9,C13,C14 | FNC 2026 队内最高 96 OVR；EMEA 启点赛 1.17 rating，与 Boaster 同赴 M8 |
| 36 | T3 四等(C)(×0.85) | `babybay` | BABYBAY | 控场 · 烟位 | 5 | 6 | 1.05 | MIBR / 美洲 | WBG（2026.12 官宣加盟） | 低温烟幕 | C8 | 2026 G2 美洲第一阶段冠军 + 上海冠军赛四强；Perfect Run Glicko #21 |
| 37 | T3 四等(C)(×0.85) | `nats` | nAts | 哨位 | 5 | 6 | 1.04 | Team Liquid | Team Liquid（现役） | 残局读秒 | C9,C14 | TL 四年七进国际赛两夺 EMEA 冠军；10 月宣布 LFT 自由人 |
| 38 | T3 四等(C)(×0.85) | `boaster` | Boaster | 控场 · 烟位 | 5 | 6 | 1.12 | Fnatic | Gentle Mates / M8（现役） | 大本营指挥 | C9,C13,C14 | FNC 2026 未进国际赛；随新 M8 夺 Project Blender 冠军 |
| 39 | T3 四等(C)(×0.85) | `mako` | MaKo | 先锋 · 信息位 | 5 | 6 | 1.08 | DRX | GEN.G（2026.11 加盟） | 龙之眼 | C11 | DRX 2026 未进国际赛（冠军赛纪录终结）；2027 转投 GEN.G |
| 40 | T3 四等(C)(×0.85) | `lysoar` | Lysoar | 哨位 | 5 | 6 | 1.1 | XLG | WBG（2026.12 加盟） | 黎明哨线 | C5,C12 | VALO2ASIA CN #14；XLG 元老，2027 加盟 WBG |
| 41 | T2 五等(D)(×0.7) | `lukxo` | lukxo | 决斗位 | 4 | 5 | 1.08 | Galorys → LOUD | LEVIATÁN（2026 世界冠军 / 美洲最佳哨卫） | 单兵火力 | C8 | Riot 美洲年度最佳哨卫；随 LOUD 夺得 2026 上海全球冠军赛冠军 |
| 42 | T2 五等(D)(×0.7) | `bang` | bang | 哨位 | 4 | 5 | 1.06 | 100 Thieves | 100 Thieves（美洲最佳控场） | 边线岗哨 | C16 | Riot 美洲年度最佳控场（100 Thieves），北美老牌烟位 |
| 43 | T2 五等(D)(×0.7) | `yosemite` | yosemite | 控场 · 烟位 | 4 | 5 | 0.84 | EDG / CN | EDward Gaming（2026.12 加盟） | 谷雾 | C15 | 前 AG 选手，2026.12 加盟重建中的 EDG 首发阵容 |
| 44 | T2 五等(D)(×0.7) | `delb` | deLb | 先锋 · 信息位 | 4 | 5 | 1.08 | 美洲赛区 | Trace Esports（2027 首发） | 闪光接力 | C8 | TE 2027 首发阵容成员，CN 联赛稳定控场/哨位 |
| 45 | T2 五等(D)(×0.7) | `erv` | Erv | 决斗位 | 4 | 5 | 1.08 | TYL / WBG | WBG（现役控场） | 锋线补枪 | C6,C7 | VALO2ASIA CN #18；TYLOO 冠军阵容成员，2027 加盟 WBG |
| 46 | T2 五等(D)(×0.7) | `jieni7` | Jieni7 | 先锋 · 信息位 | 4 | 5 | 1.05 | EDward Gaming | EDG（现役自由人） | 自由人补位 | C4 | EDG 2026 伦敦季军/Stage 1 冠军成员；三进三出首发后被 stew 顶替 |
| 47 | T2 五等(D)(×0.7) | `demon1` | Demon1 | 决斗位 | 4 | 5 | 1.02 | NRG / LEVIATÁN | 自由身特例（原 LEV/EG，讨论度顶流） | 过载爆发 | C16 | 2026 C9→ENVY 救火队员，对老东家 LEV 两图 73 杀；无国际赛成绩 |
| 48 | T2 五等(D)(×0.7) | `crashies` | Crashies | 先锋 · 信息位 | 4 | 5 | 1.05 | NRG / Sentinels | T1（现役先锋，与 TenZ 同队） | 闪光开团 | C10 | 2026 FNC 无国际赛；2027 随 TenZ 加盟 T1，首秀 Red Bull 1-3 |
| 49 | T2 五等(D)(×0.7) | `stax` | stax | 控场 · 烟位 | 4 | 5 | 1.1 | DRX → T1 | T1（现役 IGL 兼控场，与 TenZ 同队） | 节拍器 | C16 | T1 2026 上海冠军赛六强；Red Bull 首秀低迷（对 ENVY 13/31/12） |
| 50 | T2 五等(D)(×0.7) | `tenz` | TenZ | 控场 · 烟位 | 4 | 5 | 0.98 | Sentinels → T1 | T1（2026.11 官宣复出签约） | 老将烟幕 | C10,C13 | 2026 退役无赛季数据；2027 复出 T1，Red Bull 首秀 1-3 状态待验 |
| 51 | T1 六等(E)(×0.55) | `life` | Life | 决斗位 | 3 | 4 | 0.84 | DRG / TE | Dragon Ranger Gaming（客座启点赛） | 续航突进 | C12,C17 | “中明星”梗主角，前 FPX 明星选手，2027 随 DRG 打客座启点赛 |
| 52 | T1 六等(E)(×0.55) | `kai` | Kai | 决斗位 | 3 | 4 | 0.84 | Trace Esports | Trace Esports（2027 首发决斗） | 年轻冲点 | C12 | “小明星”梗之一，TE 2027 首发决斗位 |
| 53 | T1 六等(E)(×0.55) | `aaaay` | AAAAY | 控场 · 烟位 | 3 | 4 | 0.84 | TEC | Dragon Ranger Gaming（客座队） | 薄雾 | C17 | 前 FPX 话题选手，2027 客座队 Threshold 首发 |
| 54 | T1 六等(E)(×0.55) | `stew` | stew | 决斗位 | 3 | 4 | 1.08 | EDward Gaming | EDward Gaming（2026.8 加盟首发） | 稳枪 | C4 | 2026 夏加盟 EDG，上海冠军赛顶替 Jieni7 登场，2027 继续首发 |
| 55 | T1 六等(E)(×0.55) | `s1mon` | S1Mon | 先锋 · 信息位 | 3 | 4 | 1.05 | EDward Gaming | AQ（现役核心/指挥，前 EDG 冠军） | 冠军余温 | C3 | 2024 EDG 首冠功勋；2026 效力 AQ 全国大赛，2027 随 AQ 客座重返 VCT CN |
| 56 | T1 六等(E)(×0.55) | `mindfreak` | Mindfreak | 控场 · 烟位 | 2 | 3 | 1.05 | Paper Rex | 自由身（原 PRX，2026 曾效力 WBG） | 老将烟线 | C1 | 2026 4-7 月效力 WBG 全国大赛后离队；原 PRX 烟王 |
| 57 | T1 六等(E)(×0.55) | `yoyo` | Yoyo | 先锋 · 信息位 | 2 | 3 | 1.08 | TYL / JDG | WBG（现役先锋/信息位） | 接力信号 | C6 | WBG 信息位，2025 TYLOO 替补，无 VCT CN TOP20 数据 |
| 58 | T1 六等(E)(×0.55) | `heybay` | heybay | 哨位 | 2 | 3 | 1.08 | Trace Esports | WBG（大名单选手，哨/烟摇摆） | 静默岗哨 | C17 | 2026 7 月加盟 WBG，此前 NOVA/TE 体系，未入 CN TOP20 |
| 59 | T1 六等(E)(×0.55) | `satoshi` | Satoshi | 哨位 | 2 | 3 | 1.05 | TEC | WBG（现役决斗/副指挥） | 残火 | C17 | WBG 决斗位，2027 预计替补；原狼队/RA 选手 |
| 60 | T1 六等(E)(×0.55) | `razziss` | Razziss | 决斗位 | 2 | 3 | 0.98 | 新人 / 无一级数据 | WBG（现役外援决斗） | 首次亮枪 | C17 | EMEA/独联体次级联赛出身，2027 WBG 外援续约，未入任何 TOP 榜 |

## 附录 B：60 个手册技能完整规格

> 表中为 **0★ 基线**的完整效果；2★ / 3★ 按第 5.3 节 `ctx.val(n)` 公式自动放大（2★Lv0=×1.25、每升 1 级再 +0.08；3★=×1.7），展示文案见 `skill.desc[0/1/2]`。触发枚举见 5.3 节与附录 E。

| ID | 技能名 | 风格 | 触发点 | 处理器触发枚举 | 0★ 完整效果 | 2★ 效果文案 | 3★ 效果文案 |
|---|---|---|---|---|---|---|---|
| `something` | **即兴甩枪** | 数值叠加 | 开场 / 攻击前 / 首杀 | `battleStart, beforeAttack, onFirstKill` | 开场 +8 攻并获得先攻；攻击前若自身攻击低于目标，再 +4 攻；本场首次击杀后立即获得 1 次额外攻击。 | 开场 +10 攻并获得先攻；攻击前若自身攻击低于目标，再 +5 攻；本场首次击杀后立即获得 1 次额外攻击。 | 开场 +12 攻并获得先攻；攻击前若自身攻击低于目标，再 +6 攻；本场首次击杀后立即获得 1 次额外攻击。 |
| `erde` | **圣域指令** | 削弱对手 | 开场 / 残局 | `battleStart, lastTwo` | 开场使敌方全体 -4 攻，己方最前排获得 2 层护盾；我方仅剩 ≤2 人时，敌全体再 -3 攻，治疗生命最低友方 12。 | 开场敌全体 -5 攻，前排 2 层护盾；残局敌全体再 -4 攻，治疗最低血友方 15。 | 开场敌全体 -6 攻，前排 3 层护盾；残局敌全体再 -5 攻，治疗最低血友方 18。 |
| `zmjjkk` | **回头望** | 数值叠加 | 开场 / 攻击前 / 击杀 | `battleStart, beforeAttack, onKill` | 开场 +7 攻与 1 层护盾；攻击前若本场受过伤，额外 +6 攻；每次击杀自身 +3 攻（可叠加）。 | 开场 +9 攻与 1 层护盾；受伤后攻击额外 +8 攻；每次击杀 +4 攻。 | 开场 +11 攻与 2 层护盾；受伤后攻击额外 +9 攻；每次击杀 +5 攻。 |
| `marteen` | **捷克快枪** | 首杀突破 | 开场 / 首攻 / 首杀 | `battleStart, beforeAttack, onFirstKill` | 开场 +6 攻；本场首次攻击必定先手并额外造成 8 点伤害；若首杀成功，给左侧相邻友方 +5 攻。 | 开场 +8 攻；首攻必先手且额外 10 伤；首杀后左侧友方 +6 攻。 | 开场 +9 攻；首攻必先手且额外 12 伤；首杀后左侧友方 +8 攻。 |
| `slowly` | **终局线圈** | 增强队友 | 开场 / 友方击杀 | `battleStart, onAllyKill` | 开场侦测敌方全体并标记敌方前排；己方最前排首次攻击 +7 攻且先攻；我方每完成一次击杀，全队 +2 攻（每轮最多 3 次）。 | 侦测并标记前排；前排首攻 +9 攻且先攻；每次友方击杀全队 +3 攻（每轮 3 次）。 | 侦测并标记前排；前排首攻 +11 攻且先攻；每次友方击杀全队 +3 攻（每轮 3 次）。 |
| `dambi` | **首杀脉冲** | 首杀突破 | 开场 / 首杀 | `battleStart, onFirstKill` | 开场 +5 攻与先攻；本场第一次击杀后，获得 +8 攻、1 层护盾与 1 次额外攻击。 | 开场 +6 攻与先攻；首杀后 +10 攻、1 层护盾与额外攻击。 | 开场 +8 攻与先攻；首杀后 +12 攻、2 层护盾与额外攻击。 |
| `happywei` | **高敏防线** | 开局触发 | 开场 / 友方受击 / 哨戒亡语 | `battleStart, afterHurt` | 开场在自身位置布置 哨戒（0/12，嘲讽，2 层盾）；每当友方受击后，对敌方前排造成 7 伤；哨戒阵亡时对敌方全体造成 5 伤。 | 哨戒 0/15·嘲讽·2 盾；友方受击反伤 9；哨戒亡语敌全体 6 伤。 | 哨戒 0/18·嘲讽·3 盾；友方受击反伤 11；哨戒亡语敌全体 8 伤。 |
| `splash` | **ACS 爆发** | 数值叠加 | 攻击前 / 击杀 | `beforeAttack, onKill` | 每轮攻击前 +6 攻；若本轮我方无人阵亡，再 +5 攻；击杀敌方前排立即获得 1 次额外攻击（每轮一次）。 | 攻击前 +8 攻；无人阵亡再 +6 攻；击杀前排额外攻击 ×1。 | 攻击前 +9 攻；无人阵亡再 +8 攻；击杀前排额外攻击 ×1。 |
| `d4v41` | **残局锚点** | 残局兜底 | 开场 / 仅剩自身 / 阵亡 | `battleStart, lastAlive, onFaint` | 开场给自身与右侧相邻友方各 1 层护盾；我方仅剩自身时 +9 攻、+12 生命、2 层护盾；阵亡时给身后友方 +6/+6。 | 开场各 1 层护盾；残局 +11 攻、+15 生命、2 层护盾；阵亡身后 +8/+8。 | 开场各 2 层护盾；残局 +14 攻、+18 生命、3 层护盾；阵亡身后 +9/+9。 |
| `kingg` | **暗潮统御** | 削弱对手 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方前排 -5 攻并施加 1 层标记；每轮结束对所有标记中的敌人造成 7 伤；己方最前排获得 1 层护盾。 | 敌方前排 -6 攻并标记；轮末标记目标 9 伤；前排 1 层护盾。 | 敌方前排 -8 攻并标记；轮末标记目标 11 伤；前排 2 层护盾。 |
| `xross` | **准星锁定** | 数值叠加 | 攻击前 | `beforeAttack` | 攻击前若本轮已攻击过同一目标，获得 +6 攻；连续 2 次攻击同一目标后，额外造成 6 点伤害。 | 同目标再攻击 +8 攻；二连额外 8 伤。 | 同目标再攻击 +9 攻；二连额外 9 伤。 |
| `izu` | **反神突进** | 首杀突破 | 开场 / 攻击前 / 首杀 | `battleStart, beforeAttack, onFirstKill` | 开场 +5 攻；攻击前若目标带有标记，额外造成 7 伤并必定先手；首杀后全队 +2 攻（每轮限一次）。 | 开场 +6 攻；标记目标额外 9 伤且先手；首杀后全队 +3 攻。 | 开场 +8 攻；标记目标额外 11 伤且先手；首杀后全队 +3 攻。 |
| `f0rsaken` | **定位闪击** | 增强队友 | 开场 / 每轮首杀 | `battleStart, onKill` | 开场标记敌方前排，使左侧相邻友方获得 +6 攻与先攻；每轮首次击杀后，所有友方 +2 攻。 | 标记前排，左侧友方 +8 攻与先攻；每轮首杀后全队 +3 攻。 | 标记前排，左侧友方 +9 攻与先攻；每轮首杀后全队 +3 攻。 |
| `nephh` | **钢枪协议** | 指挥调度 | 开场 | `battleStart` | 开场使敌方全体 -3 攻、己方全体 +3 攻；己方每有一名哨位或控场位，额外使敌方前排 -1 攻（最多 -3）。 | 敌全体 -4 攻、己全体 +4 攻；定位减攻最多额外 -4。 | 敌全体 -5 攻、己全体 +5 攻；定位减攻最多额外 -5。 |
| `jinggg` | **爆冲开点** | 首杀突破 | 攻击前 / 击杀 | `beforeAttack` | 攻击前对目标造成 6 点伤害；每轮第一次攻击额外 +4 攻；若目标因此阵亡，立即获得 1 次额外攻击（每轮一次）。 | 攻击前 8 伤；每轮首攻额外 +5 攻；击杀再动 ×1。 | 攻击前 9 伤；每轮首攻额外 +6 攻；击杀再动 ×1。 |
| `vo0kashu` | **零号哨戒** | 开局触发 | 开场 / 哨戒亡语 | `battleStart` | 开场布置 哨戒（0/10，嘲讽，1 层盾）并使敌方前排 -3 攻；哨戒阵亡时使敌方前排眩晕 1 轮。 | 哨戒 0/13·嘲讽·1 盾；敌方前排 -4 攻；亡语眩晕 1 轮。 | 哨戒 0/15·嘲讽·2 盾；敌方前排 -5 攻；亡语眩晕 1 轮。 |
| `aspas` | **顶级掠食** | 数值叠加 | 开场 / 击杀 | `battleStart, onKill` | 开场 +7 攻与 1 层护盾；每完成一次击杀，自身 +4 攻并恢复 6 点生命（每轮最多 3 次）。 | 开场 +9 攻与 1 层护盾；击杀 +5 攻并回 8 血（每轮 3 次）。 | 开场 +11 攻与 2 层护盾；击杀 +6 攻并回 9 血（每轮 3 次）。 |
| `valyn` | **战术烟幕** | 指挥调度 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方后排 -4 攻；每轮结束给己方生命最低友方 1 层护盾；若己方有先锋位，再给其 +3 攻。 | 敌方后排 -5 攻；轮末最低血 1 层护盾；先锋位 +4 攻。 | 敌方后排 -6 攻；轮末最低血 2 层护盾；先锋位 +5 攻。 |
| `chronicle` | **全能档案** | 残局兜底 | 开场 | `battleStart` | 开场复制左侧相邻友方的一个「攻击前」或「开场」技能（按自身星级结算，不复制复制类）；若本队有 3 种不同定位，自身额外 +4/+4。 | 复制左侧技能；3 种定位额外 +5/+5。 | 复制左侧技能；3 种定位额外 +6/+6。 |
| `wsleo` | **无笑连杀** | 数值叠加 | 击杀 | `onKill` | 每击杀一名敌人自身 +5 攻；若本轮连续击杀 ≥2 人，额外获得 1 层护盾与 1 次额外攻击（每轮一次）。 | 每次击杀 +6 攻；连杀 ≥2 得 1 层护盾与额外攻击。 | 每次击杀 +8 攻；连杀 ≥2 得 2 层护盾与额外攻击。 |
| `patmen` | **猎枭侦查** | 情报开团 | 开场 / 攻击标记 | `battleStart, markHit` | 开场侦测敌方全体并标记敌方前排；友方攻击带标记目标时额外造成 4 点伤害（每轮最多 3 次）。 | 侦测并标记前排；标记增伤 5（每轮 3 次）。 | 侦测并标记前排；标记增伤 6（每轮 3 次）。 |
| `trent` | **残局猎手** | 残局兜底 | 残局 / 友方受击 | `lastTwo, afterHurt` | 我方仅剩 ≤2 人时，获得 +6 攻并治疗生命最低友方 8；每当友方受击后，给该友方 +2 攻（每轮最多 2 次）。 | 残局 +8 攻并治疗 10；受击友方 +3 攻（每轮 2 次）。 | 残局 +9 攻并治疗 12；受击友方 +3 攻（每轮 2 次）。 |
| `invy` | **岛屿防线** | 开局触发 | 开场 / 右侧友方攻击 | `battleStart, allyAttack` | 开场给右侧相邻友方 1 层护盾；该友方每次攻击后，自身获得 +3 攻（每轮最多 2 次）。 | 右侧友方 1 层护盾；其攻击后自身 +4 攻（每轮 2 次）。 | 右侧友方 2 层护盾；其攻击后自身 +5 攻（每轮 2 次）。 |
| `primmie` | **亚服准度** | 数值叠加 | 攻击前 / 击杀 | `beforeAttack, onKill` | 攻击前若目标为满血，获得 +6 攻；若本次攻击击杀目标，立即获得 1 次额外攻击（每轮限一次）。 | 满血目标 +8 攻；击杀额外攻击 ×1。 | 满血目标 +9 攻；击杀额外攻击 ×1。 |
| `chichoo` | **最后防线** | 残局兜底 | 开场 / 阵亡 | `battleStart, onFaint` | 开场获得嘲讽与 1 层护盾；阵亡时给身后所有友方 +4/+4，并在原位置召唤 哨戒（0/8）。 | 嘲讽 + 2 层护盾；阵亡身后 +5/+5，哨戒 0/10。 | 嘲讽 + 2 层护盾；阵亡身后 +6/+6，哨戒 0/12。 |
| `smoggy` | **烟幕封锁** | 削弱对手 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方前排 -4 攻且其下一次攻击伤害减半；每轮结束对所有被削弱敌人造成 3 伤。 | 敌方前排 -5 攻且下击减半；轮末 4 伤。 | 敌方前排 -6 攻且下击减半；轮末 5 伤。 |
| `nobody` | **无人区开点** | 增强队友 | 开场 / 左侧友方攻击 | `battleStart, allyAttack` | 开场使左侧相邻友方获得 +5 攻与先攻；该友方攻击后，标记目标并给自身 +3 攻（每轮限一次）。 | 左侧友方 +6 攻与先攻；其攻击后标记目标并自身 +4 攻。 | 左侧友方 +8 攻与先攻；其攻击后标记目标并自身 +5 攻。 |
| `whzy` | **松鼠突袭** | 首杀突破 | 攻击前 / 击杀 | `beforeAttack, onKill` | 攻击前 +5 攻；若目标带有标记，额外 +4 攻；若本次击杀目标，获得 1 次额外攻击（每轮限一次）。 | 攻击前 +6 攻；标记目标再 +5 攻；击杀再动 ×1。 | 攻击前 +8 攻；标记目标再 +6 攻；击杀再动 ×1。 |
| `siufatbb` | **船长调度** | 指挥调度 | 开场 / 轮末 | `battleStart, roundEnd` | 开场给己方全体 +2 攻，并使敌方同位置选手 -2 攻；每轮结束治疗生命最低友方 4。 | 己方全体 +3 攻，对位 -3 攻；轮末治疗 5。 | 己方全体 +3 攻，对位 -4 攻；轮末治疗 6。 |
| `knight` | **骑士誓约** | 开局触发 | 开场 / 友方阵亡 | `battleStart, onAllyFaint` | 开场给自己与左右相邻友方各 1 层护盾；每当友方阵亡后，使己方最前排获得 1 层护盾（每轮限一次）。 | 开场各 1 层护盾；友方阵亡补前排 1 层护盾（每轮 2 次）。 | 开场各 2 层护盾；友方阵亡补前排 2 层护盾（每轮 2 次）。 |
| `rarga` | **决斗模板** | 数值叠加 | 攻击前 / 首杀 | `beforeAttack, onFirstKill` | 攻击前 +4 攻；本场首次击杀后获得 +4 攻与 1 层护盾。 | 攻击前 +5 攻；首杀后 +5 攻与 1 层护盾。 | 攻击前 +6 攻；首杀后 +6 攻与 2 层护盾。 |
| `k1ra` | **K 队兜底** | 残局兜底 | 仅剩自身 / 残局击杀 | `lastAlive, onKill` | 我方仅剩自身时，获得 +6 攻、+8 生命与 1 层护盾；若此时击杀目标，额外恢复 6 点生命。 | 残局 +8 攻、+10 生命与 1 层护盾；残局击杀回 8 血。 | 残局 +9 攻、+12 生命与 2 层护盾；残局击杀回 9 血。 |
| `zhe` | **折线侦查** | 情报开团 | 开场 / 攻击标记 | `battleStart, markHit` | 开场标记敌方后排攻击力最高者；友方攻击该目标时额外造成 4 伤（每轮限 2 次）。 | 标记敌方后排最高攻；集火增伤 5（每轮 2 次）。 | 标记敌方后排最高攻；集火增伤 6（每轮 2 次）。 |
| `sayonara` | **回旋镖** | 首杀突破 | 攻击前 / 被先手 | `beforeAttack` | 攻击前若目标已攻击过我方，获得 +6 攻；若本场先被敌方先手，则首次反击额外造成 5 点伤害。 | 被针对后 +8 攻；首次反击额外 6 伤。 | 被针对后 +9 攻；首次反击额外 8 伤。 |
| `alfajer` | **机械哨戒** | 开局触发 | 开场 / 哨戒亡语 | `battleStart` | 开场布置 哨戒（0/9，嘲讽，1 层盾）；哨戒阵亡时对敌方前排造成 5 伤并给己方后排 1 层护盾。 | 哨戒 0/11·嘲讽·1 盾；亡语前排 6 伤 + 后排 1 层护盾。 | 哨戒 0/14·嘲讽·2 盾；亡语前排 8 伤 + 后排 2 层护盾。 |
| `babybay` | **低温烟幕** | 削弱对手 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方全体 -2 攻；每轮结束时，若敌方有单位处于减攻，使其再受到 3 伤。 | 敌全体 -3 攻；轮末减攻目标 4 伤。 | 敌全体 -4 攻；轮末减攻目标 5 伤。 |
| `nats` | **残局读秒** | 残局兜底 | 敌方阵亡 / 仅剩自身 | `onEnemyFaint, lastAlive` | 每当任意敌方阵亡时，自身 +3 攻并标记新的敌方前排；我方仅剩自身时，额外获得 1 层护盾。 | 敌方阵亡 +4 攻并标记；残局 1 层护盾。 | 敌方阵亡 +5 攻并标记；残局 2 层护盾。 |
| `boaster` | **大本营指挥** | 指挥调度 | 开场 / 友方受击 | `battleStart, afterHurt` | 开场给己方全体 +2 攻，使敌方前排 -3 攻；每当友方受击后，给该友方 +1 攻（每轮最多 3 次）。 | 己全体 +3 攻、前排 -4 攻；受击友方 +2 攻（每轮 3 次）。 | 己全体 +3 攻、前排 -5 攻；受击友方 +2 攻（每轮 3 次）。 |
| `mako` | **龙之眼** | 增强队友 | 开场 / 左侧友方攻击 | `battleStart, allyAttack` | 开场标记敌方前排，使左侧相邻友方 +4 攻；该友方攻击后，全队 +1 攻（每轮限一次）。 | 标记前排，左侧友方 +5 攻；其攻击后全队 +2 攻。 | 标记前排，左侧友方 +6 攻；其攻击后全队 +2 攻。 |
| `lysoar` | **黎明哨线** | 开局触发 | 开场 / 护盾击破 | `battleStart, shieldBreak` | 开场给己方最前排 1 层护盾；每当己方护盾被击破时，对敌方前排造成 4 伤（每轮限一次）。 | 最前排 1 层护盾；破盾反击 5 伤（每轮一次）。 | 最前排 2 层护盾；破盾反击 6 伤（每轮一次）。 |
| `lukxo` | **单兵火力** | 数值叠加 | 攻击前 / 击杀后 | `beforeAttack` | 攻击前 +3 攻；若本场已击杀过敌人，再获得 +2 攻与 1 层护盾。 | 攻击前 +4 攻；击杀后 +3 攻与 1 层护盾。 | 攻击前 +5 攻；击杀后 +3 攻与 2 层护盾。 |
| `bang` | **边线岗哨** | 开局触发 | 开场 / 哨戒亡语 | `battleStart` | 开场布置 哨戒（0/7，嘲讽）；哨戒阵亡时给身后友方 1 层护盾。 | 哨戒 0/9·嘲讽；亡语身后 1 层护盾。 | 哨戒 0/11·嘲讽；亡语身后 2 层护盾。 |
| `yosemite` | **谷雾** | 削弱对手 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方前排 -2 攻；每轮结束时若敌方前排未阵亡，再使其 -1 攻（最多叠加 2 轮）。 | 开场前排 -3 攻；轮末再 -1 攻（最多 2 轮）。 | 开场前排 -3 攻；轮末再 -2 攻（最多 2 轮）。 |
| `delb` | **闪光接力** | 增强队友 | 开场 / 左侧友方首杀 | `battleStart, allyFirstKill` | 开场使左侧相邻友方首次攻击 +3 攻；该友方首次击杀后，自身 +2 攻。 | 左侧友方首攻 +4 攻；其首杀后自身 +3 攻。 | 左侧友方首攻 +5 攻；其首杀后自身 +3 攻。 |
| `erv` | **锋线补枪** | 首杀突破 | 攻击前 | `beforeAttack` | 攻击前若目标生命值低于自身攻击力，获得 +3 攻并额外造成 3 点伤害。 | 残血目标 +4 攻并额外 4 伤。 | 残血目标 +5 攻并额外 5 伤。 |
| `jieni7` | **自由人补位** | 增强队友 | 开场 | `battleStart` | 开场若己方有决斗位，使其 +3 攻；若己方有哨位，使最前排获得 1 层护盾；两者只触发其一（优先攻击）。 | 有决斗则 +4 攻；否则哨位前排 1 层护盾。 | 有决斗则 +5 攻；否则哨位前排 2 层护盾。 |
| `demon1` | **过载爆发** | 数值叠加 | 开场 / 首攻 | `battleStart, beforeAttack` | 开场 +4 攻；本场第一次攻击额外造成 4 点伤害，之后自身攻击力 -1（战斗内）。 | 开场 +5 攻；首攻额外 5 伤，之后 -1 攻。 | 开场 +6 攻；首攻额外 6 伤，之后 -1 攻。 |
| `crashies` | **闪光开团** | 增强队友 | 开场 / 每轮首杀 | `battleStart, onKill` | 开场使左侧相邻友方获得 +3 攻与先攻；每轮首次击杀后，给该友方 1 层护盾。 | 左侧友方 +4 攻与先攻；每轮首杀给该友方 1 层护盾。 | 左侧友方 +5 攻与先攻；每轮首杀给该友方 2 层护盾。 |
| `stax` | **节拍器** | 指挥调度 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方全体 -1 攻；每轮结束给己方最前排 +2 生命（战斗内）。 | 敌全体 -2 攻；轮末最前排 +3 生命。 | 敌全体 -2 攻；轮末最前排 +4 生命。 |
| `tenz` | **老将烟幕** | 削弱对手 | 开场 | `battleStart` | 开场给己方全体 +1 攻，使敌方前排 -2 攻；若己方有 T6 或 T5 选手，该减攻再 -1。 | 己全体 +2 攻、敌方前排 -3 攻（有高梯再 -1）。 | 己全体 +2 攻、敌方前排 -3 攻（有高梯再 -2）。 |
| `life` | **续航突进** | 数值叠加 | 攻击前 / 击杀 | `beforeAttack, onKill` | 攻击前 +2 攻；若本场击杀过敌人，恢复 4 点生命。 | 攻击前 +3 攻；击杀后回 5 血。 | 攻击前 +3 攻；击杀后回 6 血。 |
| `kai` | **年轻冲点** | 首杀突破 | 开场 / 首攻 | `battleStart, beforeAttack` | 开场 +2 攻与先攻；本场首次攻击额外造成 2 点伤害。 | 开场 +3 攻与先攻；首攻额外 3 伤。 | 开场 +3 攻与先攻；首攻额外 4 伤。 |
| `aaaay` | **薄雾** | 削弱对手 | 开场 / 轮末 | `battleStart, roundEnd` | 开场使敌方前排 -1 攻；每轮结束时若敌方前排仍有护盾，再使其 -1 攻。 | 开场 -1 攻；轮末有盾再 -2 攻。 | 开场 -2 攻；轮末有盾再 -2 攻。 |
| `stew` | **稳枪** | 数值叠加 | 攻击前 | `beforeAttack` | 攻击前 +2 攻；若左侧相邻友方本轮攻击过，再获得 +1 攻。 | 攻击前 +3 攻；左侧联动再 +2 攻。 | 攻击前 +3 攻；左侧联动再 +2 攻。 |
| `s1mon` | **冠军余温** | 增强队友 | 开场 / 左侧友方击杀 | `battleStart, allyKill` | 开场使左侧相邻友方 +2 攻；若该友方本轮击杀，给己方最前排 1 层护盾。 | 左侧友方 +3 攻；其击杀后前排 1 层护盾。 | 左侧友方 +3 攻；其击杀后前排 2 层护盾。 |
| `mindfreak` | **老将烟线** | 开局触发 | 开场 | `battleStart` | 开场给己方最前排 1 层护盾；若己方有 T6 选手，再使敌方前排 -1 攻。 | 前排 1 层护盾；有 T6 时敌方前排 -2 攻。 | 前排 2 层护盾；有 T6 时敌方前排 -2 攻。 |
| `yoyo` | **接力信号** | 增强队友 | 开场 / 攻击标记 | `battleStart, markHit` | 开场标记敌方前排；友方攻击该目标时，给攻击者 +2 攻（每轮限 2 次）。 | 标记前排；攻击者 +3 攻（每轮 2 次）。 | 标记前排；攻击者 +3 攻（每轮 3 次）。 |
| `heybay` | **静默岗哨** | 开局触发 | 开场 / 哨戒亡语 | `battleStart` | 开场布置 哨戒（0/6，嘲讽）；哨戒阵亡时给自身 +2 生命。 | 哨戒 0/8·嘲讽；亡语自身 +3 生命。 | 哨戒 0/9·嘲讽；亡语自身 +3 生命。 |
| `satoshi` | **残火** | 残局兜底 | 仅剩自身 / 残局击杀 | `lastAlive, onKill` | 我方仅剩自身时，获得 +3 攻与 1 层护盾；若此时击杀目标，恢复 4 点生命。 | 残局 +4 攻与 1 层护盾；残局击杀回 5 血。 | 残局 +5 攻与 2 层护盾；残局击杀回 6 血。 |
| `razziss` | **首次亮枪** | 首杀突破 | 首攻 / 击杀 | `beforeAttack, onKill` | 本场首次攻击必定先手并额外造成 3 点伤害；若击杀目标，获得 +2 攻。 | 首攻必先手且额外 4 伤；击杀 +3 攻。 | 首攻必先手且额外 5 伤；击杀 +3 攻。 |

## 附录 C：C1–C17 五人现实联动完整定义

> 加成公式见 5.3 节 `applyCombos`；评级系数 T0=1 / T1=0.75 / T2=0.5。

| 编号 | 组合名称 | 评级 | 风格 | 5 名成员（ID） | 现实依据 | 协同链 |
|---|---|---|---|---|---|---|
| **C1** | PRX 2023 混沌王朝 | T0 | 进攻爆发 / 残局双保险 | `something`, `jinggg`, `f0rsaken`, `d4v41`, `mindfreak` | Paper Rex 2023 全球冠军赛亚军核心 | f0rsakeN 标记前排并喂给 something 先攻与 +6；Jinggg 压血补刀；d4v41 与 Mindfreak 兜住残局。 |
| **C2** | PRX 2026 侦查推进 | T0 | 信息转化 / 精准集火 | `something`, `f0rsaken`, `patmen`, `invy`, `primmie` | Paper Rex 2026 新阵（PatMen / invy 加入） | PatMen 与 f0rsakeN 双重标记前排，标记增伤被先攻与满血斩杀同时计价；invy 与 Primmie 形成边线双核。 |
| **C3** | EDG 2024 冠军五核 | T0 | 标准体系 / 攻守闭环 | `zmjjkk`, `nobody`, `smoggy`, `chichoo`, `s1mon` | EDward Gaming 2024 首尔夺冠阵容 | Smoggy 压低敌方输出，nobody 与 S1Mon 喂康康先攻；CHICHOO 嘲讽留哨戒，五人共保康康活着打完第二枪。 |
| **C4** | EDG 2026 续约骨架 | T1 | 稳健运营 / 双补枪 | `zmjjkk`, `nobody`, `smoggy`, `jieni7`, `stew` | EDG 2026 冠军班底 + Jieni7 / stew 续约 | Jieni7 识别阵容给康康 +3，stew 吃左侧联动补枪，把固定分工改成弹性补位。 |
| **C5** | XLG 三哨暴力平推 | T0 | 护盾压进 / 残局兜底 | `rarga`, `wsleo`, `lysoar`, `happywei`, `d4v41` | XLG 2026-2027 阵容（d4v41 加盟） | 三哨铺出多层护盾与嘲讽哨戒，破盾触发 Lysoar 反击与 happywei 反伤，防守资源变成 Rarga/WsLeo 的推进燃料。 |
| **C6** | TYL 2026 年度冠军 | T0 | 先手滚雪球 / 双核驱动 | `splash`, `slowly`, `siufatbb`, `erv`, `yoyo` | TYL 2026 VCT CN 年度总冠军阵容 | slowly 与 Yoyo 双标记，把先攻、击杀全队增益全喂给 Splash；Erv 补刀，SiuFatBB 保节奏不断档。 |
| **C7** | TYL 中坚补枪链 | T1 | 低资源补枪 / 轮次稳定 | `erv`, `splash`, `slowly`, `siufatbb`, `zhe` | TYL 2026 同队，侧重 slowly 与中坚位衔接 | Erv 压血、Splash 收割，zhe 标记敌方后排高攻，SiuFatBB 轮末治疗稳住回合。 |
| **C8** | LOUD 两代冠军谱系 | T0 | 冠军指挥 / 美洲火力 | `aspas`, `lukxo`, `erde`, `babybay`, `delb` | LOUD 2022（aspas）与 2026（erde / lukxo）俱乐部谱系 | erde 与 BABYBAY 叠减攻，deLb 给 aspas 首攻 +3，aspas 与 lukxo 用美洲枪法吃满容错。 |
| **C9** | Vitality / FNC 三冠谱系 | T0 | 体系兼容 / 残局控制 | `chronicle`, `boaster`, `alfajer`, `nats`, `sayonara` | Chronicle（Gambit/FNC/VIT）、Boaster/Alfajer（FNC）、nAts（Gambit） | Boaster 全队增益、Alfajer 放哨戒，Chronicle 复制吃满多定位奖励；nAts 与 Sayonara 接管残局反打。 |
| **C10** | G2 / 美洲指挥链 | T1 | 先手开点 / 高梯护航 | `marteen`, `crashies`, `trent`, `valyn`, `tenz` | G2 2026（valyn / trent）+ 美洲同赛区 Crashies / TenZ / marteenn | Crashies 与 valyn 把先攻、减攻、护盾集中给 marteenn；trent/TenZ 负责首波未终结时的转局。 |
| **C11** | 韩国瞄准与兜底链 | T1 | 首杀继承 / 残局兜底 | `dambi`, `xross`, `izu`, `mako`, `k1ra` | Gen.G / NS / T1 / DRX 韩国赛区主力谱系 | MaKo 标记固定集火目标，Dambi 开、iZu 接、Xross 收，K1ra 兜底，形成瞄准接力。 |
| **C12** | XLG / DRG 轮换防线 | T2 | 低资源守线 / 可替换 | `life`, `kai`, `vo0kashu`, `lysoar`, `happywei` | XLG 与 DRG/CN 轮换位 | 三哨铺出两座哨戒与两层护盾，Kai 先手、Life 补枪，靠定位互补成型。 |
| **C13** | FNC 2026 指挥传承 | T1 | 双指挥 / 减攻叠加 | `chronicle`, `valyn`, `boaster`, `alfajer`, `trent` | valyn 2026 年 11 月加盟 FNC，与 Boaster / Alfajer / Chronicle 同队谱系 | valyn 与 Boaster 前后排双向减攻，Chronicle 复制不空转，Alfajer 与 trent 兜住后半段。 |
| **C14** | 冠军残局博物馆 | T2 | 主题联动 / 反打专精 | `sayonara`, `chronicle`, `boaster`, `alfajer`, `nats` | 跨队「残局 / 兜底」主题组合 | 把被先手变成触发条件，Chronicle 复制 Sayonara 反打使收益翻倍，Alfajer 与 nAts 锁死残局。 |
| **C15** | BLG 2025-2026 冠军核心 | T1 | 钢枪指挥 / 决斗爆发 | `whzy`, `nephh`, `knight`, `smoggy`, `yosemite` | BLG 2025 CN 年度冠军核心 + Smoggy / yosemite | 三层控场把敌方前排压到 -9 起，Knight 给 whzy 套盾，全部资源集中于 whzy 进场。 |
| **C16** | 南美火力与指挥补位 | T1 | 高波动爆发 / 双指挥兜底 | `aspas`, `demon1`, `kingg`, `bang`, `stax` | LEVIATÁN 的 KiNgg / aspas 谱系 + 美洲同赛区 | KiNgg 减攻挂标记同时服务 aspas 与 Demon1，bang/stax 兜住 Demon1 过载后的回落空档。 |
| **C17** | T1-T2 替补实验阵 | T2 | 低数值 / 教学样本 | `razziss`, `life`, `aaaay`, `heybay`, `satoshi` | 无一级数据 / 替补新人跨队主题阵 | 一个开点、一个补枪、一个减攻、一个布置、一个残局，五项齐全但数值严格压在 T1。 |

## 附录 D：赛场道具与枪皮终结特效

### D.1 8 种赛场道具

| ID | 名称 | 成本 | 随身装备槽 | 解锁回合 | 精确效果 |
|---|---|---|---|---|---|
| `headset` | 职业耳机 | 2 | 是 | 1 | 永久 +2 攻 +5 生命；佩戴者免疫本场第一次攻击削弱（隔音耳罩物理防烟）。 |
| `tac_pause` | 战术暂停 | 2 | 否 | 1 | 教练上台紧急布置：本场战斗该选手 +10 攻击、+14 生命（下回合备战自动失效，可反复使用）。 |
| `tech_pause` | 技术暂停 | 2 | 否 | 1 | 排查设备、重启手感：本场战斗该选手攻速 +35%，开场额外获得 8 点护盾。 |
| `energy` | 能量饮料 | 1 | 否 | 1 | 赞助席标配能量补给：永久 +1 攻击、+3 生命（不占用随身装备槽）。 |
| `mouse` | 职业鼠标 | 3 | 是 | 1 | 换上千金难买的顺手模具：永久 +4 攻击，并永久获得 12% 攻速加成。 |
| `jersey` | 冠军队服 | 3 | 是 | 1 | 永久 +12 生命；此后每场战斗开场自动获得 5 点护盾。 |
| `notebook` | 战术笔记本 | 3 | 是 | 1 | 写在纸上的针对性战术：永久提升 25% 技能数值效果（可叠加），并 +2 生命。 |
| `mvp` | FMVP 奖杯 | 4 | 是 | 4 | 至高个人荣誉：永久 +6 攻击、+6 生命，气场直接拉满。 |

### D.2 5 种枪皮风击杀终结特效

| ID | 名称 | 英文标识 | 主色 1 | 主色 2 |
|---|---|---|---|---|
| `reaver` | 掠夺 · 紫晶 | REAVER VFX | `#b469ff` | `#ff6ad5` |
| `ion` | 离子 · 脉冲 | ION PULSE | `#38f2ff` | `#e0fbff` |
| `prime` | 紫金 · 狂潮 | PRIME GOLD | `#ffcf40` | `#fff4c2` |
| `elder` | 赤龙 · 烈焰 | DRAGON FLAME | `#ff5733` | `#ffc145` |
| `glitch` | 全息 · 故障 | RGB GLITCH | `#ff3cac` | `#2bf5ea` |

> 表现规格：击杀者在 `spawnFinisher` 中生成 `{killerUid, x, groundY, slotIdx, t, dur:2.0, multi, victimName, skin}`；地面绘制该枪皮母题的法阵与光柱，下方导播位绘制双翼横幅（连杀 2/3/4/5 分别显示 DOUBLE/TRIPLE/QUADRA/ACE）；多条横幅按 `slotIdx` 分排避免重叠。

## 附录 E：技能处理器 `ctx` API 契约

每个技能处理器签名为 `on[trigger](c)`，其中 `c = Engine.makeCtx(u, extra)`；`extra` 依触发点传入 `target / attacker / ally / victim / killer`：

| 成员 | 类型 / 签名 | 语义 |
|---|---|---|
| `c.u`, `c.eng`, `c.round` | 对象 / Engine / number | 当前技能持有者、引擎实例、当前战斗轮次 |
| `c.attacker`, `c.target`, `c.ally`, `c.victim`, `c.killer` | BattleUnit \| null | 触发上下文单位 |
| `c.bonusDmg`, `c.sub` | number, string | 处理器可写 `bonusDmg` 叠加本次攻击伤害；`sub` 用于技能横幅副标题 |
| `c.val(n)` | number → number | 按星级倍率 + skillBoost 放大基线数值（公式见 5.3） |
| `c.atk(t,n,quiet)`, `c.hp(t,n)`, `c.heal(t,n)` | 单位, 数值 | 加攻击 / 加最大生命并回血 / 治疗（不含上限） |
| `c.shield(t,layers)` | 单位, 层数 | 增加护盾层数（上限 3，每层 6 点吸收） |
| `c.reduceAtk(t,n)` | 单位, 数值 | 削攻（最低保留 1；职业耳机可免疫首次削攻） |
| `c.damage(t,n,opts)` | 单位, 数值 | 造成技能伤害（`kind:'skill'`，走完整伤害流程） |
| `c.mark(t,layers)`, `c.isMarked(t)`, `c.isWeakened(t)` | — | 施加标记（上限 3）/ 是否带标记 / 是否处于削攻 |
| `c.detect()` | — | 侦测敌方全体并播放波纹 |
| `c.turret(owner,hp,layers,deathOps,slotIdx)` | — | 部署嘲讽哨戒，`deathOps(tc)` 为亡语回调（`tc` 以 owner 为 `u`） |
| `c.stun(t,rounds)` | — | 眩晕 `rounds*3.0` 秒 |
| `c.firstStrike(t)` | — | 赋予先攻（首枪必先手） |
| `c.extraAttack(t)` | — | 延迟 0.16s 追加一次攻击，每轮每只上限 1 |
| `c.halveNextHit(t)` | — | 目标下一次发起的攻击伤害减半 |
| `c.copyLeft(t)` | — | 复制左侧相邻友方的 `battleStart`（否则 `beforeAttack`），以自身星级重算 |
| `c.toast(title,sub,color)`, `c.ring(t,color,r)`, `c.beam(a,b,color)` | — | 视觉演出辅助 |
| `c.schedule(delay,fn)` | — | 引擎定时调度 |
| `c.set(t,k,v)`, `c.get(t,k)` | — | 单位自定义 flag 读写（用于「本轮是否攻击过」「联动伙伴 uid」等） |
| `c.limit(t,k,maxPerRound)`, `c.once(t,k)` | boolean | 每轮限次 / 本场仅一次闸门 |
| `c.allies(incSummon)`, `c.foes(incSummon)` | BattleUnit[] | 按 slotIdx 排序的存活单位列表 |
| `c.left(t)`, `c.right(t)`, `c.neighbors(t)`, `c.behind(t)` | BattleUnit \| null / [] | 相邻左/右、两侧邻居、身后所有友方（非召唤物） |
| `c.front(side)`, `c.back(side)` | BattleUnit \| null | 指定阵营最前 / 最后一名非召唤物 |
| `c.lowestAlly()`, `c.highestAtkFoe()`, `c.byUid(uid)` | BattleUnit \| null | 按血量比例最低友方 / 攻击最高敌人 / 按 uid 查询 |
| `c.isLastAlive(t)`, `c.isLastTwo(t)`, `c.roles(side)` | boolean / Set | 残局判定 / 该侧定位集合 |
