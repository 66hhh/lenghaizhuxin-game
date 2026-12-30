"use strict";

const roleRules = {
  planner: "每年首个公共空间或交通项目费用－1。",
  engineer: "每年首个能源或基建项目建成时，韧性＋1。",
  port: "你支持港口项目时，所需人数－1。",
  budget: "每年首个未获规划师减免的项目费用－1。"
};

const roles = [
  { id: "planner", code: "PL", name: "城市空间规划师", note: roleRules.planner },
  { id: "engineer", code: "EN", name: "能源与水务工程师", note: roleRules.engineer },
  { id: "port", code: "PO", name: "港口运营负责人", note: roleRules.port },
  { id: "budget", code: "CB", name: "气候预算官", note: roleRules.budget }
];

const projects = [
  { id:"blue-green", title:"蓝绿滨水空间", city:"哥本哈根", code:"CPH · SHORE · 01", cat:"公共空间", tone:"public", cost:3, actions:2, effect:{emissions:-1,resilience:2,support:1}, text:"滨水公园平日休闲，雨时蓄水。", tags:["海岸线","韧性"] },
  { id:"walkway", title:"步行岸线连通", city:"哥本哈根", code:"CPH · SHORE · 02", cat:"公共空间", tone:"public", cost:2, actions:2, effect:{emissions:-1,support:2}, text:"沿港铺步道，连通各段岸线。", tags:["海岸线","慢行"] },
  { id:"floodscape", title:"城市防洪景观", city:"哥本哈根", code:"CPH · SHORE · 03", cat:"基础设施", tone:"public", cost:3, actions:2, effect:{resilience:3}, synergy:"blue-green", synergyText:"若先建蓝绿滨水空间，公众支持再加 1", text:"让低洼公园替街道分洪。", tags:["防洪","适应"] },
  { id:"arc", title:"残余垃圾能源回收", city:"哥本哈根", code:"CPH · ENERGY · 04", cat:"能源", tone:"energy", cost:3, actions:2, effect:{emissions:-1,resilience:1}, synergy:"district-heat", synergyText:"若先建区域供热网络，排放再减 1", text:"焚烧剩余垃圾供热，垃圾减量后需调整。", tags:["ARC","循环"] },
  { id:"district-heat", title:"区域供热网络", city:"哥本哈根", code:"CPH · ENERGY · 05", cat:"能源", tone:"energy", cost:4, actions:3, effect:{emissions:-2,resilience:1}, synergy:"arc", synergyText:"若先建残余垃圾能源回收，韧性再加 1", text:"用管网把余热送进居民家。", tags:["HOFOR","供热"] },
  { id:"water-monitor", title:"智慧供水监测", city:"哥本哈根", code:"CPH · WATER · 06", cat:"基础设施", tone:"energy", cost:2, actions:2, effect:{resilience:2}, text:"实时监测管网，及早发现漏水。", tags:["HOFOR","水务"] },
  { id:"bike", title:"自行车主干网络", city:"哥本哈根", code:"CPH · STREET · 07", cat:"交通", tone:"public", cost:2, actions:2, effect:{emissions:-2,support:1}, text:"打通骑行干道，方便通勤。", tags:["街道","出行"] },
  { id:"harbor-bus", title:"电动港口巴士", city:"哥本哈根", code:"CPH · STREET · 08", cat:"交通", tone:"port", cost:3, actions:2, effect:{emissions:-2,support:1}, prerequisite:"grid", penalty:{resilience:-1}, text:"电动渡轮连接两岸，充电考验电网。", tags:["水上交通","电动化"] },
  { id:"slow-street", title:"社区慢行街区", city:"哥本哈根", code:"CPH · STREET · 09", cat:"公共空间", tone:"public", cost:2, actions:2, effect:{emissions:-1,support:2}, text:"降低车速，给步行和交谈留出空间。", tags:["街道","社区"] },
  { id:"climate-budget", title:"年度气候预算", city:"奥斯陆", code:"OSL · GOVERN · 10", cat:"治理", tone:"governance", cost:3, actions:2, effect:{support:1}, special:"audit", text:"从明年起，每年多 1 点预算。", tags:["CONCITO","治理"] },
  { id:"dashboard", title:"城市排放信息平台", city:"奥斯陆", code:"OSL · GOVERN · 11", cat:"治理", tone:"governance", cost:1, actions:2, effect:{support:1}, special:"insight", text:"公开全市排放，方便居民查进度。", tags:["透明度","数据"] },
  { id:"hearing", title:"公众参与听证", city:"奥斯陆", code:"OSL · GOVERN · 12", cat:"治理", tone:"governance", cost:2, actions:2, effect:{support:2}, text:"开工前听听居民对费用分担的意见。", tags:["协商","公平"] },
  { id:"shore-power", title:"港口岸电系统", city:"奥斯陆", code:"OSL · PORT · 13", cat:"港口", tone:"port", cost:4, actions:3, effect:{emissions:-3}, prerequisite:"grid", penalty:{resilience:-2}, text:"靠港船舶改用岸电，关闭辅机。", tags:["奥斯陆港","岸电"] },
  { id:"grid", title:"电网容量升级", city:"奥斯陆", code:"OSL · GRID · 14", cat:"基础设施", tone:"port", cost:3, actions:3, effect:{resilience:2}, text:"为岸电和电动交通预留电网容量。", tags:["电网","配套"] },
  { id:"green-logistics", title:"绿色物流走廊", city:"奥斯陆", code:"OSL · PORT · 15", cat:"港口", tone:"port", cost:3, actions:2, effect:{emissions:-2,resilience:1}, text:"协调吊机和货车作业，减少空转。", tags:["物流","协同"] },
  { id:"co2-chain", title:"CO₂运输链试点", city:"奥斯陆", code:"OSL · PORT · 16", cat:"港口", tone:"port", cost:4, actions:3, effect:{emissions:-2,resilience:1}, prerequisite:"green-logistics", penalty:{support:-1}, text:"试着把捕集的二氧化碳运到封存地。", tags:["港口","试点"] },
  { id:"campus-energy", title:"校园能源监测", city:"带回校园", code:"THU · CAMPUS · 17", cat:"校园", tone:"campus", cost:2, actions:2, effect:{emissions:-1,support:1}, special:"campus", text:"对比楼宇能耗，找出用能大户。", tags:["校园","监测"] },
  { id:"campus-network", title:"校园低碳行动网络", city:"带回校园", code:"THU · CAMPUS · 18", cat:"校园", tone:"campus", cost:2, actions:2, effect:{support:2,resilience:1}, text:"学生和后勤人员合办节能项目。", tags:["校园","共建"] }
];

const events = [
  { id:"rain", title:"极端降雨", text:"暴雨逼近滨水区。", effectText:"现在加固，还是承担损失？", choice:[
    { label:"紧急加固", detail:"预算 −2，韧性 ＋1", effect:{budget:-2,resilience:1} },
    { label:"承担损失", detail:"韧性 −1，公众支持 −1", effect:{resilience:-1,support:-1} }
  ]},
  { id:"energy-price", title:"能源价格上涨", text:"进口能源涨价，账单攀升。", effectText:"区域供热可节省购能费。", conditional:{project:"district-heat", success:{budget:1}, failure:{budget:-2}}, resultText:"供热管网省下一笔购能费。", failureText:"市政府得补贴能源账单。" },
  { id:"construction", title:"施工扰民争议", text:"多处开工，居民抱怨噪声和绕行。", effectText:"拨款协商，还是照常施工？", choice:[
    { label:"与居民协商", detail:"预算 −1，公众支持 ＋1", effect:{budget:-1,support:1} },
    { label:"维持工期", detail:"公众支持 −1", effect:{support:-1} }
  ]},
  { id:"cruise", title:"邮轮旺季", text:"邮轮涌入，港口收入增加。", effectText:"岸电能减少靠港排放。", conditional:{project:"shore-power", success:{budget:2}, failure:{budget:2,emissions:1}}, resultText:"邮轮接上岸电，排放未增加。", failureText:"邮轮靠港后仍需燃油发电。" },
  { id:"sorting", title:"垃圾分类率提升", text:"居民分类更细，待焚烧的垃圾变少了。", effectText:"焚烧厂需调整运行。", conditional:{project:"arc", success:{support:1,budget:-1}, failure:{support:1}}, resultText:"居民支持，焚烧厂需拨款改造。", failureText:"居民支持，也省去改造费。" },
  { id:"grid-peak", title:"港口用电高峰", text:"船舶、车辆和仓库同时用电。", effectText:"电网已升级，韧性＋1。未升级，韧性－1。", conditional:{project:"grid", success:{resilience:1}, failure:{resilience:-1}}, resultText:"电网扛住高峰，韧性＋1。", failureText:"电网过载，韧性－1。" },
  { id:"budget-cut", title:"财政预算削减", text:"经济放缓，今年资金缩水。", effectText:"保重点项目，还是推迟维护？", choice:[
    { label:"保重点项目", detail:"预算 −1，公众支持 −1", effect:{budget:-1,support:-1} },
    { label:"延后维护", detail:"预算不变，韧性 −1", effect:{resilience:-1} }
  ]},
  { id:"civic", title:"青年气候倡议", text:"学生和居民要求公布减排进度。", effectText:"排放平台可供市民查证。", conditional:{project:"dashboard", success:{support:2}, failure:{support:-1}}, resultText:"数据可查，更多市民支持减排。", failureText:"数据不公开，市民质疑减排进度。" },
  { id:"cold", title:"冬季寒潮", text:"持续低温，供暖用电激增。", effectText:"区域供热可减轻电网负荷。", conditional:{project:"district-heat", success:{resilience:1}, failure:{resilience:-2}}, resultText:"区域供热保障居民过冬。", failureText:"供暖需求压垮电网。" },
  { id:"target", title:"减排目标提前", text:"议会希望减排目标提前一年达成。", effectText:"提前承诺能赢得支持，但要多花钱。", choice:[
    { label:"提前达标", detail:"公众支持 ＋2，预算 −2", effect:{support:2,budget:-2} },
    { label:"维持原计划", detail:"公众支持 −1，韧性 ＋1", effect:{support:-1,resilience:1} }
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
    note: "Save 1 on each year’s first public space or transport project."
  },
  engineer: {
    name: "Energy & Water Engineer",
    note: "Gain 1 resilience on each year’s first energy or infrastructure build."
  },
  port: {
    name: "Port Manager",
    note: "Port projects you back need one fewer backer."
  },
  budget: {
    name: "Climate Budget Officer",
    note: "Save 1 each year on the first build without a planner discount."
  },

  "blue-green": {
    title: "Blue-Green Waterfront",
    text: "Build a waterfront park that stores rainwater.",
    tags: ["Coast", "Resilience"]
  },
  walkway: {
    title: "Waterfront Promenade",
    text: "Join the paths along the harbor.",
    tags: ["Coast", "Walking"]
  },
  floodscape: {
    title: "Floodable Parks",
    text: "Divert stormwater into low-lying parks.",
    tags: ["Floods", "Adaptation"],
    synergyText: "With Blue-Green Waterfront: +1 public support"
  },
  arc: {
    title: "Waste-to-Energy Plant",
    text: "Burn residual waste for heat. Less waste means less fuel.",
    tags: ["ARC", "Reuse"],
    synergyText: "With District Heating: −1 extra emissions"
  },
  "district-heat": {
    title: "District Heating",
    text: "Pipe surplus heat to homes.",
    tags: ["HOFOR", "Heating"],
    synergyText: "With Waste-to-Energy Plant: +1 extra resilience"
  },
  "water-monitor": {
    title: "Smart Water Meters",
    text: "Use live meter readings to spot leaks.",
    tags: ["HOFOR", "Water"]
  },
  bike: {
    title: "Cycle Highways",
    text: "Connect neighborhoods with commuter bike lanes.",
    tags: ["Streets", "Cycling"]
  },
  "harbor-bus": {
    title: "Electric Harbor Bus",
    text: "Ferry charging puts extra demand on the grid.",
    tags: ["Ferries", "Electric"]
  },
  "slow-street": {
    title: "Slow Streets",
    text: "Slow down traffic so neighbors can walk and meet.",
    tags: ["Streets", "Community"]
  },
  "climate-budget": {
    title: "Annual Climate Budget",
    text: "Budget +1 each year after this one.",
    tags: ["CONCITO", "Governance"]
  },
  dashboard: {
    title: "Emissions Dashboard",
    text: "Publish emissions data so residents can track cuts.",
    tags: ["Open data", "Trust"]
  },
  hearing: {
    title: "Public Hearings",
    text: "Ask residents how to share project costs.",
    tags: ["Dialogue", "Equity"]
  },
  "shore-power": {
    title: "Shore Power",
    text: "Plug ships into the grid to cut engine use at berth.",
    tags: ["Port of Oslo", "Power"]
  },
  grid: {
    title: "Grid Upgrade",
    text: "Make room on the grid for ships and vehicles.",
    tags: ["Grid", "Capacity"]
  },
  "green-logistics": {
    title: "Green Freight Corridor",
    text: "Coordinate cranes and trucks to cut idling.",
    tags: ["Freight", "Logistics"]
  },
  "co2-chain": {
    title: "CO₂ Transport Pilot",
    text: "Ship captured carbon to a storage site.",
    tags: ["Port", "Pilot"]
  },
  "campus-energy": {
    title: "Campus Energy Monitor",
    text: "Compare energy use across campus buildings.",
    tags: ["Campus", "Meters"]
  },
  "campus-network": {
    title: "Campus Climate Network",
    text: "Students and staff run energy projects together.",
    tags: ["Campus", "Partnership"]
  },

  rain: {
    title: "Cloudburst",
    text: "A storm is closing in on the waterfront.",
    effectText: "Reinforce the shore or take the loss?",
    choice: [
      { label: "Reinforce the shore", detail: "Budget −2, resilience +1" },
      { label: "Accept the damage", detail: "Resilience −1, public support −1" }
    ]
  },
  "energy-price": {
    title: "Energy Price Spike",
    text: "Imported energy costs more.",
    effectText: "District heating limits the impact.",
    resultText: "District heating cuts the energy bill.",
    failureText: "The city must subsidize energy bills."
  },
  construction: {
    title: "Roadwork Dispute",
    text: "Residents protest noise and detours.",
    effectText: "Fund public talks or stay on schedule?",
    choice: [
      { label: "Meet with residents", detail: "Budget −1, public support +1" },
      { label: "Stay on schedule", detail: "Public support −1" }
    ]
  },
  cruise: {
    title: "Cruise Season",
    text: "Cruise ships bring in more revenue.",
    effectText: "Shore power cuts dockside emissions.",
    resultText: "Ships plug in. Emissions hold steady.",
    failureText: "Docked ships burn fuel for power."
  },
  sorting: {
    title: "Better Waste Sorting",
    text: "Better sorting leaves less waste to burn.",
    effectText: "The plant must adapt to less fuel.",
    resultText: "Residents approve. The plant needs a retrofit.",
    failureText: "Residents approve. No retrofit needed."
  },
  "grid-peak": {
    title: "Port Power Surge",
    text: "Ships, vehicles and warehouses draw power at once.",
    effectText: "Resilience +1 with a grid upgrade, −1 without.",
    resultText: "The grid holds. Resilience +1.",
    failureText: "Grid overload. Resilience −1."
  },
  "budget-cut": {
    title: "Budget Cuts",
    text: "A slowdown squeezes this year’s budget.",
    effectText: "Protect projects or delay upkeep?",
    choice: [
      { label: "Protect key projects", detail: "Budget −1, public support −1" },
      { label: "Defer maintenance", detail: "Budget unchanged, resilience −1" }
    ]
  },
  civic: {
    title: "Youth Climate Campaign",
    text: "Students and residents ask for emissions data.",
    effectText: "An open dashboard lets anyone check.",
    resultText: "Public data wins residents’ support.",
    failureText: "Without data, residents doubt the city’s progress."
  },
  cold: {
    title: "Winter Cold Snap",
    text: "Heating demand spikes as temperatures plunge.",
    effectText: "District heating eases grid demand.",
    resultText: "District heating keeps homes warm.",
    failureText: "Heating demand overwhelms the grid."
  },
  target: {
    title: "An Earlier Deadline",
    text: "The council wants emissions cuts a year early.",
    effectText: "An early pledge wins support but costs more.",
    choice: [
      { label: "Move it up", detail: "Public support +2, budget −2" },
      { label: "Keep the date", detail: "Public support −1, resilience +1" }
    ]
  }
};
