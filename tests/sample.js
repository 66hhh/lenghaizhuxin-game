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
  turn(lang){
    this.setup(lang);
    mode="harbor";start();act("resolveEvent",1);act("resolveOil",false);
    act("support","grid");act("support","walkway");act("pass");act("support","walkway");
  },
  check(lang,scenario,n){
    let checks=0;
    const overflow=new Set();
    const verify=phase=>{
      checks++;
      if(document.body.dataset.phase!==phase)throw Error("Expected "+phase);
      if(document.documentElement.scrollWidth>innerWidth+1)overflow.add(phase);
      if(panel.open && panel.scrollWidth>panel.clientWidth+1)overflow.add(modal);
      if(!zh&&/[一-龥]/.test($("app").innerText))throw Error("Untranslated text in "+phase);
      if(game&&JSON.stringify(game)!==JSON.stringify(restore(saved)))throw Error("Save mismatch");
    };
    const click=selector=>{
      const el=document.querySelector(selector);
      if(!el||el.disabled)throw Error("Unavailable: "+selector);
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
    return (overflow.size?"OVERFLOW "+Array.from(overflow).join(","):"PASS")+" · "+checks+" checks";
  }
};
