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
  flag:"M5 22V3m0 1c5-5 8 4 15 0v10c-7 4-10-5-15 0",
  mail:"M2 5h20v14H2ZM2 5l10 8L22 5M2 19l7-8m13 8-7-8",
  dice:"M7 2l14 3 1 2-3 14-2 1-14-3-1-2L5 3ZM9 7h.4m2.5 5h.4m2.5 5h.4",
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
    classic: [t("自由局","Open play"), t("三封来信，两次冒险。五年内完成深度转型。","Three requests and two chances. Meet all four goals in five years."),"port"],
    harbor: [t("邮轮靠岸","Port of call"),t("第 3 年前建成电网和岸电，最终完成深度转型。","Build Grid Upgrade and Shore Power before year 3. Finish with a deep transition."),"entity-event-port-power-peak"],
    heat: [t("寒潮之前","Before the frost"),t("第 4 年前接通供热和能源回收，最终完成深度转型。","Build District Heating and Waste-to-Energy Plant before year 4. Finish with a deep transition."),"entity-project-waste-to-energy"]
  };
}
function restore(save){
  if (!save || ![3,4].includes(save.count) || typeof save.mode!=="string" || !Object.hasOwn(scenarios(),save.mode) ||
    typeof save.seed!=="string" || !/^[\w-]{1,32}$/.test(save.seed) ||
    !Array.isArray(save.tape) || save.tape.length>200) return null;
  try {
    const s=E.create(save.count,save.seed);
    for(const [action,arg] of save.tape) {
      if(!["resolveEvent","resolveOil","gamble","support","build","quick","refresh","pass","audit"].includes(action) ||
        !E[action](s,arg)) return null;
    }
    return s;
  } catch {return null}
}
function saveGame(){
  saved = { count:game.playerCount, seed:game.seed, mode, tape:[...tape] };
  if(!storage.write("campaign3",saved)) flash(t("浏览器未允许存档，请勿刷新。","Saving unavailable. Keep this tab open."));
}
function start(seed=seeds[mode] || "bay-"+Math.random().toString(36).slice(2,10)){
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
// Shared watercolor plates for projects, events and the archive.
const studies = {
  "blue-green":0, walkway:9, floodscape:10, arc:1, "district-heat":1,
  "water-monitor":11, bike:3, "harbor-bus":2, "slow-street":12,
  "climate-budget":5, dashboard:13, hearing:14, "shore-power":15,
  grid:4, "green-logistics":6, "co2-chain":16, "campus-energy":7, "campus-network":17
};
function vignette(index){
  const pic=index>=9?"studies":"scenes";
  return `<span class="vignette plate-${pic}" aria-hidden="true" style="--x:${index%3*50}%;--y:${Math.floor(index%9/3)*50}%"></span>`;
}
function compass(){
  return `<svg viewBox="0 0 48 48" class="compass" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="24" cy="24" r="16" stroke-opacity=".6"/>
    <path d="M24 1L27 21 47 24 27 27 24 47 21 27 1 24 21 21Z" stroke-width=".8"/>
    <path d="M24 1L21 21 24 24 27 21Z" fill="var(--red)" stroke="none"/>
    <path d="M24 24V47L21 27ZM24 24H47L27 27ZM24 24H1L21 21Z" fill="currentColor"/>
    <path d="M12 12l7 7M29 29l7 7M12 36l7-7M29 19l7-7" stroke-width=".75"/></svg>`;
}
function header(){
  return `<div class="navinner">
    ${game?`<button id="brand" aria-label="${t("回到首页","Home")}">${compass()}${t("冷海筑新","Cold Seas, New Cities")}</button>`:
    `<div class="bearing">${compass()}<span>59°55′ N &ensp;10°45′ E</span></div>`}
    <nav>
    ${nav("rulesButton","book",t("规则","Rules"),"wideNav")}
    ${game?nav("journal","history",t("记录","Log")):nav("conceptButton","cards",t("实体卡","Cards"),"wideNav")}
    ${nav("shareButton","share",t("分享","Share"),"wideNav")}
    ${langSelect("lang")}
    ${nav("menu","list",t("菜单","Menu"),game?"":"mobileNav")}</nav></div>`;
}
const flakes=Array.from({length:36},()=>[Math.random()*100,Math.random()*-20,10+Math.random()*15,2+Math.random()*3]);
function flurry(){
  return flakes.map(([x,delay,duration,r])=>`<i style="left:${x}%;animation-delay:${delay}s;animation-duration:${duration}s;width:${r}px"></i>`).join("");
}
function setup(){
  const ongoing=restore(saved), config=scenarios()[mode];
  const resume=ongoing?`<button class="resume" id="resume">${icon("history",16)}${ongoing.phase==="result"?t("上局结局","Last result"):t("继续上局","Resume")} · ${year(ongoing.round)} ${icon("arrow",15)}</button>`:"";
  return `<section class="setup">
    <img class="fjord" src="${art("fjord")}" alt="" fetchpriority="high">
    <div class="coverText">
      <h1>${t("冷海筑新","Cold Seas, New Cities")}</h1>
      <div class="subtitle">${t("北境转型","Nordic Transition")}</div>
      <div class="formrow">
        <button class="crew" data-open="crew" aria-label="${t("查看角色","View roles")}" title="${t("查看角色","View roles")}">${icon("support",21)}</button>
        ${[3,4].map(n=>`<button data-count="${n}" aria-pressed="${n===count}">${n}${t(" 人","P")}</button>`).join("")}
        <button id="scenario" aria-label="${t("剧本","Scenario")} · ${config[0]}">${config[0]}${icon("down",17)}</button>
      </div>
      <div class="setupHint">${mode==="classic"?t("合力减排，五年内达成四项目标","Work together to meet four targets in five years"):config[1]}</div>
      <button class="primary" id="startButton">${ongoing?t("新游戏","New game"):t("开始游戏","Start game")} ${icon("arrow",22)}</button>
      <div class="coverLinks">${resume}<button class="learn" id="learn">${icon("tutorial",16)}${t("快速教学","Quick tour")}</button></div>
    </div>
    <div class="flurry" aria-hidden="true">${flurry()}</div>
    <div class="facts">${t("同屏合作","Pass & play")}　·　${t("25–35 分钟","25–35 min")}</div>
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
function targetText(key){
  return key==="budget"?"":(lower(key)?"≤":"≥")+limits[key];
}
function gauge(key,value,previous=null){
  const max=E.bounds[key], ratio=n=>100*n/max+"%", hasGoal=key!=="budget";
  const goal=hasGoal?ratio(limits[key]):null, ok=hasGoal && met(key,value);
  return `<span class="gauge ${hasGoal?(ok?"met":"off"):"cash"}">
    <span class="track" role="meter" aria-label="${label(key)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}">
      ${hasGoal?`<span class="zone" style="${lower(key)?"left:0;width:"+goal:"right:0;left:"+goal}"></span>`:""}
      <span class="fill" style="width:${ratio(value)}"></span>
      ${previous!==null&&previous!==value?`<span class="oldPin" style="left:${ratio(previous)}"></span>`:""}
      ${hasGoal?`<span class="goalPin" style="left:${goal}"></span>`:""}
      <span class="projection" hidden></span>
    </span>
    <span class="scale"><span>0</span>${hasGoal?`<span class="goalText" style="left:${goal}"><span>${t("目标","Goal")} </span>${targetText(key)}</span>`:""}<span>${max}</span></span>
  </span>`;
}
function metric(key,s){
  const max=E.bounds[key], actual=s[key], ok=key!=="budget"&&met(key,actual);
  const hint=key==="budget"?t("可用预算","Available budget"):t("目标 ","Goal ")+targetText(key);
  return `<button data-open="goals" data-key="${key}" class="metric ${ok?"atGoal":""}" aria-label="${label(key)} ${actual} / ${max} · ${hint}">
    <span class="measure">${icon(key,17)}<span>${label(key,true)}</span>${ok?icon("check",14):""}<strong>${actual}</strong><output hidden></output></span>
    ${gauge(key,actual)}</button>`;
}
function statusBar(){
  const s=E.snapshot(game);
  const phases=["event","oil","actions","audit"], index=phases.indexOf(game.phase);
  const names=t(["事件","资金","行动","审计"],["Event","Funding","Actions","Audit"]);
  const reached=Object.keys(limits).filter(k=>met(k,s[k])).length;
  return `<section class="status">
    <div class="rail"><b>${year(game.round)} <i>/ 5</i></b>
    <div class="steps">${phases.map((p,i)=>`<span ${i===index?'aria-current="step"':""} class="${i<index?"past":""}"><i>${i<index?"✓":i+1}</i>${names[i]}</span>`).join("")}</div>
    <button class="targets" data-open="goals">${icon("flag",17)} ${t("达标","Goals")} ${reached}/4</button>
    <button data-open="city">${icon("cards",17)} ${t("已建","Built")} ${game.built.length}</button></div>
    <div class="metrics">${keys.map(k=>metric(k,s)).join("")}</div>
    ${mission()}
  </section>`;
}
function letterName(id){
  return {
    pair:t("港口工会","Dockworkers"), build:t("市政厅","City Hall"),
    emissions:t("气候小组","Climate group"), oilfree:t("学生会","Student council"),
    outreach:t("居民协会","Residents"), repairs:t("维修队","Maintenance crew")
  }[id];
}
function letterText(id){
  return {
    pair:t("请两位玩家支持同一项目。","Get two players to back the same project."),
    build:t("今年至少建成一个项目。","Build at least one project this year."),
    emissions:t("有效排放比年初降低 2 点。","Cut effective emissions by 2 from the start of the year."),
    oilfree:t("拒绝石油红利，再建成一个项目。","Decline the dividend and build one project."),
    outreach:t("今年安排一次公众沟通。","Hold one outreach session this year."),
    repairs:t("完成一次应急维护。","Carry out one repair this year.")
  }[id];
}
function letterNote(){
  const mail=E.letter(game);
  if(!mail)return "";
  const {id,progress,total,done,reward,amount,penalty}=mail;
  const locked=id==="oilfree"&&game.logs.some(l=>l.round===game.round && l.type==="oil"&&l.accept);
  const last=game.phase==="audit";
  const stamp=done?t("已完成","Met"):locked||last?t("未完成","Missed"):progress+"/"+total;
  const bonus=label(reward,true)+" +"+(done?amount:1);
  const loss=last&&!penalty?t("预算已空","No budget left"):t("预算 −1","Budget −1");
  return `<aside class="letter ${done?"fulfilled":locked||last?"missed":""}" data-id="${id}" data-progress="${progress}">
    <div class="sender">${icon("mail",18)} ${t("居民来信","Request")} · ${letterName(id)}<b>${stamp}</b></div>
    <div class="request">${letterText(id)}</div>
    <div class="stakes">${!locked&&(!last||done)?`<span class="good">${done?t("审计时 ","At audit "):t("达成 ","Meet ")}${bonus}${done&&!amount?t("（已满）"," (max)"):""}</span>`:""}
    ${done?"":`<span class="bad">${t("未达成 ","Miss ")}${loss}</span>`}</div>
  </aside>`;
}
function chanceName(id){
  return {tide:t("趁潮出港","Catch the tide"),power:t("大风并网","Harness the gale"),crew:t("召集志愿者","Rally volunteers"),ice:t("破冰抢修","Break the ice")}[id];
}
function chance(){
  const offer=E.gambleOffer(game);
  if(!offer)return "";
  const {id,taken,won}=offer;
  const effect=win=>deltas(diff(E.gamblePreview(game,win)));
  return `<aside class="chance ${taken?"drawn":""}">
    <div class="sender">${icon("dice",20)} ${chanceName(id)} <b>${taken?(won?t("成功","Success"):t("失利","Setback")):t("自选","Optional")}</b></div>
    ${taken?`<div class="request" role="status">${deltas(game.logs.find(l=>l.type==="gamble"&&l.round===game.round).diff)}</div>`:`<div class="odds"><span>50%　${effect(true)}</span><span>50%　${effect(false)}</span></div>
      <button id="gamble">${icon("dice",18)} ${t("试试运气","Take the chance")}</button>
      <small>${t("直接选红利方案即可跳过","Choose a dividend option to skip")}</small>`}
  </aside>`;
}
function promptLine(text){
  return `<div class="promptLine">${icon("flag",18)} ${text}</div>`;
}
const eventArt = {rain:10,"energy-price":7,construction:6,cruise:2,sorting:1,"grid-peak":4,"budget-cut":5,civic:14,cold:12,target:13};
function eventBoard(){
  const e=game.currentEvent, text=card(e), ok=e.conditional&&E.has(game,e.conditional.project);
  const income=game.logs.find(l=>l.round===game.round&&l.type==="income");
  return `<article class="decision">
    <div class="scene">${vignette(eventArt[e.id])}${letterNote()}</div>
    <div class="decisioncopy">
      ${promptLine(e.choice?t("一起选一项应对方案","Decide together · Choose one response"):t("确认本年事件的影响","Review this year’s outcome"))}
      <h2>${text.title}</h2><p>${text.choice?text.text:ok?text.resultText:text.failureText}</p>
      ${e.conditional?`<small>${nameOf(e.conditional.project)} · ${ok?t("已建","Built"):t("未建","Not built")}</small>`:""}
      <div class="decisions">${(text.choice||[null]).map((c,i)=>`<button data-event-choice="${i}"><b>${c?c.label:t("确认并进入资金选择","Confirm and review funding")}</b><span>${deltas(diff(E.eventPreview(game,i)))}</span>${icon("arrow",20)}</button>`).join("")}</div>
      ${income?`<small>${t("年度拨款","Annual funding")} ${fmt(income.diff.budget||0)}</small>`:""}
    </div></article>`;
}
function oilBoard(){
  const next=E.oilPreview(game,true), eventLog=game.logs.find(l=>l.type==="event"&&l.round===game.round);
  return `<article class="decision">
    <div class="scene">${vignette(8)}${letterNote()}${chance()}</div>
    <div class="decisioncopy">
      ${promptLine(t("决定本年的资金来源","Choose how to fund this year"))}
      <h2>${t("接受石油红利？","Take the oil dividend?")}</h2>
      <p>${t("每领一次红利，悖论和有效排放各增加 1。","Each dividend adds 1 to paradox and effective emissions.")}</p>
      <div class="forecast">${["budget","paradox","effective"].map(k=>`<span>${label(k,true)}<b>${E.snapshot(game)[k]} → ${next[k]}</b></span>`).join("")}</div>
      ${next.paradox>2?`<p class="warning">${t("悖论超标，无法达成深度转型。","Excess paradox rules out a deep transition.")}</p>`:""}
      <div class="dual"><button class="secondary" id="declineOil">${t("拒绝红利","Decline")}</button><button class="primary" id="acceptOil">${t("接受","Accept")} · ${label("budget")} ${fmt(next.budget-game.budget)}</button></div>
      <button class="link" data-open="market">${icon("book",16)} ${t("先看本年项目","Preview projects")} ${icon("arrow",15)}</button>
      <div class="inlineLog">${card(game.currentEvent).title}　${deltas(eventLog.diff)}</div>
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
  const m=E.modifiers(game,p);
  const note=m.penalty?`<span class="bad">${t("缺少","Missing ")}${nameOf(p.prerequisite)}</span>`:
    m.synergy?t("联动生效","Synergy active"):p.id==="climate-budget"?t("次年起每年预算 +1","+1 budget each year from next year"):"";
  const supportLabel=backed?t("已支持","Backed"):t("支持","Back");
  const status=ready?t("可建设","Ready"):full?t(`还差 ${cost-game.budget} 预算`,`Short ${cost-game.budget}`):!possible?t("人手不足","Too few turns"):t("人支持","backers");
  const backerText=`${backers.length}/${need} ${status}`;
  return `<article class="project ${ready?"ready":""}">
    <button class="photo" data-detail="${id}" aria-label="${local.title}">${vignette(studies[id])}</button>
    <div class="inside">
      <div class="location">${cat(p.city)}　·　${label("budget")} ${cost<p.cost?`<s>${p.cost}</s> `:""}<b>${cost}</b></div>
      <button class="name" data-detail="${id}">${local.title} <sup>↗</sup></button>
      <div class="effects">${deltas(diff(E.preview(game,p)),"budget")}</div>
      ${note?`<small class="hint">${note}</small>`:""}
      <div class="pair">
        <span class="backs" title="${backers.map(n=>player(n)).join(", ")}">
          ${Array.from({length:Math.max(need,backers.length)},(_,i)=>`<i class="${i<backers.length?"filled":""}">${i<backers.length?backers[i]+1:""}</i>`).join("")}
          <small>${backerText}</small>
        </span>
        ${refreshMode?`<button class="replace" data-refresh="${id}">${t("换掉","Replace")} ${icon("refresh",14)}</button>`:`
          <button data-support="${id}" ${dim(!canBack)} ${full?"hidden":""}>${supportLabel} ${backed?icon("check",14):t("· 1 行动","· 1 AP")}</button>
          <button data-build="${id}" ${dim(!ready)} ${!full?"hidden":""}>${t("建设","Build")} · ${cost} ${icon("arrow",15)}</button>`}
      </div>
    </div></article>`;
}
function canUndo(){return ["quick","support"].includes(tape.at(-1)?.[0])}
function turnBoard(){
  const current=game.players[game.activePlayer], ap=current.actions, last=game.activePlayer===count-1;
  const endTurn=last?t("年度审计","Go to audit"):t(`交给玩家 ${game.activePlayer+2}`,`Pass to player ${game.activePlayer+2}`);
  const ready=game.market.find(canBuild), hasSupport=game.market.some(p=>supporters(p).length);
  const action=refreshMode?t("点选要换掉的项目。","Choose which project to replace."):
    ready?t(`点击「建设」落地${nameOf(ready.id)}，不消耗行动点。`,`Select Build on ${nameOf(ready.id)} for 0 AP.`):
    !ap?t(`行动已用完，点击「${endTurn}」。`,`No AP left. Select “${endTurn}”.`):
    !game.market.length?t("项目已用完，可以沟通或维护。","No projects left. Use outreach or repairs."):
    hasSupport?t("凑齐支持人数即可建设，交接后由下一位接力。","Gather enough backers to build. Pass to let others join."):
    t("点击「支持」选项目。凑齐人数后，花预算建设。","Back a project. Once enough players join, pay to build.");
  const quick=(id,key,name)=>`<button class="minor" id="${id}" ${dim(refreshMode||!ap||!game.budget||game[key]>=10)}>
    ${icon(key,19)}<span>${name} <em>${game[key]>=10?t("已满","max"):"+1"}</em><small>${t("1 行动 · 1 预算","1 AP · 1 budget")}</small></span></button>`;
  return `<section class="turn">
    <aside class="council">
      <div class="who">
        <button data-open="crew">${icon(current.id,22)}<b>P${game.activePlayer+1}</b> ${card(current).name} ${icon("down",15)}</button>
        <span class="aps">${t("剩余行动","AP")} <b>${ap} / 2</b><i class="${ap>0?"on":""}"></i><i class="${ap===2?"on":""}"></i></span>
      </div>
      <div class="minors">${quick("dialogueAction","support",t("公众沟通","Outreach"))}${quick("maintenanceAction","resilience",t("应急维护","Repairs"))}</div>
      <button class="primary ${ap||ready?"later":""}" id="nextPlayerButton" ${dim(refreshMode)}>${endTurn} ${icon("arrow")}</button>
    </aside>
    <div class="turnHead"><h2>${refreshMode?t("选择换牌","Choose a project"):t("项目市场","Projects")}</h2>
      ${promptLine(action)}
      <div class="tools">
        <button id="undo" ${dim(!canUndo()||refreshMode)}>${icon("undo",16)}${t("撤回","Undo")}</button>
        <button id="refreshButton" ${dim(game.marketRefreshed||!game.deck.length||!ap)}>${icon("refresh",16)}${refreshMode?t("取消","Cancel"):game.marketRefreshed?t("已换牌","Redraw used"):t("换牌 · 1 行动","Redraw · 1 AP")}</button>
      </div>
    </div>
    <div class="market">${game.market.map(marketCard).join("")||t("项目牌已用完","No projects left.")}</div>
    <div class="footnotes">${letterNote()}<div class="recent" role="status">${icon("history",16)} ${describe(game.logs[0])}</div></div>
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
    case "gamble":msg=chanceName(l.id)+" · "+(l.won?t("成功","Success"):t("失利","Setback"));break;
    case "oil":msg=l.accept?t("接受石油红利","Accepted oil dividend"):t("拒绝石油红利","Declined oil dividend");break;
    case "support":msg=t("支持","Backed ")+nameOf(l.id);break;
    case "refresh":msg=t("换牌","Redraw")+" · "+nameOf(l.id)+" → "+nameOf(l.next);break;
    case "build":msg=t("建成","Built ")+nameOf(l.id)+[l.discount&&byRole(l.discount).name,l.engineer&&t("工程师","Engineer"),l.penalty&&t("缺少配套","Missing prerequisite"),l.synergy&&t("联动","Synergy")].filter(Boolean).map(s=>" · "+s).join("");break;
    case "dialogue":msg=t("公众沟通","Outreach");break;
    case "maintenance":msg=t("应急维护","Repairs");break;
    case "audit":
      msg=l.penalty?t("高排放扣分","High emissions penalty"):t("年度审计","Annual audit");
      if(l.letter)msg+=" · "+letterName(l.letter.id)+(l.letter.done?" ✓":" ×");
      break;
  }
  return `<b>${Number.isInteger(l.player)?`P${l.player+1} · `:""}${msg}</b> ${Object.keys(l.diff).length?deltas(l.diff):""}`;
}

function comparison(before,after){
  return `<div class="compare">${keys.map(k=>`<div>
    <span>${label(k)}</span>
    ${gauge(k,after[k],before[k])}
    <b>${before[k]} → ${after[k]}</b>
  </div>`).join("")}</div>`;
}
function historyLines(){
  const points=[game.history[0].start,...game.history.map(h=>h.end)];
  return `<div class="trends">${keys.map(k=>{
    const px=i=>i*110/(points.length-1), py=v=>36-32*v/E.bounds[k];
    return `<div><b>${label(k,true)}</b><svg viewBox="-4 -1 118 43" role="img" aria-label="${label(k)} ${points.map(s=>s[k]).join(" → ")}">
      ${k==="budget"?"":`<path d="M0 ${py(limits[k])}h110" stroke="#8599a4" stroke-width="1" stroke-dasharray="3 3"/>`}
      <polyline fill="none" stroke="currentColor" stroke-width="2" points="${points.map((s,i)=>px(i)+","+py(s[k])).join(" ")}"/>
      ${points.map((s,i)=>`<circle cx="${px(i)}" cy="${py(s[k])}" r="2.8" fill="currentColor"><title>${i?year(i):t("开局","Start")} · ${s[k]}</title></circle>`).join("")}</svg>
      <small>${points.map(s=>s[k]).join(" · ")}</small></div>`;
  }).join("")}</div>`;
}
function auditBoard(){
  const end=E.auditPreview(game), built=game.built.filter(p=>p.builtRound===game.round);
  const finish=end.support===0||end.resilience===0||game.round===5;
  return `<div class="review">
    <section>${promptLine(finish?t("核对变化，查看结局","Review the changes and finish"):t("核对本年变化，再进入下一年","Review the changes and start next year"))}<h2>${t("年度审计","Annual audit")}</h2>
    <small>${t("年初 → 年末","Opening → closing")}</small>
    ${comparison(game.yearStart,end)}
    ${end.emissions>=13?`<p class="warning">${t(`账面排放 ${end.emissions}，公众支持 −1`,`Recorded emissions ${end.emissions} · Support −1`)}</p>`:""}</section>
    <section class="yearbook"><h3>${t("本年建设","Built this year")} · ${built.length}</h3>
    ${builtList(built,false)}${letterNote()}
    ${finish?"":`<small>${t("次年预算","Next year’s funding")} +${Math.min(E.has(game,"climate-budget")?4:3,20-end.budget)}</small>`}
    <div class="dual"><button id="backToTurn" class="secondary">${t("返回行动","Back to turn")}</button>
    <button class="primary" id="auditButton">${finish?t("最终结算","Finish"):year(game.round+1)} ${icon("arrow")}</button></div></section></div>`;
}
function builtList(built,withYear=true){
  return built.map(p=>`<div class="built">${vignette(studies[p.id])}<b>${card(p).title}</b>${withYear?`<small>${year(p.builtRound)}</small>`:""}</div>`).join("")||`<p class="small">${t("暂无建成项目","No completed projects")}</p>`;
}
function result(){
  const level=E.level(game), s=E.snapshot(game);
  const [title,img] = {
    success:[t("深度转型","Deep transition"),7],
    limited:[t("有限转型","Partial transition"),2],
    failed:[t("转型受阻","Transition stalled"),8]
  }[level];
  const missing=Object.keys(limits).filter(k=>!met(k,s[k])).map(k=>label(k)+" "+(lower(k)?"↓":"↑")+Math.abs(limits[k]-s[k]));
  return `<section class="result">
    <div class="resultTitle"><div><h1>${title}</h1>
    <p>${t(`建成 ${game.built.length} 个项目 · 石油红利 ${game.oilAccepted} 次`,`${game.built.length} projects · ${game.oilAccepted} oil dividends`)}</p></div>${vignette(img)}</div>
    ${mission()}
    ${historyLines()}
    <div class="review"><section>
    <h3>${t("城市变化","City report")}</h3>${comparison(game.history[0].start,s)}
    <p class="${missing.length?"warning":"good"}">${missing.length?t("尚需 ","Still needed · ")+missing.join(" · "):t("四项目标全部达成","All four targets met")}</p>
    </section><section>
    <h3>${t("转型历程","The path you took")}</h3>
    <div class="timeline">${game.history.map(h=>`<div><b>${pad(h.round)}</b><span>${eventName(h.event)} <small>${h.projects.map(nameOf).join(" · ")||t("未建设","No builds")}${h.letter?" · "+letterName(h.letter.id)+(h.letter.done?" ✓":" ×"):""}</small></span><i>${label("effective",true)} ${h.end.effective}</i></div>`).join("")}</div>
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
    $("app").innerHTML=`<div class="table">${phase==="result"?"":statusBar()}${screens[phase]()}</div><div class="coast" aria-hidden="true"></div>`;
  }
  if(top) {window.scrollTo(0,0); $("app").setAttribute("tabindex","-1"); $("app").focus({preventScroll:true})}
}
function show(name){
  displayPreview(null);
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
    case "crew":
      title=t("角色分工","Council roles");
      body=roles.slice(0,count).map((r,i)=>`<div class="member">${icon(r.id,24)}<div><b>P${i+1}　${card(r).name}</b><p class="small">${card(r).note}</p></div>${game?.roleUsed[r.id]?`<small>${t("已用","Used")}</small>`:""}</div>`).join("");break;
    case "scenario":
      title=t("选择剧本","Choose a scenario");
      body=`<div class="scenarios">${Object.entries(scenarios()).map(([id,[label,copy]])=>`<button data-mode="${id}" aria-pressed="${mode===id}">${vignette({classic:7,harbor:2,heat:1}[id])}<span><b>${label} ${mode===id?"✓":""}</b><small>${copy}</small></span></button>`).join("")}</div>`;break;
    case "journal":
      title=t("决策记录","Decision log");
      body=`<div class="journal">${game.logs.map(l=>`<div><small>${pad(l.round)}</small><div>${describe(l)}</div></div>`).join("")||t("尚无决策。","No decisions yet.")}</div>`;break;
    case "goals":
      title=t("深度转型目标","Deep transition targets");
      body=`<div class="metricList">${keys.map(k=>`<div><b>${label(k)}　${E.snapshot(game)[k]}/${E.bounds[k]}</b>${gauge(k,E.snapshot(game)[k])}</div>`).join("")}</div>`+`<p>${t(`有效排放 ${game.emissions+game.paradox} ＝ 账面排放 ${game.emissions} ＋ 悖论 ${game.paradox}。`,`Effective emissions ${game.emissions+game.paradox} = ${game.emissions} recorded + ${game.paradox} paradox.`)}</p>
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
  gamble:()=>act("gamble"), acceptOil:()=>act("resolveOil",true),declineOil:()=>act("resolveOil",false),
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
  if(!b || b.disabled || (e.detail>1 && (b.id==="nextPlayerButton" || b.id==="passBelow" || b.id==="acceptOil" || b.id==="declineOil" || b.id==="gamble" || b.dataset.eventChoice!==undefined || b.hasAttribute("data-build")))) return;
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
for (const plate of ["scenes","studies","harbor"]) {
  document.body.style.setProperty?.("--"+plate,'url("'+art(plate)+'")');
}
syncLang();render();
if("serviceWorker" in navigator && location.protocol.startsWith("http") && !window.embeddedArt){
  navigator.serviceWorker.register("./sw.js?v=6").catch(()=>{});
}

// Preview only established outcomes. Chance draws remain hidden until the player commits.
function previewChoice(button){
  if(!game||!button||button.disabled)return null;
  const {eventChoice,build,detail}=button.dataset;
  if(eventChoice!==undefined)return E.eventPreview(game,Number(eventChoice));
  if(build||detail)return E.preview(game,project(build||detail));
  if(button.id==="acceptOil")return E.oilPreview(game,true);
  if(button.id==="auditButton")return E.auditPreview(game);
  if(["dialogueAction","maintenanceAction"].includes(button.id)){
    const key=button.id==="dialogueAction"?"support":"resilience";
    return {...E.snapshot(game),budget:game.budget-1,[key]:game[key]+1};
  }
  return null;
}
function displayPreview(button){
  if(!game||panel.open||!document.querySelectorAll)return;
  const next=previewChoice(button), current=E.snapshot(game);
  for(const metric of document.querySelectorAll(".status .metric")){
    const key=metric.dataset.key, output=metric.querySelector("output"), band=metric.querySelector(".projection");
    const change=next?next[key]-current[key]:0;
    band.hidden=output.hidden=!change;
    if(!change)continue;
    const better=lower(key)?change<0:change>0;
    output.textContent="→ "+next[key];
    output.className=better?"good":"bad";
    band.classList.toggle("worse",!better);
    band.style.left=Math.min(next[key],current[key])/E.bounds[key]*100+"%";
    band.style.width=Math.abs(change)/E.bounds[key]*100+"%";
  }
}
for(const type of ["pointerover","focusin"]){
  document.addEventListener(type,event=>{
    if(event.pointerType==="touch")return;
    const button=event.target.closest("button");
    if(button&&!button.contains(event.relatedTarget))displayPreview(button);
  });
}
for(const type of ["pointerout","focusout"]){
  document.addEventListener(type,event=>{
    const button=event.target.closest("button");
    if(button&&!button.contains(event.relatedTarget))displayPreview(null);
  });
}
