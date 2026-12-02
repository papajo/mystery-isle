/**
 * Mystery Isle — camp storage and actions (SQLite).
 * All game maths comes from ./mysteryIsle.js. This file only loads, saves,
 * and checks who may do what.
 */
import { getClient } from '../db.js';
import {
    HAND_END_DAY_TEST_SWITCH,
    CAMP_DAYS,
    START_SUPPLY,
    START_SPIRIT,
    MOVES,
    MOOD_LABELS,
    TIE_BREAK_TEXT,
    SPIRIT_NOTE,
    ORDER_NOTE,
    generateIsland,
    eventForDay,
    describeEventMorning,
    describeMove,
    resolveDay,
    calendarDateForDay,
    localDateString,
    TAGLINE,
    CLUE_DAYS,
    mysteryById,
    clueForDay,
    cluesThrough,
    isDateString,
} from './mysteryIsle.js';

export class CampError extends Error {}

// One action at a time per key (room or camp), so two taps or the
// calendar timer cannot resolve the same day twice.
const locks = new Map();
const withLock = (key, fn) => {
    const prev = locks.get(key) || Promise.resolve();
    const next = prev.then(fn, fn);
    locks.set(key, next.catch(() => {}));
    return next;
};

export const roomName = (roomId) => `${MOOD_LABELS[roomId] || roomId} Room`;

export const ensureCampTables = async () => {
    const db = await getClient();
    await db.exec(`CREATE TABLE IF NOT EXISTS island_camps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_id VARCHAR(50) NOT NULL,
        island_seed VARCHAR(10) NOT NULL,
        island_name TEXT NOT NULL,
        day INTEGER NOT NULL DEFAULT 1,
        food INTEGER NOT NULL DEFAULT ${START_SUPPLY},
        water INTEGER NOT NULL DEFAULT ${START_SUPPLY},
        shelter INTEGER NOT NULL DEFAULT ${START_SUPPLY},
        spirit INTEGER NOT NULL DEFAULT ${START_SPIRIT},
        washed_ashore_count INTEGER NOT NULL DEFAULT 0,
        start_date VARCHAR(10) NOT NULL,
        state TEXT NOT NULL DEFAULT 'playing',
        ended_date VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS island_camp_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        camp_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        left_at TIMESTAMP,
        UNIQUE(camp_id, user_id)
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS island_camp_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        camp_id INTEGER NOT NULL,
        day INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        move VARCHAR(20) NOT NULL,
        mood_id VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(camp_id, day, user_id)
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS island_camp_days (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        camp_id INTEGER NOT NULL,
        day INTEGER NOT NULL,
        event VARCHAR(20) NOT NULL,
        winning_move VARCHAR(20),
        washed_ashore INTEGER NOT NULL DEFAULT 0,
        lines_json TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(camp_id, day)
    )`);
    await db.exec(`CREATE TABLE IF NOT EXISTS island_camp_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_id VARCHAR(50) NOT NULL,
        room_name VARCHAR(100) NOT NULL,
        camp_id INTEGER,
        day INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
};

const getCamp = async (campId) => {
    const db = await getClient();
    return db.get('SELECT * FROM island_camps WHERE id = ?', [campId]);
};

const latestCampForRoom = async (roomId) => {
    const db = await getClient();
    return db.get('SELECT * FROM island_camps WHERE room_id = ? ORDER BY id DESC LIMIT 1', [roomId]);
};

const activeMembers = async (campId) => {
    const db = await getClient();
    return db.all(
        'SELECT user_id AS userId, display_name AS displayName FROM island_camp_members WHERE camp_id = ? AND left_at IS NULL ORDER BY id',
        [campId]
    );
};

const votesForDay = async (campId, day) => {
    const db = await getClient();
    return db.all(
        'SELECT user_id AS userId, display_name AS displayName, move, mood_id AS moodId FROM island_camp_votes WHERE camp_id = ? AND day = ? ORDER BY id',
        [campId, day]
    );
};

const lookupUser = async (userId) => {
    const id = parseInt(userId, 10);
    if (!Number.isInteger(id) || id <= 0) throw new CampError('Invalid user.');
    const db = await getClient();
    const u = await db.get('SELECT id, username, current_mood_id FROM users WHERE id = ?', [id]);
    if (!u) throw new CampError('User not found.');
    return u;
};

const canStartNew = (camp, today) => {
    if (!camp) return true;
    if (camp.state === 'playing') return false;
    // A room can start a new island the day after one ends.
    return !!camp.ended_date && today > camp.ended_date;
};

/** Everything a screen needs. Same object is broadcast to the whole room. */
export const buildCampState = async (roomId, today = localDateString()) => {
    const camp = await latestCampForRoom(roomId);
    const base = {
        roomId,
        roomName: roomName(roomId),
        handEndDayAllowed: HAND_END_DAY_TEST_SWITCH,
        canStartNew: canStartNew(camp, today),
        rules: {
            moves: Object.keys(MOVES).map((id) => ({ id, label: MOVES[id].label, text: describeMove(id) })),
            tieBreak: TIE_BREAK_TEXT,
            spiritNote: SPIRIT_NOTE,
            orderNote: ORDER_NOTE,
            days: CAMP_DAYS,
            tagline: TAGLINE,
            clueNote: `One clue each morning on days 1 to ${CLUE_DAYS}. Clues never change supplies and are kept if the camp washes ashore. The answer comes after Day ${CAMP_DAYS}.`,
        },
        camp: null,
    };
    if (!camp) return base;

    const island = generateIsland(camp.island_seed);
    const members = await activeMembers(camp.id);
    const db = await getClient();
    const last = await db.get('SELECT day, lines_json FROM island_camp_days WHERE camp_id = ? ORDER BY day DESC LIMIT 1', [camp.id]);
    const event = eventForDay(island, camp.day);
    const playing = camp.state === 'playing';

    base.camp = {
        id: camp.id,
        islandName: camp.island_name,
        islandSeed: camp.island_seed,
        weather: island.weather,
        startDate: camp.start_date,
        day: camp.day,
        dayDate: calendarDateForDay(camp.start_date, camp.day),
        state: camp.state,
        endedDate: camp.ended_date,
        bars: { food: camp.food, water: camp.water, shelter: camp.shelter, spirit: camp.spirit },
        washedAshoreCount: camp.washed_ashore_count,
        event: playing ? event : null,
        eventText: playing ? describeEventMorning(event, camp.shelter) : null,
        members,
        votes: playing ? await votesForDay(camp.id, camp.day) : [],
        lastDayResult: last ? { day: last.day, lines: JSON.parse(last.lines_json) } : null,
        mystery: (() => {
            const m = mysteryById(island.mysteryId);
            const won = camp.state === 'won';
            return {
                title: m.title,
                clueToday: playing ? clueForDay(m.id, camp.day) : null,
                cluesSoFar: cluesThrough(m.id, won ? CLUE_DAYS : camp.day),
                answer: won ? m.answer : null,
                cardLine: won ? m.cardLine : null,
            };
        })(),
    };
    return base;
};

export const startCamp = (roomId, userId, today = localDateString()) => withLock(`room:${roomId}`, async () => {
    if (!isDateString(today)) throw new CampError('Bad date.');
    const user = await lookupUser(userId);
    const existing = await latestCampForRoom(roomId);
    if (existing && existing.state === 'playing') throw new CampError('This room already has a camp. Join it instead.');
    if (!canStartNew(existing, today)) throw new CampError('This room can start a new island tomorrow.');

    const island = generateIsland(today);
    const db = await getClient();
    const r = await db.run(
        `INSERT INTO island_camps (room_id, island_seed, island_name, day, food, water, shelter, spirit, washed_ashore_count, start_date, state)
         VALUES (?, ?, ?, 1, ?, ?, ?, ?, 0, ?, 'playing')`,
        [roomId, island.seed, island.name, START_SUPPLY, START_SUPPLY, START_SUPPLY, START_SPIRIT, today]
    );
    await db.run('INSERT INTO island_camp_members (camp_id, user_id, display_name) VALUES (?, ?, ?)', [r.lastID, user.id, user.username]);
    return r.lastID;
});

const requirePlayingCamp = async (campId) => {
    const camp = await getCamp(campId);
    if (!camp) throw new CampError('Camp not found.');
    if (camp.state !== 'playing') throw new CampError('This island is finished.');
    return camp;
};

export const joinCamp = (campId, userId) => withLock(`camp:${campId}`, async () => {
    await requirePlayingCamp(campId);
    const user = await lookupUser(userId);
    const db = await getClient();
    await db.run(
        `INSERT INTO island_camp_members (camp_id, user_id, display_name) VALUES (?, ?, ?)
         ON CONFLICT(camp_id, user_id) DO UPDATE SET left_at = NULL, display_name = excluded.display_name`,
        [campId, user.id, user.username]
    );
});

/** Leave at once. Removes this player's vote for the current day. Nothing else is lost. */
export const leaveCamp = (campId, userId) => withLock(`camp:${campId}`, async () => {
    const camp = await getCamp(campId);
    if (!camp) return;
    const id = parseInt(userId, 10);
    const db = await getClient();
    await db.run("UPDATE island_camp_members SET left_at = datetime('now') WHERE camp_id = ? AND user_id = ?", [campId, id]);
    if (camp.state === 'playing') {
        await db.run('DELETE FROM island_camp_votes WHERE camp_id = ? AND day = ? AND user_id = ?', [campId, camp.day, id]);
    }
});

const isMember = async (campId, userId) => {
    const db = await getClient();
    const m = await db.get('SELECT 1 FROM island_camp_members WHERE camp_id = ? AND user_id = ? AND left_at IS NULL', [campId, parseInt(userId, 10)]);
    return !!m;
};

export const castVote = (campId, userId, move) => withLock(`camp:${campId}`, async () => {
    if (!MOVES[move]) throw new CampError('Unknown move.');
    const camp = await requirePlayingCamp(campId);
    const user = await lookupUser(userId);
    if (!(await isMember(campId, user.id))) throw new CampError('Join the camp to vote.');
    const db = await getClient();
    const r = await db.run(
        `INSERT INTO island_camp_votes (camp_id, day, user_id, display_name, move, mood_id) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(camp_id, day, user_id) DO NOTHING`,
        [campId, camp.day, user.id, user.username, move, user.current_mood_id || null]
    );
    if (r.changes === 0) throw new CampError('You already voted today. One vote per day.');
});

/** Resolve the camp's current day. Caller must hold the camp lock. */
const resolveCurrentDay = async (camp, today) => {
    const island = generateIsland(camp.island_seed);
    const votes = await votesForDay(camp.id, camp.day);
    const result = resolveDay({
        day: camp.day,
        islandName: camp.island_name,
        event: eventForDay(island, camp.day),
        mysteryId: island.mysteryId,
        washedAshoreCount: camp.washed_ashore_count,
        bars: { food: camp.food, water: camp.water, shelter: camp.shelter, spirit: camp.spirit },
    }, votes);

    // The island ends on day 7's calendar date, or today if day 7 was ended early by hand.
    const day7Date = calendarDateForDay(camp.start_date, CAMP_DAYS);
    const endedDate = day7Date < today ? day7Date : today;

    const db = await getClient();
    await db.exec('BEGIN');
    try {
        const upd = await db.run(
            `UPDATE island_camps SET day = ?, food = ?, water = ?, shelter = ?, spirit = ?, washed_ashore_count = ?, state = ?, ended_date = ?
             WHERE id = ? AND day = ? AND state = 'playing'`,
            [result.day, result.bars.food, result.bars.water, result.bars.shelter, result.bars.spirit,
                result.washedAshoreCount, result.won ? 'won' : 'playing', result.won ? endedDate : null, camp.id, camp.day]
        );
        if (upd.changes !== 1) throw new CampError('Day already ended.');
        await db.run(
            'INSERT INTO island_camp_days (camp_id, day, event, winning_move, washed_ashore, lines_json) VALUES (?, ?, ?, ?, ?, ?)',
            [camp.id, camp.day, eventForDay(island, camp.day), result.winningMove, result.washedAshore ? 1 : 0, JSON.stringify(result.lines)]
        );
        await db.exec('COMMIT');
    } catch (err) {
        await db.exec('ROLLBACK');
        throw err;
    }
    return { campId: camp.id, roomId: camp.room_id, day: camp.day, lines: result.lines, won: result.won };
};

/**
 * End the day by hand.
 * Allowed when: solo camp (one member) and that member has voted, OR the test switch is on.
 */
export const endDayByHand = (campId, userId, today = localDateString(), testSwitch = HAND_END_DAY_TEST_SWITCH) =>
    withLock(`camp:${campId}`, async () => {
        const camp = await requirePlayingCamp(campId);
        const id = parseInt(userId, 10);
        if (!(await isMember(campId, id))) throw new CampError('Only camp members can end the day.');
        if (!testSwitch) {
            const members = await activeMembers(campId);
            if (members.length !== 1) throw new CampError('With more than one player, the day ends at the end of the calendar day.');
            const votes = await votesForDay(campId, camp.day);
            if (votes.length !== 1) throw new CampError('Vote first, then tap End day.');
        }
        return resolveCurrentDay(camp, today);
    });

/**
 * Calendar day end: resolve every playing camp whose current day's date is before today.
 * Catches up several days if the server was off. Returns the results to broadcast.
 */
export const resolveDueDays = async (today = localDateString()) => {
    const db = await getClient();
    const camps = await db.all("SELECT id FROM island_camps WHERE state = 'playing'");
    const results = [];
    for (const { id } of camps) {
        // eslint-disable-next-line no-constant-condition
        while (true) {
            const r = await withLock(`camp:${id}`, async () => {
                const camp = await getCamp(id);
                if (!camp || camp.state !== 'playing') return null;
                if (calendarDateForDay(camp.start_date, camp.day) >= today) return null;
                return resolveCurrentDay(camp, today);
            });
            if (!r) break;
            results.push(r);
        }
    }
    return results;
};

export const fileReport = async (roomId) => {
    const camp = await latestCampForRoom(roomId);
    const db = await getClient();
    await db.run(
        'INSERT INTO island_camp_reports (room_id, room_name, camp_id, day) VALUES (?, ?, ?, ?)',
        [roomId, roomName(roomId), camp ? camp.id : null, camp ? camp.day : null]
    );
};
