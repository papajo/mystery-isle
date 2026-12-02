/**
 * Unit tests for the shared Mystery Isle module.
 * All camps, players and numbers below are TEST DATA, not real players.
 */
import {
    HAND_END_DAY_TEST_SWITCH,
    generateIsland,
    eventChanges,
    describeEventMorning,
    pickWinningMove,
    resolveDay,
    calendarDateForDay,
    MOVES,
    TIE_BREAK_ORDER,
    WASHED_ASHORE_TEXT,
    hashSeed,
    MYSTERIES,
    mysteryById,
    clueForDay,
    cluesThrough,
} from '../game/mysteryIsle.js';

// TEST DATA: a sample camp, not a real one.
const testCamp = (overrides = {}) => ({
    day: 1,
    islandName: 'Test Island (test data)',
    event: 'calm',
    washedAshoreCount: 0,
    bars: { food: 50, water: 50, shelter: 50, spirit: 0 },
    ...overrides,
});
// TEST DATA: sample voters.
const voter = (displayName, move, moodId = 'chill') => ({ displayName, move, moodId });

describe('test switch', () => {
    it('is off by default', () => {
        expect(HAND_END_DAY_TEST_SWITCH).toBe(false);
    });
});

describe('seeded island', () => {
    it('same start date always gives the same island', () => {
        const a = generateIsland('2026-12-01');
        for (let i = 0; i < 50; i++) {
            expect(generateIsland('2026-12-01')).toEqual(a);
        }
        expect(a.events).toHaveLength(7);
        expect(typeof a.name).toBe('string');
        expect(typeof a.weather).toBe('string');
    });

    it('is fixed across releases (snapshot of known dates)', () => {
        // If this fails, islands for existing camps would change. Do not update casually.
        const snap = ['2026-12-01', '2027-01-15', '2030-06-30'].map((d) => generateIsland(d));
        expect(snap).toMatchSnapshot();
    });

    it('different dates usually give different islands', () => {
        const names = new Set();
        for (let i = 1; i <= 28; i++) {
            const d = `2027-02-${String(i).padStart(2, '0')}`;
            names.add(JSON.stringify(generateIsland(d)));
        }
        expect(names.size).toBeGreaterThan(20);
    });

    it('rejects a seed that is not a date', () => {
        expect(() => generateIsland('hello')).toThrow();
        expect(() => generateIsland('2026-02-30')).toThrow();
    });

    it('hash is stable', () => {
        expect(hashSeed('mysteryisle:2026-12-01')).toBe(hashSeed('mysteryisle:2026-12-01'));
    });
});

describe('events', () => {
    it('rain, heat, calm', () => {
        expect(eventChanges('rain', 50)).toEqual({ water: 15 });
        expect(eventChanges('heat', 50)).toEqual({ water: -15 });
        expect(eventChanges('calm', 50)).toEqual({});
    });

    it('storm at Shelter 59 is -20, at Shelter 60 is -5', () => {
        expect(eventChanges('storm', 59)).toEqual({ shelter: -20 });
        expect(eventChanges('storm', 60)).toEqual({ shelter: -5 });
        expect(describeEventMorning('storm', 59)).toMatch(/Shelter -20/);
        expect(describeEventMorning('storm', 60)).toMatch(/Shelter -5/);
    });

    it('storm uses Shelter at the start of the day, even if Build raises it', () => {
        const r = resolveDay(testCamp({ event: 'storm', bars: { food: 50, water: 50, shelter: 59, spirit: 0 } }),
            [voter('A', 'build')]);
        // Build: 59 -> 79, storm decided at 59 -> -20 -> 59
        expect(r.bars.shelter).toBe(59);
        const r2 = resolveDay(testCamp({ event: 'storm', bars: { food: 50, water: 50, shelter: 60, spirit: 0 } }),
            [voter('A', 'forage')]);
        expect(r2.bars.shelter).toBe(55);
        expect(r2.lines.some((l) => l.text.includes('Shelter 60 → 55 (-5)'))).toBe(true);
    });
});

describe('moves', () => {
    it.each([
        ['forage', { food: 70, water: 40, shelter: 50 }],
        ['fetch_water', { food: 45, water: 70, shelter: 50 }],
        ['build', { food: 40, water: 40, shelter: 70 }],
    ])('%s changes', (move, expected) => {
        const r = resolveDay(testCamp(), [voter('A', move)]);
        expect({ food: r.bars.food, water: r.bars.water, shelter: r.bars.shelter }).toEqual(expected);
        expect(r.winningMove).toBe(move);
    });

    it('move definitions match the rules', () => {
        expect(MOVES.forage.changes).toEqual({ food: 20, water: -10 });
        expect(MOVES.fetch_water.changes).toEqual({ water: 20, food: -5 });
        expect(MOVES.build.changes).toEqual({ shelter: 20, food: -10, water: -10 });
    });

    it('bars are capped at 100', () => {
        const r = resolveDay(testCamp({ bars: { food: 95, water: 50, shelter: 50, spirit: 0 } }), [voter('A', 'forage')]);
        expect(r.bars.food).toBe(100);
        expect(r.lines.some((l) => l.text.includes('capped at 100'))).toBe(true);
    });
});

describe('tie-break', () => {
    it('order is Forage, Fetch Water, Build', () => {
        expect(TIE_BREAK_ORDER).toEqual(['forage', 'fetch_water', 'build']);
    });
    it('Forage beats Fetch Water and Build in a tie', () => {
        expect(pickWinningMove([{ move: 'build' }, { move: 'fetch_water' }, { move: 'forage' }]).move).toBe('forage');
    });
    it('Fetch Water beats Build in a tie', () => {
        const r = pickWinningMove([{ move: 'build' }, { move: 'fetch_water' }]);
        expect(r.move).toBe('fetch_water');
        expect(r.tie).toBe(true);
    });
    it('most votes wins over tie-break order', () => {
        expect(pickWinningMove([{ move: 'build' }, { move: 'build' }, { move: 'forage' }]).move).toBe('build');
    });
    it('no votes: no move', () => {
        const r = resolveDay(testCamp({ event: 'rain' }), []);
        expect(r.winningMove).toBeNull();
        expect(r.bars).toEqual({ food: 50, water: 65, shelter: 50, spirit: 0 });
    });
});

describe('mood flavour', () => {
    it('Vibing and Hyped add +2 Spirit each; Low/Love add a booster line; Chill nothing; supplies untouched', () => {
        const votes = [
            voter('Ava', 'forage', 'happy'),
            voter('Ben', 'forage', 'energetic'),
            voter('Cy', 'forage', 'sad'),
            voter('Di', 'forage', 'romantic'),
            voter('Ed', 'forage', 'chill'),
        ];
        const withMoods = resolveDay(testCamp(), votes);
        const allChill = resolveDay(testCamp(), votes.map((v) => ({ ...v, moodId: 'chill' })));
        expect(withMoods.bars.spirit).toBe(4);
        expect(allChill.bars.spirit).toBe(0);
        // Spirit and boosters never change supplies
        for (const k of ['food', 'water', 'shelter']) expect(withMoods.bars[k]).toBe(allChill.bars[k]);
        expect(withMoods.lines.filter((l) => l.kind === 'booster').map((l) => l.moodId)).toEqual(['sad', 'romantic']);
        expect(withMoods.lines.some((l) => l.text === 'Ava (Vibing): Spirit +2')).toBe(true);
        expect(withMoods.lines.some((l) => l.text === 'Ed (Chill): Spirit +0')).toBe(true);
    });
});

describe('washed ashore', () => {
    it('any supply at 0 resets supplies to 30, keeps the day moving, counts +1', () => {
        const r = resolveDay(testCamp({ day: 3, bars: { food: 50, water: 10, shelter: 50, spirit: 6 } }), [voter('A', 'forage')]);
        expect(r.washedAshore).toBe(true);
        expect(r.bars).toEqual({ food: 30, water: 30, shelter: 30, spirit: 6 });
        expect(r.day).toBe(4);
        expect(r.washedAshoreCount).toBe(1);
        expect(r.lines.some((l) => l.text === WASHED_ASHORE_TEXT)).toBe(true);
        expect(WASHED_ASHORE_TEXT).toBe('Washed ashore. Supplies reset to 30. Nobody is out.');
    });

    it('a supply stopped at 0 by a big loss also washes ashore', () => {
        const r = resolveDay(testCamp({ event: 'heat', bars: { food: 50, water: 5, shelter: 50, spirit: 0 } }), [voter('A', 'build')]);
        expect(r.washedAshore).toBe(true);
        expect(r.washedAshoreCount).toBe(1);
    });

    it('supplies above 0 do not wash ashore', () => {
        const r = resolveDay(testCamp({ bars: { food: 50, water: 11, shelter: 50, spirit: 0 } }), [voter('A', 'forage')]);
        expect(r.washedAshore).toBe(false);
        expect(r.bars.water).toBe(1);
    });
});

describe('day 7', () => {
    it('day 7 end wins', () => {
        const r = resolveDay(testCamp({ day: 7 }), [voter('A', 'build')]);
        expect(r.won).toBe(true);
        expect(r.day).toBe(7);
    });
    it('day 7 end wins even when washed ashore that day', () => {
        const r = resolveDay(testCamp({ day: 7, bars: { food: 50, water: 10, shelter: 50, spirit: 0 } }), [voter('A', 'forage')]);
        expect(r.washedAshore).toBe(true);
        expect(r.won).toBe(true);
    });
    it('days 1..6 do not win', () => {
        for (let d = 1; d <= 6; d++) expect(resolveDay(testCamp({ day: d }), []).won).toBe(false);
    });
});

describe('hand check: one full day, line by line', () => {
    it('matches paper maths', () => {
        // Start 50/50/50/0. Votes: Forage x1 (Vibing), Fetch Water x1 (Low) -> tie -> Forage.
        // Forage: Food 50->70, Water 50->40. Heat: Water 40->25. Spirit 0->2.
        const r = resolveDay(testCamp({ event: 'heat' }), [voter('Ava', 'fetch_water', 'sad'), voter('Ben', 'forage', 'happy')]);
        const texts = r.lines.map((l) => l.text);
        expect(texts).toContain('Votes: Forage 1, Fetch Water 1, Build 0.');
        expect(texts.some((t) => t.startsWith('Winning move: Forage. It was a tie'))).toBe(true);
        expect(texts).toContain('Forage: Food 50 → 70 (+20)');
        expect(texts).toContain('Forage: Water 50 → 40 (-10)');
        expect(texts).toContain('Event — Heat: Water 40 → 25 (-15)');
        expect(texts).toContain('Spirit total: Spirit 0 → 2 (+2)');
        expect(texts).toContain('Food: 70');
        expect(texts).toContain('Water: 25');
        expect(texts).toContain('Shelter: 50');
        expect(texts).toContain('Spirit: 2');
        expect(r.bars).toEqual({ food: 70, water: 25, shelter: 50, spirit: 2 });
    });
});

describe('calendar', () => {
    it('day N is start date + N-1, across month end', () => {
        expect(calendarDateForDay('2026-12-29', 1)).toBe('2026-12-29');
        expect(calendarDateForDay('2026-12-29', 4)).toBe('2027-01-01');
    });
});

describe('mystery', () => {
    it('has at least 6 mysteries, each with 6 clues, an answer and a card line', () => {
        expect(MYSTERIES.length).toBeGreaterThanOrEqual(6);
        const ids = new Set();
        for (const m of MYSTERIES) {
            expect(m.clues).toHaveLength(6);
            m.clues.forEach((c) => expect(c.length).toBeGreaterThan(10));
            expect(m.answer.length).toBeGreaterThan(20);
            expect(m.cardLine.startsWith('Mystery solved:')).toBe(true);
            ids.add(m.id);
        }
        expect(ids.size).toBe(MYSTERIES.length);
    });

    it('same seed gives the same mystery and the same clue order', () => {
        const a = generateIsland('2026-12-01');
        const b = generateIsland('2026-12-01');
        expect(a.mysteryId).toBe(b.mysteryId);
        const cluesA = [1, 2, 3, 4, 5, 6].map((d) => clueForDay(a.mysteryId, d));
        const cluesB = [1, 2, 3, 4, 5, 6].map((d) => clueForDay(b.mysteryId, d));
        expect(cluesA).toEqual(cluesB);
        expect(cluesA).toEqual(mysteryById(a.mysteryId).clues);
    });

    it('every mystery is reachable from some start date', () => {
        const seen = new Set();
        for (let i = 0; i < 365; i++) {
            const d = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
            seen.add(generateIsland(d).mysteryId);
        }
        expect(seen.size).toBe(MYSTERIES.length);
    });

    it('one clue each morning on days 1-6, none on day 7; clues so far are kept', () => {
        const id = MYSTERIES[0].id;
        expect(clueForDay(id, 1)).toBe(MYSTERIES[0].clues[0]);
        expect(clueForDay(id, 6)).toBe(MYSTERIES[0].clues[5]);
        expect(clueForDay(id, 7)).toBeNull();
        expect(cluesThrough(id, 4)).toEqual(MYSTERIES[0].clues.slice(0, 4));
        expect(cluesThrough(id, 7)).toHaveLength(6);
    });

    it('day 7 reveal shows the answer for this mystery only', () => {
        for (const m of MYSTERIES) {
            const r = resolveDay(testCamp({ day: 7, mysteryId: m.id }), [voter('A', 'forage')]);
            const text = r.lines.map((l) => l.text).join('\n');
            expect(text).toContain(m.answer);
            for (const other of MYSTERIES.filter((o) => o.id !== m.id)) {
                expect(text).not.toContain(other.answer);
            }
        }
    });

    it('no answer before day 7', () => {
        for (let d = 1; d <= 6; d++) {
            const r = resolveDay(testCamp({ day: d, mysteryId: MYSTERIES[0].id }), []);
            expect(r.lines.some((l) => l.kind === 'mystery')).toBe(false);
        }
    });

    it('the mystery never changes supplies', () => {
        const bars = MYSTERIES.map((m) => resolveDay(testCamp({ day: 7, event: 'storm', mysteryId: m.id }), [voter('A', 'build')]).bars);
        bars.forEach((b) => expect(b).toEqual(bars[0]));
    });
});
