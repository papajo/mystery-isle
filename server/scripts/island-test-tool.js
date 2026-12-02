/**
 * Mystery Isle — TEST ONLY tool. Edits a camp directly in the database
 * to make test cases quick (force a supply low, set up a storm day).
 * Values written by this tool are TEST DATA. Never use it on a camp
 * real players are in.
 *
 * Run from the server folder:
 *   node scripts/island-test-tool.js show  <roomId>
 *   node scripts/island-test-tool.js set   <roomId> food=5 water=10 shelter=59
 *   node scripts/island-test-tool.js storm <roomId> <shelter>
 *
 * roomId is the mood id: happy, chill, energetic, sad, romantic.
 * After a change, reload the camp screen in each browser.
 */
import { getClient, closeDatabase } from '../db.js';
import { generateIsland, eventForDay, addDays, BAR_MIN, BAR_MAX } from '../game/mysteryIsle.js';

const [cmd, roomId, ...rest] = process.argv.slice(2);

const fail = (msg) => {
    console.error(`ERROR: ${msg}`);
    process.exitCode = 1;
};

const main = async () => {
    if (!cmd || !roomId) return fail('Usage: node scripts/island-test-tool.js <show|set|storm> <roomId> [...]');
    const db = await getClient();
    const camp = await db.get("SELECT * FROM island_camps WHERE room_id = ? AND state = 'playing' ORDER BY id DESC LIMIT 1", [roomId]);
    if (!camp) return fail(`No playing camp in room "${roomId}".`);
    const island = generateIsland(camp.island_seed);
    const show = (c, isl) => console.log(
        `Camp ${c.id} | room ${c.room_id} | ${c.island_name} (seed ${c.island_seed}) | day ${c.day} | event today: ${eventForDay(isl, c.day)} | ` +
        `Food ${c.food} Water ${c.water} Shelter ${c.shelter} Spirit ${c.spirit} | washed ashore ${c.washed_ashore_count}`
    );

    if (cmd === 'show') return show(camp, island);

    if (cmd === 'set') {
        const updates = {};
        for (const arg of rest) {
            const [k, v] = arg.split('=');
            const n = Number(v);
            if (!['food', 'water', 'shelter', 'spirit'].includes(k)) return fail(`Unknown bar "${k}".`);
            if (!Number.isInteger(n) || n < BAR_MIN || n > BAR_MAX) return fail(`${k} must be a whole number 0-100.`);
            updates[k] = n;
        }
        if (!Object.keys(updates).length) return fail('Nothing to set. Example: food=5 water=10');
        const cols = Object.keys(updates);
        await db.run(`UPDATE island_camps SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, [...cols.map((c) => updates[c]), camp.id]);
        console.log('TEST DATA written.');
        return show(await db.get('SELECT * FROM island_camps WHERE id = ?', [camp.id]), island);
    }

    if (cmd === 'storm') {
        const shelter = Number(rest[0]);
        if (!Number.isInteger(shelter) || shelter < BAR_MIN || shelter > BAR_MAX) return fail('Give a Shelter value 0-100, e.g. 59 or 60.');
        // Re-seed this test camp so today's event is a storm. Island name and mystery may change. Start date and day do not.
        let seed = camp.island_seed;
        let found = null;
        for (let i = 0; i <= 3650; i++) {
            const candidate = addDays(camp.island_seed, -i);
            const isl = generateIsland(candidate);
            if (eventForDay(isl, camp.day) === 'storm') { seed = candidate; found = isl; break; }
        }
        if (!found) return fail(`No seed found with a storm on day ${camp.day}.`);
        await db.run('UPDATE island_camps SET island_seed = ?, island_name = ?, shelter = ? WHERE id = ?', [seed, found.name, shelter, camp.id]);
        console.log(`TEST DATA written: seed ${seed}, storm on day ${camp.day}, Shelter ${shelter}.`);
        return show(await db.get('SELECT * FROM island_camps WHERE id = ?', [camp.id]), found);
    }

    return fail(`Unknown command "${cmd}".`);
};

main()
    .catch((err) => fail(err.stack || err.message))
    .finally(() => closeDatabase());
