/**
 * Mystery Isle storage tests, including a server-restart test.
 * Uses a throwaway SQLite file. All users and camps here are TEST DATA.
 */
import os from 'os';
import path from 'path';
import fs from 'fs';

const dbFile = path.join(os.tmpdir(), `island7-test-${process.pid}-${Date.now()}.db`);
process.env.DB_PATH = dbFile;

let dbmod;
let camps;
const START = '2026-12-01';
const ROOM = 'chill';

const addTestUser = async (username, mood) => {
    const db = await dbmod.getClient();
    const r = await db.run('INSERT INTO users (username, current_mood_id) VALUES (?, ?)', [username, mood]);
    return r.lastID;
};

beforeAll(async () => {
    dbmod = await import('../db.js');
    camps = await import('../game/campStore.js');
    const db = await dbmod.getClient();
    // Minimal users table matching the columns the camp code reads.
    await db.exec(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT, username VARCHAR(255) UNIQUE NOT NULL, current_mood_id VARCHAR(50))`);
    await camps.ensureCampTables();
});

afterAll(async () => {
    await dbmod.closeDatabase();
    fs.rmSync(dbFile, { force: true });
});

describe('camp storage', () => {
    let ava; let ben; let campId;

    it('starts one camp per room, others join', async () => {
        ava = await addTestUser('test_ava', 'happy'); // TEST DATA
        ben = await addTestUser('test_ben', 'sad'); // TEST DATA
        campId = await camps.startCamp(ROOM, ava, START);
        await expect(camps.startCamp(ROOM, ben, START)).rejects.toThrow('already has a camp');
        await camps.joinCamp(campId, ben);
        const s = await camps.buildCampState(ROOM, START);
        expect(s.camp.members.map((m) => m.displayName)).toEqual(['test_ava', 'test_ben']);
        expect(s.camp.bars).toEqual({ food: 50, water: 50, shelter: 50, spirit: 0 });
        expect(s.handEndDayAllowed).toBe(false);
    });

    it('one vote per member per day', async () => {
        await camps.castVote(campId, ava, 'forage');
        await expect(camps.castVote(campId, ava, 'build')).rejects.toThrow('already voted');
        await camps.castVote(campId, ben, 'fetch_water');
    });

    it('two players cannot end a day by hand with the test switch off', async () => {
        await expect(camps.endDayByHand(campId, ava, START, false)).rejects.toThrow('calendar day');
    });

    it('calendar day end resolves the day; state survives a restart', async () => {
        const nothing = await camps.resolveDueDays(START);
        expect(nothing).toHaveLength(0);
        const results = await camps.resolveDueDays('2026-12-02');
        expect(results).toHaveLength(1);
        const before = await camps.buildCampState(ROOM, '2026-12-02');
        expect(before.camp.day).toBe(2);

        // "Restart": close the database connection and open it again.
        await dbmod.closeDatabase();
        const after = await camps.buildCampState(ROOM, '2026-12-02');
        expect(after.camp.day).toBe(2);
        expect(after.camp.bars).toEqual(before.camp.bars);
        expect(after.camp.lastDayResult).toEqual(before.camp.lastDayResult);
        expect(after.camp.islandName).toBe(before.camp.islandName);
        // Tie Forage vs Fetch Water -> Forage. Ava Vibing -> Spirit +2.
        expect(after.camp.bars.food).toBe(70);
        expect(after.camp.bars.spirit).toBe(2);
    });

    it('leaving removes the member and today\'s vote; solo player can end the day after voting', async () => {
        await camps.castVote(campId, ben, 'build');
        await camps.leaveCamp(campId, ben);
        const s = await camps.buildCampState(ROOM, '2026-12-02');
        expect(s.camp.members.map((m) => m.displayName)).toEqual(['test_ava']);
        expect(s.camp.votes).toHaveLength(0);
        await expect(camps.endDayByHand(campId, ava, '2026-12-02', false)).rejects.toThrow('Vote first');
        await camps.castVote(campId, ava, 'build');
        const r = await camps.endDayByHand(campId, ava, '2026-12-02', false);
        expect(r.day).toBe(2);
    });

    it('test switch: play to day 7, win, new island only the next day', async () => {
        for (let d = 3; d <= 7; d++) {
            await camps.endDayByHand(campId, ava, '2026-12-02', true);
        }
        const s = await camps.buildCampState(ROOM, '2026-12-02');
        expect(s.camp.state).toBe('won');
        expect(s.canStartNew).toBe(false);
        await expect(camps.startCamp(ROOM, ava, '2026-12-02')).rejects.toThrow('tomorrow');
        const next = await camps.buildCampState(ROOM, '2026-12-03');
        expect(next.canStartNew).toBe(true);
    });

    it('report saves room name, day and time', async () => {
        await camps.fileReport(ROOM);
        const db = await dbmod.getClient();
        const row = await db.get('SELECT * FROM island_camp_reports ORDER BY id DESC LIMIT 1');
        expect(row.room_name).toBe('Chill Room');
        expect(row.day).toBe(7);
        expect(row.created_at).toBeTruthy();
    });
});
