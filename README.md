# 冷海筑新：北境转型

![冬日峡湾与灯塔](./assets/fjord.webp)

一款以哥本哈根与奥斯陆可持续城市实践为背景的 **3–4 人合作式气候治理网页游戏**。

玩家共同组成一座北欧港口城市的转型委员会，在五个年度中建设能源、公共空间、交通、港口和治理项目，应对预算压力，并决定是否动用石油红利来资助绿色未来。

> 五年之内，让承诺真正落地。

## 在线试玩

- **GitHub Pages：** [在线游玩 · Play now](https://66hhh.github.io/lenghaizhuxin-game/)
- **早期原型：** https://leng-hai-zhu-xin-game.hanb51587.chatgpt.site/
- **完全离线版：** 下载 [`assets/leng-hai-offline.html`](./assets/leng-hai-offline.html)，无需联网即可打开

## 游戏概览

| 项目 | 内容 |
|---|---|
| 玩家人数 | 3–4 人，同一台设备轮流操作 |
| 游戏时长 | 约 25–35 分钟 |
| 游戏周期 | 5 个转型年度 |
| 核心指标 | 账面排放、有效排放、公众支持、系统韧性、预算 |
| 深度转型 | 有效排放 ≤ 6、公众支持 ≥ 4、系统韧性 ≥ 5、悖论 ≤ 2 |
| 运行环境 | 现代桌面或移动浏览器，无需后端和数据库 |

## 游戏设置

- 点击人数旁的人像查看角色分工，对局中点击角色名称可再次查看。点击项目插图或标题查看实景和建设前后的指标。

- 界面默认跟随浏览器语言。中文环境显示简体中文，其余显示英文。右上角可随时切换，选择「自动」恢复跟随。
- 自由局随机洗牌。「邮轮靠岸」要求在第三年前建成电网升级和岸电，「寒潮之前」要求在第四年前建成区域供热和残余垃圾能源回收。两关的挑战目标都包含深度转型，独立于原有结局判定。
- 换牌和建设会揭示新牌，无法撤回。交接前可撤回当次支持、公众沟通或应急维护。年末可以返回最后一名玩家的回合，审计后支持清零。
- 浏览器本地保留一局进度和语言偏好。刷新后从首页继续，结束后可用相同牌序重玩。关闭本地存储或使用隐私模式可能无法保留记录。

## 峡湾五年

默认剧本。每年把 ×2 和 ×1 分给不同议案，第三项搁置。收益与代价一起计算，预算不够时不能通过。比如，第一年重点投入夜渡，第二年夜市的基础收入从 1 变成 2；再给夜市 ×2，收入变成 4。也可通过提前修好步行岸线触发同一效果，两种来源不叠加。

| 年度 | 年审目标 | 双倍计分 |
| --- | --- | --- |
| 融雪入海 | 预算 ≥4、有效排放 ≤12、韧性 ≥5 | 韧性 |
| 码头灯火 | 预算 ≥5、有效排放 ≤9、支持 ≥8 | 支持 |
| 用电尖峰 | 预算 ≥4、有效排放 ≤7、韧性 ≥7 | 有效排放 |
| 长夜供暖 | 预算 ≥5、支持 ≥9、韧性 ≥9 | 预算 |
| 港湾之约 | 有效排放 ≤6、支持 ≥4、韧性 ≥5、悖论 ≤2 | 四项同分 |

每个普通目标 20 分，双倍目标 40 分。年内新建至少一个项目且当年目标全达成，额外获得 20 分。第二年起港区每年扩张，账面排放增加 2。计分取审计后数值，未满分可继续争取后续目标。

五年内建成至少 5 项、累计 360 分并达成深度转型即挑战成功。440 分为金奖，500 分为完美结局。点击顶部年度目标可查阅五年计分册。

## 仪表与自由局

- 五条刻度线显示当前值和上限。浅绿色区间表示达标范围，深色竖线标出目标。自由局预算不设通关门槛。有效排放上限为 25，包含账面排放最多 20 和悖论最多 5。
- 在事件选项、红利、项目和快捷行动上悬停或用键盘聚焦，即可预览变化。手机上点项目图或标题可查看变化。
- 新自由局有三封随机来信。按期达成有奖励，未达成在审计时扣 1 预算。另两年的资金阶段可以选择一次成败各半的冒险，直接决定是否接受红利即可跳过。
- 同局重玩保留随机结果，重新开局才会重抽。此前的存档和两个固定剧本保持原规则。

## 核心机制

每年依次完成五个阶段：

1. **城市事件**：应对极端降雨、能源价格、港口用电高峰等现实压力。
2. **资金选择**：决定是否接受收益递减的石油红利，同时承担转型悖论。
3. **轮流行动**：玩家使用行动点支持项目、沟通公众、维护系统或刷新市场。
4. **合作落地**：项目获得足够支持后，团队支付预算完成建设。
5. **年度审计**：检查城市指标，并进入下一年度。

四类角色分别关注城市空间、能源水务、港口运营与气候预算。项目之间存在前置条件和协同效应，单项减排并不足以保证城市成功转型。

## 设计主题

游戏将哥本哈根与奥斯陆的城市实践转化为可讨论的公共决策：

- 滨水公共空间如何同时承担日常生活与极端天气适应；
- 区域供热、能源回收和电网扩容如何形成系统能力；
- 港口岸电、电动交通与绿色物流如何避免基础设施错配；
- 气候预算、公开数据和公众参与如何提升治理可信度；
- 当绿色投入依赖化石能源收益时，城市应如何面对转型悖论。

游戏中的城市、项目与数值用于教育和讨论，不代表哥本哈根、奥斯陆或相关机构的官方立场。

## 本地运行与部署

直接下载仓库并打开根目录下的 `index.html` 即可游玩。完整部署说明见 [`部署说明.md`](./部署说明.md)。

项目为纯静态站点，由以下内容组成：

```text
index.html                页面结构
styles.css               页面样式
cards.js                 中英文卡牌数据
engine.js                回合规则、预览与结算
game.js                  界面、语言与本地进度
guide.js / guide.css     教学、规则和实体卡
sw.js                    离线缓存
manifest.webmanifest     Web App 配置
assets/                  图片、图标、二维码工具与单文件离线版
```

## 反馈

欢迎通过 GitHub Issues 提交：

- 数值平衡与结局体验；
- 规则表述或按钮状态问题；
- 手机端显示和无障碍问题；
- 适合课堂、工作坊或公共讨论的使用建议。

提交试玩反馈时，建议注明玩家人数、最终结局、有效排放、公众支持、系统韧性、悖论数量及最关键的一次决策。

## 权利与使用说明

源代码、文字、视觉素材目前公开用于项目展示、试玩与反馈收集，尚未附加开放源代码许可证。除法律允许的情形外，公开可见不等于授权复制、改编、再发布或商业使用。详见 [`RIGHTS_AND_ATTRIBUTION.md`](./RIGHTS_AND_ATTRIBUTION.md)。

---

## English Summary

**Cold Seas, New Cities: Nordic Transition** is a cooperative climate-governance browser game for 3–4 players. Across five years, players balance emissions, public support, infrastructure resilience and limited budgets while deciding whether oil dividends should finance a greener future.

The game is inspired by sustainable urban practices in Copenhagen and Oslo and is designed for education, workshops and public discussion. The game follows your browser language (Chinese or English). Use the language menu to override it at any time. In the default Fjord Pact, assign ×2 and ×1 to two policies each year. Their benefits and costs scale together, and past decisions change future offers. Build 5 projects, score at least 360 and meet all four final targets. Open play, Port of Call and Before the Frost remain available. Share one device, passing it after each turn.
