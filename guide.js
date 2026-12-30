"use strict";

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
      if(mode==="fjord")return slide("waterfront",
        t("今年把哪一项加倍？","Which policy gets double weight?"),
        t("分别选一项 ×2 和一项 ×1。收益和代价一起翻倍。看好顶部刻度，再点「通过议案」。","Choose one ×2 and one ×1. Both gains and costs scale. Check the meters, then ratify."),
        compare([
          [t("疏浚河口","Dredge the inlet")+" ×2",t("预算 −2，韧性 +2","−2 budget, +2 resilience")],
          [t("开通夜渡","Night ferries")+" ×1",t("预算 −1，排放 −1，支持 +1","−1 budget, −1 emissions, +1 support")],
          [t("明年","Next year"),t("码头改造的减排从 1 提升到 2","Dock retrofit cuts 2 emissions instead of 1")]
        ]));
      const storm = card(events.find(e => e.id === "rain"));
      return slide("waterfront",
        t("暴雨将至，要加固岸线吗？", "A storm is coming. Reinforce the shore?"),
        t("年初遇到突发事件，全队一起商量对策。",
          "Each year starts with a city event. Decide together how to respond."),
        compare(storm.choice.map(option => [option.label, option.detail])));
    }
    case 1:
      return slide("entity-paradox-oil-dividend",
        t("接受石油红利吗？", "Take the oil dividend?"),
        t("每年可领一次。每次接受，悖论 +1，计入有效排放。",
          "You can take one payout a year. Each adds 1 paradox to effective emissions."),
        compare([
          [t("首次", "First"), t("预算 +3", "+3 budget")],
          [t("第二次", "Second"), t("预算 +2", "+2 budget")],
          [t("第三次起", "Third onward"), t("预算 +1", "+1 budget")]
        ]));
    case 2:
      return slide("governance",
        t("每人每年 2 个行动点", "Two action points per player each year"),
        t("轮流操作。以下行动每次花 1 个行动点。",
          "Take turns. Each action below costs 1 action point (AP)."),
        compare([
          [t("支持", "Back"), t("同一项目每人每年限一次", "Once per project per player each year")],
          [t("公众沟通", "Outreach"), t("预算 −1，公众支持 +1", "−1 budget, +1 public support")],
          [t("应急维护", "Repairs"), t("预算 −1，韧性 +1", "−1 budget, +1 resilience")],
          [t("换牌", "Redraw"), t("全队每年限一次", "Once per team per year")]
        ]));
    case 3:
      return slide("entity-project-waste-to-energy",
        t("支持人数达标后，点击「建设」", "Enough backers? Select Build"),
        t("建设不花行动点。三人局建一座垃圾能源回收厂需要这些投入。",
          "Building costs no AP. Here’s what a Waste-to-Energy Plant costs with three players."),
        compare([
          [t("支持", "Back"), t("两人各花 1 个行动点", "Two players spend 1 AP each")],
          [t("建设", "Build"), t("全队共花 3 点预算", "The team pays 3 budget")]
        ]));
    case 4:
      return slide("port",
        t("第五年末的四项目标", "Meet all four targets by year five"),
        t("最后一人结束后进行年度审计，未建项目的支持清零。有效排放 = 账面排放 + 悖论。",
          "After the last turn, the annual audit clears all project backing. Effective emissions = recorded emissions + paradox."),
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
    return `<li><b>${name}${fourth}</b><p>${note}</p></li>`;
  });
  return `<div class="lh-rules">
    <section>
      <h3>${t("深度转型", "Deep transition")}</h3>
      <p>${t("第五年末须同时达标。有效排放 = 账面排放 + 悖论。",
        "Meet all four targets after the fifth audit. Effective emissions = recorded emissions + paradox.")}</p>
      ${guideTargets()}
    </section>
    <section>
      <h3>${t("峡湾五年","Fjord Pact")}</h3>
      <p>${t("三项议案，一项 ×2，一项 ×1，第三项搁置。收益和代价按倍数合计，不能透支。上年 ×2 的议案或已建工程可能加强今年的议案，效果不叠加。","Allocate ×2 and ×1 to two different policies. Gains and costs scale together. Do not overdraw. Last year’s ×2 policy or earlier projects can improve a policy once.")}</p>
      <p>${t("第二年起，港区扩张每年新增 2 点排放。点开计分册查看五年目标。每项 20 分，重点项 40 分。年度全达标并建成新项目再得 20 分。","Starting in year two, port growth adds 2 emissions annually. See the scorebook for all targets. Each earns 20, the focus earns 40. Meet all targets and complete a new build that year for 20 extra.")}</p>
      <p>${t("五年建成至少 5 项，累计 360 分并完成深度转型即过关。440 分获金奖，500 分为完美结局。","Build at least 5 projects, reach 360 points and achieve a deep transition to win. Gold at 440, perfect at 500.")}</p>
    </section>
    <section>
      <h3>${t("年初决策", "Start of the year")}</h3>
      <p>${t("初始预算 8，第二年起每年 +3。建成「年度气候预算」后，次年起每年 +4。",
        "Start with 8 budget. From year two, gain 3 a year. Annual Climate Budget raises this to 4 from the following year.")}</p>
      <p>${t("先处理当年议案或事件，再决定是否接受石油红利。首次 +3 预算，第二次 +2，此后每次 +1。每次接受悖论 +1，拒绝不影响下次金额。",
        "Set policies or resolve the event, then decide on the oil dividend. Payouts add 3 budget, then 2, then 1 each time. Each adds 1 paradox. Skipping preserves the next payout.")}</p>
    </section>
    <section>
      <h3>${t("自由局的来信与冒险", "Open play · requests and risks")}</h3>
      <p>${t("五年中随机收到三封来信。按时完成可获得信上标明的奖励，未完成在年末扣 1 预算。另两年会在资金阶段出现一次冒险，成败各半。直接选择接受或拒绝红利即可跳过冒险。","Three years bring requests. At audit, earn the listed reward or lose 1 budget for a missed request. The other two years offer a 50/50 risk during funding. Accept or decline the dividend to skip the risk.")}</p>
      <p>${t("来信和冒险只在新自由局出现。同局重玩保留事件和冒险结果。","New open games only. Replaying a deck preserves events and chance outcomes.")}</p>
    </section>
    <section>
      <h3>${t("轮流行动", "Taking turns")}</h3>
      <p>${t("3–4 人共用一台设备。每人每年一回合，2 个行动点，剩余点数不结转。",
        "3–4 players share a device. Each gets one turn and 2 action points (AP) a year. Unused AP expire.")}</p>
      <dl class="lh-actions">
        ${row(t("支持", "Back"), t("花 1 个行动点。每人每年对同一项目限一次。四人局每个项目需多 1 人支持。", "1 AP per project, once per player each year. With four players, each project needs one extra backer."))}
        ${row(t("建设", "Build"), t("支持人数达标后，支付预算即可建设，不消耗行动点。建成后自动补牌。", "With enough backers, pay the cost for 0 AP. Draw a replacement if available."))}
        ${row(t("公众沟通", "Outreach"), t("花 1 个行动点和 1 点预算，公众支持 +1。", "1 AP and 1 budget for +1 public support."))}
        ${row(t("应急维护", "Repairs"), t("花 1 个行动点和 1 点预算，韧性 +1。", "1 AP and 1 budget for +1 resilience."))}
        ${row(t("换牌", "Redraw"), t("花 1 个行动点替换一个项目，原有支持作废。全队每年限一次。", "1 AP to replace a project and lose its backing. Once per team per year."))}
      </dl>
      <p>${t("建设顺序影响效果。比如，电网尚未升级时，建设港口岸电会损失 2 点韧性。",
        "Order matters. Building Shore Power before Grid Upgrade costs 2 resilience.")}</p>
    </section>
    <section>
      <h3>${t("角色能力", "Roles")}</h3>
      <ul class="lh-crew">${roleRows.join("")}</ul>
      <p>${t("除港口负责人需亲自支持外，其余能力自动生效。减免不叠加，规划师优先。",
        "Only the Port Manager needs to back a project to trigger their ability. Discounts never stack. The planner’s applies first.")}</p>
    </section>
    <section>
      <h3>${t("年度审计", "Annual audit")}</h3>
      <p>${t("最后一人结束后，若账面排放 ≥ 13，公众支持 −1。未建项目保留，支持清零。审计后公众支持或韧性为 0，转型立即受阻。",
        "After the last turn, recorded emissions of 13 or more cost 1 public support. Unbuilt projects stay but lose their backers. Zero public support or resilience after audit ends the game in failure.")}</p>
      <p>${t("坚持到第五年末，若未达成深度转型，有效排放 ≤ 7 时仍可实现有限转型，否则转型受阻。",
        "If you reach the fifth audit but miss the targets, effective emissions of 7 or less earn a partial transition. Above 7, the transition fails.")}</p>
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
      stat: t("预算 3 · 三人局需两人支持", "Base cost 3 · 2 backers with 3 players"),
      rule: t("账面排放 −1，韧性 +1。已建区域供热网络，额外减排 1 点。", "Emissions −1, resilience +1. With District Heating, cut emissions by 1 more.")
    },
    {
      code: "EVENT 07", kind: t("事件", "Event"), title: surge.title,
      photo: "entity-event-port-power-peak", alt: t("夜幕下的奥斯陆港与岸电设备", "Shore power equipment at the Port of Oslo at dusk"),
      stat: t("电网容量升级", "Grid Upgrade"),
      rule: t("已升级，韧性 +1。未升级，韧性 −1。", "With the upgrade, gain 1 resilience. Without it, lose 1.")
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
      rule: t("每次接受，悖论 +1。第三次起，每次只领 1 点预算。", "Each payout adds 1 paradox. From the third onward, gain 1 budget each time.")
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
