// Run from the project directory with: node --test tests/engine.test.js
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const scripts = ["cards.js", "engine.js"].map(file =>
  fs.readFileSync(path.join(__dirname, "..", file), "utf8")
).join("\n");
const { Engine: E, projects, events } = vm.runInThisContext(
  `(() => { ${scripts}\nreturn {Engine, projects, events}; })()`
);

const card = id => projects.find(p => p.id === id);
const clone = obj => JSON.parse(JSON.stringify(obj));

function setup(ids = [], players = 3) {
  const s = E.create(players, "1");
  if (ids.length) {
    s.market = ids.map(card);
    s.deck = projects.filter(p => !ids.includes(p.id));
  }
  E.resolveEvent(s);
  E.resolveOil(s, false);
  return s;
}

function finishYear(s) {
  while (s.phase === "actions") assert.ok(E.pass(s));
  assert.equal(s.phase, "audit");
  const expected = E.auditPreview(s);
  assert.ok(E.audit(s));
  assert.deepEqual(s.history.at(-1).end, expected);
  assert.equal(E.audit(s), false);
}

test("reproducible decks without replacements, independent new games", () => {
  const s = E.create(3, "北海");
  assert.deepEqual(s, E.create(3, "北海"));
  assert.notDeepEqual(s.deck, E.create(3, "B").deck);
  assert.equal(new Set([...s.deck, ...s.market].map(p => p.id)).size, 18);
  assert.equal(new Set([s.currentEvent, ...s.eventDeck].map(e => e.id)).size, 10);
  assert.throws(() => E.create(2, "a"), RangeError);
});

test("all ten events, both branches, preview and exactly one settlement", () => {
  for (const e of events) for (const branch of [0, 1]) {
    const s = E.create(3, "weather");
    s.currentEvent = e;
    if (e.conditional && branch) s.built.push(card(e.conditional.project));
    const effect = e.choice ? e.choice[branch].effect :
      (branch ? e.conditional.success : e.conditional.failure);
    const before = clone(s);
    const expected = E.eventPreview(s, branch);
    assert.deepEqual(s, before);
    assert.ok(E.resolveEvent(s, branch));
    assert.equal(s.phase, "oil");
    assert.deepEqual(E.snapshot(s), expected);
    for (const [key, value] of Object.entries(effect)) assert.equal(s[key], before[key] + value);
    assert.equal(s.logs[0].choice, e.choice ? branch : null);
    assert.equal(s.logs[0].success, e.conditional ? !!branch : null);
    assert.equal(E.resolveEvent(s, branch), false);
  }
});

test("oil income declines per acceptance and respects the budget cap", () => {
  const s = E.create(3, "oil");
  for (const [accept, reward] of [[false, 0], [true, 3], [true, 2], [true, 1], [true, 1]]) {
    s.budget = 8;
    s.support = s.resilience = 6;
    E.resolveEvent(s);
    const before = s.budget;
    const preview = E.oilPreview(s, accept);
    assert.ok(E.resolveOil(s, accept));
    assert.equal(s.budget, before + reward);
    assert.deepEqual(E.snapshot(s), preview);
    assert.equal(s.paradox, s.oilAccepted);
    assert.equal(E.resolveOil(s, accept), false);
    finishYear(s);
    assert.equal(s.history.at(-1).oil, accept);
  }
  assert.equal(s.paradox, 4);
  const capped = E.create(3, "1");
  E.resolveEvent(capped);
  capped.budget = 20;
  E.resolveOil(capped, true);
  assert.deepEqual(capped.logs[0].diff, { effective: 1, paradox: 1 });
});

test("duplicate backing, insufficient AP or budget, invalid phase do not change state", () => {
  const s = E.create(3, "1");
  const invalid = [
    () => E.resolveOil(s, true), () => E.pass(s), () => E.audit(s),
    () => E.support(s, s.market[0].id), () => E.resolveEvent(s, -1)
  ];
  const start = clone(s);
  for (const f of invalid) assert.equal(f(), false);
  assert.deepEqual(s, start);
  E.resolveEvent(s);
  E.resolveOil(s, false);
  const id = s.market[0].id;
  assert.ok(E.support(s, id));
  assert.equal(E.support(s, id), false);
  assert.equal(E.build(s, id), false);
  assert.ok(E.quick(s, "maintenance"));
  assert.equal(s.players[0].actions, 0);
  assert.equal(E.quick(s, "dialogue"), false);
  assert.equal(E.refresh(s, id), false);
  E.pass(s);
  s.budget = 0;
  assert.equal(E.quick(s, "maintenance"), false);
  s.contributions[id] = [0, 1, 2];
  assert.equal(E.build(s, id), false);
});

test("four-player support threshold, port role and non-stacking annual discounts", () => {
  const s = setup(["green-logistics", "bike", "dashboard"], 4);
  assert.equal(E.need(s, card("green-logistics")), 3);
  s.activePlayer = 2;
  E.support(s, "green-logistics");
  assert.equal(E.need(s, card("green-logistics")), 2);
  s.contributions.bike = [0, 1, 2];
  s.contributions.dashboard = [0, 1, 2];
  assert.equal(E.discount(s, card("bike")), "planner");
  assert.ok(E.build(s, "bike"));
  assert.equal(E.discount(s, card("dashboard")), "budget");
  assert.equal(E.cost(s, card("dashboard")), 0);
  assert.ok(E.build(s, "dashboard"));
  assert.equal(E.discount(s, card("walkway")), null);
  finishYear(s);
  assert.deepEqual(s.roleUsed, {});
  assert.deepEqual(s.contributions, {});
});

test("preview and settlement agree for all projects with and without dependencies", () => {
  for (const p of projects) for (const connected of [true, false]) {
    const s = setup([p.id]);
    const partner = p.prerequisite || p.synergy;
    if (partner && connected) s.built.push(card(partner));
    const before = clone(s);
    const next = E.preview(s, p);
    assert.deepEqual(s, before);
    s.contributions[p.id] = [0, 1, 2];
    s.players[0].actions = 0;
    assert.ok(E.build(s, p.id));
    assert.deepEqual(E.snapshot(s), next);
    assert.equal(s.players[0].actions, 0);
    assert.equal(E.build(s, p.id), false);
    assert.equal(s.built.at(-1).builtRound, 1);
    if (p.prerequisite) assert.equal(s.logs[0].penalty, !connected);
    if (p.synergy || p.id === "co2-chain") assert.equal(s.logs[0].synergy, connected);
  }
});

test("engineer bonus, next-year climate budget, annual refresh and metric cap", () => {
  const s = setup(["grid", "climate-budget", "arc"]);
  s.contributions = { grid: [0, 1, 2], "climate-budget": [0, 1], arc: [0] };
  assert.ok(E.build(s, "grid"));
  assert.equal(s.resilience, 6);
  assert.equal(E.modifiers(s, card("arc")).engineer, false);
  assert.ok(E.build(s, "climate-budget"));
  assert.equal(s.budget, 1);
  assert.ok(E.refresh(s, "arc"));
  assert.equal(s.contributions.arc, undefined);
  assert.equal(E.refresh(s, s.market[0].id), false);
  finishYear(s);
  assert.equal(s.yearStart.budget, 5);
  assert.equal(s.marketRefreshed, false);
  assert.deepEqual(s.history[0].projects, ["grid", "climate-budget"]);
  E.resolveEvent(s);
  E.resolveOil(s, false);
  s.support = 10;
  assert.ok(E.quick(s, "dialogue"));
  assert.equal(s.support, 10);
  assert.deepEqual(s.logs[0].diff, { budget: -1 });
});

test("audit uses recorded emissions and stops on collapse, endings include boundary values", () => {
  const s = setup();
  s.emissions = 12;
  s.paradox = 2;
  s.support = 1;
  assert.equal(E.auditPreview(s).support, 1);
  s.emissions++;
  finishYear(s);
  assert.equal(s.phase, "result");
  assert.equal(s.round, 1);
  assert.equal(E.level(s), "failed");
  Object.assign(s, { support: 4, resilience: 5, emissions: 4, paradox: 2 });
  assert.equal(E.level(s), "success");
  s.paradox++;
  assert.equal(E.level(s), "limited");
  s.emissions++;
  assert.equal(E.level(s), "failed");
});

test("display bounds include paradox in effective emissions, but never store a derived stat", () => {
  assert.ok(Object.isFrozen(E.bounds));
  assert.deepEqual(E.bounds, { budget: 20, emissions: 20, support: 10, resilience: 10, paradox: 5, effective: 25 });
  const s = setup();
  assert.ok(!Object.hasOwn(s, "effective"));
  s.emissions = E.bounds.emissions;
  s.paradox = E.bounds.paradox;
  assert.equal(E.snapshot(s).effective, E.bounds.effective);
});

test("bay games get three distinct letters, with no change to legacy and challenge games", () => {
  for (const seed of ["", "1", "bay", "other-bay-1", "PORT-967", "HEAT-2403"]) {
    const s = E.create(3, seed);
    assert.equal(E.letter(s), null);
    assert.equal(s.letters, undefined);
  }
  const seasons = new Set();
  for (let i = 0; i < 50; i++) {
    const s = E.create(3, "bay-" + i);
    assert.deepEqual(s.letters, E.create(4, s.seed).letters);
    const years = Object.keys(s.letters);
    assert.equal(years.length, 3);
    assert.equal(years[0], "1");
    assert.ok(years[2] <= 5);
    assert.equal(new Set(Object.values(s.letters)).size, 3);
    seasons.add(years.join(","));
  }
  assert.equal(seasons.size, 6);
});

// Each first-year letter has an achievable opening. Replay from the same
// seed after every action, as the UI does when restoring a saved turn.
const openings = [
  [0, "pair", "support", "climate-budget"],
  [1, "repairs", "budget", "maintenance"],
  [5, "build", "support", "arc"],
  [7, "emissions", "resilience", "harbor-bus"],
  [11, "outreach", "budget", "dialogue"],
  [15, "oilfree", "budget", "bike"]
];
test("all letter actions replay and each reward is paid exactly once at the audit", () => {
  for (const [seed, id, reward, action] of openings) {
    const s = E.create(3, "bay-" + seed), tape = [];
    const act = (key, arg) => {
      assert.ok(E[key](s, arg));
      tape.push([key, arg]);
      const copy = E.create(s.playerCount, s.seed);
      for (const [k, v] of tape) assert.ok(E[k](copy, v));
      assert.deepEqual(copy, s);
      assert.deepEqual(E.letter(copy), E.letter(s));
    };
    assert.equal(E.letter(s).id, id);
    assert.equal(E.letter(s).amount, 0);
    act("resolveEvent", 0);
    act("resolveOil", false);
    if (id === "outreach" || id === "repairs") act("quick", action);
    else {
      act("support", action);
      if (id === "pair" || id === "oilfree") assert.equal(E.letter(s).progress, 1);
      act("pass");
      act("support", action);
      assert.equal(E.letter(s).done, id === "pair");
      act("build", action);
    }
    while (s.phase === "actions") act("pass");
    const before = clone(s), invitation = E.letter(s), expected = E.auditPreview(s);
    assert.deepEqual(s, before);
    assert.equal(invitation.reward, reward);
    assert.equal(invitation.progress, invitation.total);
    assert.ok(invitation.done);
    assert.equal(invitation.amount, 1);
    assert.equal(invitation.penalty, 0);
    assert.equal(expected[reward], s[reward] + 1 - Number(reward === "support" && s.emissions >= 13));
    act("audit");
    assert.deepEqual(s.history[0].letter, invitation);
    assert.deepEqual(s.logs.find(l => l.type === "audit").letter, invitation);
    assert.deepEqual(s.history[0].end, expected);
    assert.equal(E.audit(s), false);
    assert.equal(E.letter(s)?.progress ?? 0, 0);
  }
});

test("pair progress is per project and the support cap applies before the high-emission loss", () => {
  const s = E.create(3, "bay-0");
  E.resolveEvent(s);
  E.resolveOil(s, false);
  E.support(s, "district-heat");
  E.pass(s);
  E.support(s, "water-monitor");
  assert.equal(E.letter(s).progress, 1);
  E.support(s, "district-heat");
  assert.ok(E.letter(s).done);
  s.support = 10;
  assert.equal(E.letter(s).amount, 0);
  assert.equal(E.auditPreview(s).support, 9);
  finishYear(s);
  assert.equal(s.history[0].letter.amount, 0);
  assert.equal(E.letter(s), null);
});

test("missing the oil or emissions objective costs one budget, never more than the balance", () => {
  for (const [seed, project] of [[15, "bike"], [7, "harbor-bus"]]) {
    const s = E.create(3, "bay-" + seed);
    E.resolveEvent(s);
    E.resolveOil(s, true);
    E.support(s, project);
    E.pass(s);
    E.support(s, project);
    E.build(s, project);
    const entry = E.letter(s);
    assert.equal(entry.progress, 1);
    assert.equal(entry.done, false);
    assert.equal(entry.amount, 0);
    assert.equal(entry.penalty, 1);
    assert.equal(E.auditPreview(s).budget, s.budget - 1);
    const broke = { ...s, budget: 0 };
    assert.equal(E.letter(broke).penalty, 0);
    assert.equal(E.auditPreview(broke).budget, 0);
    s.support = 0;
    finishYear(s);
    assert.equal(s.phase, "result");
    assert.equal(s.logs[0].diff.budget, -1);
    assert.equal(E.letter(s), null);
    assert.deepEqual(s.history[0].letter, entry);
  }
});

test("oil-stage risks are exclusive to non-letter years of bay campaigns", () => {
  for (const seed of ["1", "HEAT-2403", "PORT-967", "bay-0"]) {
    const s = E.create(3, seed);
    E.resolveEvent(s);
    assert.equal(E.gambleOffer(s), null);
    assert.equal(E.gamblePreview(s, true), null);
    assert.equal(E.gamble(s), false);
  }
});

test("all risks have distinct outcomes, immutable previews, and no reroll after replay", () => {
  const effects = {
    tide: [{ budget: 3 }, { budget: -2 }],
    power: [{ emissions: -2 }, { resilience: -1 }],
    crew: [{ support: 2 }, { support: -1 }],
    ice: [{ resilience: 2 }, { budget: -1 }]
  };
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const s = E.create(3, "bay-" + i);
    const years = new Set();
    for (s.round = 1; s.round <= 5; s.round++) {
      if (E.letter(s)) continue;
      s.phase = "oil";
      const offer = E.gambleOffer(s);
      assert.equal(offer.taken, false);
      assert.equal(offer.won, null);
      assert.deepEqual([offer.win, offer.loss], effects[offer.id]);
      years.add(offer.id);
      const before = clone(s);
      const win = E.gamblePreview(s, true), loss = E.gamblePreview(s, false);
      assert.deepEqual(s, before);
      assert.ok(E.gamble(s));
      const result = E.gambleOffer(s);
      seen.add(result.id + result.won);
      assert.equal(s.phase, "oil");
      assert.equal(result.taken, true);
      assert.equal(s.logs[0].type, "gamble");
      assert.equal(s.logs[0].won, result.won);
      assert.equal(s.logs[0].id, result.id);
      assert.deepEqual(E.snapshot(s), result.won ? win : loss);
      const after = clone(s);
      assert.equal(E.gamblePreview(s, true), null);
      assert.equal(E.gamble(s), false);
      assert.deepEqual(s, after);
      assert.ok(E.gamble(before));
      assert.deepEqual(before, s);
      E.resolveOil(s, false);
      assert.equal(E.gambleOffer(s), null);
      assert.equal(E.gamble(s), false);
    }
    assert.equal(years.size, 2);
  }
  assert.equal(seen.size, 8);
});

test("a skipped risk does not affect the next draw, and both replay without rerolling", () => {
  function play(skipFirst) {
    const s = E.create(4, "bay-0");
    for (let i = 1; i <= 3; i++) {
      assert.equal(E.gambleOffer(s), null);
      assert.ok(E.resolveEvent(s, 0));
      if (i > 1) {
        const offer = E.gambleOffer(s);
        assert.ok(offer);
        if (!skipFirst || i === 3) assert.ok(E.gamble(s));
      }
      assert.ok(E.resolveOil(s, true));
      assert.ok(E.quick(s, "dialogue"));
      assert.ok(E.quick(s, "maintenance"));
      finishYear(s);
    }
    return s.logs.filter(log => log.type === "gamble");
  }
  const taken = play(false);
  assert.equal(taken.length, 2);
  assert.deepEqual(taken, play(false));
  const skipped = play(true);
  assert.equal(skipped.length, 1);
  assert.equal(skipped[0].won, taken[0].won);
  assert.equal(skipped[0].id, taken[0].id);
});

// Play from the public rules API only. No rigged deals, altered stats or retries.
// Each player backs the same two proposals, prioritising the scenario goals,
// followed by the largest direct emissions reductions. Pass if neither is legal.
const campaigns = [
  { seed: "1", goals: [], emissions: [5, 6] },
  { seed: "PORT-967", goals: ["grid", "shore-power"], event: "cruise", year: 3, emissions: [4, 1] },
  { seed: "HEAT-2403", goals: ["district-heat", "arc"], event: "cold", year: 4, emissions: [5, 2] }
];

for (const { seed, goals, event, year, emissions } of campaigns) for (const n of [3, 4]) {
  test(`${seed}: ${n} players win after restoring each turn`, () => {
    let s = E.create(n, seed);
    const value = p => p.id === goals[0] ? 6 : p.id === goals[1] ? 5 : -(p.effect.emissions || 0);
    for (let i = 1; i <= 5; i++) {
      const id = s.currentEvent.id;
      if (i === year) {
        assert.equal(id, event);
        assert.ok(goals.every(goal => E.has(s, goal)));
      }
      assert.ok(E.resolveEvent(s, ["target", "budget-cut"].includes(id) ? 1 : 0));
      if (i === year) assert.equal(s.logs[0].success, true);
      assert.ok(E.resolveOil(s, false));
      const picks = s.market.filter(value).sort((a, b) => value(b) - value(a)).slice(0, 2);
      while (s.phase === "actions") {
        s = clone(s);
        for (const p of picks) {
          E.support(s, p.id);
          E.build(s, p.id);
        }
        assert.ok(E.pass(s));
      }
      finishYear(s);
    }
    assert.equal(s.phase, "result");
    assert.equal(s.history.length, 5);
    assert.equal(E.snapshot(s).effective, emissions[n - 3]);
    assert.equal(E.level(s), "success");
  });
}

const fjord = (count = 3) => E.create(count, "FJORD-5");
const pairs = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];

test("five-year commitments are opt-in and cannot be bypassed with ordinary events", () => {
  const s = fjord(), before = clone(s);
  assert.equal(s.fjord, true);
  assert.deepEqual([...s.market, ...s.deck].slice(0, 11).map(p => p.id),
    ["blue-green", "bike", "grid", "walkway", "shore-power", "district-heat",
      "hearing", "arc", "green-logistics", "harbor-bus", "climate-budget"]);
  assert.equal(new Set([...s.market, ...s.deck].map(p => p.id)).size, projects.length);
  assert.deepEqual([s.currentEvent, ...s.eventDeck].slice(0, 5).map(e => e.id),
    ["rain", "construction", "grid-peak", "cold", "target"]);
  assert.equal(E.resolveEvent(s), false);
  assert.equal(E.letter(s), null);
  assert.equal(E.verdict(s), null);
  assert.deepEqual(s, before);
  for (const seed of ["FJORD-50", "bay-FJORD-5", "PORT-967", "HEAT-2403", "legacy"]) {
    const old = E.create(4, seed), initial = clone(old);
    assert.deepEqual(E.agenda(old), []);
    assert.equal(E.assign(old, [0, 1]), false);
    assert.deepEqual(old, initial);
    assert.ok(E.resolveEvent(old));
    assert.ok(E.resolveOil(old, false));
    finishYear(old);
    assert.equal(old.yearStart.emissions, old.history[0].end.emissions);
    assert.equal("grade" in old.history[0], false);
    assert.equal("order" in old.history[0], false);
    assert.equal("points" in old.logs.find(l => l.type === "audit"), false);
  }
});

test("partial and malformed commitments never settle or alter the deal", () => {
  const s = fjord(), before = clone(s);
  for (const pair of [null, undefined, "01", {}, [], [1], [0, 1, 2], [0, 0], [0, 3],
    [1, -2], [-1, -1], [-1, 1], [1, -1], [0, "1"], [1.5, 0], [false, 1], [, 1]]) {
    assert.equal(E.allocation(s, pair).valid, false);
    assert.equal(E.assign(s, pair), false);
  }
  assert.deepEqual(E.allocation(s, [1, -1]).effects, { budget: -2, emissions: -2, support: 2 });
  assert.deepEqual(E.allocation(s, [-1, 0]).effects, { budget: -1, resilience: 1 });
  E.agenda(s)[0].effect.budget = 500;
  assert.equal(E.agenda(s)[0].effect.budget, -1);
  assert.deepEqual(s, before);
  const order = [1, 0];
  assert.ok(E.assign(s, order));
  order[0] = 2;
  assert.deepEqual(s.logs[0].order, [1, 0]);
  assert.equal(s.phase, "oil");
  assert.equal(E.gambleOffer(s), null);
  const after = clone(s);
  assert.equal(E.assign(s, [0, 2]), false);
  assert.deepEqual(s, after);
});

test("all agendas net costs before clamping, offer a zero-budget route and match previews", () => {
  const s = fjord();
  Object.assign(s, { budget: 0, emissions: 0, support: 10 });
  assert.equal(E.allocation(s, [0, 1]).shortage, 3);
  const before = clone(s);
  assert.equal(E.assign(s, [0, 1]), false);
  assert.deepEqual(s, before);
  const funded = E.allocation(s, [1, 2]);
  assert.equal(funded.valid, true);
  assert.deepEqual(funded.effects, { budget: 0, emissions: -1, support: 2 });
  assert.equal(funded.next.emissions, 0);
  assert.equal(funded.next.support, 10);
  for (let round = 1; round <= 5; round++) {
    for (const budget of [0, 1, 5, 20]) {
      const state = { ...fjord(), round, budget, resilience: 9, support: 1 };
      let affordable = 0;
      for (const pair of pairs) {
        const next = clone(state);
        const preview = E.allocation(next, pair);
        assert.deepEqual(next, state);
        assert.equal(preview.valid, preview.shortage === 0);
        assert.equal(E.assign(next, pair), preview.valid);
        if (!preview.valid) {
          assert.deepEqual(next, state);
          continue;
        }
        affordable++;
        assert.deepEqual(E.snapshot(next), preview.next);
      }
      assert.ok(affordable > 0);
    }
  }
});

test("each boost needs the prior priority or earlier construction, without double dipping", () => {
  const cases = [
    [2, 0, 0, "blue-green", "emissions", -1, -2],
    [2, 1, 1, "walkway", "budget", 1, 2],
    [3, 0, 0, "grid", "support", -1, 0],
    [3, 2, 2, "shore-power", "emissions", 1, 0],
    [4, 0, 1, "district-heat", "emissions", -1, -2],
    [5, 0, 0, "bike", "support", -2, -1],
    [5, 1, 1, "hearing", "budget", -2, -1]
  ];
  for (const [round, index, prior, project, key, base, enhanced] of cases) {
    for (const priority of [true, false]) for (const built of [true, false]) {
      const s = fjord(), other = (prior + 1) % 3;
      s.round = round;
      s.logs.push({ type: "event", round: round - 1, order: priority ? [prior, other] : [other, prior] });
      s.built.push({ ...card(project), builtRound: built ? round - 1 : round });
      const item = E.agenda(s)[index];
      assert.equal(item.prior, E.agenda(s, round - 1)[prior].id);
      assert.equal(item.project, project);
      assert.equal(item.boosted, priority || built);
      assert.equal(item.effect[key], priority || built ? enhanced : base);
      assert.equal(E.allocation(s, [index, -1]).effects[key], 2 * item.effect[key]);
    }
  }
});

test("focus and build bonuses apply once, including year five boundaries", () => {
  assert.equal(E.charter(0), null);
  assert.equal(E.grade(6, {}), null);
  assert.deepEqual(E.grade(1, { budget: 3, effective: 13, resilience: 5 }, 2),
    { points: 40, full: false, met: ["resilience"], builds: 2 });
  for (let year = 1; year <= 5; year++) {
    const { targets, focus } = E.charter(year);
    assert.equal(E.grade(year, targets).points, 80);
    assert.equal(E.grade(year, targets).full, false);
    assert.equal(E.grade(year, targets, 1).points, 100);
    assert.equal(E.grade(year, targets, 2).points, 100);
    for (const [key, limit] of Object.entries(targets)) {
      const outside = limit + (["effective", "paradox"].includes(key) ? 1 : -1);
      const grade = E.grade(year, { ...targets, [key]: outside }, 1);
      assert.equal(grade.full, false);
      assert.equal(grade.points, key === focus ? 40 : 60);
    }
  }
});

test("scores count audit losses and this year's builds, excluding next year's growth", () => {
  const s = fjord();
  assert.ok(E.assign(s, [0, 1]));
  assert.ok(E.resolveOil(s, false));
  finishYear(s);
  assert.equal(s.history[0].grade.builds, 0);
  assert.equal(s.history[0].grade.points, 60);
  assert.equal(s.logs[0].diff.emissions, 2);
  assert.equal(s.yearStart.emissions, s.history[0].end.emissions + 2);
  assert.ok(E.assign(s, [1, 2]));
  assert.ok(E.resolveOil(s, false));
  s.support = 8;
  s.emissions = 13;
  finishYear(s);
  assert.equal(s.history[1].end.support, 7);
  assert.deepEqual(s.history[1].grade.met, ["budget"]);
  assert.equal(s.logs.find(l => l.type === "audit").points, 20);
});

test("verdict requires deep transition, five projects and the score threshold", () => {
  const s = Object.assign(fjord(), {
    phase: "result", round: 5, emissions: 4, paradox: 2, support: 4, resilience: 5,
    built: projects.slice(0, 5)
  });
  for (const [total, expected] of [[340, "failed"], [360, "won"], [420, "won"], [440, "gold"],
    [480, "gold"], [500, "perfect"]]) {
    s.history = [0, 1, 2, 3, 4].map(i => ({ grade: { points: Math.max(0, Math.min(total - 100 * i, 100)) } }));
    assert.equal(E.verdict(s), expected);
  }
  assert.equal(E.verdict({ ...s, built: s.built.slice(1) }), "failed");
  assert.equal(E.verdict({ ...s, support: 3 }), "failed");
  assert.equal(E.verdict({ ...s, paradox: 3 }), "failed");
});

for (const count of [3, 4]) test(`FJORD-5: ${count} players earn 500 points with a reload after each action`, () => {
  const s = fjord(count), tape = [];
  const act = (method, arg) => {
    assert.ok(E[method](s, arg));
    tape.push([method, arg]);
    const copy = fjord(count);
    for (const [key, value] of clone(tape)) assert.ok(E[key](copy, value));
    assert.deepEqual(copy, s);
  };
  const route = [[[1, 0], true, "blue-green"], [[0, 1], false, "bike"],
    [[0, 1], false, "walkway"], [[0, 2], true, "grid"], [[0, 1], false, "shore-power"]];
  for (const [order, oil, project] of route) {
    act("assign", order);
    act("resolveOil", oil);
    while (s.phase === "actions") {
      if (!E.has(s, project)) {
        act("support", project);
        if (s.contributions[project].length >= E.need(s, card(project))) act("build", project);
      }
      act("pass");
    }
    const expected = E.grade(s.round, E.auditPreview(s), 1);
    act("audit");
    const h = s.history.at(-1);
    assert.deepEqual(h.grade, expected);
    assert.equal(h.grade.points, 100);
    assert.deepEqual(h.order, order);
    assert.deepEqual(h.projects, [project]);
  }
  assert.equal(s.phase, "result");
  assert.equal(E.verdict(s), "perfect");
});
