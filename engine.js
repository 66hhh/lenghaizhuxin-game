"use strict";

// All cards come from cards.js. No DOM, clocks or translated strings in the rules.
const Engine = (() => {
  const bounds = { budget: 20, emissions: 20, support: 10, resilience: 10, paradox: 5 };
  const synergyEffects = {
    arc: { emissions: -1 },
    "district-heat": { resilience: 1 },
    floodscape: { support: 1 },
    "co2-chain": { emissions: -1 }
  };

  // Seed both Fisher–Yates shuffles once. After that the two decks *are* the
  // random state, so a saved game or undo never needs to reroll a card.
  function makeShuffle(seed) {
    let n = 2166136261;
    for (let i = 0; i < seed.length; i++) n = Math.imul(n ^ seed.charCodeAt(i), 16777619);
    function draw() {
      // Mulberry32, returning an unsigned integer.
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), n | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return (t ^ (t >>> 14)) >>> 0;
    }
    return cards => {
      const deck = cards.slice();
      for (let i = deck.length - 1; i > 0; i--) {
        const limit = Math.floor(4294967296 / (i + 1)) * (i + 1);
        let pick;
        do { pick = draw(); } while (pick >= limit);
        const j = pick % (i + 1);
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      return deck;
    };
  }

  function snapshot({ budget, emissions, paradox, support, resilience }) {
    return { budget, emissions, effective: emissions + paradox, paradox, support, resilience };
  }

  // Apply each effect in order, including caps between effects. Displayed
  // forecasts, actual settlement and logged deltas use this same calculation.
  function forecast(s, ...effects) {
    const next = snapshot(s);
    for (const effect of effects) {
      if (!effect) continue;
      for (const [key, value] of Object.entries(effect)) {
        next[key] = Math.max(0, Math.min(bounds[key], next[key] + value));
      }
    }
    return snapshot(next);
  }

  function record(s, type, data, next = null) {
    const diff = {};
    if (next) {
      const before = snapshot(s);
      for (const key of Object.keys(next)) {
        if (next[key] !== before[key]) diff[key] = next[key] - before[key];
      }
      for (const key of Object.keys(bounds)) s[key] = next[key];
    }
    s.logs.unshift({ round: s.round, type, ...data, diff });
  }

  // Use a separate stream so neither the event nor the project deal depends
  // on which invitations appear. Existing seeds keep their original rules.
  const letterRewards = {
    outreach: "budget", repairs: "budget", pair: "support",
    emissions: "resilience", oilfree: "budget", build: "support"
  };
  function scheduleLetters(seed) {
    const shuffle = makeShuffle("letters:" + seed);
    const [second, third] = shuffle([2, 3, 4, 5]);
    const [first, a, b] = shuffle(Object.keys(letterRewards));
    return { 1: first, [second]: a, [third]: b };
  }

  function letter(s) {
    const id = s.letters?.[s.round];
    if (!id || s.phase === "result") return null;
    const entries = s.logs.filter(log => log.round === s.round);
    const did = type => Number(entries.some(log => log.type === type));
    let progress = 0, total = 1;
    switch (id) {
      case "outreach": progress = did("dialogue"); break;
      case "repairs": progress = did("maintenance"); break;
      case "build": progress = did("build"); break;
      case "oilfree":
        total = 2;
        progress = did("build") + Number(entries.some(log => log.type === "oil" && !log.accept));
        break;
      case "emissions":
        total = 2;
        progress = Math.max(0, s.yearStart.effective - snapshot(s).effective);
        break;
      case "pair": {
        // Completed or replaced projects no longer have live contributions.
        total = 2;
        const backers = new Map();
        for (const log of entries) {
          if (log.type !== "support") continue;
          if (!backers.has(log.id)) backers.set(log.id, new Set());
          const team = backers.get(log.id);
          team.add(log.player);
          progress = Math.max(progress, team.size);
        }
        break;
      }
    }
    const reward = letterRewards[id];
    const done = progress >= total;
    const amount = Number(done && s[reward] < bounds[reward]);
    const penalty = Number(!done && s.budget > 0);
    return { id, progress: Math.min(progress, total), total, done, reward, amount, penalty };
  }

  const ventures = {
    tide:  { win: { budget: 3 }, loss: { budget: -2 } },
    power: { win: { emissions: -2 }, loss: { resilience: -1 } },
    crew:  { win: { support: 2 }, loss: { support: -1 } },
    ice:   { win: { resilience: 2 }, loss: { budget: -1 } }
  };

  function gambleOffer(s) {
    if (s.phase !== "oil" || !s.letters || s.letters[s.round]) return null;
    const years = [2, 3, 4, 5].filter(year => !s.letters[year]);
    const ids = makeShuffle("ventures:" + s.seed)(Object.keys(ventures));
    const id = ids[years.indexOf(s.round)];
    const { win, loss } = ventures[id];
    const result = s.logs.find(log => log.round === s.round && log.type === "gamble");
    return { id, win: { ...win }, loss: { ...loss }, taken: !!result, won: result?.won ?? null };
  }

  function gamblePreview(s, won) {
    const offer = gambleOffer(s);
    if (!offer || offer.taken || typeof won !== "boolean") return null;
    return forecast(s, won ? offer.win : offer.loss);
  }

  function gamble(s) {
    const offer = gambleOffer(s);
    if (!offer || offer.taken) return false;
    // Each year has its own fair draw, unaffected by skipping a prior offer,
    // a reload, or other actions. Only a completed attempt reveals it.
    const [won] = makeShuffle("toss:" + s.round + ":" + s.seed)([true, false]);
    record(s, "gamble", { id: offer.id, won }, forecast(s, won ? offer.win : offer.loss));
    return true;
  }

  // The five-year campaign has an authored opening, then the remaining
  // seeded deck. Other games always keep their original deal.
  const opening = [
    "blue-green", "bike", "grid", "walkway", "shore-power", "district-heat",
    "hearing", "arc", "green-logistics", "harbor-bus", "climate-budget"
  ];
  const chapters = ["rain", "construction", "grid-peak", "cold", "target"];
  function leadWith(deck, ids) {
    return [...ids.map(id => deck.find(card => card.id === id)),
      ...deck.filter(card => !ids.includes(card.id))];
  }

  // Bonuses replace the listed terms before either multiplier is applied.
  const proposals = [
    [
      { id: "a1", effect: { budget: -1, resilience: 1 } },
      { id: "b1", effect: { budget: -1, emissions: -1, support: 1 } },
      { id: "c1", effect: { budget: 2, emissions: 1 } }
    ],
    [
      { id: "a2", effect: { budget: -1, emissions: -1 },
        prior: "a1", project: "blue-green", boost: { emissions: -2 } },
      { id: "b2", effect: { budget: 1, support: 1 },
        prior: "b1", project: "walkway", boost: { budget: 2 } },
      { id: "c2", effect: { budget: 2, support: -1, resilience: -1 } }
    ],
    [
      { id: "a3", effect: { emissions: -1, support: -1 },
        prior: "a2", project: "grid", boost: { support: 0 } },
      { id: "b3", effect: { budget: -2, resilience: 2 } },
      { id: "c3", effect: { budget: 2, emissions: 1 },
        prior: "c2", project: "shore-power", boost: { emissions: 0 } }
    ],
    [
      { id: "a4", effect: { budget: -2, emissions: -1, resilience: 1 },
        prior: "b3", project: "district-heat", boost: { emissions: -2 } },
      { id: "b4", effect: { budget: -1, support: 2 } },
      { id: "c4", effect: { budget: 2, emissions: 1, resilience: 1 } }
    ],
    [
      { id: "a5", effect: { support: -2, emissions: -2 },
        prior: "a4", project: "bike", boost: { support: -1 } },
      { id: "b5", effect: { budget: -2, support: 2 },
        prior: "b4", project: "hearing", boost: { budget: -1 } },
      { id: "c5", effect: { budget: 2, resilience: -1 } }
    ]
  ];

  function agenda(s, round = s.round) {
    if (!s.fjord || !Number.isInteger(round) || !proposals[round - 1]) return [];
    const priority = s.logs.find(l => l.type === "event" && l.round === round - 1)?.order?.[0];
    const priorId = proposals[round - 2]?.[priority]?.id;
    return proposals[round - 1].map(({ id, effect, prior, project, boost }) => {
      const boosted = !!prior && (prior === priorId ||
        s.built.some(p => p.id === project && p.builtRound < round));
      return {
        id, effect: { ...effect, ...(boosted && boost) }, boosted,
        ...(prior && { prior, project })
      };
    });
  }

  // Both commitments settle together. A funding proposal can pay for the
  // other even when the city's opening balance would not cover it alone.
  function allocation(s, order) {
    const effects = {};
    const rows = agenda(s);
    const wellFormed = Array.isArray(order) && order.length === 2 &&
      [order[0], order[1]].every(i => Number.isInteger(i) && i >= -1 && i < rows.length) &&
      (order[0] === -1 || order[0] !== order[1]);
    if (wellFormed) {
      order.forEach((i, slot) => {
        if (i === -1) return;
        for (const [key, delta] of Object.entries(rows[i].effect)) {
          effects[key] = (effects[key] || 0) + delta * (2 - slot);
        }
      });
    }
    const shortage = Math.max(0, -s.budget - (effects.budget || 0));
    const valid = s.phase === "event" && wellFormed && !order.includes(-1) && !shortage;
    return { next: forecast(s, effects), valid, effects, shortage };
  }

  function assign(s, order) {
    const plan = allocation(s, order);
    if (!plan.valid) return false;
    record(s, "event", { id: s.currentEvent.id, order: [...order] }, plan.next);
    s.phase = "oil";
    return true;
  }

  function create(playerCount = 3, seed = "") {
    if (![3, 4].includes(playerCount)) throw new RangeError("Expected 3 or 4 players");
    seed = String(seed);
    const shuffle = makeShuffle(seed);
    const fjord = seed === "FJORD-5";
    const deal = shuffle(projects);
    const deck = fjord ? leadWith(deal, opening) : deal;
    const timeline = shuffle(events);
    const s = {
      playerCount, seed,
      players: roles.slice(0, playerCount).map(role => ({ ...role, actions: 2 })),
      round: 1, emissions: 14, budget: 8, support: 5, resilience: 3, paradox: 0, oilAccepted: 0,
      market: deck.splice(0, 3), deck, eventDeck: fjord ? leadWith(timeline, chapters) : timeline,
      built: [], logs: [], history: []
    };
    if (fjord) s.fjord = true;
    if (seed.startsWith("bay-")) s.letters = scheduleLetters(seed);
    begin(s);
    return s;
  }

  const has = (s, id) => s.built.some(p => p.id === id);

  function begin(s) {
    s.players.forEach(p => { p.actions = 2; });
    s.activePlayer = 0;
    s.roleUsed = {};
    s.contributions = {};
    s.marketRefreshed = false;
    if (s.round > 1) {
      const bonus = has(s, "climate-budget");
      record(s, "income", { bonus }, forecast(s, {
        budget: bonus ? 4 : 3, ...(s.fjord && { emissions: 2 })
      }));
    }
    s.yearStart = snapshot(s);
    s.currentEvent = s.eventDeck.shift();
    s.phase = "event";
  }

  function eventPreview(s, index = 0) {
    const { choice, conditional } = s.currentEvent;
    if (choice) return forecast(s, choice[index]?.effect);
    return forecast(s, has(s, conditional.project) ? conditional.success : conditional.failure);
  }

  function resolveEvent(s, index = 0) {
    if (s.phase !== "event" || s.fjord) return false;
    const { id, choice, conditional } = s.currentEvent;
    if (choice && (!Number.isInteger(index) || !choice[index])) return false;
    const success = conditional ? has(s, conditional.project) : null;
    record(s, "event", { id, choice: choice ? index : null, success }, eventPreview(s, index));
    s.phase = "oil";
    return true;
  }

  function oilPreview(s, accept) {
    return forecast(s, accept && { budget: Math.max(1, 3 - s.oilAccepted), paradox: 1 });
  }

  function resolveOil(s, accept) {
    if (s.phase !== "oil" || typeof accept !== "boolean") return false;
    record(s, "oil", { accept }, oilPreview(s, accept));
    if (accept) s.oilAccepted++;
    s.phase = "actions";
    return true;
  }

  function need(s, p) {
    const base = p.actions + (s.playerCount === 4 ? 1 : 0);
    const portBacks = p.cat === "港口" &&
      s.contributions[p.id]?.some(i => s.players[i].id === "port");
    return portBacks ? Math.max(1, base - 1) : base;
  }

  // Role bonuses do not stack. If the planner applies first, the budget
  // officer's discount remains available for the next project.
  function discount(s, p) {
    if (!s.roleUsed.planner && ["公共空间", "交通"].includes(p.cat)) return "planner";
    return s.playerCount === 4 && !s.roleUsed.budget ? "budget" : null;
  }

  const cost = (s, p) => Math.max(0, p.cost - (discount(s, p) ? 1 : 0));

  function modifiers(s, p) {
    const partner = p.id === "co2-chain" ? "green-logistics" : p.synergy;
    return {
      discount: discount(s, p),
      engineer: !s.roleUsed.engineer && ["能源", "基础设施"].includes(p.cat),
      penalty: !!p.prerequisite && !has(s, p.prerequisite),
      synergy: !!partner && has(s, partner)
    };
  }

  function preview(s, p) {
    const m = modifiers(s, p);
    return forecast(s, { budget: -cost(s, p) }, p.effect, m.penalty && p.penalty,
      m.synergy && synergyEffects[p.id], m.engineer && { resilience: 1 });
  }

  function support(s, id) {
    const p = s.market.find(card => card.id === id);
    const player = s.activePlayer;
    if (s.phase !== "actions" || !p || s.players[player].actions < 1) return false;
    const backers = s.contributions[id] || [];
    if (backers.includes(player) || backers.length >= need(s, p)) return false;
    s.contributions[id] = [...backers, player];
    s.players[player].actions--;
    record(s, "support", { id, player });
    return true;
  }

  function build(s, id) {
    const index = s.market.findIndex(card => card.id === id);
    if (s.phase !== "actions" || index < 0) return false;
    const p = s.market[index];
    if ((s.contributions[id]?.length || 0) < need(s, p) || s.budget < cost(s, p)) return false;
    const m = modifiers(s, p);
    record(s, "build", { id, player: s.activePlayer, ...m }, preview(s, p));
    if (m.discount) s.roleUsed[m.discount] = true;
    if (m.engineer) s.roleUsed.engineer = true;
    s.built.push({ ...p, builtRound: s.round });
    delete s.contributions[id];
    s.market.splice(index, 1);
    if (s.deck.length) s.market.push(s.deck.shift());
    return true;
  }

  function quick(s, type) {
    const player = s.activePlayer;
    if (s.phase !== "actions" || s.players[player].actions < 1 || s.budget < 1) return false;
    if (type !== "dialogue" && type !== "maintenance") return false;
    s.players[player].actions--;
    const key = type === "dialogue" ? "support" : "resilience";
    record(s, type, { player }, forecast(s, { budget: -1, [key]: 1 }));
    return true;
  }

  function refresh(s, id) {
    const player = s.activePlayer;
    const index = s.market.findIndex(p => p.id === id);
    if (s.phase !== "actions" || s.marketRefreshed || !s.deck.length ||
        s.players[player].actions < 1 || index < 0) return false;
    s.players[player].actions--;
    s.market[index] = s.deck.shift();
    delete s.contributions[id];
    s.marketRefreshed = true;
    record(s, "refresh", { player, id, next: s.market[index].id });
    return true;
  }

  function pass(s) {
    if (s.phase !== "actions") return false;
    if (s.activePlayer < s.playerCount - 1) s.activePlayer++;
    else s.phase = "audit";
    return true;
  }

  function auditPreview(s, invitation = letter(s)) {
    return forecast(s, invitation?.amount && { [invitation.reward]: invitation.amount },
      invitation?.penalty && { budget: -invitation.penalty },
      s.emissions >= 13 && { support: -1 });
  }

  const charters = [
    { targets: { budget: 4, effective: 12, resilience: 5 }, focus: "resilience" },
    { targets: { budget: 5, effective: 9, support: 8 }, focus: "support" },
    { targets: { budget: 4, effective: 7, resilience: 7 }, focus: "effective" },
    { targets: { budget: 5, support: 9, resilience: 9 }, focus: "budget" },
    { targets: { effective: 6, support: 4, resilience: 5, paradox: 2 }, focus: null }
  ];

  function charter(round) {
    const item = Number.isInteger(round) && charters[round - 1];
    if (!item) return null;
    return { targets: { ...item.targets }, focus: item.focus };
  }

  function grade(round, snap, builds = 0) {
    const goals = charter(round);
    if (!goals) return null;
    const { targets, focus } = goals;
    const keys = Object.keys(targets);
    const met = keys.filter(key => key === "effective" || key === "paradox"
      ? snap[key] <= targets[key] : snap[key] >= targets[key]);
    const full = met.length === keys.length && builds > 0;
    const points = 20 * (met.length + Number(met.includes(focus)) + Number(full));
    return { points, full, met, builds };
  }

  function audit(s) {
    if (s.phase !== "audit") return false;
    const invitation = letter(s);
    const end = auditPreview(s, invitation);
    const projects = s.built.filter(p => p.builtRound === s.round).map(p => p.id);
    const score = s.fjord && grade(s.round, end, projects.length);
    const order = s.fjord && s.logs.find(l => l.round === s.round && l.type === "event").order;
    record(s, "audit", {
      penalty: s.emissions >= 13, letter: invitation, ...(s.fjord && { points: score.points })
    }, end);
    s.history.push({
      round: s.round, start: s.yearStart, end, letter: invitation,
      ...(s.fjord && { grade: score, order: [...order] }),
      projects,
      event: s.currentEvent.id,
      oil: s.logs.some(log => log.round === s.round && log.type === "oil" && log.accept)
    });
    s.contributions = {};
    if (s.support <= 0 || s.resilience <= 0 || s.round === 5) {
      s.phase = "result";
    } else {
      s.round++;
      begin(s);
    }
    return true;
  }

  function level(s) {
    const effective = s.emissions + s.paradox;
    if (effective <= 6 && s.support >= 4 && s.resilience >= 5 && s.paradox <= 2) return "success";
    if (effective <= 7 && s.support > 0 && s.resilience > 0) return "limited";
    return "failed";
  }

  function verdict(s) {
    if (!s.fjord || s.phase !== "result") return null;
    const total = s.history.reduce((sum, h) => sum + h.grade.points, 0);
    if (level(s) !== "success" || s.built.length < 5 || total < 360) return "failed";
    return total === 500 ? "perfect" : total >= 440 ? "gold" : "won";
  }

  return {
    bounds: Object.freeze({ ...bounds, effective: bounds.emissions + bounds.paradox }),
    agenda, allocation, assign, charter, grade, verdict,
    letter, gambleOffer, gamblePreview, gamble,
    create, resolveEvent, resolveOil, support, build, quick, refresh, pass, audit,
    cost, discount, need, has, level, snapshot, preview, modifiers, eventPreview, oilPreview, auditPreview
  };
})();
