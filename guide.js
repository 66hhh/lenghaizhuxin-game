"use strict";

// Build the text when a panel opens, so it always follows the current language.
function guideTargets() {
  const targets = [
    [t("有效排放", "Effective emissions"), "≤ 6"],
    [t("公众支持", "Public support"), "≥ 4"],
    [t("系统韧性", "Resilience"), "≥ 5"],
    [t("悖论", "Paradox"), "≤ 2"]
  ];
  return `<dl class="lh-targets">${targets.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}

function guideHTML(step) {
  const slide = (image, title, body, example) => `
    <section class="lh-tour">
      <img class="lh-panorama" src="${art(image)}" alt="">
      <h3>${title}</h3>
      <p>${body}</p>
      ${example}
    </section>`;
  const compare = items => `<dl class="lh-compare">${items.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>`;

  switch (step) {
    case 0: {
      const storm = card(events.find(e => e.id === "rain"));
      return slide("waterfront",
        t("暴雨将至，要花钱加固岸线吗？", "A storm is coming. Reinforce the shore?"),
        t("你们有五年时间共同为港口城市减排。每年先处理一件城市事件。一起商量，再由一人操作，结果立即生效。以极端降雨为例，团队有两个选择。",
          "You have five years to cut emissions in a port city. Each year starts with an event. Discuss it together, then have one person confirm the response. The effects are immediate. Here’s a sample event."),
        compare(storm.choice.map(option => [option.label, option.detail])));
    }
    case 1:
      return slide("entity-paradox-oil-dividend",
        t("要用石油红利资助减排吗？", "Use oil money to fund the transition?"),
        t("每年都能决定是否接受石油红利。每次接受都会增加 1 点悖论，计入有效排放。第三次起，红利固定为 1 点预算。",
          "Each year you can accept or decline the oil dividend. Each payout adds 1 paradox to your effective emissions for the rest of the game. The payout drops to 1 budget by the third time you accept."),
        compare([
          [t("首次接受", "First payout"), t("预算 +3", "+3 budget")],
          [t("第二次", "Second"), t("预算 +2", "+2 budget")],
          [t("第三次起", "Third onward"), t("预算 +1", "+1 budget")]
        ]));
    case 2:
      return slide("governance",
        t("每人每年可用 2 个行动点", "Each player gets 2 AP a year"),
        t("轮到你时，花 1 个行动点「支持」一个项目。同一年里，你只能支持同一项目一次。想换掉一个项目也要花 1 个行动点，全队每年只能换牌一次。",
          "On your turn, use Back to spend 1 action point (AP) on a project. You can back each project once per year. Redraw replaces one project for 1 AP, once a year for the whole team."),
        compare([
          [t("公众沟通", "Outreach"), t("1 行动点 + 1 预算，公众支持 +1", "1 AP and 1 budget for +1 public support")],
          [t("应急维护", "Repairs"), t("1 行动点 + 1 预算，系统韧性 +1", "1 AP and 1 budget for +1 resilience")]
        ]));
    case 3:
      return slide("entity-project-waste-to-energy",
        t("凑齐支持后，记得点「建设」", "Enough backers? Select Build"),
        t("凑齐不同玩家的支持后，当前玩家可以花团队预算建设项目。即使行动点已用完，也能建设。以三人局的残余垃圾能源回收项目为例。",
          "When enough different players have backed a project, the current player can spend the team’s budget to build it, even with no AP left. Here’s the Waste-to-Energy Plant in a three-player game."),
        compare([
          [t("两人支持", "Two backers"), t("每人 1 行动点", "1 AP each")],
          [t("建设", "Build"), t("3 预算，0 行动点", "3 budget, 0 AP")]
        ]));
    case 4:
      return slide("port",
        t("年度审计前检查待建项目", "Build before the annual audit"),
        t("完成行动后把设备交给下一位。最后一人结束后，年度审计会清空未建项目的支持。有效排放 = 账面排放 + 悖论。第五年末同时达到下列目标，即可实现深度转型。",
          "Pass the device after each turn. After the last turn, the annual audit clears all backing on unbuilt projects. Add paradox to recorded emissions to get effective emissions. Meet all four targets at the end of year five for a deep transition."),
        guideTargets());
    default:
      return "";
  }
}

function rulesHTML() {
  const row = (label, text) => `<div><dt>${label}</dt><dd>${text}</dd></div>`;
  const roleRows = roles.map(role => {
    const { name, note } = card(role);
    const fourth = role.id === "budget" ? t("（仅四人局）", " (4 players only)") : "";
    return `<li><span>${role.code}</span><div><b>${name}${fourth}</b><p>${note}</p></div></li>`;
  });
  return `<div class="lh-rules">
    <section>
      <h3>${t("五年目标", "Five-year targets")}</h3>
      <p>${t("3–4 人共用一台设备，轮流操作，共享预算和结局。有效排放 = 账面排放 + 悖论。第五次年度审计后同时达到四项目标，城市实现深度转型。",
        "3–4 players share one device, one budget and one outcome. Effective emissions = recorded emissions + paradox. Meet all four targets after the fifth annual audit for a deep transition.")}</p>
      ${guideTargets()}
    </section>
    <section>
      <h3>${t("年初决策", "Opening decisions")}</h3>
      <p>${t("初始预算 8。第二年起，每年年初预算 +3。建成「年度气候预算」后，从次年起改为每年 +4。",
        "Start with 8 budget. From year two, gain 3 at the start of each year. Build Annual Climate Budget to raise that income to 4 starting the next year.")}</p>
      <p>${t("每年会揭开一张事件牌。有的事件由全队选择应对方式，有的取决于已建项目。比如「港口用电高峰」发生时，电网容量已升级则韧性 +1，否则 −1。",
        "Draw one event a year. Some require a team decision. Others depend on what you’ve built. A Port Power Surge gives +1 resilience with Grid Upgrade or −1 without it.")}</p>
      <p>${t("再决定是否接受石油红利。首次接受预算 +3，第二次 +2，之后每次 +1。每次接受悖论 +1。拒绝不影响下一次金额。",
        "Then decide on the oil dividend. The first payout adds 3 budget, the second adds 2 and each later payout adds 1. Each adds 1 paradox. Declining preserves the next payout.")}</p>
    </section>
    <section>
      <h3>${t("轮流行动", "Taking turns")}</h3>
      <p>${t("每人每年轮到一次，每回合有 2 个行动点。可以提前结束回合，剩余行动点作废。",
        "Each player takes one turn per year with 2 action points (AP). Ending a turn early forfeits unused AP.")}</p>
      <dl class="lh-actions">
        ${row(t("支持", "Back"), t("花 1 个行动点支持一个项目。每人每年对同一项目只能支持一次。四人局每个项目的基础支持人数比三人局多 1 人。", "Pay 1 AP to back a project. Each player can back it once per year. Four-player games require one extra backer per project."))}
        ${row(t("建设", "Build"), t("支持人数达标且预算充足时，当前玩家可支付预算建设，消耗 0 行动点。效果立即生效，有余牌时自动补牌。", "Once there are enough backers and funds, pay the cost for 0 AP. Apply the effects immediately and draw a replacement if available."))}
        ${row(t("公众沟通", "Outreach"), t("花 1 个行动点和 1 点预算，公众支持 +1。", "Spend 1 AP and 1 budget for +1 public support."))}
        ${row(t("应急维护", "Repairs"), t("花 1 个行动点和 1 点预算，系统韧性 +1。", "Spend 1 AP and 1 budget for +1 resilience."))}
        ${row(t("换牌", "Redraw"), t("有余牌时，花 1 个行动点替换一个项目，原有支持作废。全队每年限一次。", "If the deck has cards, spend 1 AP to replace one project. Its backing is lost. Once per team per year."))}
      </dl>
      <p>${t("建设顺序会改变效果。先建区域供热网络，再建残余垃圾能源回收项目，可额外减排 1 点。顺序颠倒则额外增加 1 点韧性。电网未升级也可建港口岸电，但要损失 2 点韧性。",
        "Order matters. Build District Heating before the Waste-to-Energy Plant to cut emissions by 1 more point. Reverse the order to gain 1 extra resilience. Building Shore Power before Grid Upgrade costs 2 resilience.")}</p>
    </section>
    <section>
      <h3>${t("角色能力", "Role abilities")}</h3>
      <ul class="lh-crew">${roleRows.join("")}</ul>
      <p>${t("港口运营负责人必须亲自支持项目。其余能力由全队共享，谁点击建设都能触发。两项费用减免不能叠加，规划师优先，预算官的减免留给下一个项目。",
        "The Port Manager must personally back the project. All other abilities apply no matter who builds. Discounts never stack. If both apply, use the planner’s first and save the budget officer’s for the next project.")}</p>
    </section>
    <section>
      <h3>${t("年度审计", "Annual audit")}</h3>
      <p>${t("最后一人结束回合后进入审计。若账面排放 ≥ 13，公众支持 −1。未建项目保留到下一年，支持人数清零。若审计后公众支持或韧性为 0，转型立即受阻。",
        "After the last turn, lose 1 public support if recorded emissions are 13 or more. Unbuilt projects stay on offer, but all backing expires. If public support or resilience is zero after the audit, the game ends in failure.")}</p>
      <p>${t("第五年末，若未达到深度转型条件，但有效排放 ≤ 7，且公众支持和韧性都大于 0，则实现有限转型。其余情况为转型受阻。",
        "If you miss the four targets after year five, you still earn a partial transition with effective emissions of 7 or less and both public support and resilience above zero. Otherwise the transition fails.")}</p>
    </section>
  </div>`;
}

function conceptsHTML() {
  const plant = projects.find(p => p.id === "arc");
  const surge = card(events.find(e => e.id === "grid-peak"));
  const engineer = card(roles.find(r => r.id === "engineer"));
  const pieces = [
    {
      code: plant.code, kind: t("项目", "Project"), title: card(plant).title,
      photo: "entity-project-waste-to-energy", alt: t("哥本哈根冬季的垃圾能源回收厂", "Waste-to-energy plant in Copenhagen in winter"),
      stat: t("基础预算 3 · 三人局需 2 人支持", "Base cost 3 · 2 backers in a 3-player game"),
      rule: t("账面排放 −1，系统韧性 +1。若已建区域供热网络，账面排放再减 1。", "Emissions −1, resilience +1. Reduce emissions by 1 more if you’ve already built District Heating.")
    },
    {
      code: "EVENT 07", kind: t("事件", "Event"), title: surge.title,
      photo: "entity-event-port-power-peak", alt: t("夜幕下的奥斯陆港与岸电设备", "Shore power equipment at the Port of Oslo at dusk"),
      stat: t("检查电网容量升级情况", "Check for Grid Upgrade"),
      rule: surge.effectText
    },
    {
      code: "ROLE 02", kind: t("角色", "Role"), title: engineer.name,
      photo: "entity-role-energy-water-engineer", alt: t("工程师在控制室查看监测数据", "Engineer reviewing data in the control room"),
      stat: t("团队能力 · 每年一次", "Team ability · Once a year"),
      rule: engineer.note
    },
    {
      code: "NORWAY PARADOX", kind: t("资金", "Funding"), title: t("石油红利", "Oil dividend"),
      photo: "entity-paradox-oil-dividend", alt: t("北海的油气平台与海上风机", "An oil platform and wind turbines in the North Sea"),
      stat: t("预算 +3 / +2 / +1", "Budget +3 / +2 / +1"),
      rule: t("每次接受，悖论 +1，计入有效排放。第三次起，每次只能获得 1 点预算。", "Each payout adds 1 paradox to effective emissions. From the third payout onward, gain only 1 budget each time.")
    }
  ];
  return `<div class="lh-deck">${pieces.map(piece => `
    <article>
      <div class="lh-band"><b>${piece.kind}</b><span>${piece.code}</span></div>
      <img src="${art(piece.photo)}" alt="${piece.alt}" width="1280" height="768">
      <div class="lh-face">
        <h3>${piece.title}</h3>
        <strong>${piece.stat}</strong>
        <p>${piece.rule}</p>
      </div>
    </article>`).join("")}</div>`;
}
