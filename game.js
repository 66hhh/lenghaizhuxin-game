"use strict";
const $ = id => document.getElementById(id);
const panel = $("panel");
const baseUrl = "https://66hhh.github.io/lenghaizhuxin-game/";
const storage = {
  read(key){try {return JSON.parse(localStorage.getItem("coldseas."+key))} catch {return null}},
  write(key,data){try {localStorage.setItem("coldseas."+key,JSON.stringify(data)); return true} catch {return false}}
};
let preference = storage.read("language") || "auto";
let zh;
function syncLang() {
  zh = preference === "zh" || (preference !== "en" && /^(zh|cmn|yue)(-|$)/i.test(navigator.languages?.[0] || navigator.language));
  document.documentElement.lang = zh ? "zh-CN" : "en";
  document.title = t("冷海筑新：北境转型","Cold Seas, New Cities — Nordic Transition");
}
function t(c,e) { return zh ? c : e; }
function card(obj) { return zh ? obj : cardEN[obj.id]; }
const cat = label => zh ? label : categoryEN[label];
const project = id => projects.find(p => p.id === id);
const nameOf = id => card(project(id)).title;
const eventName = id => card(events.find(e=>e.id===id)).title;
const byRole = id => card(roles.find(r=>r.id===id));
const art = name => window.embeddedArt?.[name] || `./assets/${name}.webp`;
const pad = n => String(n).padStart(2,"0");
const year = n => t(`第 ${n} 年`,`Year ${n}`);
const player = n => t(`玩家 ${n+1}`,`Player ${n+1}`);
const fmt = n => n>0 ? "+"+n : String(n).replace("-","−");
const dim = off => off ? "disabled" : "";
const paths = {
  planner:"M3 19V8l6-4 6 4 6-4v13l-6 4-6-4-6 3zM9 4v13m6-9v13",
  engineer:"M13 2 4 14h7l-1 8 10-13h-8l1-7Z",
  port:"M3 13l9-3 9 3-2 5M5 18l-2-5m3-1V6h12v6M10 6V3h4v3M2 20q2 3 5 0 3 3 5 0 3 3 5 0 3 3 5 0M12 10v7",
  budget:"M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5zm0 0a2 2 0 0 0 2 2h13M8 11h7m-7 4h5",
  support:"M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q5 3 0 6m1 3q5 1 5 7",
  resilience:"M12 2 3.5 6v5q0 7 8.5 11 8.5-4 8.5-11V6L12 2zm-4 10 3 3 5-6",
  effective:"M4 18a4 4 0 0 1 1-8 7 7 0 0 1 13-1 5 5 0 0 1 0 10H6m6-10v7m-3-3 3 3 3-3",
  paradox:"M12 2S5 11 5 15a7 7 0 1 0 14 0c0-4-7-13-7-13Zm-3 13q0 3 3 3",
  time:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  book:"M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  screen:"M2 4h20v13H2ZM8 21h8m-4-4v4",
  globe:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  arrow:"M3 12h18m-7-7 7 7-7 7", down:"m6 9 6 6 6-6",
  share:"M12 15V2M7 7l5-5 5 5M4 11v10h16V11", check:"M4 13l5 5L20 6",
  tutorial:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8v8l6-4-6-4",
  cards:"M9 6h11v15H9zM6 16 2 5l11-3 1 2m.5 6 2.5 3.5-2.5 3.5-2.5-3.5 2.5-3.5Z",
  history:"M2 5v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 1.5",
  undo:"M8 4 2 10l6 6M3 10h11q8 0 8 10",
  refresh:"M20 4v6h-6m-11 4a9.2 9.2 0 0 0 17 3M4 20v-6h6m11-4A9.2 9.2 0 0 0 4 7",
  list:"M4 6h16M4 12h16M4 18h16",close:"m6 6 12 12M18 6 6 18",
  home:"M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10",
  pin:"M12 22s7-7 7-13A7 7 0 0 0 5 9c0 6 7 13 7 13ZM14 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0"
};
function icon(key,size=18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
}

// Replay validated decisions. Saved text is never injected into the page.
const E = Engine;
let game = null, tape = [], saved = storage.read("campaign3"), count = 3, mode = "classic";
let refreshMode = false, modal = "", tutorial = 0, pending = null, selected = null, noticeTimer;
const seeds = { harbor: "PORT-967", heat: "HEAT-2403" };
function scenarios() {
  return {
    classic: [t("自由局","Open play"), t("随机抽取项目和事件，在五年内完成深度转型。","A fresh deck of projects and events. Meet the four targets in five years."),"port"],
    harbor: [t("邮轮靠岸","Port of call"),t("在第 3 年邮轮旺季前建好电网容量升级和港口岸电，并完成深度转型。","Build Grid Upgrade and Shore Power before year 3. Finish with a deep transition."),"entity-event-port-power-peak"],
    heat: [t("寒潮之前","Before the frost"),t("在第 4 年寒潮前建成区域供热网络和残余垃圾能源回收，并完成深度转型。","Build District Heating and Waste-to-Energy Plant before year 4. Finish with a deep transition."),"entity-project-waste-to-energy"]
  };
}
function restore(save){
  if (!save || ![3,4].includes(save.count) || typeof save.mode!=="string" || !Object.hasOwn(scenarios(),save.mode) ||
    typeof save.seed!=="string" || !/^[\w-]{1,32}$/.test(save.seed) ||
    !Array.isArray(save.tape) || save.tape.length>200) return null;
  try {
    const s=E.create(save.count,save.seed);
    for(const [action,arg] of save.tape) {
      if(!["resolveEvent","resolveOil","support","build","quick","refresh","pass","audit"].includes(action) ||
        !E[action](s,arg)) return null;
    }
    return s;
  } catch {return null}
}
function saveGame(){
  saved = { count:game.playerCount, seed:game.seed, mode, tape:[...tape] };
  if(!storage.write("campaign3",saved)) flash(t("浏览器未允许存档，请勿刷新。","Saving unavailable. Keep this tab open."));
}
function start(seed=seeds[mode] || Math.random().toString(36).slice(2,10)){
  game=E.create(count,seed);
  tape=[]; refreshMode=false;
  saveGame(); render(true);
}
function returnHome(){
  game=null; refreshMode=false; render(true);
}
function act(action,arg){
  if(!E[action](game,arg)) return;
  tape.push([action,arg]); refreshMode=false;
  saveGame();
  render(["pass","audit","resolveEvent","resolveOil"].includes(action));
}
function flash(msg) {
  const box=$("notice");
  clearTimeout(noticeTimer); box.textContent=msg;
  noticeTimer=setTimeout(()=>box.textContent="",2500);
}
function langSelect(id){
  return `<label class="lang">${icon("globe",17)}<select aria-label="Language · 语言" id="${id}">
    ${[["auto",t("自动","Auto")],["zh","中文"],["en","English"]].map(([key,label])=>`<option value="${key}" ${key===preference?"selected":""}>${label}</option>`).join("")}</select>${icon("down",14)}</label>`;
}
function nav(id,key,label,cls=""){
  return `<button class="nav ${cls}" id="${id}" aria-label="${label}" title="${label}">${icon(key)}<span>${label}</span></button>`;
}
function header(){
  return `<div class="navinner">
    <button id="brand" aria-label="${t("回到首页","Home")}"><img src="${window.embeddedArt?.logo || "./assets/app-icon.svg"}" width="36" height="36" alt="">${t("冷海筑新","Cold Seas, New Cities")}</button>
    <nav>${nav("tutorialButton","tutorial",t("快速教学","Tutorial"),"wideNav")}
    ${nav("rulesButton","book",t("规则","Rules"),"wideNav")}
    ${game?nav("journal","history",t("记录","Log")):nav("conceptButton","cards",t("实体卡","Cards"),"wideNav")}
    ${nav("shareButton","share",t("分享","Share"),"wideNav")}
    ${langSelect("lang")}
    ${nav("menu","list",t("菜单","Menu"),game?"":"mobileNav")}</nav></div>`;
}
function setup(){
  const ongoing=restore(saved), config=scenarios()[mode];
  return `<section class="setup">
    <div class="cover" style="--cover:url('${art(config[2])}')">
      <div class="place">${icon("pin",16)} ${mode==="heat"?"COPENHAGEN　55°40′ N":"OSLO　59°55′ N"}</div>
      <div class="coverText">
        <div class="eyeline">${t("北欧城市实践　/　合作策略游戏","A cooperative climate game")}</div>
        <h1>${t("北境转型","Nordic<br>Transition")}</h1>
        <p>${t("五年，一座北欧港城。你们要让船舶用上岸电，为街区接通供热。预算吃紧时，要不要用石油红利为减排买单？","Five years. One Nordic port. Switch ships to shore power and heat homes with waste heat. When funds run low, will you pay for a cleaner city with oil money?")}</p>
        <div class="facts"><span>${icon("support")}${t("3–4 人","3–4 players")}</span><span>${icon("time")}${t("25–35 分钟","25–35 min")}</span><span>${icon("screen")}${t("同屏轮流","Pass & play")}</span></div>
      </div>
    </div>
    <div class="setupForm"><div class="roster">
      ${ongoing?`<button class="resume" id="resume">${icon("history")}<b>${ongoing.phase==="result"?t("查看上局","Last result"):t("继续上局","Resume")}</b> · ${year(ongoing.round)} · ${ongoing.playerCount}${t(" 人","P")} ${icon("arrow")}</button>`:""}
      <div class="eyeline">${t("游戏设置","Game setup")}</div>
      <h2>${t("组建委员会","Form your council")}</h2>
      <div class="formrow"><b>${t("玩家人数","Players")}</b><div class="toggle">${[3,4].map(n=>`<button data-count="${n}" aria-pressed="${n===count}">${n}${t(" 人","")}</button>`).join("")}</div></div>
      <div class="rolegroup">${roles.slice(0,count).map((r,i)=>`<div class="member">
        <div class="token ${r.id}">${icon(r.id,24)}</div><div><b>${card(r).name}</b><small>${card(r).note}</small></div><span>P${i+1}</span></div>`).join("")}</div>
      <button id="scenario">${icon("cards",20)}${t("剧本","Scenario")}<b>${config[0]}</b>${icon("down")}</button>
      ${mode!=="classic"?`<p class="small">${config[1]}</p>`:""}
      <button class="primary" id="startButton">${t("开始新游戏","Start game")}${icon("arrow",23)}</button>
      <button class="learn" id="learn">${icon("tutorial")}${t("第一次玩？快速了解规则","New here? Take the quick tour")}</button>
    </div></div>
  </section>`;
}

const limits = {effective:6, support:4, resilience:5, paradox:2};
const keys = ["budget",...Object.keys(limits)];
const lower = k => ["effective","paradox","emissions"].includes(k);
const met = (k,v) => lower(k)?v<=limits[k]:v>=limits[k];
const label = (k,short=false)=>({
  budget:t("预算","Budget"),effective:short?t("有效排放","Emissions"):t("有效排放","Effective emissions"),
  support:short?t("支持","Support"):t("公众支持","Public support"),
  resilience:short?t("韧性","Resilience"):t("系统韧性","Resilience"),
  paradox:t("悖论","Paradox"),emissions:t("账面排放","Recorded emissions")
})[k];
function diff(after,before=E.snapshot(game)) {
  return Object.fromEntries(keys.map(k=>[k,after[k]-before[k]]));
}
function deltas(changes,exclude=""){
  const items=keys.filter(k=>k!==exclude && changes[k]).map(k=>
    `<span class="delta ${(lower(k)?changes[k]<0:changes[k]>0)?"good":"bad"}">${label(k,true)} <b>${fmt(changes[k])}</b></span>`);
  return items.join("") || `<span class="delta">${t("指标不变","No change")}</span>`;
}
function mission(){
  if(mode==="classic") return "";
  const [deadline,ids]=mode==="harbor"?[3,["grid","shore-power"]]:[4,["district-heat","arc"]];
  const done=id=>game.built.some(p=>p.id===id && p.builtRound<deadline);
  const complete=ids.every(done), expired=game.round>=deadline || game.phase==="result";
  return `<div class="mission"><b>${scenarios()[mode][0]} · ${complete?t("建设目标达成","Build goal met"):expired?t("错过建设期限","Deadline missed"):t(`第 ${deadline} 年前建成`,`Build before year ${deadline}`)}</b>
    ${ids.map(id=>`<span>${done(id)?"✓":expired?"×":"○"} ${nameOf(id)}</span>`).join("")}
    ${game.phase==="result"?`<strong>${complete&&E.level(game)==="success"?t("挑战成功","Challenge won"):t("挑战未完成","Challenge incomplete")}</strong>`:""}</div>`;
}
function statusBar(){
  const s=E.snapshot(game);
  const phases=["event","oil","actions","audit"];
  const phasesText=t(["城市事件","资金选择","行动与建设","年度审计"],["Event","Funding","Actions & builds","Audit"]);
  return `<section class="status">
    <div class="rail"><b>${year(game.round)} <i>/ 5</i></b>
    ${phases.map((p,i)=>`<span ${game.phase===p?'aria-current="step"':""}>${phasesText[i]}</span>`).join("")}
    <button data-open="city">${t("已建","Built")} ${game.built.length} ${icon("cards",16)}</button></div>
    <div class="metrics">${keys.map(k=>{
      const ok = k==="budget"?s.budget>0:met(k,s[k]);
      const max={budget:20,effective:20,support:10,resilience:10,paradox:5}[k];
      const target=k==="budget"?"":t("目标 ","Goal ")+(lower(k)?"≤":"≥")+limits[k];
      return `<button data-open="goals" class="metric ${ok?"ok":"risk"}" aria-label="${label(k)} ${s[k]} ${target}">
        <span>${icon(k,16)}${label(k,true)}</span><div class="reading"><strong>${s[k]}</strong>${target?`<small>${target}</small>`:""}</div>
        <div class="meter"><i style="width:${Math.min(s[k]/max*100,100)}%"></i>${k!=="budget"?`<b style="left:${limits[k]/max*100}%"></b>`:""}</div>
      </button>`}).join("")}</div>
    ${mission()}
  </section>`;
}
const eventArt = {rain:"waterfront", "energy-price":"energy",construction:"campus",cruise:"port",sorting:"entity-project-waste-to-energy","grid-peak":"entity-event-port-power-peak","budget-cut":"governance",civic:"campus",cold:"energy",target:"governance"};
function eventBoard(){
  const e=game.currentEvent, text=card(e), ok=e.conditional&&E.has(game,e.conditional.project);
  const income=game.logs.find(l=>l.round===game.round&&l.type==="income");
  return `<article class="decision">
    <div class="scene" style="--cover:url('${art(eventArt[e.id])}')"><span>${t("年度事件","City event")}　${pad(game.round)} / 05</span></div>
    <div class="decisioncopy">
      <div class="eyeline">${e.choice?t("委员会表决","Council vote"):t("城市应对","City response")}</div>
      <h2>${text.title}</h2><p>${text.text}</p>
      ${e.choice?`<p class="small">${text.effectText}</p>`:`<p class="outcome"><b>${nameOf(e.conditional.project)} · ${ok?t("已建","Built"):t("未建","Not built")}</b>${ok?text.resultText:text.failureText}</p>`}
      <div class="decisions">${(text.choice||[null]).map((c,i)=>`<button data-event-choice="${i}"><span>${c?c.label:t("确认影响，进入资金选择","Apply effects & continue")}${icon("arrow")}</span><div>${deltas(diff(E.eventPreview(game,i)))}</div></button>`).join("")}</div>
      <p class="small">${income?t(`本年拨款到账 ${income.diff.budget||0}，现有预算 ${game.budget}。`,`Funds received this year: ${income.diff.budget||0}. Available budget: ${game.budget}.`):t("五年目标：有效排放 ≤ 6、支持 ≥ 4、韧性 ≥ 5、悖论 ≤ 2。","Five-year targets: effective emissions ≤ 6, support ≥ 4, resilience ≥ 5, paradox ≤ 2.")}</p>
    </div></article>`;
}
function oilBoard(){
  const next=E.oilPreview(game,true);
  return `<article class="decision">
    <div class="scene" style="--cover:url('${art("entity-paradox-oil-dividend")}')"><span>${t("北海油田","North Sea")}　${pad(game.round)} / 05</span></div>
    <div class="decisioncopy">
      <div class="inlineLog">${card(game.currentEvent).title} ${deltas(game.logs[0].diff)}</div>
      <h2>${t("接受石油红利？","Take the oil dividend?")}</h2>
      <p>${t("每次接受都会增加 1 点悖论，计入有效排放。前三次依次获得 3、2、1 点预算，之后每次只增加 1。","Each dividend adds one paradox point to effective emissions. You get 3 budget the first time, 2 the next, then 1 each time.")}</p>
      <div class="forecast">${["budget","paradox","effective"].map(k=>`<span>${label(k,true)}<b>${E.snapshot(game)[k]} → ${next[k]}</b></span>`).join("")}</div>
      ${next.paradox>2?`<p class="warning">${t("接受后悖论将超标，本局最高只能达成有限转型。","Taking this dividend puts a deep transition out of reach.")}</p>`:""}
      <div class="dual"><button class="secondary" id="declineOil">${t("拒绝红利","Decline")}</button><button class="primary" id="acceptOil">${t("接受","Accept")} · ${label("budget")} ${fmt(next.budget-game.budget)}</button></div>
      <button class="link" data-open="market">${t("先看今年能建什么","Preview available projects")} ${icon("arrow",16)}</button>
    </div></article>`;
}

const images={
  "blue-green":"waterfront",walkway:"waterfront",floodscape:"waterfront",arc:"entity-project-waste-to-energy",
  "district-heat":"energy","water-monitor":"entity-role-energy-water-engineer",bike:"campus","harbor-bus":"port",
  "slow-street":"waterfront","climate-budget":"governance",dashboard:"entity-role-energy-water-engineer",hearing:"governance",
  "shore-power":"entity-event-port-power-peak",grid:"energy","green-logistics":"port","co2-chain":"entity-event-port-power-peak",
  "campus-energy":"campus","campus-network":"campus"
};
function projectInfo(p,full=false){
  const m=E.modifiers(game,p), notes=[];
  if(m.penalty) notes.push(`<span class="bad">${t("缺少","Missing ")}${nameOf(p.prerequisite)}${t("，已计入惩罚"," · penalty included")}${full?" · "+deltas(p.penalty):""}</span>`);
  if(m.synergy) {
    const partner=nameOf(p.synergy||"green-logistics");
    notes.push(t(`已计入与${partner}的联动加成`,`Includes bonus from ${partner}`));
  }
  if(p.id==="climate-budget") notes.push(t("次年起每年预算 +1","From next year: +1 annual budget"));
  if(m.engineer) notes.push(t("已计入工程师的韧性加成","Includes the engineer’s resilience bonus"));
  if(m.discount) notes.push(t(`${byRole(m.discount).name}已减免 1 点预算`,`${byRole(m.discount).name} discount included`));
  if(p.synergy && !m.synergy) notes.push(card(p).synergyText);
  if(p.cat==="港口") notes.push(E.need(game,p)<p.actions+(count===4?1:0)?
    t("港口负责人已将所需人数减 1","Backer target reduced by the Port Manager"):
    t("港口负责人支持后少需 1 人","With the Port Manager’s backing, one fewer backer is needed"));
  return full?notes.map(n=>`<p>${n}</p>`).join(""):notes.slice(0,2).join(" · ");
}
function supporters(p){return game.contributions[p.id]||[]}
function canBuild(p){return supporters(p).length>=E.need(game,p) && game.budget>=E.cost(game,p)}
function marketCard(p){
  const {id}=p, local=card(p), backers=supporters(p), need=E.need(game,p), cost=E.cost(game,p);
  const backed=backers.includes(game.activePlayer), full=backers.length>=need;
  const canBack=!backed&&!full&&game.players[game.activePlayer].actions>0;
  const upcoming = game.players.filter((pl,i)=>i>=game.activePlayer && pl.actions && !backers.includes(i));
  const possible = backers.length + upcoming.length + (p.cat==="港口"&&upcoming.some(pl=>pl.id==="port")?1:0)>=need;
  const ready=canBuild(p);
  const note=projectInfo(p);
  return `<article class="project ${ready?"ready":""}">
    <button class="photo" data-detail="${id}" aria-label="${local.title}"><img alt="" src="${art(images[id])}"><span>${p.code}</span><b>↗</b></button>
    <div class="inside">
      <div class="location">${cat(p.city)} · ${cat(p.cat)}<b>${label("budget")} ${cost<p.cost?`<s>${p.cost}</s> `:""}${cost}</b></div>
      <button class="name" data-detail="${id}">${local.title}</button>
      <div class="effects">${deltas(diff(E.preview(game,p)),"budget")}</div>
      <div class="hint">${note||local.text}</div>
      <div class="backs">${Array.from({length:Math.max(need,backers.length)},(_,i)=>`<span class="${i<backers.length?"filled":""}">${i<backers.length?"P"+(backers[i]+1):"·"}</span>`).join("")}
      <small>${ready?t("可建设","Ready"):full?t(`缺 ${cost-game.budget} 预算`,`Short ${cost-game.budget}`):!possible?t("本年人手不足","Too few turns"):t(`支持 ${backers.length}/${need}`,`Backers ${backers.length}/${need}`)}</small></div>
      ${refreshMode?`<button class="secondary replace" data-refresh="${id}">${t("换掉这张牌","Replace this card")}</button>`:`<div class="pair">
        <button data-support="${id}" ${dim(!canBack)}>${backed?t("已支持","Backed"):t("支持 · 1 行动","Back · 1 AP")}</button>
        <button data-build="${id}" ${dim(!ready)}>${t("建设","Build")} · ${cost}</button></div>`}
    </div></article>`;
}
function canUndo(){return ["quick","support"].includes(tape.at(-1)?.[0])}
function turnBoard(){
  const ap=game.players[game.activePlayer].actions, current=game.players[game.activePlayer], last=game.activePlayer===count-1;
  const endTurn=last?t("结束年度行动","End the year"):t(`交给玩家 ${game.activePlayer+2}`,`Pass to player ${game.activePlayer+2}`);
  const ready=game.market.find(canBuild), who=card(current);
  const prompt=refreshMode?t("选择换掉的项目，已有支持也会移除。","Choose a project to replace. It will lose its backers."):
    ready?t(`${nameOf(ready.id)}可以建设，不消耗行动。`,`Build ${nameOf(ready.id)} now for 0 AP.`):
    !ap?t("行动已用完，可以交接。","No AP left. End your turn."):
    t("每人每年可支持同一项目一次，凑齐人数后支付预算建设。","Each player can back a project once per year. Build with budget when backing is full.");
  const quick=(id,key,name)=>`<button class="minor" id="${id}" ${dim(refreshMode||!ap||!game.budget||game[key]>=10)}>
    ${icon(key,17)}<span>${name}<small>${label(key,true)} ${game[key]>=10?t("已满","max"):"+1"}</small></span>
    <small>${t("1 行动 · 1 预算","1 AP · 1 budget")}</small></button>`;
  return `<section class="turn">
    <div class="turnHead"><h2>${t("项目市场","Projects")}</h2>
      <div class="tools">
        <button id="undo" ${dim(!canUndo()||refreshMode)}>${icon("undo",16)}${t("撤回","Undo")}</button>
        <button id="refreshButton" ${dim(game.marketRefreshed||!game.deck.length||!ap)}>${icon("refresh",16)}${refreshMode?t("取消换牌","Cancel"):game.marketRefreshed?t("本年已换牌","Redraw used"):t("换牌 · 1 行动","Redraw · 1 AP")}</button>
      </div>
    </div>
    <div class="board">
      <aside class="council">
        <div class="turnOrder">${game.players.map((r,i)=>`<span class="${i===game.activePlayer?"current":""}">${i<game.activePlayer?"✓ ":""}P${i+1}</span>`).join("")}</div>
        <div class="who"><div class="token ${current.id}">${icon(current.id,24)}</div><div><small>${player(game.activePlayer)} · ${t("决策中","Your turn")}</small><h3>${who.name}</h3></div></div>
        <p>${who.note}</p>
        <div class="aps">${t("剩余行动","Action points")} <b>${ap} / 2</b><i class="${ap?"on":""}"></i><i class="${ap===2?"on":""}"></i></div>
        <div class="minors">${quick("dialogueAction","support",t("公众沟通","Outreach"))}${quick("maintenanceAction","resilience",t("应急维护","Repairs"))}</div>
        <button class="primary" id="nextPlayerButton" ${dim(refreshMode)}>${endTurn} ${icon("arrow")}</button>
      </aside>
      <div class="market">${game.market.map(marketCard).join("")||t("所有项目牌均已用完。","No projects left.")}</div>
    </div>
    <div class="advice" role="status">${icon("book",16)}<span>${prompt}</span> <button data-open="journal">${t("决策记录","Decision log")} ${icon("arrow",15)}</button></div>
    <div class="recent">${describe(game.logs[0])}</div>
    <div class="mobileTurn"><b>P${game.activePlayer+1} · ${ap}/2 ${t("行动","AP")}</b>
      <button class="primary" id="passBelow" ${dim(refreshMode)}>${endTurn} ${icon("arrow",16)}</button></div>
  </section>`;
}
function describe(l){
  let msg="";
  switch(l.type){
    case "income":msg=t("年度拨款","Annual funding")+(l.bonus?t(" + 气候预算"," + climate budget"):"");break;
    case "event":{
      const e=card(events.find(e=>e.id===l.id));
      msg=e.title+" · "+(l.choice===null?(l.success?e.resultText:e.failureText):e.choice[l.choice].label);break;
    }
    case "oil":msg=l.accept?t("接受石油红利","Accepted oil dividend"):t("拒绝石油红利","Declined oil dividend");break;
    case "support":msg=t("支持","Backed ")+nameOf(l.id);break;
    case "refresh":msg=t("换牌","Redraw")+" · "+nameOf(l.id)+" → "+nameOf(l.next);break;
    case "build":msg=t("建成","Built ")+nameOf(l.id)+[l.discount&&byRole(l.discount).name,l.engineer&&t("工程师","Engineer"),l.penalty&&t("缺少配套","Missing prerequisite"),l.synergy&&t("联动","Synergy")].filter(Boolean).map(s=>" · "+s).join("");break;
    case "dialogue":msg=t("公众沟通","Outreach");break;
    case "maintenance":msg=t("应急维护","Repairs");break;
    case "audit":msg=l.penalty?t("高排放扣分","High emissions penalty"):t("年度审计","Annual audit");break;
  }
  return `<b>${Number.isInteger(l.player)?`P${l.player+1} · `:""}${msg}</b> ${Object.keys(l.diff).length?deltas(l.diff):""}`;
}

function comparison(before,after){
  return `<div class="compare">${keys.map(k=>`<div><span>${label(k)}</span>
    <b>${before[k]} → ${after[k]}</b>
    <small class="${k==="budget"?"":met(k,after[k])?"good":"bad"}">${k==="budget"?fmt(after[k]-before[k]):(met(k,after[k])?"✓ ":"")+(lower(k)?"≤ ":"≥ ")+limits[k]}</small>
  </div>`).join("")}</div>`;
}
function auditBoard(){
  const end=E.auditPreview(game), built=game.built.filter(p=>p.builtRound===game.round);
  const finish=end.support===0||end.resilience===0||game.round===5;
  return `<div class="review">
    <section><div class="eyeline">${year(game.round)} · ${card(game.currentEvent).title}</div>
    <h2>${t("年度审计","Annual audit")}</h2>
    <p>${t("年初 → 审计后","Start of year → after audit")}</p>
    ${comparison(game.yearStart,end)}
    <p class="${end.emissions>=13?"warning":"small"}">${t(`账面排放 ${end.emissions}，${end.emissions>=13?"达到 13，公众支持扣 1。":"未触发高排放扣分。"}`,`Recorded emissions: ${end.emissions}. ${end.emissions>=13?"At 13 or above, public support drops by 1.":"No high emissions penalty."}`)}</p></section>
    <section class="yearbook"><h3>${t("本年建设","Built this year")} · ${built.length}</h3>
    ${builtList(built)}
    <p>${finish?t("审计后将公布本局结局。","The final outcome follows this audit."):t(`明年增加 ${E.has(game,"climate-budget")?4:3} 点预算（上限 20），所有玩家恢复 2 点行动。`,`Next year brings ${E.has(game,"climate-budget")?4:3} budget (max 20). Everyone gets 2 AP.`)}</p>
    <div class="dual"><button id="backToTurn" class="secondary">${t("返回行动","Back to turn")}</button>
    <button class="primary" id="auditButton">${finish?t("最终结算","Finish"):year(game.round+1)} ${icon("arrow")}</button></div></section></div>`;
}
function builtList(built){
  return built.map(p=>`<div class="built"><img src="${art(images[p.id])}" alt=""><b>${card(p).title}</b><small>${year(p.builtRound)}</small></div>`).join("")||`<p class="small">${t("暂无建成项目","No completed projects")}</p>`;
}
function result(){
  const level=E.level(game), s=E.snapshot(game);
  const [title,img] = {
    success:[t("深度转型","Deep transition"),"waterfront"],
    limited:[t("有限转型","Partial transition"),"port"],
    failed:[t("转型受阻","Transition stalled"),"entity-paradox-oil-dividend"]
  }[level];
  const missing=Object.keys(limits).filter(k=>!met(k,s[k])).map(k=>label(k)+" "+(lower(k)?"↓":"↑")+Math.abs(limits[k]-s[k]));
  return `<section class="result">
    <div class="resultTitle" style="--cover:url('${art(img)}')"><div class="eyeline">${t("最终审计","Final audit")} · ${year(game.round)}</div><h1>${title}</h1>
    <p>${t(`建成 ${game.built.length} 个项目 · 接受 ${game.oilAccepted} 次石油红利`,`${game.built.length} projects built · ${game.oilAccepted} oil dividends`)}</p></div>
    ${mission()}
    <div class="review"><section>
    <h3>${t("城市变化","City report")}</h3>${comparison(game.history[0].start,s)}
    <p>${t(`有效排放 ${s.effective} ＝ 账面排放 ${s.emissions} ＋ 悖论 ${s.paradox}`,`Effective emissions ${s.effective} = ${s.emissions} recorded + ${s.paradox} paradox`)}</p>
    <p class="${missing.length?"warning":"good"}">${missing.length?t("距离深度转型还需 ","To reach a deep transition: ")+missing.join(" · "):t("四项目标全部达成。","All four targets met.")}</p>
    </section><section>
    <h3>${t("转型历程","The path you took")}</h3>
    <div class="timeline">${game.history.map(h=>`<div><b>${pad(h.round)}</b><span>${eventName(h.event)} <small>${h.projects.map(nameOf).join(" · ")||t("未建设","No builds")}</small></span><i>${label("effective",true)} ${h.end.effective}</i></div>`).join("")}</div>
    <div class="dual"><button class="secondary" id="home">${t("返回首页","Home")}</button><button class="primary" id="replay">${icon("refresh")}${t("同局重玩","Replay deck")}</button></div>
    </section></div></section>`;
}
function render(top=false){
  const phase=game?.phase||"setup";
  document.body.dataset.phase=phase;
  $("bar").innerHTML=header();
  if(!game) $("app").innerHTML=setup();
  else {
    const screens={event:eventBoard,oil:oilBoard,actions:turnBoard,audit:auditBoard,result};
    $("app").innerHTML=`<div class="table">${phase==="result"?"":statusBar()}${screens[phase]()}</div>`;
  }
  if(top) {window.scrollTo(0,0); $("app").setAttribute("tabindex","-1"); $("app").focus({preventScroll:true})}
}
function show(name){
  modal=name;
  let title="", body="";
  switch(name){
    case "tutorial":
      title=t("快速教学","Quick tour")+"　"+(tutorial+1)+" / 5";
      body=guideHTML(tutorial)+`<div class="dual"><button class="secondary" id="prev" ${dim(!tutorial)}>${t("上一步","Back")}</button><button class="primary" id="next">${tutorial<4?t("下一步","Next"):t("完成","Done")} ${icon("arrow")}</button></div>`;break;
    case "rules":title=t("完整规则","How to play"); body=rulesHTML();break;
    case "concept":title=t("实体卡概念","Physical cards");body=conceptsHTML()+`<button class="secondary" id="printConcept">${t("打印概念页","Print cards")}</button>`;break;
    case "menu":
      title=t("菜单","Menu");
      body=`<div class="menuList">${[["tutorial",t("快速教学","Tutorial")],["rules",t("完整规则","Rules")],["concept",t("实体卡概念","Physical cards")],["share",t("分享与离线","Share & offline")],
      ...(game?[["journal",t("决策记录","Decision log")],["city",t("建设档案","City archive")],["restart",t("重新开始","Restart")],["home",t("返回首页","Home")]]:[])].map(([id,label])=>`<button data-open="${id}">${label} ${icon("arrow")}</button>`).join("")}</div>`;break;
    case "scenario":
      title=t("选择剧本","Choose a scenario");
      body=`<div class="scenarios">${Object.entries(scenarios()).map(([id,[label,copy,img]])=>`<button data-mode="${id}" aria-pressed="${mode===id}"><img src="${art(img)}" alt=""><span><b>${label} ${mode===id?"✓":""}</b><small>${copy}</small></span></button>`).join("")}</div><p class="small">${t("两个挑战剧本的牌序固定，额外任务不改变原有结局判定。","Both challenges use fixed decks. Bonus objectives leave the original endings intact.")}</p>`;break;
    case "journal":
      title=t("决策记录","Decision log");
      body=`<div class="journal">${game.logs.map(l=>`<div><small>${pad(l.round)}</small><div>${describe(l)}</div></div>`).join("")||t("尚无决策。","No decisions yet.")}</div>`;break;
    case "goals":
      title=t("深度转型目标","Deep transition targets");
      body=guideTargets()+`<p>${t(`有效排放 ${game.emissions+game.paradox} ＝ 账面排放 ${game.emissions} ＋ 悖论 ${game.paradox}。`,`Effective emissions ${game.emissions+game.paradox} = ${game.emissions} recorded + ${game.paradox} paradox.`)}</p>
      <p>${t("每年审计时，账面排放达到 13 将扣 1 点公众支持。审计后支持或韧性为零，游戏提前结束。","At audit, recorded emissions of 13 or more cost 1 public support. Zero support or resilience after audit ends the game.")}</p>${mission()}`;break;
    case "city":
      title=t("建设档案","City archive");
      body=builtList(game.built)+`<h3>${t("本年能力","This year’s abilities")}</h3>${game.players.map(r=>`<p><b>${card(r).name} · ${r.id==="port"?t("持续生效","Ongoing"):game.roleUsed[r.id]?t("已使用","Used"):t("可用","Available")}</b><br>${card(r).note}</p>`).join("")}`;break;
    case "market":
      title=t("本年项目","Available projects");
      body=game.market.map(p=>`<div class="mini"><b>${card(p).title} · ${label("budget")} ${E.cost(game,p)}</b><div>${deltas(diff(E.preview(game,p)),"budget")}</div><small>${projectInfo(p)}</small></div>`).join("")||t("牌堆已空","No projects left");break;
    case "detail":{
      const p=project(selected);
      title=card(p).title;
      body=`<img class="panorama" src="${art(images[p.id])}" alt=""><p class="small">${p.code} · ${card(p).tags.join(" · ")}</p><p>${card(p).text}</p>
      <h3>${t("现在建设的效果","If built now")} · ${label("budget")} ${E.cost(game,p)}</h3>${comparison(E.snapshot(game),E.preview(game,p))}
      <p>${t("所需支持","Backers required")} ${E.need(game,p)} · ${t("建设不消耗行动","Build for 0 AP")}</p>${projectInfo(p,true)}`;break;
    }
    case "share":{
      const url=location.protocol.startsWith("http")&&!window.embeddedArt?new URL("./",location.href).href:baseUrl;
      title=t("分享与离线","Share & offline");
      body=`<div class="share"><img alt="QR" src="${LengHaiQR.createSvgDataUrl(url)}"><div>
      <p>${t("扫码打开游戏。每局由 3–4 人轮流操作同一台设备。","Scan to open the game. Pass one device between 3–4 players.")}</p>
      <code id="siteURL"></code><button class="secondary" id="copy">${t("复制网址","Copy URL")}</button>
      ${window.embeddedArt?"":`<a class="primary" href="./assets/leng-hai-offline.html" download>${t("下载离线版","Download offline game")}</a>`}</div></div>`;
      break;
    }
    case "ask":{
      const [question,detail,yes]=pending.copy();
      title=question;body=`<div class="explanation">${detail}</div><div class="dual"><button class="secondary" id="cancel">${t("取消","Cancel")}</button><button class="primary" id="confirm">${yes}</button></div>`;break;
    }
  }
  panel.dataset.type=name;
  panel.innerHTML=`<div class="modalTop"><h2 id="dialogTitle">${title}</h2>${langSelect("panelLang")}<button id="close" aria-label="${t("关闭","Close")}">${icon("close",21)}</button></div><div class="modalBody">${body}</div>`;
  if(name==="share") $("siteURL").textContent=location.protocol.startsWith("http")&&!window.embeddedArt?new URL("./",location.href).href:baseUrl;
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
  $("close").focus({preventScroll:true});
}

function ask(copy,run){
  pending={copy,run};
  show("ask");
}
function confirmRestart(run){
  ask(()=>[t("重新开局？","Start over?"),t("新游戏会替换设备上当前保存的进度。","This game will replace the current save on this device."),t("重新开始","Start over")],run);
}
function undo(){
  tape.pop();
  game=restore({...saved,tape});
  refreshMode=false; saveGame(); render();
}
function pass(){
  const last=game.activePlayer===count-1, left=game.players[game.activePlayer].actions;
  const lost=last&&game.market.some(canBuild);
  if(left||lost) ask(()=>[
    last?t("结束本年行动？","End this year?"):t("交给下一位？","Pass the device?"),
    (lost?t("还有可以建设的项目，审计后本年支持将清空。","A project is ready. All backing expires at audit. "):"")+
    (left?t(`剩下的 ${left} 点行动将作废。`,`You will forfeit ${left} AP.`):""),
    t("确认结束","End turn")
  ],()=>act("pass"));
  else act("pass");
}
function openPage(key){
  if(key==="home"){ panel.close();returnHome();return }
  if(key==="restart"){confirmRestart(()=>start());return}
  if(key==="tutorial") tutorial=0;
  show(key);
}
async function copyUrl(){
  try{
    await navigator.clipboard.writeText($("siteURL").textContent);
    if($("copy"))$("copy").textContent=t("已复制","Copied");
  }catch{
    const range=document.createRange(); range.selectNodeContents($("siteURL"));
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    $("copy").textContent=t("请复制选中的链接","Copy selected link");
  }
}
const controls={
  brand:()=>game?returnHome():null,
  startButton:()=>{
    const old=restore(saved);
    if(old&&old.phase!=="result") confirmRestart(()=>start());else start();
  },
  resume:()=>{
    game=restore(saved); count=game.playerCount; mode=saved.mode;tape=[...saved.tape];render(true);
  },
  nextPlayerButton:pass, passBelow:pass, auditButton:()=>act("audit"),
  dialogueAction:()=>act("quick","dialogue"), maintenanceAction:()=>act("quick","maintenance"),
  acceptOil:()=>act("resolveOil",true),declineOil:()=>act("resolveOil",false),
  undo:()=>{if(canUndo()) undo()},backToTurn:undo,
  refreshButton:()=>{refreshMode=!refreshMode;render()},
  replay:()=>start(game.seed),home:returnHome,
  close:()=>panel.close(),cancel:()=>panel.close(),
  confirm:()=>{panel.close(); pending.run()},
  next:()=>{if(tutorial<4){tutorial++;show("tutorial");$("next").focus({preventScroll:true})}else panel.close()},
  prev:()=>{if(tutorial>0){tutorial--;show("tutorial");$("prev").focus({preventScroll:true})}},
  printConcept:()=>window.print(),copy:copyUrl
};
const navMap={tutorialButton:"tutorial",learn:"tutorial",rulesButton:"rules",conceptButton:"concept",shareButton:"share",journal:"journal",scenario:"scenario",menu:"menu"};
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b || b.disabled || (e.detail>1 && (b.id==="nextPlayerButton" || b.id==="passBelow" || b.dataset.eventChoice!==undefined || b.hasAttribute("data-build")))) return;
  const d=b.dataset;
  if(d.count){count=Number(d.count);render();document.querySelector(`[data-count="${count}"]`).focus({preventScroll:true});return}
  if(d.mode){mode=d.mode;panel.close();render();$("scenario").focus({preventScroll:true});return}
  if(d.open||navMap[b.id]) return openPage(d.open||navMap[b.id]);
  if(d.detail){selected=d.detail;return show("detail")}
  if(d.eventChoice!==undefined)return act("resolveEvent",Number(d.eventChoice));
  if(d.support)return act("support",d.support);
  if(d.build){
    if(E.modifiers(game,project(d.build)).penalty) return ask(()=>[t("缺少配套仍要建设？","Build without the prerequisite?"),projectInfo(project(d.build),true),t("仍然建设","Build anyway")],()=>act("build",d.build));
    return act("build",d.build);
  }
  if(d.refresh){
    if(supporters(project(d.refresh)).length) return ask(()=>[t("换掉已有支持的项目？","Replace a backed project?"),t("该项目的支持会一同移除，已用的行动不退还。","All backing on this card will be lost. Spent AP won’t return."),t("换牌","Replace")],()=>act("refresh",d.refresh));
    return act("refresh",d.refresh);
  }
  controls[b.id]?.();
});
function retranslate(){
  const y=scrollY, offset=panel.scrollTop;
  syncLang(); render();
  if(panel.open){show(modal);panel.scrollTop=offset}
  window.scrollTo(0,y);
}
document.addEventListener("change",e=>{
  if(!["lang","panelLang"].includes(e.target.id)) return;
  preference=e.target.value; storage.write("language",preference);
  retranslate(); $(e.target.id)?.focus({preventScroll:true});
});
window.addEventListener("languagechange",()=>{if(preference==="auto")retranslate()});
panel.addEventListener("click",e=>{
  if(e.target===panel){
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  }
});
syncLang();render();
if("serviceWorker" in navigator && location.protocol.startsWith("http") && !window.embeddedArt){
  navigator.serviceWorker.register("./sw.js?v=4").catch(()=>{});
}
