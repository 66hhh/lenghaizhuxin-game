"use strict";
// UI fixture: no writes to the player's save or language preference.
storage.write = () => true;
storage.read = () => null;
window.sample = {
  switch(lang) {
    $("lang").value = lang;
    $("lang").dispatchEvent(new Event("change",{bubbles:true}));
  },
  setup(lang){
    panel.close();
    saved=null;mode="classic";count=3;returnHome();this.switch(lang);
  },
  pact(lang){
    this.setup(lang);
    mode="fjord";start();
  },
  openPlay(lang){
    this.setup(lang);
    start("bay-demo");
  },
  risk(lang,seed="bay-6"){
    this.setup(lang);start(seed);
    act("resolveEvent",0);act("resolveOil",false);
    for(let i=0;i<3;i++)act("pass");
    act("audit");act("resolveEvent",0);
  },
  turn(lang){
    this.setup(lang);
    mode="harbor";start();act("resolveEvent",1);act("resolveOil",false);
    act("support","grid");act("support","walkway");act("pass");act("support","walkway");
  },
  check(lang,scenario,n){
    let checks=0;
    const overflow=new Set();
    const verifyGauges=()=>{
      const fields=["budget","effective","support","resilience","paradox"];
      const values=E.snapshot(game);
      const gauges=[...document.querySelectorAll(".status .metrics .metric")];
      if(gauges.length!==fields.length)throw Error("Expected five gauges");
      const pct=(css,expected)=>css?.endsWith("%")&&Math.abs(parseFloat(css)-expected)<.001;
      for(const key of fields){
        const gauge=gauges.find(el=>el.dataset.key===key);
        const track=gauge?.querySelector(".track");
        if(!track?.getBoundingClientRect().width)throw Error("Missing gauge: "+key);
        const fill=track.querySelector(".fill");
        if(!pct(fill?.style.width,values[key]/E.bounds[key]*100))throw Error("Gauge value: "+key);
        const pin=track.querySelector(":scope > .goalPin");
        const target=game.fjord?E.charter(game.round).targets[key]:limits[key];
        if(target==null?!!pin:!pct(pin?.style.left,target/E.bounds[key]*100)){
          throw Error("Gauge target: "+key);
        }
      }
    };
    const verifyLetter=()=>{
      const letter=E.letter(game),el=$("app").querySelector(".letter");
      if(!letter){
        if(el)throw Error("Unexpected letter");
        return;
      }
      if(!el?.getBoundingClientRect().height || !el.innerText.trim())throw Error("Missing letter");
      if(el.dataset.id!==letter.id || el.dataset.progress!==String(letter.progress)){
        throw Error("Incorrect letter or progress");
      }
    };
    const verify=phase=>{
      checks++;
      if(document.body.dataset.phase!==phase)throw Error("Expected "+phase);
      if(document.documentElement.scrollWidth>innerWidth+1)overflow.add(phase);
      if(panel.open && panel.scrollWidth>panel.clientWidth+1)overflow.add(modal);
      if(!zh&&/[一-龥]/.test($("app").innerText))throw Error("Untranslated text in "+phase);
      if(game&&JSON.stringify(game)!==JSON.stringify(restore(saved)))throw Error("Save mismatch");
      if(game&&phase!=="result"){verifyGauges();verifyLetter()}
      if(phase==="actions"){
        for(const button of document.querySelectorAll("[data-build]:not([hidden])")){
          const item=game.market.find(p=>p.id===button.dataset.build);
          const price=E.cost(game,item)+" "+(zh?"预算":"budget");
          if(!button.textContent.includes(price))throw Error("Incorrect build cost or unit");
        }
      }
    };
    const click=selector=>{
      const el=document.querySelector(selector);
      if(!el||el.disabled)throw Error("Unavailable: "+selector+" ("+mode+", "+lang+", step "+checks+")");
      el.click();
      if(panel.open&&modal==="ask")$("confirm").click();
    };
    this.setup(lang);verify("setup");
    for(const type of ["crew","rules","concept","tutorial","scenario","menu","share"]){
      show(type);verify("setup");click("#close");
    }
    click('[data-count="'+n+'"]');click('#scenario');click('[data-mode="'+scenario+'"]');
    click("#startButton");
    const goals=scenario==="harbor"?["grid","shore-power"]:["district-heat","arc"];
    const rank=p=>p.id===goals[0]?6:p.id===goals[1]?5:-(p.effect.emissions||0);
    for(let y=1;y<=5;y++){
      verify("event");
      const second=["target","budget-cut"].includes(game.currentEvent.id);
      click('[data-event-choice="'+(second?1:0)+'"]');
      verify("oil");click("#declineOil");verify("actions");
      const picks=game.market.filter(rank).sort((a,b)=>rank(b)-rank(a)).slice(0,2);
      for(let i=0;i<n;i++){
        for(const p of picks){
          for(const key of ["support","build"]){
            const selector='[data-'+key+'="'+p.id+'"]:enabled';
            if(document.querySelector(selector)){click(selector);verify("actions")}
          }
        }
        if(i===0){
          const before=JSON.stringify(game);
          this.switch(lang==="zh"?"en":"zh");verify("actions");this.switch(lang);
          click("#brand");click("#resume");
          if(JSON.stringify(game)!==before)throw Error("Resume mismatch");
        }
        click(innerWidth<=760 ? "#passBelow" : "#nextPlayerButton");
      }
      verify("audit");click("#auditButton");
    }
    verify("result");
    if(E.level(game)!=="success")throw Error("Unexpected ending");
    click("#replay");verify("event");

    // Check the new open-play flow independently of the fixed challenge decks.
    this.openPlay(lang);verify("event");
    if(!E.letter(game))throw Error("No first-year letter");
    start("bay-0");verify("event");
    if(E.letter(game)?.id!=="pair")throw Error("Expected the two-backer letter");
    const original=$("app").querySelector(".letter").innerText;
    this.switch(lang==="zh"?"en":"zh");verify("event");
    if(original===$("app").querySelector(".letter").innerText)throw Error("Untranslated letter");
    this.switch(lang);
    click('[data-event-choice="0"]');verify("oil");
    click("#declineOil");verify("actions");
    const back='[data-support="'+game.market[0].id+'"]';
    const pass=()=>click(innerWidth<=760 ? "#passBelow" : "#nextPlayerButton");
    click(back);verify("actions");
    if(E.letter(game).progress!==1)throw Error("Partial letter progress");
    click("#undo");verify("actions");
    if(E.letter(game).progress!==0)throw Error("Undo left stale letter progress");
    click(back);pass();click(back);verify("actions");
    if(!E.letter(game).done)throw Error("Two backers did not complete the letter");
    click("#brand");click("#resume");verify("actions");
    pass();pass();verify("audit");
    const expected=E.auditPreview(game);
    click("#auditButton");verify("event");
    if(!game.history[0].letter?.done||game.support!==expected.support)throw Error("Letter settlement");
    // Exercise both branches and verify that the outcome cannot be rerolled.
    for(const [seed,won] of [["bay-0",false],["bay-6",true]]){
      this.risk(lang,seed);verify("oil");
      const preview=E.gamblePreview(game,won);
      if(!preview||!$("gamble"))throw Error("Missing chance");
      click("#gamble");verify("oil");
      if($("gamble")||E.gambleOffer(game)?.won!==won||JSON.stringify(preview)!==JSON.stringify(E.snapshot(game)))throw Error("Chance settlement");
      this.switch(lang==="zh"?"en":"zh");verify("oil");this.switch(lang);
      click("#brand");click("#resume");verify("oil");
      if($("gamble")||E.gambleOffer(game)?.won!==won)throw Error("Rerolled");
      const accept=$("acceptOil");
      accept.focus({preventScroll:true});
      if(!document.querySelector(".metric .projection:not([hidden])"))throw Error("No meter preview");
      accept.blur();
      click("#acceptOil");verify("actions");
    }
    // The new scenario should be playable in either language without relying on hover.
    this.setup(lang);click('#scenario');click('[data-mode="fjord"]');
    click('[data-count="'+n+'"]');click('#startButton');verify('event');
    const route=[[[1,0],true,"blue-green"],[[0,1],false,"bike"],[[0,1],false,"walkway"],
      [[0,2],true,"grid"],[[0,1],false,"shore-power"]];
    const choose=(slot,i)=>click('[data-slot="'+slot+'"][data-idea="'+i+'"]');
    for (const [order,oil,id] of route){
      if(!$("confirmPact").disabled)throw Error("Can confirm incomplete ballot");
      choose(0,order[1]);verify("event");
      choose(1,order[0]);verify("event");
      choose(0,order[0]);verify("event"); // swap weights
      if(draft.join()!==order.join())throw Error("Priority swap");
      const forecast=E.allocation(game,order);
      if(game.round===1){
        this.switch(lang==="zh"?"en":"zh");verify("event");
        click(".pactStrip");verify("event");click("#close");this.switch(lang);
        if(draft.join()!==order.join())throw Error("Lost vote on language change");
      }
      if(+$("yearScore").textContent!==projectedGrade(forecast.next).points)throw Error("Score preview");
      click("#confirmPact");verify("oil");
      if(JSON.stringify(forecast.next)!==JSON.stringify(E.snapshot(game)))throw Error("Wrong settlement");
      click("#brand");click("#resume");verify("oil");
      click(oil?"#acceptOil":"#declineOil");verify("actions");
      for(let i=0;i<n;i++){
        if(!E.has(game,id)){
          click('[data-support="'+id+'"]');verify("actions");
          if(document.querySelector('[data-build="'+id+'"]:enabled')){
            click('[data-build="'+id+'"]');verify("actions");
          }
        }
        pass();
      }
      verify("audit");
      if(+$("yearScore").textContent!==100)throw Error("Annual grade");
      click("#auditButton");verify(game.history.length===5?"result":"event");
    }
    if(!document.querySelector('[data-verdict="perfect"]')||totalPoints()!==500)throw Error("Fjord result");
    click(".verdict button");verify("result");click("#close");
    click("#replay");verify("event");
    // Pre-upgrade saves use unprefixed seeds and must never gain side objectives.
    this.setup(lang);
    start("legacy");verify("event");click("#brand");
    if(!$("resume"))throw Error("Legacy save not recognized on home screen");
    click("#resume");verify("event");
    if(E.letter(game))throw Error("Legacy campaign gained a letter");
    return (overflow.size?"OVERFLOW "+Array.from(overflow).join(","):"PASS")+" · "+checks+" checks";
  }
};
