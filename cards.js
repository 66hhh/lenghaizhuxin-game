"use strict";

const roleRules = {
  planner: "每年首个公共空间或交通项目，建设费用－1。",
  engineer: "每年首个能源或基础设施项目落地后，系统韧性＋1。",
  port: "该玩家参与支持港口项目时，所需支持数－1。",
  budget: "每年首次未享受规划师减免的项目，费用－1。"
};

const roles = [
  { id: "planner", code: "PL", name: "城市空间规划师", note: roleRules.planner },
  { id: "engineer", code: "EN", name: "能源与水务工程师", note: roleRules.engineer },
  { id: "port", code: "PO", name: "港口运营负责人", note: roleRules.port },
  { id: "budget", code: "CB", name: "气候预算官", note: roleRules.budget }
];

const projects = [
  { id:"blue-green", title:"蓝绿滨水空间", city:"哥本哈根", code:"CPH · SHORE · 01", cat:"公共空间", tone:"public", cost:3, actions:2, effect:{emissions:-1,resilience:2,support:1}, text:"让滨水空间同时承担公共活动与暴雨调蓄。", tags:["海岸线","韧性"] },
  { id:"walkway", title:"步行岸线连通", city:"哥本哈根", code:"CPH · SHORE · 02", cat:"公共空间", tone:"public", cost:2, actions:2, effect:{emissions:-1,support:2}, text:"用连续步行网络把城市生活重新引向海岸。", tags:["海岸线","慢行"] },
  { id:"floodscape", title:"城市防洪景观", city:"哥本哈根", code:"CPH · SHORE · 03", cat:"基础设施", tone:"public", cost:3, actions:2, effect:{resilience:3}, synergy:"blue-green", synergyText:"若先建蓝绿滨水空间，公众支持再加 1", text:"把极端降雨防护嵌入日常城市景观。", tags:["防洪","适应"] },
  { id:"arc", title:"残余垃圾能源回收", city:"哥本哈根", code:"CPH · ENERGY · 04", cat:"能源", tone:"energy", cost:3, actions:2, effect:{emissions:-1,resilience:1}, synergy:"district-heat", synergyText:"若先建区域供热网络，排放再减 1", text:"回收残余垃圾中的能量，但必须警惕对焚烧能力的路径依赖。", tags:["ARC","循环"] },
  { id:"district-heat", title:"区域供热网络", city:"哥本哈根", code:"CPH · ENERGY · 05", cat:"能源", tone:"energy", cost:4, actions:3, effect:{emissions:-2,resilience:1}, synergy:"arc", synergyText:"若先建残余垃圾能源回收，韧性再加 1", text:"把分散余热组织成覆盖城市的系统能力。", tags:["HOFOR","供热"] },
  { id:"water-monitor", title:"智慧供水监测", city:"哥本哈根", code:"CPH · WATER · 06", cat:"基础设施", tone:"energy", cost:2, actions:2, effect:{resilience:2}, text:"用实时监测减少漏损，并提前发现系统风险。", tags:["HOFOR","水务"] },
  { id:"bike", title:"自行车主干网络", city:"哥本哈根", code:"CPH · STREET · 07", cat:"交通", tone:"public", cost:2, actions:2, effect:{emissions:-2,support:1}, text:"让低碳交通成为日常便利，而不是额外牺牲。", tags:["街道","出行"] },
  { id:"harbor-bus", title:"电动港口巴士", city:"哥本哈根", code:"CPH · STREET · 08", cat:"交通", tone:"port", cost:3, actions:2, effect:{emissions:-2,support:1}, prerequisite:"grid", penalty:{resilience:-1}, text:"连接两岸公共空间，但新增电力需求必须被系统接住。", tags:["水上交通","电动化"] },
  { id:"slow-street", title:"社区慢行街区", city:"哥本哈根", code:"CPH · STREET · 09", cat:"公共空间", tone:"public", cost:2, actions:2, effect:{emissions:-1,support:2}, text:"以街道尺度改善步行体验与邻里交往。", tags:["街道","社区"] },
  { id:"climate-budget", title:"年度气候预算", city:"奥斯陆", code:"OSL · GOVERN · 10", cat:"治理", tone:"governance", cost:3, actions:2, effect:{support:1}, special:"audit", text:"把减排责任写入年度财政过程；从下一年起，每年额外获得 1 点预算。", tags:["CONCITO","治理"] },
  { id:"dashboard", title:"城市排放信息平台", city:"奥斯陆", code:"OSL · GOVERN · 11", cat:"治理", tone:"governance", cost:1, actions:2, effect:{support:1}, special:"insight", text:"公开进度、暴露缺口，让下一步决策有迹可循。", tags:["透明度","数据"] },
  { id:"hearing", title:"公众参与听证", city:"奥斯陆", code:"OSL · GOVERN · 12", cat:"治理", tone:"governance", cost:2, actions:2, effect:{support:2}, text:"让转型成本与收益在方案落地前得到讨论。", tags:["协商","公平"] },
  { id:"shore-power", title:"港口岸电系统", city:"奥斯陆", code:"OSL · PORT · 13", cat:"港口", tone:"port", cost:4, actions:3, effect:{emissions:-3}, prerequisite:"grid", penalty:{resilience:-2}, text:"船舶靠港时关闭辅机，但岸上电力系统必须先做好准备。", tags:["奥斯陆港","岸电"] },
  { id:"grid", title:"电网容量升级", city:"奥斯陆", code:"OSL · GRID · 14", cat:"基础设施", tone:"port", cost:3, actions:3, effect:{resilience:2}, text:"为岸电、电动交通与新设施留出可靠容量。", tags:["电网","配套"] },
  { id:"green-logistics", title:"绿色物流走廊", city:"奥斯陆", code:"OSL · PORT · 15", cat:"港口", tone:"port", cost:3, actions:2, effect:{emissions:-2,resilience:1}, text:"把港内设备、道路运输和仓储协同纳入转型。", tags:["物流","协同"] },
  { id:"co2-chain", title:"CO₂运输链试点", city:"奥斯陆", code:"OSL · PORT · 16", cat:"港口", tone:"port", cost:4, actions:3, effect:{emissions:-2,resilience:1}, prerequisite:"green-logistics", penalty:{support:-1}, text:"连接捕集、运输与封存环节，检验新型基础设施链条。", tags:["港口","试点"] },
  { id:"campus-energy", title:"校园能源监测", city:"带回校园", code:"THU · CAMPUS · 17", cat:"校园", tone:"campus", cost:2, actions:2, effect:{emissions:-1,support:1}, special:"campus", text:"把系统观念带回校园，从可见数据开始行动。", tags:["校园","监测"] },
  { id:"campus-network", title:"校园低碳行动网络", city:"带回校园", code:"THU · CAMPUS · 18", cat:"校园", tone:"campus", cost:2, actions:2, effect:{support:2,resilience:1}, text:"让技术方案、学生参与和制度安排形成长期协作。", tags:["校园","共建"] }
];

const events = [
  { id:"rain", title:"极端降雨", text:"短时强降雨逼近城市滨水区。", effectText:"立刻拨款加固，还是承受洪水带来的损失？", choice:[
    { label:"紧急加固", detail:"预算 −2，韧性 ＋1", effect:{budget:-2,resilience:1} },
    { label:"承担损失", detail:"韧性 −1，公众支持 −1", effect:{resilience:-1,support:-1} }
  ]},
  { id:"energy-price", title:"能源价格上涨", text:"进口能源价格快速波动，城市运行成本承压。", effectText:"区域供热系统可以缓冲冲击。", conditional:{project:"district-heat", success:{budget:1}, failure:{budget:-2}}, resultText:"区域供热降低了购能支出。", failureText:"尚未接入区域供热，城市需补贴能源账单。" },
  { id:"construction", title:"施工扰民争议", text:"多项基础设施同时开工，居民对噪声和绕行表达不满。", effectText:"支付沟通费用，还是按原计划施工？", choice:[
    { label:"增加沟通", detail:"预算 −1，公众支持 ＋1", effect:{budget:-1,support:1} },
    { label:"维持工期", detail:"公众支持 −1", effect:{support:-1} }
  ]},
  { id:"cruise", title:"邮轮旺季", text:"港口迎来客流与收入，也迎来靠港排放。", effectText:"岸电将改变这笔收益的代价。", conditional:{project:"shore-power", success:{budget:2}, failure:{budget:2,emissions:1}}, resultText:"邮轮接上岸电，港口增收，排放没有上升。", failureText:"港口增收，但邮轮靠港后仍在燃烧燃油。" },
  { id:"sorting", title:"垃圾分类率提升", text:"源头分类改善，进入焚烧系统的残余垃圾减少。", effectText:"循环体系进步，也要求能源设施调整运行逻辑。", conditional:{project:"arc", success:{support:1,budget:-1}, failure:{support:1}}, resultText:"居民支持垃圾分类，焚烧厂需要拨款调整运行。", failureText:"居民支持垃圾分类，城市无需改造焚烧设施。" },
  { id:"grid-peak", title:"港口用电高峰", text:"岸电、车辆与仓储设备同时提高用电需求。", effectText:"若已完成电网容量升级，系统韧性＋1；若尚未完成，系统韧性－1。", conditional:{project:"grid", success:{resilience:1}, failure:{resilience:-1}}, resultText:"已完成电网容量升级，系统韧性＋1。", failureText:"尚未完成电网容量升级，系统韧性－1。" },
  { id:"budget-cut", title:"财政预算削减", text:"经济放缓，年度可用资金减少。", effectText:"守住重点项目，还是推迟维护？", choice:[
    { label:"集中重点", detail:"预算 −1，公众支持 −1", effect:{budget:-1,support:-1} },
    { label:"延后维护", detail:"预算不变，韧性 −1", effect:{resilience:-1} }
  ]},
  { id:"civic", title:"青年气候倡议", text:"学生与社区联合要求城市公开转型进展。", effectText:"市民希望在城市排放信息平台上看到数据。", conditional:{project:"dashboard", success:{support:2}, failure:{support:-1}}, resultText:"市民能查到排放数据，赢得更多人支持。", failureText:"排放数据尚未公开，市民对进度产生质疑。" },
  { id:"cold", title:"冬季寒潮", text:"连续低温考验供热与电力保障。", effectText:"能源系统联动比单项设施更重要。", conditional:{project:"district-heat", success:{resilience:1}, failure:{resilience:-2}}, resultText:"区域供热网络稳定运行，城市经受住了寒潮。", failureText:"缺少区域供热，寒潮让供电系统不堪重负。" },
  { id:"target", title:"减排目标提前", text:"议会要求将关键节点提前一个年度。", effectText:"立即承诺会提高信心，但也压缩财政空间。", choice:[
    { label:"接受提前", detail:"公众支持 ＋2，预算 −2", effect:{support:2,budget:-2} },
    { label:"坚持节奏", detail:"公众支持 −1，韧性 ＋1", effect:{support:-1,resilience:1} }
  ]}
];

// Rules always read the original card definitions. Only the display fields vary by language.
const categoryEN = {
  "公共空间": "Public space", "基础设施": "Infrastructure", "能源": "Energy",
  "交通": "Transport", "治理": "Governance", "港口": "Port", "校园": "Campus",
  "哥本哈根": "Copenhagen", "奥斯陆": "Oslo", "带回校园": "Back on campus"
};

const cardEN = {
  planner: {
    name: "City Planner",
    note: "Each year, the first public space or transport project costs 1 less."
  },
  engineer: {
    name: "Energy & Water Engineer",
    note: "Each year, the first energy or infrastructure project adds 1 extra resilience."
  },
  port: {
    name: "Port Manager",
    note: "Port projects you back need one fewer backer."
  },
  budget: {
    name: "Climate Budget Officer",
    note: "Each year, the first project without a planner discount costs 1 less."
  },

  "blue-green": {
    title: "Blue-Green Waterfront",
    text: "Turn the waterfront into a park that holds rainwater during storms.",
    tags: ["Coast", "Resilience"]
  },
  walkway: {
    title: "Waterfront Promenade",
    text: "Link paths along the shore so residents can walk the length of the harbor.",
    tags: ["Coast", "Walking"]
  },
  floodscape: {
    title: "Floodable Parks",
    text: "Let low-lying parks take in stormwater before it reaches the streets.",
    tags: ["Floods", "Adaptation"],
    synergyText: "With Blue-Green Waterfront: +1 public support"
  },
  arc: {
    title: "Waste-to-Energy Plant",
    text: "Recover heat from leftover waste. What happens as the city throws less away?",
    tags: ["ARC", "Reuse"],
    synergyText: "With District Heating: −1 extra emissions"
  },
  "district-heat": {
    title: "District Heating",
    text: "Pipe surplus heat from local facilities to homes across the city.",
    tags: ["HOFOR", "Heating"],
    synergyText: "With Waste-to-Energy Plant: +1 extra resilience"
  },
  "water-monitor": {
    title: "Smart Water Meters",
    text: "Spot leaks in real time and repair weak points before pipes fail.",
    tags: ["HOFOR", "Water"]
  },
  bike: {
    title: "Cycle Highways",
    text: "Connect neighborhoods with bike routes fast enough for the daily commute.",
    tags: ["Streets", "Cycling"]
  },
  "harbor-bus": {
    title: "Electric Harbor Bus",
    text: "Link both shores by electric ferry. Charging the fleet adds load to the grid.",
    tags: ["Ferries", "Electric"]
  },
  "slow-street": {
    title: "Slow Streets",
    text: "Calm traffic so neighbors have space to walk and meet.",
    tags: ["Streets", "Community"]
  },
  "climate-budget": {
    title: "Annual Climate Budget",
    text: "Tie spending to climate goals. Gain +1 budget each year from next year.",
    tags: ["CONCITO", "Governance"]
  },
  dashboard: {
    title: "Emissions Dashboard",
    text: "Publish citywide emissions data so residents can track progress.",
    tags: ["Open data", "Trust"]
  },
  hearing: {
    title: "Public Hearings",
    text: "Give residents a say in who pays for projects and who benefits.",
    tags: ["Dialogue", "Equity"]
  },
  "shore-power": {
    title: "Shore Power",
    text: "Let ships switch off their engines at berth. The grid must cover the load.",
    tags: ["Port of Oslo", "Power"]
  },
  grid: {
    title: "Grid Upgrade",
    text: "Expand grid capacity for shore power, electric transport and new facilities.",
    tags: ["Grid", "Capacity"]
  },
  "green-logistics": {
    title: "Green Freight Corridor",
    text: "Coordinate cranes, trucks and warehouses to cut fuel use across the port.",
    tags: ["Freight", "Logistics"]
  },
  "co2-chain": {
    title: "CO₂ Transport Pilot",
    text: "Test a route that carries captured carbon from the port to permanent storage.",
    tags: ["Port", "Pilot"]
  },
  "campus-energy": {
    title: "Campus Energy Monitor",
    text: "Show students where campus buildings use the most energy.",
    tags: ["Campus", "Meters"]
  },
  "campus-network": {
    title: "Campus Climate Network",
    text: "Bring students and campus staff together to sustain local climate projects.",
    tags: ["Campus", "Partnership"]
  },

  rain: {
    title: "Cloudburst",
    text: "A band of intense rain is moving toward the waterfront.",
    effectText: "Pay for emergency defenses or weather the damage?",
    choice: [
      { label: "Reinforce the shore", detail: "Budget −2, resilience +1" },
      { label: "Accept the damage", detail: "Resilience −1, public support −1" }
    ]
  },
  "energy-price": {
    title: "Energy Price Spike",
    text: "Rising import prices are straining the city’s energy budget.",
    effectText: "District Heating softens the shock.",
    resultText: "District heating cuts the city’s energy bill.",
    failureText: "Without district heating, the city has to subsidize energy bills."
  },
  construction: {
    title: "Roadwork Dispute",
    text: "Noise and detours at several building sites have angered residents.",
    effectText: "Fund a public outreach effort or stick to the schedule?",
    choice: [
      { label: "Meet with residents", detail: "Budget −1, public support +1" },
      { label: "Stay on schedule", detail: "Public support −1" }
    ]
  },
  cruise: {
    title: "Cruise Season",
    text: "More cruise ships mean more visitors and more exhaust at the docks.",
    effectText: "Shore Power can keep those engines off.",
    resultText: "Ships plug in at berth. Port revenue rises without extra emissions.",
    failureText: "Port revenue rises, but ships keep burning fuel at berth."
  },
  sorting: {
    title: "Better Waste Sorting",
    text: "Households sort more waste, leaving less for incineration.",
    effectText: "The waste-to-energy plant may need to adjust.",
    resultText: "Residents welcome the change. Adapting the plant costs money.",
    failureText: "Residents welcome the change. There’s no plant to retrofit."
  },
  "grid-peak": {
    title: "Port Power Surge",
    text: "Ships, electric vehicles and warehouses all draw power at once.",
    effectText: "With Grid Upgrade: +1 resilience. Without it: −1 resilience.",
    resultText: "The upgraded grid handles the peak. Resilience +1.",
    failureText: "The grid struggles to meet demand. Resilience −1."
  },
  "budget-cut": {
    title: "Budget Cuts",
    text: "A slowing economy leaves the city with less to spend this year.",
    effectText: "Protect key projects or put off maintenance?",
    choice: [
      { label: "Protect key projects", detail: "Budget −1, public support −1" },
      { label: "Defer maintenance", detail: "Budget unchanged, resilience −1" }
    ]
  },
  civic: {
    title: "Youth Climate Campaign",
    text: "Students and neighbors want to see how much the city has cut emissions.",
    effectText: "The Emissions Dashboard can show them the figures.",
    resultText: "Residents can check the figures for themselves. Support grows.",
    failureText: "With no public data to check, residents question the city’s progress."
  },
  cold: {
    title: "Winter Cold Snap",
    text: "Days of freezing weather test heating and power supplies.",
    effectText: "District Heating can keep homes warm and ease pressure on the grid.",
    resultText: "District heating keeps homes warm through the cold snap.",
    failureText: "Without district heating, demand overwhelms the power grid."
  },
  target: {
    title: "An Earlier Deadline",
    text: "The council wants to bring a key emissions milestone forward by a year.",
    effectText: "An early pledge builds trust but leaves less money for other projects.",
    choice: [
      { label: "Commit to the new date", detail: "Public support +2, budget −2" },
      { label: "Keep the original date", detail: "Public support −1, resilience +1" }
    ]
  }
};
