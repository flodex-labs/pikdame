// Round bet (Rundenwette): who ends the round holding the Queen of Spades.
const test = require('node:test');
const assert = require('node:assert');
const GameManager = require('../game/GameManager');

const QUEEN = { id: 'S-Q-x1', suit: 'S', rank: 'Q' };
const QUEEN2 = { id: 'S-Q-x2', suit: 'S', rank: 'Q' };
const FIVE = { id: 'H-5-x1', suit: 'H', rank: '5' };

function table(deckSeed = 7, setup = () => {}) {
  const g = new GameManager(() => {}, { deckSeed });
  g.maybeRunBotTurn = () => {};
  g.addOrReconnectPlayer('p1', 'P1');
  g.addOrReconnectPlayer('p2', 'P2');
  g.fillWithBots();
  setup(g);
  g.startNewRound();
  if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
  assert.strictEqual(g.phase, 'playing');
  return g;
}

const wire = (g, viewer) => JSON.parse(JSON.stringify(g.publicState(viewer)));
const bot = (g) => g.players.find((p) => p.isBot);
const seat = (g, id) => g.players.find((p) => p.id === id);
// Hands without any Queen of Spades, except where a test puts one.
function clearHands(g) {
  for (const p of g.players) p.hand = [{ ...FIVE, id: `H-5-${p.id}` }];
}

test('placeBet stores a guess and shows it only to its owner', () => {
  const g = table();
  assert.strictEqual(g.betEnabled(), true);
  assert.strictEqual(g.placeBet('p1', 'p2'), true);
  assert.deepStrictEqual(wire(g, 'p1').bet, { open: true, target: 'p2' });
  const other = JSON.stringify(g.publicState('p2'));
  assert.ok(!other.includes('"target":"p2"'));
  assert.strictEqual(JSON.parse(other).bet.target, null);
});

test('no state of a running round carries another seat\'s guess (fuzz)', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const g = table(seed);
    const guesses = { p1: 'p2', p2: 'nobody' };
    for (const [pid, target] of Object.entries(guesses)) assert.strictEqual(g.placeBet(pid, target), true);
    let guard = 0;
    while (g.phase === 'playing' && guard++ < 2000) {
      const cp = g.currentPlayer();
      g.runBotTurn(cp.id, { forced: !cp.isBot });
      if (g.phase !== 'playing') break;
      for (const viewer of ['p1', 'p2']) {
        const st = wire(g, viewer);
        assert.deepStrictEqual(st.lastRoundBets, [], `seed ${seed}`);
        assert.strictEqual(st.bet.target, guesses[viewer], `seed ${seed}`);
        const foreign = guesses[viewer === 'p1' ? 'p2' : 'p1'];
        assert.ok(!JSON.stringify(st).includes(`"target":"${foreign}"`), `seed ${seed}`);
      }
    }
    assert.notStrictEqual(g.phase, 'playing', `seed ${seed}: round did not end`);
  }
});

test('the window closes with the first own draw', () => {
  const g = table();
  assert.strictEqual(g.placeBet('p1', 'p2'), true);
  assert.strictEqual(g.placeBet('p1', 'p1'), true); // a change before the draw
  // Play until p1 is to move, then draw.
  let guard = 0;
  while (g.currentPlayer().id !== 'p1' && guard++ < 10) {
    const cp = g.currentPlayer();
    g.runBotTurn(cp.id, { forced: !cp.isBot });
    assert.strictEqual(g.phase, 'playing');
  }
  assert.strictEqual(seat(g, 'p1').betClosed, false);
  assert.deepStrictEqual(g.drawFromPile('p1'), { ok: true });
  assert.strictEqual(seat(g, 'p1').betClosed, true);
  assert.strictEqual(g.placeBet('p1', 'nobody'), false);
  assert.strictEqual(seat(g, 'p1').bet, 'p1');
  assert.deepStrictEqual(wire(g, 'p1').bet, { open: false, target: 'p1' });
});

test('a pile take closes the window too', () => {
  const g = table();
  const p1 = seat(g, 'p1');
  g.currentPlayerIndex = g.players.indexOf(p1);
  g.turnPhase = 'draw';
  // Two sevens in hand plus a seven on top: the take is legal and leaves cards to discard.
  p1.hand = [
    { id: 'H-7-a', suit: 'H', rank: '7' }, { id: 'D-7-a', suit: 'D', rank: '7' },
    { id: 'C-2-a', suit: 'C', rank: '2' }, { id: 'C-9-a', suit: 'C', rank: '9' },
  ];
  g.discardPile = [{ id: 'C-7-a', suit: 'C', rank: '7' }];
  assert.ok(!g.drawFromDiscard('p1').error);
  assert.strictEqual(p1.betClosed, true);
  assert.strictEqual(g.placeBet('p1', 'nobody'), false);
});

test('refused when disabled', () => {
  const cases = [
    (g) => { g.teamMode = true; },
    (g) => { g.towerStage = 3; },
    (g) => { g.challengeDate = '2026-12-03'; },
    (g) => { g.tutorialMode = true; },
  ];
  for (const set of cases) {
    const g = table();
    set(g);
    assert.strictEqual(g.betEnabled(), false);
    assert.strictEqual(g.placeBet('p1', 'p2'), false);
    assert.strictEqual(g.publicState('p1').bet, undefined);
  }
});

test('invalid targets and bots are refused', () => {
  const g = table();
  for (const target of ['x', '', undefined, null, 42]) assert.strictEqual(g.placeBet('p1', target), false);
  assert.strictEqual(g.placeBet(bot(g).id, 'p1'), false);
  assert.strictEqual(g.placeBet('ghost', 'p1'), false);
  assert.strictEqual(g.publicState(bot(g).id).bet, undefined);
  seat(g, 'p2').leftGame = true;
  assert.strictEqual(g.placeBet('p2', 'p1'), false);
  assert.strictEqual(seat(g, 'p1').bet, null);
  g.finishRound(null, { stalemate: true });
  assert.strictEqual(g.placeBet('p1', 'p2'), false); // phase is no longer 'playing'
});

test('resolution', async (t) => {
  const run = (target, holders, opts = {}) => {
    const g = table();
    clearHands(g);
    holders.forEach((id, i) => seat(g, id).hand.push(i === 0 ? QUEEN : QUEEN2));
    assert.strictEqual(g.placeBet('p1', target), true);
    if (opts.p2) assert.strictEqual(g.placeBet('p2', opts.p2), true);
    if (opts.stalemate) g.finishRound(null, { stalemate: true });
    else g.finishRound(bot(g).id);
    return g;
  };
  await t.test('(a) target holds the queen: hit', () => {
    assert.deepStrictEqual(run('p2', ['p2']).publicState('p1').lastRoundBets, [{ playerId: 'p1', target: 'p2', hit: true }]);
  });
  await t.test('(b) target holds none: miss', () => {
    assert.deepStrictEqual(run('p2', ['p1']).publicState('p1').lastRoundBets, [{ playerId: 'p1', target: 'p2', hit: false }]);
  });
  await t.test('(c) nobody, no queen in any hand: hit', () => {
    assert.deepStrictEqual(run('nobody', []).publicState('p1').lastRoundBets, [{ playerId: 'p1', target: 'nobody', hit: true }]);
  });
  await t.test('(d) nobody, a queen in a hand: miss', () => {
    assert.deepStrictEqual(run('nobody', ['p1']).publicState('p1').lastRoundBets, [{ playerId: 'p1', target: 'nobody', hit: false }]);
  });
  await t.test('(e) both queens in two hands, a guess on each: both hit', () => {
    const g = run('p1', ['p1', 'p2'], { p2: 'p2' });
    assert.deepStrictEqual(g.publicState('p2').lastRoundBets, [
      { playerId: 'p1', target: 'p1', hit: true },
      { playerId: 'p2', target: 'p2', hit: true },
    ]);
    assert.deepStrictEqual(g.betHits, { p1: 1, p2: 1 });
    assert.deepStrictEqual(g.roundHistory[g.roundHistory.length - 1].bets, g.publicState('p1').lastRoundBets);
  });
  await t.test('(f) stalemate resolves the same', () => {
    const g = run('p2', ['p2'], { stalemate: true, p2: 'nobody' });
    assert.deepStrictEqual(g.publicState('p1').lastRoundBets, [
      { playerId: 'p1', target: 'p2', hit: true },
      { playerId: 'p2', target: 'nobody', hit: false },
    ]);
  });
  await t.test('a new round clears the lines and the guesses', () => {
    const g = run('p2', ['p2']);
    g.startNewRound();
    if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
    assert.deepStrictEqual(g.publicState('p1').lastRoundBets, []);
    assert.deepStrictEqual(wire(g, 'p1').bet, { open: true, target: null });
    assert.strictEqual(seat(g, 'p1').betClosed, false);
  });
});

test('round ends before my first move', () => {
  const g = table();
  clearHands(g);
  assert.strictEqual(g.placeBet('p2', 'nobody'), true);
  g.finishRound(bot(g).id);
  assert.deepStrictEqual(g.publicState('p1').lastRoundBets, [{ playerId: 'p2', target: 'nobody', hit: true }]);
});

test('a seat that left has no line; a guess on it still resolves', () => {
  const g = table();
  clearHands(g);
  seat(g, 'p2').hand.push(QUEEN);
  assert.strictEqual(g.placeBet('p1', 'p2'), true);
  assert.strictEqual(g.placeBet('p2', 'p1'), true);
  seat(g, 'p2').leftGame = true;
  g.finishRound(bot(g).id);
  assert.deepStrictEqual(g.publicState('p1').lastRoundBets, [{ playerId: 'p1', target: 'p2', hit: true }]);
});

test('hits reach the record and reset with a rematch', () => {
  let record = null;
  const g = table();
  g.onGameOver = (results, rec) => { record = rec; };
  // Round 1: p1 hits.
  clearHands(g);
  seat(g, 'p2').hand.push(QUEEN);
  g.placeBet('p1', 'p2');
  g.finishRound(bot(g).id);
  assert.deepStrictEqual(g.betHits, { p1: 1 });
  // Round 2 ends the match: p1 hits again.
  g.startNewRound();
  if (g.phase === 'cutting') g.performCut(g.cutterId, 0.5);
  clearHands(g);
  g.placeBet('p1', 'nobody');
  g.totals[bot(g).id] = 5000;
  g.finishRound(bot(g).id);
  assert.strictEqual(g.phase, 'gameOver');
  assert.ok(record);
  assert.strictEqual(record.betHits.p1, 2);
  g.prepareRematch();
  assert.deepStrictEqual(g.betHits, {});
  assert.deepStrictEqual(g.publicState('p1').lastRoundBets, []);
});

test('snapshot roundtrip', () => {
  const g = table();
  g.placeBet('p1', 'p2');
  seat(g, 'p1').betClosed = true;
  const r = new GameManager(() => {});
  r.maybeRunBotTurn = () => {};
  r.deserialize(JSON.parse(JSON.stringify(g.serialize())));
  assert.strictEqual(seat(r, 'p1').bet, 'p2');
  assert.strictEqual(seat(r, 'p1').betClosed, true);
  assert.strictEqual(r.placeBet('p1', 'nobody'), false);
  assert.strictEqual(wire(r, 'p2').bet.target, null);
  assert.ok(!JSON.stringify(r.publicState('p2')).includes('"target":"p2"'));
  r.destroy(); // restore re-arms takeover clocks
});


test('a guess changes no other viewer\'s state (differential)', () => {
  const g = table();
  const viewers = ['p2', bot(g).id, undefined, 'ghost'];
  const before = viewers.map((v) => JSON.stringify(g.publicState(v)));
  assert.strictEqual(g.placeBet('p1', 'p2'), true);
  viewers.forEach((v, i) => assert.strictEqual(JSON.stringify(g.publicState(v)), before[i], `viewer ${v}`));
});

test('a newcomer who takes over a seat mid-round starts without its guess', () => {
  const g = table();
  assert.strictEqual(g.placeBet('p2', 'p1'), true);
  seat(g, 'p2').leftGame = true;
  const taken = g.addOrReconnectPlayer('p9', 'Neu');
  assert.strictEqual(taken.id, 'p2', 'the seat that was given up');
  assert.strictEqual(taken.bet, null);
  assert.strictEqual(taken.betClosed, false, 'the window state stays with the seat');
  assert.deepStrictEqual(wire(g, 'p2').bet, { open: true, target: null });
  g.finishRound(bot(g).id);
  assert.ok(!wire(g, 'p1').lastRoundBets.some((b) => b.playerId === 'p2'), 'no "Neu tippte auf ..." line');
});

test('a snapshot from before the round bet keeps the window shut; a fresh one keeps it open', () => {
  const g = table();
  const old = JSON.parse(JSON.stringify(g.serialize()));
  for (const p of old.players) { delete p.bet; delete p.betClosed; }
  delete old.betHits;
  delete old.lastRoundBets;
  const r = new GameManager(() => {});
  r.maybeRunBotTurn = () => {};
  r.deserialize(JSON.parse(JSON.stringify(old)));
  assert.deepStrictEqual(wire(r, 'p1').bet, { open: false, target: null });
  assert.strictEqual(r.placeBet('p1', 'p2'), false);
  r.destroy();

  const fresh = new GameManager(() => {});
  fresh.maybeRunBotTurn = () => {};
  fresh.deserialize(JSON.parse(JSON.stringify(g.serialize())));
  assert.deepStrictEqual(wire(fresh, 'p1').bet, { open: true, target: null });
  assert.strictEqual(fresh.placeBet('p1', 'p2'), true);
  fresh.destroy();
  g.destroy();
});
