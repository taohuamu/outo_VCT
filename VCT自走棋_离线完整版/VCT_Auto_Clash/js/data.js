/* VCT AUTO CHESS — 60 人六等现实档位 + 现实羁绊受击连锁数据（2026 赛季口径） */
(function () {
  'use strict';
  window.VCT_DATA = {
    ROLES: {
      duelist: {
        name: "决斗位",
        en: "DUELIST",
        color: "#ff4655",
        rgb: "255,70,85",
        trait: "数值叠加",
        desc: "以攻击成长、击杀滚雪球与正面火力叠加为主。"
      },
      controller: {
        name: "控场 · 烟位",
        en: "CONTROLLER",
        color: "#b388ff",
        rgb: "179,136,255",
        trait: "削弱对手",
        desc: "烟幕封锁、命中干扰与攻击削减，压制敌方输出。"
      },
      initiator: {
        name: "先锋 · 信息位",
        en: "INITIATOR",
        color: "#22d3a6",
        rgb: "34,211,166",
        trait: "增强队友",
        desc: "侦察标记、闪存掩护与邻位增益，强化团队火力。"
      },
      sentinel: {
        name: "哨位",
        en: "SENTINEL",
        color: "#38bdf8",
        rgb: "56,189,248",
        trait: "开局 / 阵亡触发",
        desc: "开局布防、炮台与绊线，或在阵亡后留下关键遗产。"
      }
    },
    PLAYERS: [
      {
        id: "something",
        name: "something",
        cn: "sth",
        role: "duelist",
        tier: 6,
        team: "PRX",
        teamNow: "Paper Rex（现役）",
        teamColor: "#e040fb",
        atk: 9,
        hp: 11,
        interval: 0.78,
        img: "assets/players/something.png",
        tagline: "高攻速跑打 · 送得快梗",
        poseNote: "Paper Rex 队服官方媒体日赛前摆拍原图",
        sourceUrl: "https://www.vlr.gg/player/17086/something",
        skill: {
          key: "something",
          triggerLabel: "三段连击",
          vals: [
            2,
            4,
            8
          ],
          desc: [
            "攻速极快；每第 3 次攻击造成 <b>双倍伤害</b>，并使本场攻击 <b>+2</b>。",
            "攻速极快；每第 3 次攻击造成 <b>双倍伤害</b>，并使本场攻击 <b>+4</b>。",
            "攻速极快；每第 3 次攻击造成 <b>双倍伤害</b>，并使本场攻击 <b>+8</b>。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #1 + People's Choice；双大师赛亚军核心",
        starPerk: "2★：反击额外溅射身后敌人；3★：受伤时额外获得 +2 攻",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 1
      },
      {
        id: "erde",
        name: "erde",
        cn: "erde",
        role: "sentinel",
        team: "LOUD",
        teamNow: "LOUD（2026 上海冠军赛冠军）",
        teamColor: "#22c55e",
        tier: 6,
        img: "assets/players/erde.png",
        tagline: "2026 世界冠军 FMVP · 战术指挥",
        poseNote: "VLR 官方赛前媒体日定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/29242",
        skill: {
          key: "erde",
          family: "sentinelDeploy",
          name: "冠军防线部署",
          triggerLabel: "开局布防",
          vals: [
            4,
            8,
            15
          ],
          vals2: [
            5,
            10,
            18
          ],
          desc: [
            "开场我方全体获得 <b>4</b> 护盾与 <b>+2</b> 攻，自身额外 <b>5</b> 护盾。",
            "开场我方全体获得 <b>8</b> 护盾与 <b>+4</b> 攻，自身额外 <b>10</b> 护盾。",
            "开场我方全体获得 <b>15</b> 护盾与 <b>+8</b> 攻，自身额外 <b>18</b> 护盾。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "LOUD_CHAMP"
        ],
        evidence: "2026 上海全球冠军赛冠军 + 总决赛 MVP；美洲年度最佳选手/指挥",
        starPerk: "2★：战术减伤附带全队 +2 攻；3★：触发时额外击退敌方前排",
        combo: {
          type: "reduceSelf",
          name: "战术减伤",
          vals: [
            2,
            4,
            6
          ],
          text: "受伤时：战术封锁，减轻本次所受伤害 4 并使敌方全体 4 秒攻速降低 2%。"
        },
        rank: 2,
        atk: 9,
        hp: 11
      },
      {
        id: "zmjjkk",
        name: "ZmjjKK",
        cn: "康康",
        role: "duelist",
        tier: 6,
        team: "EDG",
        teamNow: "XLG（2026.12 重磅加盟）",
        teamColor: "#d92d4f",
        atk: 9,
        hp: 11,
        interval: 1.05,
        img: "assets/players/zmjjkk.png",
        tagline: "以下犯上 · 越战越狂",
        poseNote: "EDG 黑红经典队服 · “以下犯上”招牌手势影棚摆拍原图（透明抠图，现效力 XLG）",
        sourceUrl: "https://image.baidu.com/",
        skill: {
          key: "zmjjkk",
          triggerLabel: "攻击叠加",
          vals: [
            3,
            6,
            12
          ],
          desc: [
            "每次攻击后本场攻击 <b>+3</b>（最多叠 8 层）；若目标攻击不低于自己，本次伤害 <b>+40%</b>（以下犯上）。",
            "每次攻击后本场攻击 <b>+6</b>（最多叠 8 层）；若目标攻击不低于自己，本次伤害 <b>+40%</b>（以下犯上）。",
            "每次攻击后本场攻击 <b>+12</b>（最多叠 8 层）；若目标攻击不低于自己，本次伤害 <b>+40%</b>（以下犯上）。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "EDG2024",
          "KANGXUN",
          "XLG2027"
        ],
        evidence: "VALO2ASIA CN #1 + Riot CN 年度最佳决斗；上海冠军赛唯一正 KD CN 选手",
        starPerk: "2★：受伤时触发「以下犯上」额外 +2 攻；3★：连击上限提至 10 层",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 3
      },
      {
        id: "marteen",
        name: "marteen",
        cn: "marteen",
        role: "duelist",
        team: "M8",
        teamNow: "Fnatic（2026 EMEA 年度最佳选手）",
        teamColor: "#f97316",
        tier: 6,
        img: "assets/players/marteen.png",
        tagline: "EMEA 年度最佳 · BO5 126 杀纪录",
        poseNote: "Fnatic 粉队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/22308",
        skill: {
          key: "marteen",
          family: "duelistBurst",
          name: "破纪录火力",
          triggerLabel: "开场爆发",
          vals: [
            4,
            8,
            15
          ],
          vals2: [
            6,
            12,
            22
          ],
          desc: [
            "开场狙击敌方最前排 2 人造成 <b>6</b> 点伤害，自身本场攻击 <b>+4</b>。",
            "开场狙击敌方最前排 2 人造成 <b>12</b> 点伤害，自身本场攻击 <b>+8</b>。",
            "开场狙击敌方最前排 2 人造成 <b>22</b> 点伤害，自身本场攻击 <b>+15</b>。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "EMEA_STARS"
        ],
        evidence: "Riot EMEA 年度最佳选手 + 最佳决斗；BO5 单场 126 杀历史纪录",
        starPerk: "2★：反击附带 +3 护盾；3★：反击必定暴击",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 4,
        atk: 9,
        hp: 11
      },
      {
        id: "slowly",
        name: "slowly",
        cn: "孙科伦 / 小胖",
        role: "duelist",
        tier: 6,
        team: "TYLOO",
        teamNow: "TYLOO（现役，2026 CN 年度 MVP）",
        teamColor: "#dc2626",
        atk: 9,
        hp: 11,
        interval: 1.05,
        img: "assets/players/slowly.png",
        tagline: "年度最佳 · 残局兜底越战越勇",
        poseNote: "TYLOO 队服剪刀手官方赛前摆拍透明抠图原图（2026 VCT CN 年度最佳选手、FMVP）",
        sourceUrl: "https://www.vlr.gg/player/41739/slowly",
        skill: {
          key: "slowly",
          triggerLabel: "开局 + 队友阵亡",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            6,
            12,
            24
          ],
          desc: [
            "开场本场攻击 <b>+4</b>；每当一名己方选手阵亡，slowly 立即获得 <b>+6</b> 攻并回复 8 点生命。",
            "开场本场攻击 <b>+8</b>；每当一名己方选手阵亡，slowly 立即获得 <b>+12</b> 攻并回复 8 点生命。",
            "开场本场攻击 <b>+16</b>；每当一名己方选手阵亡，slowly 立即获得 <b>+24</b> 攻并回复 8 点生命。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "TYLOO2026"
        ],
        evidence: "VALO2ASIA CN #2 + Riot CN 年度最佳选手 + Stage 2 FMVP",
        starPerk: "2★：队友受伤时额外回血 4；3★：自身开局再 +3 攻",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 5
      },
      {
        id: "dambi",
        name: "Dambi",
        cn: "Dambi",
        role: "duelist",
        team: "NS",
        teamNow: "Gen.G（原 NS 圣地亚哥冠军）",
        teamColor: "#a855f7",
        tier: 6,
        img: "assets/players/dambi.png",
        tagline: "Pacific 年度最佳 · Santiago 冠军",
        poseNote: "VLR 官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/39133",
        skill: {
          key: "dambi",
          family: "duelistStack",
          name: "冠军滚雪球",
          triggerLabel: "开场 + 击杀",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场本场攻击 <b>+4</b>；每次击杀敌人再 <b>+3</b> 攻并回复 3 生命。",
            "开场本场攻击 <b>+8</b>；每次击杀敌人再 <b>+6</b> 攻并回复 3 生命。",
            "开场本场攻击 <b>+16</b>；每次击杀敌人再 <b>+12</b> 攻并回复 3 生命。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "NS_SANTIAGO"
        ],
        evidence: "VALO2ASIA Pacific #2 + Pacific 年度最佳选手；Masters Santiago 冠军",
        starPerk: "2★：受伤叠攻同时给 NS 队友加攻；3★：叠攻翻倍",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 6,
        atk: 8,
        hp: 10
      },
      {
        id: "happywei",
        name: "happywei",
        cn: "邓闵维",
        role: "controller",
        tier: 6,
        team: "XLG",
        teamNow: "XLG（现役主烟，与康康同队）",
        teamColor: "#a855f7",
        atk: 8,
        hp: 10,
        interval: 1.1,
        img: "assets/players/happywei.png",
        tagline: "蝉联最佳控场 · XLG 烟皇",
        poseNote: "VLR 官方媒体日手托下巴赛前摆拍透明抠图原图（蝉联 2026 最佳控场第 1）",
        sourceUrl: "https://www.vlr.gg/player/37927/happywei",
        skill: {
          key: "happywei",
          triggerLabel: "开局封烟",
          vals: [
            20,
            30,
            40
          ],
          vals2: [
            2,
            4,
            7
          ],
          desc: [
            "开场释放 6 秒烟幕：烟中敌人攻击有 <b>20%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-2</b>。",
            "开场释放 6 秒烟幕：烟中敌人攻击有 <b>30%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-4</b>。",
            "开场释放 6 秒烟幕：烟中敌人攻击有 <b>40%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-7</b>。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "XLG2027"
        ],
        evidence: "VALO2ASIA CN #3 + Riot CN 年度最佳控场，全季 1.14 rating",
        starPerk: "2★：传导伤害翻倍；3★：传导给身后两名队友",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 3，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 7
      },
      {
        id: "splash",
        name: "Splash",
        cn: "摩西",
        role: "duelist",
        team: "TYLOO",
        teamNow: "TYLOO（2026 CN 最佳决斗）",
        teamColor: "#dc2626",
        tier: 6,
        img: "assets/players/splash.png",
        tagline: "年度最佳决斗 · CN 总击败第一",
        poseNote: "TYLOO 官方启点赛定妆照（红黑队服站姿，本地抠图）",
        sourceUrl: "https://www.vlr.gg/player/36685",
        skill: {
          key: "splash",
          family: "duelistStack",
          name: "突破火力全开",
          triggerLabel: "开场 + 击杀",
          vals: [
            4,
            8,
            14
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场本场攻击 <b>+4</b>、攻速 +12%；每次击杀敌人再 <b>+3</b> 攻。",
            "开场本场攻击 <b>+8</b>、攻速 +12%；每次击杀敌人再 <b>+6</b> 攻。",
            "开场本场攻击 <b>+14</b>、攻速 +12%；每次击杀敌人再 <b>+12</b> 攻。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "TYLOO2026"
        ],
        evidence: "VALO2ASIA CN #4 + Riot CN 年度最佳决斗；2026 CN 总击败第一（1283）",
        starPerk: "2★：反击溅射敌方前排 2 人；3★：反击后获得 +2 攻",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 8,
        atk: 8,
        hp: 10
      },
      {
        id: "d4v41",
        name: "d4v41",
        cn: "PRX 老队长",
        role: "initiator",
        tier: 6,
        team: "XLG",
        teamNow: "XLG（2026.12 来华加盟，与康康同队）",
        teamColor: "#a855f7",
        atk: 8,
        hp: 10,
        interval: 1,
        img: "assets/players/d4v41.png",
        tagline: "PRX 万金油 · 来华辅佐康康",
        poseNote: "Paper Rex 经典紫队服官方赛前摆拍抠图原图（原 PRX 五年功勋，现加盟 XLG）",
        sourceUrl: "https://www.vlr.gg/player/9803/d4v41",
        skill: {
          key: "d4v41",
          triggerLabel: "万金油体系",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场按我方覆盖的不同定位种数 k（最多 4）触发：每覆盖一种，我方全体 <b>+2</b> 攻、<b>+3</b> 生命。",
            "开场按我方覆盖的不同定位种数 k（最多 4）触发：每覆盖一种，我方全体 <b>+4</b> 攻、<b>+6</b> 生命。",
            "开场按我方覆盖的不同定位种数 k（最多 4）触发：每覆盖一种，我方全体 <b>+8</b> 攻、<b>+12</b> 生命。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "PRX_OLD",
          "XLG2027"
        ],
        evidence: "VALO2ASIA Pacific #3 + Riot Pacific 年度最佳哨卫，2027 加盟 XLG",
        starPerk: "2★：补位护盾覆盖两名受伤队友；3★：补盾时额外 +2 攻",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 9
      },
      {
        id: "kingg",
        name: "KiNgg",
        cn: "kiNgg",
        role: "initiator",
        tier: 6,
        team: "LEV",
        teamNow: "G2 Esports（原 LEV 队长）",
        teamColor: "#38bdf8",
        atk: 8,
        hp: 10,
        interval: 1.05,
        img: "assets/players/kingg.png",
        tagline: "LEV 老队长 · 助推突破",
        poseNote: "官方媒体日影棚赛前摆拍透明抠图原图（现效力 G2，原 LEV 功勋队长）",
        sourceUrl: "https://www.vlr.gg/player/8549/kingg",
        skill: {
          key: "kingg",
          triggerLabel: "邻位推进",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "紧邻前后队友获得 <b>+2</b> 攻、<b>+3</b> 生命；若为决斗位，额外再 <b>+2</b> 攻。",
            "紧邻前后队友获得 <b>+4</b> 攻、<b>+6</b> 生命；若为决斗位，额外再 <b>+4</b> 攻。",
            "紧邻前后队友获得 <b>+8</b> 攻、<b>+12</b> 生命；若为决斗位，额外再 <b>+8</b> 攻。"
          ]
        },
        gradeName: "一等",
        gradeTag: "S",
        gradePower: 1.45,
        bonds: [
          "LEV_LEGACY"
        ],
        evidence: "LEV 2026 伦敦大师赛冠军队长（VCT 最年轻冠军班底核心）",
        starPerk: "2★：受伤时额外给全队护盾；3★：指挥链加成翻倍",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 10
      },
      {
        id: "xross",
        name: "Xross",
        cn: "Xross",
        role: "duelist",
        team: "NS",
        teamNow: "Nongshim RedForce（Santiago 冠军）",
        teamColor: "#a855f7",
        tier: 5,
        img: "assets/players/xross.png",
        tagline: "最佳新秀 #1 · 全胜冠军",
        poseNote: "VLR 官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/50392",
        skill: {
          key: "xross",
          family: "duelistBurst",
          name: "新王炸点",
          triggerLabel: "开场爆发",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            5,
            10,
            18
          ],
          desc: [
            "开场对敌方最前排造成 <b>5</b> 点伤害，自身本场攻击 <b>+3</b>。",
            "开场对敌方最前排造成 <b>10</b> 点伤害，自身本场攻击 <b>+6</b>。",
            "开场对敌方最前排造成 <b>18</b> 点伤害，自身本场攻击 <b>+12</b>。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "NS_SANTIAGO"
        ],
        evidence: "Masters Santiago 全胜冠军；VALO2ASIA Pacific #8 + 最佳新秀 #1",
        starPerk: "2★：受伤叠攻 +2；3★：开局额外 +3 攻",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 11,
        atk: 7,
        hp: 9
      },
      {
        id: "izu",
        name: "iZu",
        cn: "iZu",
        role: "initiator",
        team: "T1",
        teamNow: "T1（原 NS 圣地亚哥冠军）",
        teamColor: "#ef4444",
        tier: 5,
        img: "assets/players/izu.png",
        tagline: "Pacific #5 · 冠军信息核",
        poseNote: "VLR 官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/25196",
        skill: {
          key: "izu",
          family: "initMark",
          name: "侦察集火",
          triggerLabel: "开局标记",
          vals: [
            25,
            40,
            60
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+25%</b>），我方全队本场攻击 <b>+2</b>。",
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+40%</b>），我方全队本场攻击 <b>+4</b>。",
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+60%</b>），我方全队本场攻击 <b>+8</b>。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "NS_SANTIAGO",
          "T1_2027"
        ],
        evidence: "VALO2ASIA Pacific #5；Masters Santiago 冠军，2027 留队 T1",
        starPerk: "2★：协击额外削攻；3★：每轮可额外触发一次",
        combo: {
          type: "allyStrike",
          name: "友伤协击",
          vals: [
            3,
            5,
            8
          ],
          text: "友方受伤时：立即对造成伤害的敌人射出侦察反击，造成 3 点伤害。"
        },
        rank: 12,
        atk: 7,
        hp: 9
      },
      {
        id: "f0rsaken",
        name: "f0rsakeN",
        cn: "大佛 / 送得大",
        role: "duelist",
        tier: 5,
        team: "PRX",
        teamNow: "PRX（现役）",
        teamColor: "#e040fb",
        atk: 7,
        hp: 9,
        interval: 1,
        img: "assets/players/f0rsaken.png",
        tagline: "全能自由人 · 29 英雄纪录",
        poseNote: "Paper Rex 经典紫粉队服媒体日赛前摆拍原图",
        sourceUrl: "https://www.vlr.gg/player/9801/f0rsakeN",
        skill: {
          key: "f0rsaken",
          triggerLabel: "开场 + 队友技能",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            1,
            2,
            4
          ],
          vals3: [
            6,
            12,
            24
          ],
          desc: [
            "开场获得 <b>+3</b> 攻与 <b>+6</b> 生命；其他队友每释放一次技能，本场攻击 <b>+1</b>。",
            "开场获得 <b>+6</b> 攻与 <b>+12</b> 生命；其他队友每释放一次技能，本场攻击 <b>+2</b>。",
            "开场获得 <b>+12</b> 攻与 <b>+24</b> 生命；其他队友每释放一次技能，本场攻击 <b>+4</b>。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #10；VCT 历史首位全年使用全部英雄",
        starPerk: "2★：队友受伤时叠加两层灵活补位；3★：自身受伤额外 +2 攻",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 13
      },
      {
        id: "nephh",
        name: "nephh",
        cn: "nephh",
        role: "sentinel",
        team: "BLG",
        teamNow: "BLG（前 DRG 主力）",
        teamColor: "#f472b6",
        tier: 5,
        img: "assets/players/nephh.png",
        tagline: "BLG 新援 · 稳健兜底",
        poseNote: "BLG 粉色训练服官方赛前点赞 pose 抠图原图",
        sourceUrl: "https://www.vlr.gg/player/27934",
        skill: {
          key: "nephh",
          family: "sentinelDeploy",
          name: "后场铁壁",
          triggerLabel: "开局布防",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "开场我方全体获得 <b>3</b> 点护盾，自身额外 <b>4</b> 护盾与 +2 攻。",
            "开场我方全体获得 <b>6</b> 点护盾，自身额外 <b>8</b> 护盾与 +2 攻。",
            "开场我方全体获得 <b>12</b> 点护盾，自身额外 <b>16</b> 护盾与 +2 攻。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "BLG2027"
        ],
        evidence: "前 DRG 主力，2026 加盟 BLG 并续战 2027 VCT CN 合作伙伴阵容",
        starPerk: "2★：护盾覆盖两名队友；3★：补盾时额外 +3 攻",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 14,
        atk: 7,
        hp: 9
      },
      {
        id: "jinggg",
        name: "Jinggg",
        cn: "世一炸",
        role: "duelist",
        tier: 5,
        team: "AG",
        teamNow: "AG（2026.11 来华加盟）",
        teamColor: "#ef4444",
        atk: 7,
        hp: 9,
        interval: 0.98,
        img: "assets/players/jinggg.png",
        tagline: "世一炸 · PRX 功勋来华",
        poseNote: "Paper Rex 经典紫队服官方赛前抱臂摆拍抠图原图（原 PRX 功勋，现加盟 AG 打 VCT CN）",
        sourceUrl: "https://www.vlr.gg/player/7378/jinggg",
        skill: {
          key: "jinggg",
          triggerLabel: "开场轰炸 + 击杀",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            5,
            10,
            20
          ],
          desc: [
            "开场炸弹跳进场：对敌方最前排 2 人造成 <b>5</b> 伤害并获得 <b>+3</b> 攻；每次击杀再 <b>+3</b> 攻。",
            "开场炸弹跳进场：对敌方最前排 2 人造成 <b>10</b> 伤害并获得 <b>+6</b> 攻；每次击杀再 <b>+6</b> 攻。",
            "开场炸弹跳进场：对敌方最前排 2 人造成 <b>20</b> 伤害并获得 <b>+12</b> 攻；每次击杀再 <b>+12</b> 攻。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #6；Stage 1 rating 1.18，2027 来华加盟 AG",
        starPerk: "2★：炸弹跳反震 3 名敌人；3★：反震伤害 +50%",
        combo: {
          type: "counterAoe",
          name: "炸弹跳反震",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：炸弹跳反震敌方前排 2 人各 2 点伤害，并自身 +1 攻。"
        },
        rank: 15
      },
      {
        id: "vo0kashu",
        name: "vo0kashu",
        cn: "vo0kashu",
        role: "sentinel",
        team: "DRG",
        teamNow: "自由身 / 原 DRG（CN #6）",
        teamColor: "#38bdf8",
        tier: 5,
        img: "assets/players/vo0kashu.png",
        tagline: "CN 年度最佳哨卫第 2",
        poseNote: "VLR 官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/38606",
        skill: {
          key: "vo0kashu",
          family: "sentinelFaint",
          name: "哨位亡语",
          triggerLabel: "阵亡触发",
          vals: [
            6,
            12,
            22
          ],
          vals2: [
            2,
            3,
            4
          ],
          desc: [
            "<b>阵亡时</b>：对敌方全体造成 <b>6</b> 点伤害并使其眩晕 <b>2</b> 秒。",
            "<b>阵亡时</b>：对敌方全体造成 <b>12</b> 点伤害并使其眩晕 <b>3</b> 秒。",
            "<b>阵亡时</b>：对敌方全体造成 <b>22</b> 点伤害并使其眩晕 <b>4</b> 秒。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [

        ],
        evidence: "VALO2ASIA CN #6；2026 CN 年度最佳哨卫第 2（DRG）",
        starPerk: "2★：反击附带 4 点护盾；3★：阵亡时再反震一次",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 16,
        atk: 7,
        hp: 9
      },
      {
        id: "aspas",
        name: "aspas",
        cn: "老帕 / 世一捷",
        role: "duelist",
        tier: 5,
        team: "MIBR",
        teamNow: "FUT（2026.11 加盟，原 LEV 头牌）",
        teamColor: "#32cd32",
        atk: 7,
        hp: 9,
        interval: 1,
        img: "assets/players/aspas.png",
        tagline: "决斗之魂 · 击杀滚雪球",
        poseNote: "官方媒体日影棚定妆抠图原图（赛前抱臂摆拍；传奇前 LEV/LOUD 核心，现 FUT）",
        sourceUrl: "https://www.vlr.gg/player/8480/aspas",
        skill: {
          key: "aspas",
          triggerLabel: "开场 + 击杀",
          vals: [
            5,
            10,
            20
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场本场攻击 <b>+5</b>；每次击杀敌人回复 <b>3</b> 生命并额外获得 <b>+5</b> 攻击。",
            "开场本场攻击 <b>+10</b>；每次击杀敌人回复 <b>6</b> 生命并额外获得 <b>+10</b> 攻击。",
            "开场本场攻击 <b>+20</b>；每次击杀敌人回复 <b>12</b> 生命并额外获得 <b>+20</b> 攻击。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "LEV_LEGACY"
        ],
        evidence: "2026 个人 rating 99 分位（213 ACS / 1.14 K/D），团队缺席国际赛",
        starPerk: "2★：受伤反击同时回复 3 生命；3★：反击必然暴击",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 17
      },
      {
        id: "valyn",
        name: "valyn",
        cn: "valyn",
        role: "controller",
        tier: 5,
        team: "G2",
        teamNow: "Fnatic（2026.11 加盟）",
        teamColor: "#f43f5e",
        atk: 7,
        hp: 9,
        interval: 1.1,
        img: "assets/players/valyn.png",
        tagline: "战术针对 · 指哪削哪",
        poseNote: "G2 队服手指手势官方赛前摆拍原图（现效力 Fnatic 控场/指挥）",
        sourceUrl: "https://www.vlr.gg/player/3885/valyn",
        skill: {
          key: "valyn",
          triggerLabel: "开局针对",
          vals: [
            3,
            6,
            12
          ],
          desc: [
            "开场随机点名敌方 2 名选手，使其本场攻击 <b>-3</b>（最低降至 1）。",
            "开场随机点名敌方 2 名选手，使其本场攻击 <b>-6</b>（最低降至 1）。",
            "开场随机点名敌方 2 名选手，使其本场攻击 <b>-12</b>（最低降至 1）。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "G2_OLD"
        ],
        evidence: "G2 美洲 Stage 1 冠军 + 上海冠军赛四强；美洲最佳控场/指挥第 3",
        starPerk: "2★：额外削攻击者攻速；3★：夺取攻击转移给相邻队友",
        combo: {
          type: "steal",
          name: "受击夺取",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：从攻击者身上夺取 2 点攻击力转移给自己，并降低其攻击。"
        },
        rank: 18
      },
      {
        id: "chronicle",
        name: "Chronicle",
        cn: "编年史",
        role: "sentinel",
        tier: 5,
        team: "GAMBIT",
        teamNow: "Team Vitality（现役）",
        teamColor: "#ef4444",
        atk: 7,
        hp: 9,
        interval: 1.05,
        img: "assets/players/chronicle.png",
        tagline: "万能冠军 · 开局炮台部署",
        poseNote: "Gambit Esports 官方赛前影棚定妆原图（经典校服外套，精细抠图；现效力 VIT）",
        sourceUrl: "https://liquipedia.net/commons/images/a/a9/Gambit_Esports_Chronicle.jpg",
        skill: {
          key: "chronicle",
          triggerLabel: "开局召唤",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            12,
            24,
            48
          ],
          desc: [
            "开场在后方部署一座 <b>4 攻 / 12 血</b> 的哨戒炮台协同开火，自身再 <b>+4</b> 攻。",
            "开场在后方部署一座 <b>8 攻 / 24 血</b> 的哨戒炮台协同开火，自身再 <b>+8</b> 攻。",
            "开场在后方部署一座 <b>16 攻 / 48 血</b> 的哨戒炮台协同开火，自身再 <b>+16</b> 攻。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "GAMBIT_OLD"
        ],
        evidence: "Riot EMEA 年度最佳哨卫；随 VIT 获上海冠军赛亚军",
        starPerk: "2★：受伤时额外部署哨戒炮台；3★：全队护盾 +4",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 19
      },
      {
        id: "wsleo",
        name: "WsLeo",
        cn: "黄品维",
        role: "initiator",
        tier: 5,
        team: "XLG",
        teamNow: "XLG（现役先锋/指挥，与康康同队）",
        teamColor: "#a855f7",
        atk: 7,
        hp: 9,
        interval: 1.05,
        img: "assets/players/wsleo.png",
        tagline: "2026 最佳先锋 · 康康新指挥",
        poseNote: "VLR 官方媒体日赛前摆拍透明抠图原图（2026 VCT CN 最佳先锋第 1 名）",
        sourceUrl: "https://www.vlr.gg/player/24308/wsleo",
        skill: {
          key: "wsleo",
          triggerLabel: "XLG 指挥链",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            6,
            12,
            24
          ],
          desc: [
            "开场我方所有决斗位与先锋位选手获得 <b>+4</b> 攻；若队中有 ZmjjKK，康康额外再 <b>+6</b> 攻。",
            "开场我方所有决斗位与先锋位选手获得 <b>+8</b> 攻；若队中有 ZmjjKK，康康额外再 <b>+12</b> 攻。",
            "开场我方所有决斗位与先锋位选手获得 <b>+16</b> 攻；若队中有 ZmjjKK，康康额外再 <b>+24</b> 攻。"
          ]
        },
        gradeName: "二等",
        gradeTag: "A",
        gradePower: 1.2,
        bonds: [
          "XLG2027"
        ],
        evidence: "VALO2ASIA CN #10 + CN 年度最佳先锋 + 最佳新秀 #1",
        starPerk: "2★：指挥链覆盖全队；3★：与康康同场额外再 +3 攻",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 20
      },
      {
        id: "patmen",
        name: "PatMen",
        cn: "PatMen",
        role: "initiator",
        team: "PRX",
        teamNow: "Paper Rex（2027 回归）",
        teamColor: "#e040fb",
        tier: 4,
        img: "assets/players/patmen.png",
        tagline: "Pacific #4 · 多伦多冠军",
        poseNote: "PRX 红黑队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/37442",
        skill: {
          key: "patmen",
          family: "initBuff",
          name: "冠军协防",
          triggerLabel: "开局增益",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "开场我方全体获得 <b>+3</b> 攻与 <b>4</b> 点护盾。",
            "开场我方全体获得 <b>+6</b> 攻与 <b>8</b> 点护盾。",
            "开场我方全体获得 <b>+12</b> 攻与 <b>16</b> 点护盾。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #4；多伦多大师赛冠军功勋，2027 回归 PRX",
        starPerk: "2★：补盾附加 +2 攻；3★：覆盖全队",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 21,
        atk: 6,
        hp: 8
      },
      {
        id: "trent",
        name: "trent",
        cn: "trent",
        role: "initiator",
        team: "G2",
        teamNow: "G2（2026 美洲最佳先锋）",
        teamColor: "#f43f5e",
        tier: 4,
        img: "assets/players/trent.png",
        tagline: "美洲年度最佳先锋",
        poseNote: "G2 黑黄队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/20513",
        skill: {
          key: "trent",
          family: "initMark",
          name: "先锋信息压制",
          triggerLabel: "开局标记",
          vals: [
            20,
            32,
            50
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场标记敌方攻击最高者 8 秒（受伤 <b>+20%</b>），我方全队 <b>+2</b> 攻。",
            "开场标记敌方攻击最高者 8 秒（受伤 <b>+32%</b>），我方全队 <b>+4</b> 攻。",
            "开场标记敌方攻击最高者 8 秒（受伤 <b>+50%</b>），我方全队 <b>+8</b> 攻。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "EMEA_STARS"
        ],
        evidence: "Riot 美洲年度最佳先锋；G2 2026 Stage 1 冠军 + 上海冠军赛四强",
        starPerk: "2★：协攻额外给护盾；3★：全队额外 +2 攻",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 22,
        atk: 6,
        hp: 8
      },
      {
        id: "invy",
        name: "invy",
        cn: "invy",
        role: "controller",
        team: "PRX",
        teamNow: "Paper Rex（2026/2027 主力）",
        teamColor: "#e040fb",
        tier: 4,
        img: "assets/players/invy.png",
        tagline: "PRX 控场核心 · Pacific #7",
        poseNote: "PRX 紫队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/42039",
        skill: {
          key: "invy",
          family: "smokeShred",
          name: "压烟封枪",
          triggerLabel: "开局封烟",
          vals: [
            18,
            28,
            40
          ],
          vals2: [
            2,
            4,
            7
          ],
          desc: [
            "开场释放 6 秒烟幕（敌在烟中 <b>18%</b> 概率 MISS），敌方全体本场攻击 <b>-2</b>。",
            "开场释放 6 秒烟幕（敌在烟中 <b>28%</b> 概率 MISS），敌方全体本场攻击 <b>-4</b>。",
            "开场释放 6 秒烟幕（敌在烟中 <b>40%</b> 概率 MISS），敌方全体本场攻击 <b>-7</b>。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #7；PRX 2026/2027 主力控场/先锋",
        starPerk: "2★：传导 2 点伤害；3★：传导给身后两名队友",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 2，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 23,
        atk: 6,
        hp: 8
      },
      {
        id: "primmie",
        name: "Primmie",
        cn: "Primmie",
        role: "duelist",
        team: "PRX",
        teamNow: "Paper Rex（2027 新决斗）",
        teamColor: "#e040fb",
        tier: 4,
        img: "assets/players/primmie.png",
        tagline: "Pacific #11 · 大师赛话题新人",
        poseNote: "PRX 黑队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/54170",
        skill: {
          key: "primmie",
          family: "duelistBurst",
          name: "高机动突破",
          triggerLabel: "开场爆发",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            5,
            10,
            20
          ],
          desc: [
            "开场对敌方最前排 2 人造成 <b>5</b> 点伤害，自身本场攻击 <b>+3</b>。",
            "开场对敌方最前排 2 人造成 <b>10</b> 点伤害，自身本场攻击 <b>+6</b>。",
            "开场对敌方最前排 2 人造成 <b>20</b> 点伤害，自身本场攻击 <b>+12</b>。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "VALO2ASIA Pacific #11；2026 多伦多大师赛话题新人，2027 加盟 PRX",
        starPerk: "2★：反震 3 名敌人；3★：反震伤害 +50%",
        combo: {
          type: "counterAoe",
          name: "炸弹跳反震",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：炸弹跳反震敌方前排 2 人各 2 点伤害，并自身 +1 攻。"
        },
        rank: 24,
        atk: 6,
        hp: 8
      },
      {
        id: "chichoo",
        name: "CHICHOO",
        cn: "球球",
        role: "sentinel",
        tier: 4,
        team: "EDG",
        teamNow: "TE（2026.11 加盟）",
        teamColor: "#d92d4f",
        atk: 6,
        hp: 8,
        interval: 1.05,
        img: "assets/players/chichoo.png",
        tagline: "球神残局 · 2026 最佳哨卫",
        poseNote: "EDward Gaming 队服官方媒体日赛前摆拍原图（现效力 TE）",
        sourceUrl: "https://www.vlr.gg/player/15559/CHICHOO",
        skill: {
          key: "chichoo",
          triggerLabel: "阵亡触发",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            6,
            12,
            24
          ],
          desc: [
            "<b>阵亡时</b>：我方全体存活队友本场攻击 <b>+4</b>，并回复 <b>6</b> 点生命。",
            "<b>阵亡时</b>：我方全体存活队友本场攻击 <b>+8</b>，并回复 <b>12</b> 点生命。",
            "<b>阵亡时</b>：我方全体存活队友本场攻击 <b>+16</b>，并回复 <b>24</b> 点生命。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "EDG2024"
        ],
        evidence: "VALO2ASIA CN #13 + Riot CN 年度最佳哨卫；伦敦大师赛季军",
        starPerk: "2★：受伤反击附带 +3 护盾；3★：阵亡遗产额外触发一次",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 25
      },
      {
        id: "smoggy",
        name: "Smoggy",
        cn: "钊哥 / 天子",
        role: "controller",
        tier: 4,
        team: "EDG",
        teamNow: "BLG（2026.11 加盟）",
        teamColor: "#d92d4f",
        atk: 6,
        hp: 7,
        interval: 1.1,
        img: "assets/players/smoggy.png",
        tagline: "宫廷梗王 · 精准烟封",
        poseNote: "EDward Gaming 队服官方媒体日赛前摆拍原图（现效力 BLG 主烟）",
        sourceUrl: "https://www.vlr.gg/player/4742/Smoggy",
        skill: {
          key: "smoggy",
          triggerLabel: "开场削弱",
          vals: [
            4,
            8,
            16
          ],
          desc: [
            "开场封烟针对敌方<b>攻击力最高的 2 人</b>，使其本场攻击 <b>-4</b>（最低降至 1）。",
            "开场封烟针对敌方<b>攻击力最高的 2 人</b>，使其本场攻击 <b>-8</b>（最低降至 1）。",
            "开场封烟针对敌方<b>攻击力最高的 2 人</b>，使其本场攻击 <b>-16</b>（最低降至 1）。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "EDG2024",
          "BLG2027"
        ],
        evidence: "VALO2ASIA CN #11；2026 Stage 1 总决赛 FMVP（EDG 3-2 XLG）",
        starPerk: "2★：传导伤害为 2 点；3★：传导给身后两名队友",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 2，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 26
      },
      {
        id: "nobody",
        name: "nobody",
        cn: "王哥",
        role: "initiator",
        tier: 4,
        team: "EDG",
        teamNow: "TE（2026.11 加盟）",
        teamColor: "#d92d4f",
        atk: 6,
        hp: 7,
        interval: 1.05,
        img: "assets/players/nobody.png",
        tagline: "王康建筑队 · 康康最佳拍档",
        poseNote: "EDG 队服双手手势赛前摆拍原图（现效力 TE 任指挥/先锋）",
        sourceUrl: "https://www.vlr.gg/player/3017/nobody",
        skill: {
          key: "nobody",
          triggerLabel: "邻位增益",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "紧邻前后队友获得 <b>+4</b> 攻与 <b>+4</b> 生命；若队友有 ZmjjKK，康康额外 <b>+4</b> 攻。",
            "紧邻前后队友获得 <b>+8</b> 攻与 <b>+8</b> 生命；若队友有 ZmjjKK，康康额外 <b>+8</b> 攻。",
            "紧邻前后队友获得 <b>+16</b> 攻与 <b>+16</b> 生命；若队友有 ZmjjKK，康康额外 <b>+16</b> 攻。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "EDG2024"
        ],
        evidence: "VALO2ASIA CN #15；EDG 长期指挥、2024 冠军五人组",
        starPerk: "2★：受伤队友额外获得护盾；3★：邻位加成翻倍",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 27
      },
      {
        id: "whzy",
        name: "whzy",
        cn: "哲哥 / 大主播",
        role: "duelist",
        tier: 4,
        team: "BLG",
        teamNow: "BLG（现役核心，续约至 2029）",
        teamColor: "#f472b6",
        atk: 6,
        hp: 7,
        interval: 0.9,
        img: "assets/players/whzy.png",
        tagline: "大主播高光 · 攻速火力全开",
        poseNote: "BLG 粉色训练服官方赛前摆拍透明抠图原图（BLG 明星决斗，国内梗圈顶流）",
        sourceUrl: "https://www.vlr.gg/player/4885/whzy",
        skill: {
          key: "whzy",
          triggerLabel: "攻速叠加 + 击杀",
          vals: [
            6,
            10,
            16
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "每次攻击后本场攻速 <b>+6%</b>（最多叠 5 层）；每次击杀额外获得 <b>+4</b> 攻击。",
            "每次攻击后本场攻速 <b>+10%</b>（最多叠 5 层）；每次击杀额外获得 <b>+8</b> 攻击。",
            "每次攻击后本场攻速 <b>+16%</b>（最多叠 5 层）；每次击杀额外获得 <b>+16</b> 攻击。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "BLG2027"
        ],
        evidence: "VALO2ASIA CN #16；全季 1.07 rating / 229 ACS，续约 BLG 至 2029",
        starPerk: "2★：受伤攻速叠加两层；3★：受伤立刻获得 +3 攻",
        combo: {
          type: "hurtHaste",
          name: "高光加速",
          vals: [
            18,
            28,
            40
          ],
          text: "受伤时：高光时刻，本场攻速 +18%（最多 3 层），每场限 3 次。"
        },
        rank: 28
      },
      {
        id: "siufatbb",
        name: "SiuFatBB",
        cn: "小肥",
        role: "initiator",
        tier: 4,
        team: "TYLOO",
        teamNow: "TYLOO（现役指挥，2026 最佳 IGL）",
        teamColor: "#dc2626",
        atk: 6,
        hp: 7,
        interval: 1.05,
        img: "assets/players/siufatbb.png",
        tagline: "最佳 IGL · 团队体系调度",
        poseNote: "官方媒体日赛前摆拍透明抠图原图（TYLOO 队长，2026 VCT CN 最佳指挥第 1）",
        sourceUrl: "https://www.vlr.gg/player/7849/siufatbb",
        skill: {
          key: "siufatbb",
          triggerLabel: "IGL 全局调度",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            6,
            12,
            24
          ],
          desc: [
            "开场我方全体 <b>+3</b> 攻与 <b>6</b> 生命；若我方覆盖全部 4 种定位，再额外全队 <b>+3</b> 攻。",
            "开场我方全体 <b>+6</b> 攻与 <b>12</b> 生命；若我方覆盖全部 4 种定位，再额外全队 <b>+6</b> 攻。",
            "开场我方全体 <b>+12</b> 攻与 <b>24</b> 生命；若我方覆盖全部 4 种定位，再额外全队 <b>+12</b> 攻。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "TYLOO2026"
        ],
        evidence: "VALO2ASIA CN #17 + Riot CN 年度最佳指挥；TYLOO 第二阶段冠军",
        starPerk: "2★：减伤后全队额外 +2 攻；3★：额外触发一次全队调度",
        combo: {
          type: "reduceAlly",
          name: "指挥减伤",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：减轻本次所受伤害 3 并削弱攻击者 2 点攻击，同时给身后队友 +2 护盾。"
        },
        rank: 29
      },
      {
        id: "knight",
        name: "Knight",
        cn: "BLG 小K",
        role: "initiator",
        tier: 4,
        team: "BLG",
        teamNow: "BLG（现役先锋）",
        teamColor: "#f472b6",
        atk: 6,
        hp: 7,
        interval: 1.05,
        img: "assets/players/knight.png",
        tagline: "最佳先锋第 3 · 协护火力",
        poseNote: "BLG 粉色训练服媒体日赛前摆拍透明抠图原图（BLG 现役先锋，2026 最佳先锋第 3）",
        sourceUrl: "https://www.vlr.gg/player/4774/knight",
        skill: {
          key: "knight",
          triggerLabel: "强力协护",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "开场给我方攻击力最高的 2 名选手（含自己）<b>+3</b> 攻与 <b>4</b> 点护盾。",
            "开场给我方攻击力最高的 2 名选手（含自己）<b>+6</b> 攻与 <b>8</b> 点护盾。",
            "开场给我方攻击力最高的 2 名选手（含自己）<b>+12</b> 攻与 <b>16</b> 点护盾。"
          ]
        },
        gradeName: "三等",
        gradeTag: "B",
        gradePower: 1,
        bonds: [
          "BLG2027"
        ],
        evidence: "VALO2ASIA CN #20；Perfect Run 2026 全球先锋第 2",
        starPerk: "2★：协护覆盖两名队友；3★：协护附加 +2 攻",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 30
      },
      {
        id: "rarga",
        name: "Rarga",
        cn: "Rarga",
        role: "duelist",
        team: "XLG",
        teamNow: "自由身 / 原 XLG（CN #7）",
        teamColor: "#a855f7",
        tier: 3,
        img: "assets/players/rarga.png",
        tagline: "CN #7 · XLG 外援枪男",
        poseNote: "VLR 官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/33252",
        skill: {
          key: "rarga",
          family: "duelistStack",
          name: "外援叠攻",
          triggerLabel: "开场 + 击杀",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场本场攻击 <b>+3</b>；每次击杀敌人再 <b>+2</b> 攻。",
            "开场本场攻击 <b>+6</b>；每次击杀敌人再 <b>+4</b> 攻。",
            "开场本场攻击 <b>+12</b>；每次击杀敌人再 <b>+8</b> 攻。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [

        ],
        evidence: "VALO2ASIA CN #7；2026 XLG 菲律宾外援决斗，上海冠军赛正赛",
        starPerk: "2★：受伤叠攻 +2；3★：开局额外 +2 攻",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 31,
        atk: 5,
        hp: 6
      },
      {
        id: "k1ra",
        name: "K1ra",
        cn: "K1ra",
        role: "controller",
        team: "AG",
        teamNow: "All Gamers（CN #8）",
        teamColor: "#ef4444",
        tier: 3,
        img: "assets/players/k1ra.png",
        tagline: "CN #8 · AG 主力",
        poseNote: "AG 白红队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/43775",
        skill: {
          key: "k1ra",
          family: "smokeSnipe",
          name: "点名压烟",
          triggerLabel: "锁定核心",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            25,
            40,
            60
          ],
          desc: [
            "开场点名敌方攻击最高者，使其本场攻击 <b>-3</b> 并在 6 秒内攻速降低 <b>25%</b>。",
            "开场点名敌方攻击最高者，使其本场攻击 <b>-6</b> 并在 6 秒内攻速降低 <b>40%</b>。",
            "开场点名敌方攻击最高者，使其本场攻击 <b>-12</b> 并在 6 秒内攻速降低 <b>60%</b>。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [

        ],
        evidence: "VALO2ASIA CN #8；AG 2026 主力决斗/控场",
        starPerk: "2★：传导 2 点伤害；3★：传导并提高自身减伤",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 2，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 32,
        atk: 5,
        hp: 6
      },
      {
        id: "zhe",
        name: "zhe",
        cn: "zhe",
        role: "initiator",
        team: "JDG",
        teamNow: "JD Gaming（CN 年度最佳新秀）",
        teamColor: "#ef4444",
        tier: 3,
        img: "assets/players/zhe.png",
        tagline: "CN #9 · 年度最佳新秀",
        poseNote: "JDG 黑红队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/56072",
        skill: {
          key: "zhe",
          family: "initBuff",
          name: "新秀增益",
          triggerLabel: "开局增益",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场我方全体获得 <b>+2</b> 攻与 <b>3</b> 点护盾。",
            "开场我方全体获得 <b>+4</b> 攻与 <b>6</b> 点护盾。",
            "开场我方全体获得 <b>+8</b> 攻与 <b>12</b> 点护盾。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [

        ],
        evidence: "VALO2ASIA CN #9 + Riot CN 年度最佳新秀（JDG）",
        starPerk: "2★：补盾 +2；3★：补盾并给受伤者 +2 攻",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 33,
        atk: 5,
        hp: 6
      },
      {
        id: "sayonara",
        name: "Sayonara",
        cn: "Sayonara",
        role: "initiator",
        team: "VIT",
        teamNow: "Team Vitality（EMEA 最佳先锋/新秀）",
        teamColor: "#f97316",
        tier: 3,
        img: "assets/players/sayonara.png",
        tagline: "EMEA 最佳先锋 + 最佳新秀",
        poseNote: "VIT 白队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/48991",
        skill: {
          key: "sayonara",
          family: "initMark",
          name: "信息协同",
          triggerLabel: "开局标记",
          vals: [
            18,
            30,
            48
          ],
          vals2: [
            2,
            4,
            7
          ],
          desc: [
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+18%</b>），我方全体 <b>+2</b> 攻。",
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+30%</b>），我方全体 <b>+4</b> 攻。",
            "开场标记敌方前排 2 人 8 秒（受伤 <b>+48%</b>），我方全体 <b>+7</b> 攻。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "EMEA_STARS"
        ],
        evidence: "Riot EMEA 年度最佳先锋 + 最佳新秀（VIT）",
        starPerk: "2★：协攻覆盖两名队友；3★：额外提供 5 点护盾",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 34,
        atk: 5,
        hp: 6
      },
      {
        id: "alfajer",
        name: "Alfajer",
        cn: "小王子",
        role: "sentinel",
        tier: 3,
        team: "FNC",
        teamNow: "Gentle Mates / M8（现役）",
        teamColor: "#f97316",
        atk: 5,
        hp: 6,
        interval: 1.05,
        img: "assets/players/alfajer.png",
        tagline: "托腮经典 pose · 铁壁反震",
        poseNote: "Fnatic 经典队服、托腮招牌动作赛前摆拍原图（现与 Boaster 在 M8 重聚）",
        sourceUrl: "https://www.vlr.gg/player/9810/Alfajer",
        skill: {
          key: "alfajer",
          triggerLabel: "开局护盾 + 反震",
          vals: [
            6,
            12,
            24
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场给自身及相邻队友 <b>6</b> 点护盾；每次受到直接攻击反震攻击者 <b>2</b> 点伤害。",
            "开场给自身及相邻队友 <b>12</b> 点护盾；每次受到直接攻击反震攻击者 <b>4</b> 点伤害。",
            "开场给自身及相邻队友 <b>24</b> 点护盾；每次受到直接攻击反震攻击者 <b>8</b> 点伤害。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "M8_REUNION"
        ],
        evidence: "FNC 2026 队内最高 96 OVR；EMEA 启点赛 1.17 rating，与 Boaster 同赴 M8",
        starPerk: "2★：反震给相邻队友加盾；3★：反震伤害翻倍",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 35
      },
      {
        id: "babybay",
        name: "BABYBAY",
        cn: "解说老炮",
        role: "duelist",
        tier: 3,
        team: "WBG",
        teamNow: "WBG（2026.12 官宣加盟）",
        teamColor: "#f43f5e",
        atk: 5,
        hp: 6,
        interval: 1.05,
        img: "assets/players/babybay.png",
        tagline: "31 岁解说回归 · 尚博勒老炮",
        poseNote: "VLR 官方赛前休闲摆拍透明抠图原图（前 G2/OWL 选手、大师赛英文解说，现加盟 WBG）",
        sourceUrl: "https://www.vlr.gg/player/2170/babybay",
        skill: {
          key: "babybay",
          triggerLabel: "稳健校准",
          vals: [
            2,
            3,
            6
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "每次攻击若未击杀目标，本场攻击 <b>+2</b>（老炮校准，最多 8 层）；若击杀目标则回复 <b>3</b> 生命。",
            "每次攻击若未击杀目标，本场攻击 <b>+3</b>（老炮校准，最多 8 层）；若击杀目标则回复 <b>6</b> 生命。",
            "每次攻击若未击杀目标，本场攻击 <b>+6</b>（老炮校准，最多 8 层）；若击杀目标则回复 <b>12</b> 生命。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "WBG2027",
          "G2_OLD"
        ],
        evidence: "2026 G2 美洲第一阶段冠军 + 上海冠军赛四强；Perfect Run Glicko #21",
        starPerk: "2★：老炮反击附带 3 点护盾；3★：每次击杀额外回血 4",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 36
      },
      {
        id: "nats",
        name: "nAts",
        cn: "nAts",
        role: "sentinel",
        tier: 3,
        team: "GAMBIT",
        teamNow: "Team Liquid（现役）",
        teamColor: "#ef4444",
        atk: 5,
        hp: 6,
        interval: 1.04,
        img: "assets/players/nats.png",
        tagline: "哨位祖师爷 · 单摸渗透",
        poseNote: "Gambit Esports 官方赛前影棚定妆原图（经典红蓝校服外套，精细抠图；现效力 TL）",
        sourceUrl: "https://liquipedia.net/commons/images/9/94/Gambit_Esports_nAts.jpg",
        skill: {
          key: "nats",
          triggerLabel: "开局夺取",
          vals: [
            3,
            6,
            12
          ],
          desc: [
            "开场偷取敌方<b>攻击力最高者</b> <b>3 点攻击</b> 转移给自己（最低降至 1）。",
            "开场偷取敌方<b>攻击力最高者</b> <b>6 点攻击</b> 转移给自己（最低降至 1）。",
            "开场偷取敌方<b>攻击力最高者</b> <b>12 点攻击</b> 转移给自己（最低降至 1）。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "GAMBIT_OLD"
        ],
        evidence: "TL 四年七进国际赛两夺 EMEA 冠军；10 月宣布 LFT 自由人",
        starPerk: "2★：夺取攻击同时给自己加盾；3★：夺取数值翻倍",
        combo: {
          type: "steal",
          name: "受击夺取",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：从攻击者身上夺取 2 点攻击力转移给自己，并降低其攻击。"
        },
        rank: 37
      },
      {
        id: "boaster",
        name: "Boaster",
        cn: "大B老师",
        role: "controller",
        tier: 3,
        team: "FNC",
        teamNow: "Gentle Mates / M8（现役）",
        teamColor: "#f97316",
        atk: 5,
        hp: 6,
        interval: 1.12,
        img: "assets/players/boaster.png",
        tagline: "中文歌唱将 · 国内最熟海外指挥",
        poseNote: "Fnatic 经典黑橙队服、手指手势赛前摆拍原图（现效力 M8 任指挥）",
        sourceUrl: "https://www.vlr.gg/player/438/Boaster",
        skill: {
          key: "boaster",
          triggerLabel: "全队封锁",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            20,
            30,
            45
          ],
          desc: [
            "开场使敌方全体本场攻击 <b>-2</b>，且前 6 秒敌方攻速降低 <b>20%</b>。",
            "开场使敌方全体本场攻击 <b>-4</b>，且前 6 秒敌方攻速降低 <b>30%</b>。",
            "开场使敌方全体本场攻击 <b>-8</b>，且前 6 秒敌方攻速降低 <b>45%</b>。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "M8_REUNION"
        ],
        evidence: "FNC 2026 未进国际赛；随新 M8 夺 Project Blender 冠军",
        starPerk: "2★：受伤额外削敌方全体攻速；3★：大B封锁对敌方全体造成 2 点压制伤害",
        combo: {
          type: "reduceSelf",
          name: "战术减伤",
          vals: [
            2,
            4,
            6
          ],
          text: "受伤时：战术封锁，减轻本次所受伤害 3 并使敌方全体 4 秒攻速降低 2%。"
        },
        rank: 38
      },
      {
        id: "mako",
        name: "MaKo",
        cn: "MaKo",
        role: "controller",
        tier: 3,
        team: "DRX",
        teamNow: "GEN.G（2026.11 加盟）",
        teamColor: "#38bdf8",
        atk: 5,
        hp: 6,
        interval: 1.08,
        img: "assets/players/mako.png",
        tagline: "深海烟笼 · 迷失在烟里",
        poseNote: "官方 VCT22 赛前影棚定妆原图（DRX 队服叉腰站姿，精细抠图；现效力 GEN.G）",
        sourceUrl: "https://liquipedia.net/commons/wiki/File:VCT22_S1_DRX_MaKo.png",
        skill: {
          key: "mako",
          triggerLabel: "烟幕干扰",
          vals: [
            30,
            40,
            50
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场在敌方半场释放 8 秒烟幕：烟中敌人攻击有 <b>30%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-2</b>。",
            "开场在敌方半场释放 8 秒烟幕：烟中敌人攻击有 <b>40%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-4</b>。",
            "开场在敌方半场释放 8 秒烟幕：烟中敌人攻击有 <b>50%</b> 概率打偏（MISS），且敌方全体本场攻击 <b>-8</b>。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [

        ],
        evidence: "DRX 2026 未进国际赛（冠军赛纪录终结）；2027 转投 GEN.G",
        starPerk: "2★：烟压传导 2 点；3★：额外封烟 MISS 概率 +15%",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 2，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 39
      },
      {
        id: "lysoar",
        name: "Lysoar",
        cn: "留一手",
        role: "controller",
        tier: 3,
        team: "WBG",
        teamNow: "WBG（2026.12 加盟）",
        teamColor: "#f43f5e",
        atk: 5,
        hp: 6,
        interval: 1.1,
        img: "assets/players/lysoar.png",
        tagline: "留一手 · 后手烟总是有用",
        poseNote: "官方媒体日赛前影棚摆拍透明抠图原图（现效力 WBG，2026 最佳控场第 2）",
        sourceUrl: "https://www.vlr.gg/player/37489/lysoar",
        skill: {
          key: "lysoar",
          triggerLabel: "后手留烟",
          vals: [
            2,
            4,
            8
          ],
          desc: [
            "开场使敌方全体本场攻击 <b>-2</b>；并留下后手：本场我方<b>首次有选手阵亡</b>时，敌方全体再 <b>-2</b> 攻（留一手）。",
            "开场使敌方全体本场攻击 <b>-4</b>；并留下后手：本场我方<b>首次有选手阵亡</b>时，敌方全体再 <b>-4</b> 攻（留一手）。",
            "开场使敌方全体本场攻击 <b>-8</b>；并留下后手：本场我方<b>首次有选手阵亡</b>时，敌方全体再 <b>-8</b> 攻（留一手）。"
          ]
        },
        gradeName: "四等",
        gradeTag: "C",
        gradePower: 0.85,
        bonds: [
          "WBG2027",
          "XLG2027"
        ],
        evidence: "VALO2ASIA CN #14；XLG 元老，2027 加盟 WBG",
        starPerk: "2★：后手烟额外触发一次；3★：传导伤害并提高全队减伤",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 2，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 40
      },
      {
        id: "lukxo",
        name: "lukxo",
        cn: "lukxo",
        role: "sentinel",
        team: "LOUD",
        teamNow: "LEVIATÁN（2026 世界冠军 / 美洲最佳哨卫）",
        teamColor: "#22c55e",
        tier: 2,
        img: "assets/players/lukxo.png",
        tagline: "世界冠军哨位 · 美洲年度最佳",
        poseNote: "LEV 蓝队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/43365",
        skill: {
          key: "lukxo",
          family: "sentinelDeploy",
          name: "冠军布防",
          triggerLabel: "开局布防",
          vals: [
            3,
            6,
            11
          ],
          vals2: [
            4,
            8,
            14
          ],
          desc: [
            "开场我方全体获得 <b>3</b> 点护盾，自身额外 <b>4</b> 护盾。",
            "开场我方全体获得 <b>6</b> 点护盾，自身额外 <b>8</b> 护盾。",
            "开场我方全体获得 <b>11</b> 点护盾，自身额外 <b>14</b> 护盾。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "LOUD_CHAMP"
        ],
        evidence: "Riot 美洲年度最佳哨卫；随 LOUD 夺得 2026 上海全球冠军赛冠军",
        starPerk: "2★：反击附带 3 护盾；3★：反击溅射敌方前排",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 41,
        atk: 4,
        hp: 5
      },
      {
        id: "bang",
        name: "bang",
        cn: "bang",
        role: "controller",
        team: "100T",
        teamNow: "100 Thieves（美洲最佳控场）",
        teamColor: "#f43f5e",
        tier: 2,
        img: "assets/players/bang.png",
        tagline: "美洲年度最佳控场",
        poseNote: "VLR 官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/3880",
        skill: {
          key: "bang",
          family: "smokeShred",
          name: "铁幕压攻",
          triggerLabel: "开局封烟",
          vals: [
            15,
            24,
            35
          ],
          vals2: [
            2,
            4,
            7
          ],
          desc: [
            "开场释放 6 秒烟幕（敌在烟中 <b>15%</b> 概率 MISS），敌方全体本场攻击 <b>-2</b>。",
            "开场释放 6 秒烟幕（敌在烟中 <b>24%</b> 概率 MISS），敌方全体本场攻击 <b>-4</b>。",
            "开场释放 6 秒烟幕（敌在烟中 <b>35%</b> 概率 MISS），敌方全体本场攻击 <b>-7</b>。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [

        ],
        evidence: "Riot 美洲年度最佳控场（100 Thieves），北美老牌烟位",
        starPerk: "2★：减伤时给身后队友 +3 盾；3★：额外削敌方全体攻击",
        combo: {
          type: "reduceSelf",
          name: "战术减伤",
          vals: [
            2,
            4,
            6
          ],
          text: "受伤时：战术封锁，减轻本次所受伤害 2 并使敌方全体 4 秒攻速降低 2%。"
        },
        rank: 42,
        atk: 4,
        hp: 5
      },
      {
        id: "yosemite",
        name: "yosemite",
        cn: "yosemite",
        role: "duelist",
        team: "EDG",
        teamNow: "EDward Gaming（2026.12 加盟）",
        teamColor: "#d92d4f",
        tier: 2,
        img: "assets/players/yosemite.png",
        tagline: "前 AG 选手 · EDG 重建新枪",
        poseNote: "EDG 黑队服手指向前赛前摆拍原图",
        sourceUrl: "https://www.vlr.gg/player/40354",
        skill: {
          key: "yosemite",
          family: "duelistStack",
          name: "新枪开路",
          triggerLabel: "开场 + 击杀",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            2,
            4,
            8
          ],
          desc: [
            "开场本场攻击 <b>+2</b>；每次击杀敌人再 <b>+2</b> 攻。",
            "开场本场攻击 <b>+4</b>；每次击杀敌人再 <b>+4</b> 攻。",
            "开场本场攻击 <b>+8</b>；每次击杀敌人再 <b>+8</b> 攻。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "EDG2027"
        ],
        evidence: "前 AG 选手，2026.12 加盟重建中的 EDG 首发阵容",
        starPerk: "2★：反击叠加 +2 攻；3★：反击附带 4 点护盾",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 43,
        atk: 4,
        hp: 5
      },
      {
        id: "delb",
        name: "deLb",
        cn: "deLb",
        role: "sentinel",
        team: "TE",
        teamNow: "Trace Esports（2027 首发）",
        teamColor: "#38bdf8",
        tier: 2,
        img: "assets/players/delb.png",
        tagline: "TE 2027 稳定防线",
        poseNote: "TE 蓝白队服官方赛前抱臂定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/37495",
        skill: {
          key: "delb",
          family: "sentinelDeploy",
          name: "稳守布防",
          triggerLabel: "开局布防",
          vals: [
            2,
            5,
            10
          ],
          vals2: [
            4,
            7,
            13
          ],
          desc: [
            "开场我方全体获得 <b>2</b> 点护盾，自身额外 <b>4</b> 护盾。",
            "开场我方全体获得 <b>5</b> 点护盾，自身额外 <b>7</b> 护盾。",
            "开场我方全体获得 <b>10</b> 点护盾，自身额外 <b>13</b> 护盾。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [

        ],
        evidence: "TE 2027 首发阵容成员，CN 联赛稳定控场/哨位",
        starPerk: "2★：减伤后给全队 +2 盾；3★：削攻数值翻倍",
        combo: {
          type: "reduceAlly",
          name: "指挥减伤",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：减轻本次所受伤害 2 并削弱攻击者 2 点攻击，同时给身后队友 +2 护盾。"
        },
        rank: 44,
        atk: 4,
        hp: 5
      },
      {
        id: "erv",
        name: "Erv",
        cn: "沈志伟",
        role: "controller",
        tier: 2,
        team: "WBG",
        teamNow: "WBG（现役控场）",
        teamColor: "#f43f5e",
        atk: 4,
        hp: 5,
        interval: 1.08,
        img: "assets/players/erv.png",
        tagline: "正义五杀出圈 · WBG 新烟",
        poseNote: "WBG 白红队服官方加盟定妆海报摆拍原图抠图（沈志伟 Erv，曾以“正义五杀”出圈）",
        sourceUrl: "https://www.vlr.gg/player/55085/erv",
        skill: {
          key: "erv",
          triggerLabel: "开场压制",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            1,
            2,
            4
          ],
          desc: [
            "开场对敌方最前排 2 人造成 <b>3</b> 点伤害，并使其本场攻击 <b>-1</b>。",
            "开场对敌方最前排 2 人造成 <b>6</b> 点伤害，并使其本场攻击 <b>-2</b>。",
            "开场对敌方最前排 2 人造成 <b>12</b> 点伤害，并使其本场攻击 <b>-4</b>。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "WBG2027",
          "TYLOO2026"
        ],
        evidence: "VALO2ASIA CN #18；TYLOO 冠军阵容成员，2027 加盟 WBG",
        starPerk: "2★：反击对敌方前排 2 人生效；3★：反击附带削攻",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 45
      },
      {
        id: "jieni7",
        name: "Jieni7",
        cn: "杰尼",
        role: "sentinel",
        tier: 2,
        team: "EDG",
        teamNow: "EDG（现役自由人）",
        teamColor: "#d92d4f",
        atk: 4,
        hp: 5,
        interval: 1.05,
        img: "assets/players/jieni7.png",
        tagline: "杰尼补位 · 四位置摇摆",
        poseNote: "EDward Gaming 队服官方媒体日赛前摆拍透明抠图原图（EDG 现役自由人）",
        sourceUrl: "https://www.vlr.gg/player/51244/jieni7",
        skill: {
          key: "jieni7",
          triggerLabel: "全能补位盾",
          vals: [
            3,
            6,
            10
          ],
          desc: [
            "开场统计我方已覆盖的不同定位种数 k（1–4），给全队发放补位护盾：<b>全队每人护盾 +(k × 3)</b>。",
            "开场统计我方已覆盖的不同定位种数 k（1–4），给全队发放补位护盾：<b>全队每人护盾 +(k × 6)</b>。",
            "开场统计我方已覆盖的不同定位种数 k（1–4），给全队发放补位护盾：<b>全队每人护盾 +(k × 10)</b>。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "EDG2024"
        ],
        evidence: "EDG 2026 伦敦季军/Stage 1 冠军成员；三进三出首发后被 stew 顶替",
        starPerk: "2★：补位护盾 +4；3★：覆盖全队并附带 +2 攻速",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 46
      },
      {
        id: "demon1",
        name: "Demon1",
        cn: "魔哥 / 世一鞭",
        role: "duelist",
        tier: 2,
        team: "LEV",
        teamNow: "自由身特例（原 LEV/EG，讨论度顶流）",
        teamColor: "#8b5cf6",
        atk: 4,
        hp: 5,
        interval: 1.02,
        img: "assets/players/demon1.png",
        tagline: "魔哥鞭尸 · 大魔王数值碾压",
        poseNote: "EG 经典蓝紫队服、手指队标 pose 赛前影棚定妆海报抠图原图（已剔除海报文字；现处自由身窗口期）",
        sourceUrl: "https://image.baidu.com/",
        skill: {
          key: "demon1",
          triggerLabel: "开局狙击 + 鞭尸",
          vals: [
            6,
            12,
            24
          ],
          vals2: [
            8,
            16,
            32
          ],
          desc: [
            "开场对敌方攻击最高者轰出 <b>8</b> 点重击；每次击杀触发「魔王鞭尸」，本场攻击永久 <b>+6</b>（无限叠加）。",
            "开场对敌方攻击最高者轰出 <b>16</b> 点重击；每次击杀触发「魔王鞭尸」，本场攻击永久 <b>+12</b>（无限叠加）。",
            "开场对敌方攻击最高者轰出 <b>32</b> 点重击；每次击杀触发「魔王鞭尸」，本场攻击永久 <b>+24</b>（无限叠加）。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "LEV_LEGACY"
        ],
        evidence: "2026 C9→ENVY 救火队员，对老东家 LEV 两图 73 杀；无国际赛成绩",
        starPerk: "2★：受伤反击叠攻 +4；3★：鞭尸反击额外获得一次普通攻击",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 47
      },
      {
        id: "crashies",
        name: "Crashies",
        cn: "Crashies",
        role: "initiator",
        tier: 2,
        team: "FNC",
        teamNow: "T1（现役先锋，与 TenZ 同队）",
        teamColor: "#f97316",
        atk: 4,
        hp: 5,
        interval: 1.05,
        img: "assets/players/crashies.png",
        tagline: "纯正信息位 · T1 侦察位",
        poseNote: "Fnatic 队服官方媒体日赛前摆拍原图（现加盟 T1 主玩先锋信息位）",
        sourceUrl: "https://www.vlr.gg/player/4/crashies",
        skill: {
          key: "crashies",
          triggerLabel: "每 4 秒脉冲",
          vals: [
            2,
            4,
            8
          ],
          desc: [
            "每 4 秒释放侦察脉冲：我方全体本场攻击 <b>+2</b>（最多叠 4 次）。",
            "每 4 秒释放侦察脉冲：我方全体本场攻击 <b>+4</b>（最多叠 4 次）。",
            "每 4 秒释放侦察脉冲：我方全体本场攻击 <b>+8</b>（最多叠 4 次）。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "T1_2027"
        ],
        evidence: "2026 FNC 无国际赛；2027 随 TenZ 加盟 T1，首秀 Red Bull 1-3",
        starPerk: "2★：协击额外削攻；3★：每轮可触发两次协击",
        combo: {
          type: "allyStrike",
          name: "友伤协击",
          vals: [
            3,
            5,
            8
          ],
          text: "友方受伤时：立即对造成伤害的敌人射出侦察反击，造成 3 点伤害。"
        },
        rank: 48
      },
      {
        id: "stax",
        name: "stax",
        cn: "stax",
        role: "controller",
        tier: 2,
        team: "T1",
        teamNow: "T1（现役 IGL 兼控场，与 TenZ 同队）",
        teamColor: "#ef4444",
        atk: 4,
        hp: 5,
        interval: 1.1,
        img: "assets/players/stax.png",
        tagline: "T1 老队长 · 战术封锁",
        poseNote: "VLR 官方媒体日手托下巴赛前摆拍透明抠图原图（T1 现役指挥兼控场）",
        sourceUrl: "https://www.vlr.gg/player/485/stax",
        skill: {
          key: "stax",
          triggerLabel: "锁定核心",
          vals: [
            6,
            12,
            24
          ],
          vals2: [
            30,
            45,
            60
          ],
          desc: [
            "开场点名敌方攻击最高者，使其本场攻击 <b>-6</b> 并在 6 秒内攻速降低 <b>30%</b>。",
            "开场点名敌方攻击最高者，使其本场攻击 <b>-12</b> 并在 6 秒内攻速降低 <b>45%</b>。",
            "开场点名敌方攻击最高者，使其本场攻击 <b>-24</b> 并在 6 秒内攻速降低 <b>60%</b>。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "T1_2027"
        ],
        evidence: "T1 2026 上海冠军赛六强；Red Bull 首秀低迷（对 ENVY 13/31/12）",
        starPerk: "2★：减伤并眩晕攻击者一瞬；3★：全队获得 +3 护盾",
        combo: {
          type: "reduceAlly",
          name: "指挥减伤",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：减轻本次所受伤害 2 并削弱攻击者 2 点攻击，同时给身后队友 +2 护盾。"
        },
        rank: 49
      },
      {
        id: "tenz",
        name: "TenZ",
        cn: "哥哥 / tenz",
        role: "duelist",
        tier: 2,
        team: "SEN",
        teamNow: "T1（2026.11 官宣复出签约）",
        teamColor: "#ff4655",
        atk: 4,
        hp: 5,
        interval: 0.98,
        img: "assets/players/tenz.png",
        tagline: "哥哥复出 · 绝境枪感",
        poseNote: "Sentinels 经典红色队服媒体日赛前摆拍原图（2026.11 官宣复出加盟 T1）",
        sourceUrl: "https://www.vlr.gg/player/9/tenz",
        skill: {
          key: "tenz",
          triggerLabel: "受伤叠加",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            6,
            12,
            24
          ],
          desc: [
            "每次受伤本场攻击 <b>+2</b>；生命首次低于 50% 时，立即再获得 <b>+6</b> 攻击。",
            "每次受伤本场攻击 <b>+4</b>；生命首次低于 50% 时，立即再获得 <b>+12</b> 攻击。",
            "每次受伤本场攻击 <b>+8</b>；生命首次低于 50% 时，立即再获得 <b>+24</b> 攻击。"
          ]
        },
        gradeName: "五等",
        gradeTag: "D",
        gradePower: 0.7,
        bonds: [
          "T1_2027"
        ],
        evidence: "2026 退役无赛季数据；2027 复出 T1，Red Bull 首秀 1-3 状态待验",
        starPerk: "2★：受伤反击额外 +3 攻；3★：绝境生命首次低于半血立即回 5 血",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 50
      },
      {
        id: "life",
        name: "Life",
        cn: "Life",
        role: "duelist",
        team: "DRG",
        teamNow: "Dragon Ranger Gaming（客座启点赛）",
        teamColor: "#dc2626",
        tier: 1,
        img: "assets/players/life.png",
        tagline: "“中明星”梗 · 前 FPX 明星选手",
        poseNote: "VLR 官方赛前手放胸前定妆抠图原图",
        sourceUrl: "https://www.vlr.gg/player/3028",
        skill: {
          key: "life",
          family: "duelistStack",
          name: "明星突破",
          triggerLabel: "开场 + 击杀",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            1,
            3,
            6
          ],
          desc: [
            "开场本场攻击 <b>+2</b>；每次击杀敌人再 <b>+1</b> 攻。",
            "开场本场攻击 <b>+4</b>；每次击杀敌人再 <b>+3</b> 攻。",
            "开场本场攻击 <b>+8</b>；每次击杀敌人再 <b>+6</b> 攻。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [

        ],
        evidence: "“中明星”梗主角，前 FPX 明星选手，2027 随 DRG 打客座启点赛",
        starPerk: "2★：受伤叠攻 +2；3★：受伤时额外回复 3 生命",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 51,
        atk: 3,
        hp: 4
      },
      {
        id: "kai",
        name: "Kai",
        cn: "Kai",
        role: "duelist",
        team: "TE",
        teamNow: "Trace Esports（2027 首发决斗）",
        teamColor: "#38bdf8",
        tier: 1,
        img: "assets/players/kai.png",
        tagline: "“小明星”梗 · TE 主决斗",
        poseNote: "TE 蓝队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/37494",
        skill: {
          key: "kai",
          family: "duelistBurst",
          name: "明星枪感",
          triggerLabel: "开场爆发",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场对敌方最前排造成 <b>3</b> 点伤害，自身本场攻击 <b>+2</b>。",
            "开场对敌方最前排造成 <b>6</b> 点伤害，自身本场攻击 <b>+4</b>。",
            "开场对敌方最前排造成 <b>12</b> 点伤害，自身本场攻击 <b>+8</b>。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [

        ],
        evidence: "“小明星”梗之一，TE 2027 首发决斗位",
        starPerk: "2★：反击额外 +2 攻；3★：反击附带攻速 +15%",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 52,
        atk: 3,
        hp: 4
      },
      {
        id: "aaaay",
        name: "AAAAY",
        cn: "阿阳",
        role: "duelist",
        team: "DRG",
        teamNow: "Dragon Ranger Gaming（客座队）",
        teamColor: "#dc2626",
        tier: 1,
        img: "assets/players/aaaay.png",
        tagline: "前 FPX 话题选手 · 2027 客座首发",
        poseNote: "DRG 黑红队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/35401",
        skill: {
          key: "aaaay",
          family: "duelistStack",
          name: "越打越热",
          triggerLabel: "开场 + 击杀",
          vals: [
            2,
            4,
            7
          ],
          vals2: [
            1,
            2,
            5
          ],
          desc: [
            "开场本场攻击 <b>+2</b>、攻速 +10%；每次击杀敌人再 <b>+1</b> 攻。",
            "开场本场攻击 <b>+4</b>、攻速 +10%；每次击杀敌人再 <b>+2</b> 攻。",
            "开场本场攻击 <b>+7</b>、攻速 +10%；每次击杀敌人再 <b>+5</b> 攻。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [

        ],
        evidence: "前 FPX 话题选手，2027 客座队 Threshold 首发",
        starPerk: "2★：高光额外 +6% 攻速；3★：高光时回复 3 生命",
        combo: {
          type: "hurtHaste",
          name: "高光加速",
          vals: [
            18,
            28,
            40
          ],
          text: "受伤时：高光时刻，本场攻速 +18%（最多 3 层），每场限 3 次。"
        },
        rank: 53,
        atk: 3,
        hp: 4
      },
      {
        id: "stew",
        name: "stew",
        cn: "stew",
        role: "sentinel",
        team: "EDG",
        teamNow: "EDward Gaming（2026.8 加盟首发）",
        teamColor: "#d92d4f",
        tier: 1,
        img: "assets/players/stew.png",
        tagline: "上海冠军赛顶替登场 · EDG 2027 首发",
        poseNote: "EDG 黑红队服官方赛前摆拍透明抠图原图",
        sourceUrl: "https://www.vlr.gg/player/58152",
        skill: {
          key: "stew",
          family: "sentinelFaint",
          name: "临危残局",
          triggerLabel: "阵亡触发",
          vals: [
            4,
            8,
            14
          ],
          vals2: [
            1,
            2,
            3
          ],
          desc: [
            "<b>阵亡时</b>：对敌方前排 2 人造成 <b>4</b> 点伤害并使其眩晕 <b>1</b> 秒。",
            "<b>阵亡时</b>：对敌方前排 2 人造成 <b>8</b> 点伤害并使其眩晕 <b>2</b> 秒。",
            "<b>阵亡时</b>：对敌方前排 2 人造成 <b>14</b> 点伤害并使其眩晕 <b>3</b> 秒。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "EDG2027"
        ],
        evidence: "2026 夏加盟 EDG，上海冠军赛顶替 Jieni7 登场，2027 继续首发",
        starPerk: "2★：反击附带 3 点护盾；3★：阵亡时对敌方前排再反打",
        combo: {
          type: "counter",
          name: "受伤反击",
          vals: [
            3,
            5,
            8
          ],
          text: "受伤时：对攻击者造成 3 点反击伤害；场上每有一名同现实羁绊队友额外 +15% 伤害。"
        },
        rank: 54,
        atk: 3,
        hp: 4
      },
      {
        id: "s1mon",
        name: "S1Mon",
        cn: "勋哥 / 谢孟勋",
        role: "initiator",
        tier: 1,
        team: "EDG",
        teamNow: "AQ（现役核心/指挥，前 EDG 冠军）",
        teamColor: "#d92d4f",
        atk: 3,
        hp: 4,
        interval: 1.05,
        img: "assets/players/s1mon.png",
        tagline: "AQ 勋哥 · 2024 冠军道具位",
        poseNote: "EDward Gaming 经典队服官方赛前摆拍抠图原图（现效力 AQ 任核心指挥，VLR 官方定妆照）",
        sourceUrl: "https://www.vlr.gg/player/13768/s1mon",
        skill: {
          key: "s1mon",
          triggerLabel: "冠军道具协同",
          vals: [
            3,
            6,
            12
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "开场给我方全体 <b>+3</b> 攻与 <b>4</b> 护盾，并标记敌方前排 2 人（受伤 +25%）；若队中有 ZmjjKK，两人再各 <b>+3</b> 攻。",
            "开场给我方全体 <b>+6</b> 攻与 <b>8</b> 护盾，并标记敌方前排 2 人（受伤 +25%）；若队中有 ZmjjKK，两人再各 <b>+6</b> 攻。",
            "开场给我方全体 <b>+12</b> 攻与 <b>16</b> 护盾，并标记敌方前排 2 人（受伤 +25%）；若队中有 ZmjjKK，两人再各 <b>+12</b> 攻。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "EDG2024",
          "KANGXUN"
        ],
        evidence: "2024 EDG 首冠功勋；2026 效力 AQ 全国大赛，2027 随 AQ 客座重返 VCT CN",
        starPerk: "2★：给康康的道具支援翻倍；3★：自身受伤时替康康挡下 2 点伤害",
        combo: {
          type: "bondSupply",
          name: "康勋递枪",
          vals: [
            2,
            4,
            7
          ],
          text: "自身或康勋组队友受伤时：向 ZmjjKK 递枪，使其本场攻击 +2 并获得护盾；自身受伤减免 2 点。"
        },
        rank: 55
      },
      {
        id: "mindfreak",
        name: "Mindfreak",
        cn: "mf",
        role: "controller",
        tier: 1,
        team: "PRX",
        teamNow: "自由身（原 PRX，2026 曾效力 WBG）",
        teamColor: "#e040fb",
        atk: 2,
        hp: 3,
        interval: 1.05,
        img: "assets/players/mindfreak.png",
        tagline: "原 PRX 烟王 · 也来华打过 WBG",
        poseNote: "Paper Rex 队服媒体日赛前抱臂摆拍原图（原 PRX 主力烟位，2026 年曾加盟 WBG）",
        sourceUrl: "https://www.vlr.gg/player/9800/Mindfreak",
        skill: {
          key: "mindfreak",
          triggerLabel: "攻击削攻",
          vals: [
            2,
            4,
            8
          ],
          desc: [
            "每次攻击命中削弱目标本场 <b>2 点攻击</b>（最低降至 1，可无限叠加）。",
            "每次攻击命中削弱目标本场 <b>4 点攻击</b>（最低降至 1，可无限叠加）。",
            "每次攻击命中削弱目标本场 <b>8 点攻击</b>（最低降至 1，可无限叠加）。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "PRX_OLD"
        ],
        evidence: "2026 4-7 月效力 WBG 全国大赛后离队；原 PRX 烟王",
        starPerk: "2★：侵蚀攻击者并给自己补盾；3★：侵蚀数值翻倍",
        combo: {
          type: "steal",
          name: "受击夺取",
          vals: [
            2,
            4,
            7
          ],
          text: "受伤时：从攻击者身上夺取 2 点攻击力转移给自己，并降低其攻击。"
        },
        rank: 56
      },
      {
        id: "yoyo",
        name: "Yoyo",
        cn: "徐佑翔",
        role: "initiator",
        tier: 1,
        team: "WBG",
        teamNow: "WBG（现役先锋/信息位）",
        teamColor: "#f43f5e",
        atk: 2,
        hp: 3,
        interval: 1.08,
        img: "assets/players/yoyo.png",
        tagline: "信息掩护 · 前排推进",
        poseNote: "VLR 官方媒体日赛前摆拍透明抠图原图（曾效力 TYLOO，现效力 WBG 信息位）",
        sourceUrl: "https://www.vlr.gg/player/11843/yoyo",
        skill: {
          key: "yoyo",
          triggerLabel: "信息掩护",
          vals: [
            2,
            4,
            8
          ],
          vals2: [
            3,
            6,
            12
          ],
          desc: [
            "开场给我方最前排的 2 名其他队友 <b>+2</b> 攻与 <b>3</b> 护盾（若无队友则给自己）。",
            "开场给我方最前排的 2 名其他队友 <b>+4</b> 攻与 <b>6</b> 护盾（若无队友则给自己）。",
            "开场给我方最前排的 2 名其他队友 <b>+8</b> 攻与 <b>12</b> 护盾（若无队友则给自己）。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "WBG2027",
          "TYLOO2026"
        ],
        evidence: "WBG 信息位，2025 TYLOO 替补，无 VCT CN TOP20 数据",
        starPerk: "2★：补盾覆盖两名队友；3★：补盾时额外 +2 攻",
        combo: {
          type: "allyHurtShield",
          name: "补位护盾",
          vals: [
            3,
            6,
            11
          ],
          text: "友方受伤时：立即为受伤队友补 3 点护盾；共享现实羁绊时额外再补 +2 攻。"
        },
        rank: 57
      },
      {
        id: "heybay",
        name: "heybay",
        cn: "何洵熙",
        role: "sentinel",
        tier: 1,
        team: "WBG",
        teamNow: "WBG（大名单选手，哨/烟摇摆）",
        teamColor: "#f43f5e",
        atk: 2,
        hp: 3,
        interval: 1.08,
        img: "assets/players/heybay.png",
        tagline: "TE 老班底 · 老哨位布防",
        poseNote: "TE（TRACE）队服官方媒体日赛前摆拍原图（现列入 WBG 大名单）",
        sourceUrl: "https://www.vlr.gg/player/4712/heybay",
        skill: {
          key: "heybay",
          triggerLabel: "开局盾 + 阵亡反击",
          vals: [
            4,
            8,
            16
          ],
          vals2: [
            4,
            8,
            16
          ],
          desc: [
            "开场自身获得 <b>4</b> 护盾；<b>阵亡时</b>触发绊线反击，对敌方最前排 2 人造成 <b>4</b> 伤害。",
            "开场自身获得 <b>8</b> 护盾；<b>阵亡时</b>触发绊线反击，对敌方最前排 2 人造成 <b>8</b> 伤害。",
            "开场自身获得 <b>16</b> 护盾；<b>阵亡时</b>触发绊线反击，对敌方最前排 2 人造成 <b>16</b> 伤害。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "WBG2027"
        ],
        evidence: "2026 7 月加盟 WBG，此前 NOVA/TE 体系，未入 CN TOP20",
        starPerk: "2★：传导后手绊线伤害 2 点；3★：阵亡反击波及敌方全体",
        combo: {
          type: "reducePass",
          name: "减伤传导",
          vals: [
            1,
            2,
            3
          ],
          text: "受伤时：减轻本次所受伤害 1，并把 1 点伤害传导给身后一名队友，触发其后手技能（星坠式受击连锁）。"
        },
        rank: 58
      },
      {
        id: "satoshi",
        name: "Satoshi",
        cn: "费郅贤",
        role: "duelist",
        tier: 1,
        team: "WBG",
        teamNow: "WBG（现役决斗/副指挥）",
        teamColor: "#f43f5e",
        atk: 2,
        hp: 3,
        interval: 1.05,
        img: "assets/players/satoshi.png",
        tagline: "决斗兼副指挥 · 带动突破",
        poseNote: "VLR 官方媒体日赛前摆拍透明抠图原图（现效力 WBG）",
        sourceUrl: "https://www.vlr.gg/player/46532/satoshi",
        skill: {
          key: "satoshi",
          triggerLabel: "突破带动",
          vals: [
            2,
            4,
            8
          ],
          desc: [
            "开场给自身与紧邻身后 1 名队友本场攻击 <b>+2</b>。",
            "开场给自身与紧邻身后 1 名队友本场攻击 <b>+4</b>。",
            "开场给自身与紧邻身后 1 名队友本场攻击 <b>+8</b>。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "WBG2027"
        ],
        evidence: "WBG 决斗位，2027 预计替补；原狼队/RA 选手",
        starPerk: "2★：突破带动覆盖两名队友；3★：自身攻击 +2",
        combo: {
          type: "allyHurtBuff",
          name: "队友协攻",
          vals: [
            2,
            4,
            7
          ],
          text: "友方受伤时：为受伤队友提供 +2 攻与护盾；与受伤者共享现实羁绊时效果 ×1.35。"
        },
        rank: 59
      },
      {
        id: "razziss",
        name: "Razziss",
        cn: "WBG 外援",
        role: "duelist",
        tier: 1,
        team: "WBG",
        teamNow: "WBG（现役外援决斗）",
        teamColor: "#f43f5e",
        atk: 2,
        hp: 3,
        interval: 0.98,
        img: "assets/players/razziss.png",
        tagline: "WBG 新援 · 快枪突破",
        poseNote: "VLR 官方媒体日定妆抠图原图（立绘为早期定妆队服，现效力 WBG）",
        sourceUrl: "https://www.vlr.gg/player/22291/razziss",
        skill: {
          key: "razziss",
          triggerLabel: "攻击叠攻",
          vals: [
            1,
            2,
            4
          ],
          desc: [
            "每次攻击后本场攻击 <b>+1</b>（低费叠攻基石，可无限叠加）。",
            "每次攻击后本场攻击 <b>+2</b>（低费叠攻基石，可无限叠加）。",
            "每次攻击后本场攻击 <b>+4</b>（低费叠攻基石，可无限叠加）。"
          ]
        },
        gradeName: "六等",
        gradeTag: "E",
        gradePower: 0.55,
        bonds: [
          "WBG2027"
        ],
        evidence: "EMEA/独联体次级联赛出身，2027 WBG 外援续约，未入任何 TOP 榜",
        starPerk: "2★：受伤叠攻 +2；3★：攻速额外 +15%",
        combo: {
          type: "hurtAtk",
          name: "受击叠攻",
          vals: [
            1,
            2,
            4
          ],
          text: "受伤时：以下犯上，本场攻击 +1（同羁绊队友受伤时也会同步叠攻）。"
        },
        rank: 60
      }
    ],
    GRADE_POWER: {
      "1": 0.55,
      "2": 0.7,
      "3": 0.85,
      "4": 1,
      "5": 1.2,
      "6": 1.45
    },
    GRADE_LABELS: {
      "1": "六等",
      "2": "五等",
      "3": "四等",
      "4": "三等",
      "5": "二等",
      "6": "一等"
    },
    GRADE_TAGS: {
      "1": "E",
      "2": "D",
      "3": "C",
      "4": "B",
      "5": "A",
      "6": "S"
    },
    BONDS: {
      EDG2024: {
        name: "EDG 2024 冠军五人",
        members: [
          "zmjjkk",
          "smoggy",
          "nobody",
          "chichoo",
          "s1mon"
        ],
        desc: "首尔首冠原班人马：2027 分散到 XLG/BLG/TE/AQ，受击时互相递锅、补枪、兜底。"
      },
      EDG2027: {
        name: "EDG 2027 新班底",
        members: [
          "jieni7",
          "stew",
          "yosemite"
        ],
        desc: "EDG 重建后的老带新组合，补位护盾与残局反击互相接力。"
      },
      NS_SANTIAGO: {
        name: "NS 圣地亚哥冠军组",
        members: [
          "dambi",
          "xross",
          "izu"
        ],
        desc: "2026 Masters Santiago 全胜夺冠班底，Dambi / Xross / iZu 三核联动。"
      },
      LOUD_CHAMP: {
        name: "LOUD 2026 冠军组",
        members: [
          "erde",
          "lukxo"
        ],
        desc: "2026 上海全球冠军赛冠军核心：erde FMVP + 美洲年度最佳哨卫 lukxo。"
      },
      EMEA_STARS: {
        name: "EMEA 年度最佳组",
        members: [
          "marteen",
          "sayonara",
          "trent"
        ],
        desc: "marteen（年度最佳选手）、sayonara（最佳先锋/新秀）、trent（美洲最佳先锋）跨区联动。"
      },
      KANGXUN: {
        name: "康勋 · 队内 80",
        members: [
          "zmjjkk",
          "s1mon"
        ],
        desc: "康康与 S1Mon 的经典双人节目效果与冠军搭档，S1Mon 受伤给康康发枪，康康受伤替勋哥挡伤。"
      },
      XLG2027: {
        name: "XLG 2027 银河战舰",
        members: [
          "zmjjkk",
          "happywei",
          "wsleo",
          "d4v41",
          "lysoar"
        ],
        desc: "康康 + 年度最佳控场 happywei + 年度最佳先锋 WsLeo + d4v41，加上 XLG 旧将 Lysoar。"
      },
      PRX_OLD: {
        name: "PRX 老五虎与新援",
        members: [
          "f0rsaken",
          "something",
          "jinggg",
          "d4v41",
          "mindfreak",
          "patmen",
          "invy",
          "primmie"
        ],
        desc: "Paper Rex 初代五虎与 PatMen / invy / Primmie 新老联动，进攻与受击反击连锁。"
      },
      WBG2027: {
        name: "WBG 微博全家桶",
        members: [
          "babybay",
          "lysoar",
          "erv",
          "yoyo",
          "heybay",
          "satoshi",
          "razziss"
        ],
        desc: "BABYBAY 加盟后的 WBG 大名单全员，前排减伤传导、后排反击的受击连锁阵。"
      },
      T1_2027: {
        name: "T1 国际网红班",
        members: [
          "tenz",
          "stax",
          "crashies"
        ],
        desc: "TenZ 复出与 Crashies 组成 T1 非韩双人组，搭配老队长 stax。"
      },
      M8_REUNION: {
        name: "M8 重聚",
        members: [
          "boaster",
          "alfajer"
        ],
        desc: "大B与小王从 FNC 一起转投 Gentle Mates，一个战术减伤、一个反震护盾。"
      },
      GAMBIT_OLD: {
        name: "Gambit 哨位双雄",
        members: [
          "nats",
          "chronicle"
        ],
        desc: "2021 柏林大师赛冠军 Gambit 双哨，nAts 夺攻、Chronicle 布防。"
      },
      G2_OLD: {
        name: "G2 旧搭档",
        members: [
          "valyn",
          "babybay"
        ],
        desc: "2026 G2 指挥与尚博勒老将，美洲冠军 + 上海冠军赛四强核心。"
      },
      TYLOO2026: {
        name: "TYLOO 2026 冠军组",
        members: [
          "slowly",
          "siufatbb",
          "erv",
          "yoyo",
          "splash"
        ],
        desc: "slowly 年度最佳选手 + Splash 年度最佳决斗 + SiuFatBB 年度最佳指挥，第二阶段赛段冠军班底。"
      },
      BLG2027: {
        name: "BLG 新重炮阵",
        members: [
          "whzy",
          "smoggy",
          "knight",
          "nephh"
        ],
        desc: "whzy + Smoggy + Knight + nephh 组成 BLG 2027 火力与控场骨架。"
      },
      LEV_LEGACY: {
        name: "LEV 旧时光",
        members: [
          "aspas",
          "demon1",
          "kingg"
        ],
        desc: "aspas、Demon1、KiNgg 三代 LEV 代表性枪男，同场触发决斗互锁。"
      }
    },
    COMBO_NAMES: {
      counter: "受伤反击",
      counterAoe: "炸弹跳反震",
      hurtAtk: "受击叠攻",
      hurtHaste: "高光加速",
      reducePass: "减伤传导",
      reduceAlly: "指挥减伤",
      reduceSelf: "战术减伤",
      steal: "受击夺取",
      allyHurtBuff: "队友协攻",
      allyHurtShield: "补位护盾",
      allyStrike: "友伤协击",
      bondSupply: "康勋递枪"
    },
    ROLE_SYNERGIES: {
      duelist: [
        {
          need: 2,
          text: "决斗位本场攻击 +2"
        },
        {
          need: 4,
          text: "决斗位本场攻击 +4"
        }
      ],
      controller: [
        {
          need: 2,
          text: "敌方全体开场攻击 -2"
        },
        {
          need: 4,
          text: "敌方全体开场攻击 -4"
        }
      ],
      initiator: [
        {
          need: 2,
          text: "我方全体开场攻击 +1"
        },
        {
          need: 4,
          text: "我方全体开场攻击 +2"
        }
      ],
      sentinel: [
        {
          need: 2,
          text: "我方全体生命上限 +3"
        },
        {
          need: 4,
          text: "我方全体生命上限 +5"
        }
      ]
    },
    ITEMS: [
      {
        id: "headset",
        name: "职业耳机",
        cost: 2,
        slotGear: true,
        icon: "headset",
        short: "+2 攻 +5 血 · 防首削",
        desc: "永久 <b>+2 攻 +5 生命</b>；佩戴者免疫本场<b>第一次攻击削弱</b>（隔音耳罩物理防烟）。"
      },
      {
        id: "tac_pause",
        name: "战术暂停",
        cost: 2,
        slotGear: false,
        icon: "tac",
        short: "本场 +10 攻 +14 血",
        desc: "教练上台紧急布置：<b>本场战斗</b>该选手 <b>+10 攻击、+14 生命</b>（下回合备战自动失效，可反复使用）。"
      },
      {
        id: "tech_pause",
        name: "技术暂停",
        cost: 2,
        slotGear: false,
        icon: "tech",
        short: "本场 +35% 攻速",
        desc: "排查设备、重启手感：<b>本场战斗</b>该选手攻速 <b>+35%</b>，开场额外获得 <b>8 点护盾</b>。"
      },
      {
        id: "energy",
        name: "能量饮料",
        cost: 1,
        slotGear: false,
        icon: "energy",
        short: "永久 +1 攻 +3 血",
        desc: "赞助席标配能量补给：<b>永久 +1 攻击、+3 生命</b>（不占用随身装备槽）。"
      },
      {
        id: "mouse",
        name: "职业鼠标",
        cost: 3,
        slotGear: true,
        icon: "mouse",
        short: "永久 +4 攻 · +12% 攻速",
        desc: "换上千金难买的顺手模具：<b>永久 +4 攻击</b>，并永久获得 <b>12% 攻速加成</b>。"
      },
      {
        id: "jersey",
        name: "冠军队服",
        cost: 3,
        slotGear: true,
        icon: "jersey",
        short: "永久 +12 血 · 开场盾",
        desc: "<b>永久 +12 生命</b>；此后每场战斗开场自动获得 <b>5 点护盾</b>。"
      },
      {
        id: "notebook",
        name: "战术笔记本",
        cost: 3,
        slotGear: true,
        icon: "book",
        short: "技能效果 +25% · +2 血",
        desc: "写在纸上的针对性战术：<b>永久提升 25% 技能数值效果</b>（可叠加），并 <b>+2 生命</b>。"
      },
      {
        id: "mvp",
        name: "FMVP 奖杯",
        cost: 4,
        slotGear: true,
        icon: "trophy",
        short: "永久 +6 攻 +6 血",
        minRound: 4,
        desc: "至高个人荣誉：<b>永久 +6 攻击、+6 生命</b>，气场直接拉满。"
      }
    ],
    FINISHERS: [
      {
        id: "reaver",
        name: "掠夺 · 紫晶",
        en: "REAVER VFX",
        c1: "#b469ff",
        c2: "#ff6ad5",
        dark: "#2a1245",
        motif: "dark",
        desc: "紫晶碎刃与地面裂隙，低频重击音"
      },
      {
        id: "ion",
        name: "离子 · 脉冲",
        en: "ION PULSE",
        c1: "#38f2ff",
        c2: "#e0fbff",
        dark: "#083344",
        motif: "hex",
        desc: "六边形能量环与激光准星，电浆音爆"
      },
      {
        id: "prime",
        name: "紫金 · 狂潮",
        en: "PRIME GOLD",
        c1: "#ffcf40",
        c2: "#fff4c2",
        dark: "#422006",
        motif: "chevron",
        desc: "金色折翼徽章与金属音叉余韵"
      },
      {
        id: "elder",
        name: "赤龙 · 烈焰",
        en: "DRAGON FLAME",
        c1: "#ff5733",
        c2: "#ffc145",
        dark: "#450a0a",
        motif: "flame",
        desc: "烈焰吐息、火星迸射与熔岩裂痕"
      },
      {
        id: "glitch",
        name: "全息 · 故障",
        en: "RGB GLITCH",
        c1: "#ff3cac",
        c2: "#2bf5ea",
        dark: "#2e1065",
        motif: "glitch",
        desc: "故障错位色块、扫描线与电子噪波音"
      }
    ],
    AI_PRESETS: [
      {
        name: "排位路人五排",
        tag: "天梯路人局",
        pool: null,
        bias: "random"
      },
      {
        name: "XLG 银河战舰",
        tag: "康康+happywei+WsLeo",
        pool: [
          "zmjjkk",
          "happywei",
          "wsleo",
          "d4v41",
          "alfajer"
        ],
        bias: "aggressive"
      },
      {
        name: "WBG 微博全家桶",
        tag: "BABYBAY 领衔微博新军",
        pool: [
          "babybay",
          "razziss",
          "lysoar",
          "erv",
          "yoyo",
          "heybay",
          "satoshi"
        ],
        bias: "control"
      },
      {
        name: "T1 国际网红班",
        tag: "TenZ 复出 + stax 指挥",
        pool: [
          "tenz",
          "stax",
          "crashies",
          "mako",
          "chronicle"
        ],
        bias: "aggressive"
      },
      {
        name: "BLG 新重炮阵",
        tag: "whzy + Smoggy 双核",
        pool: [
          "whzy",
          "smoggy",
          "knight",
          "alfajer",
          "satoshi"
        ],
        bias: "blg"
      },
      {
        name: "EDG 2024 冠军魂",
        tag: "康钊王球勋情怀重聚",
        pool: [
          "zmjjkk",
          "smoggy",
          "nobody",
          "chichoo",
          "s1mon"
        ],
        bias: "edg"
      },
      {
        name: "PRX 老味道 rush",
        tag: "大佛+sth+世一炸",
        pool: [
          "f0rsaken",
          "something",
          "jinggg",
          "mindfreak",
          "d4v41"
        ],
        bias: "prx"
      },
      {
        name: "LEV 冠军记忆",
        tag: "老帕与魔哥的旧时光",
        pool: [
          "aspas",
          "demon1",
          "kingg",
          "valyn",
          "nats"
        ],
        bias: "lev"
      },
      {
        name: "TYLOO 天禄冠军阵",
        tag: "slowly + 小肥",
        pool: [
          "slowly",
          "siufatbb",
          "yoyo",
          "lysoar",
          "alfajer"
        ],
        bias: "tyloo"
      },
      {
        name: "烟位铁桶阵",
        tag: "拖就硬拖",
        pool: [
          "boaster",
          "mako",
          "smoggy",
          "valyn",
          "lysoar",
          "happywei"
        ],
        bias: "turtle"
      },
      {
        name: "总决赛宿敌 BO5",
        tag: "决胜图决胜回合",
        pool: [
          "zmjjkk",
          "aspas",
          "demon1",
          "chichoo",
          "s1mon",
          "mako"
        ],
        bias: "finals"
      },
      {
        name: "NS 圣地亚哥全胜冠军",
        tag: "Dambi+Xross+iZu",
        pool: [
          "dambi",
          "xross",
          "izu",
          "patmen",
          "mako"
        ],
        bias: "aggressive"
      },
      {
        name: "LOUD 世界冠军班",
        tag: "erde FMVP + lukxo",
        pool: [
          "erde",
          "lukxo",
          "demon1",
          "kingg",
          "valyn"
        ],
        bias: "control"
      },
      {
        name: "CN 年度奖项大满贯",
        tag: "康康+slowly+happywei+Splash",
        pool: [
          "zmjjkk",
          "slowly",
          "happywei",
          "splash",
          "wsleo"
        ],
        bias: "finals"
      },
      {
        name: "EDG 新旧交汇",
        tag: "杰尼+stew+yosemite",
        pool: [
          "jieni7",
          "stew",
          "yosemite",
          "nobody",
          "chichoo"
        ],
        bias: "edg"
      },
      {
        name: "NS 圣地亚哥全胜冠军",
        tag: "Dambi+Xross+iZu",
        pool: [
          "dambi",
          "xross",
          "izu",
          "patmen",
          "mako"
        ],
        bias: "aggressive"
      },
      {
        name: "LOUD 世界冠军班",
        tag: "erde FMVP + lukxo",
        pool: [
          "erde",
          "lukxo",
          "demon1",
          "kingg",
          "valyn"
        ],
        bias: "control"
      },
      {
        name: "CN 年度奖项大满贯",
        tag: "康康+slowly+happywei+Splash",
        pool: [
          "zmjjkk",
          "slowly",
          "happywei",
          "splash",
          "wsleo"
        ],
        bias: "finals"
      },
      {
        name: "EDG 新旧交汇",
        tag: "杰尼+stew+yosemite",
        pool: [
          "jieni7",
          "stew",
          "yosemite",
          "nobody",
          "chichoo"
        ],
        bias: "edg"
      },
      {
        name: "NS 圣地亚哥全胜冠军",
        tag: "Dambi+Xross+iZu",
        pool: [
          "dambi",
          "xross",
          "izu",
          "patmen",
          "mako"
        ],
        bias: "aggressive"
      },
      {
        name: "LOUD 世界冠军班",
        tag: "erde FMVP + lukxo",
        pool: [
          "erde",
          "lukxo",
          "demon1",
          "kingg",
          "valyn"
        ],
        bias: "control"
      },
      {
        name: "CN 年度奖项大满贯",
        tag: "康康+slowly+happywei+Splash",
        pool: [
          "zmjjkk",
          "slowly",
          "happywei",
          "splash",
          "wsleo"
        ],
        bias: "finals"
      },
      {
        name: "EDG 新旧交汇",
        tag: "杰尼+stew+yosemite",
        pool: [
          "jieni7",
          "stew",
          "yosemite",
          "nobody",
          "chichoo"
        ],
        bias: "edg"
      },
      {
        name: "NS 圣地亚哥全胜冠军",
        tag: "Dambi+Xross+iZu",
        pool: [
          "dambi",
          "xross",
          "izu",
          "patmen",
          "mako"
        ],
        bias: "aggressive"
      },
      {
        name: "LOUD 世界冠军班",
        tag: "erde FMVP + lukxo",
        pool: [
          "erde",
          "lukxo",
          "demon1",
          "kingg",
          "valyn"
        ],
        bias: "control"
      },
      {
        name: "CN 年度奖项大满贯",
        tag: "康康+slowly+happywei+Splash",
        pool: [
          "zmjjkk",
          "slowly",
          "happywei",
          "splash",
          "wsleo"
        ],
        bias: "finals"
      },
      {
        name: "EDG 新旧交汇",
        tag: "杰尼+stew+yosemite",
        pool: [
          "jieni7",
          "stew",
          "yosemite",
          "nobody",
          "chichoo"
        ],
        bias: "edg"
      }
    ],
    AI_TEAMS: [
      "VCT 青训一队",
      "隐士修所老六",
      "源工重镇极速队",
      "霓虹町枪男团",
      "亚海悬城控图组",
      "深海明珠烟中恶鬼",
      "日落之城快攻队",
      "森寒冬港防线",
      "莲华古城 A 大一波",
      "幽邃地窟先遣队"
    ],
    TEAM_MAX: 5,
    BENCH_MAX: 5,
    SHOP_SIZE: 5,
    ITEM_SHOP_SIZE: 2,
    getPlayer: id => window.VCT_DATA.PLAYERS.find(p => p.id === id),
    getItem: id => window.VCT_DATA.ITEMS.find(i => i.id === id),
    getFinisher: id => window.VCT_DATA.FINISHERS.find(f => f.id === id) || window.VCT_DATA.FINISHERS[0],
    skillDesc: (player, level) => player.skill.desc[Math.max(0, Math.min(2, level - 1))],
    comboDesc: (player, star) => player.combo.text.replace(/\{v\}/g, String(player.combo.vals[Math.max(0, Math.min(2, (star || 0) === 3 ? 2 : ((star || 0) === 2 ? 1 : 0)))])).replace(/\{r\}/g, String(Math.max(1, Math.round(((player.combo.type === "reducePass" ? 2 : 3)) * (window.VCT_DATA.GRADE_POWER[player.tier] || 1)))))
  };
  // 规范化兜底：确保 60 名选手均具备合法攻击间隔（避免 NaN 导致不开火）
  window.VCT_DATA.PLAYERS.forEach(function (p) {
    if (!p.interval || !isFinite(p.interval) || p.interval <= 0) {
      p.interval = { duelist: 0.84, controller: 1.06, initiator: 0.98, sentinel: 1.08 }[p.role] || 1.0;
    }
  });
})();
