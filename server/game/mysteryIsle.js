/**
 * Mystery Isle — shared game rules.
 *
 * This is the ONLY place the island and the day-end maths live.
 * The server (server/game/campStore.js) and the unit tests
 * (server/__tests__/mysteryIsle.test.js) both import this file, so the
 * numbers shown on screen are the numbers that are tested.
 *
 * Pure functions only: no database, no clock, no network.
 */

// ---------------------------------------------------------------------------
// TEST SWITCH — keep false in normal use.
// When true, any camp member may tap "End day (test switch on)" to end the
// day by hand, so a full 7-day island can be played in minutes.
// When false, a day ends only at the end of the calendar day, or, for a solo
// camp, when the single player taps "End day" after voting.
// ---------------------------------------------------------------------------
export const HAND_END_DAY_TEST_SWITCH = false;

export const CAMP_DAYS = 7;
export const START_SUPPLY = 50;
export const START_SPIRIT = 0;
export const RESET_SUPPLY = 30;
export const BAR_MIN = 0;
export const BAR_MAX = 100;
export const SPIRIT_PER_VOTER = 2;
export const STORM_STRONG_SHELTER = 60;

export const SUPPLY_KEYS = ['food', 'water', 'shelter'];
export const BAR_LABELS = { food: 'Food', water: 'Water', shelter: 'Shelter', spirit: 'Spirit' };

export const MOVES = {
    forage: { id: 'forage', label: 'Forage', changes: { food: 20, water: -10 } },
    fetch_water: { id: 'fetch_water', label: 'Fetch Water', changes: { water: 20, food: -5 } },
    build: { id: 'build', label: 'Build', changes: { shelter: 20, food: -10, water: -10 } },
};

/** Tie-break order, highest priority first. Printed in the game. */
export const TIE_BREAK_ORDER = ['forage', 'fetch_water', 'build'];
export const TIE_BREAK_TEXT = 'Tie-break: Forage first, then Fetch Water, then Build.';

export const EVENTS = ['rain', 'storm', 'heat', 'calm'];
export const EVENT_LABELS = { rain: 'Rain', storm: 'Storm', heat: 'Heat', calm: 'Calm' };

/** MoodMingle mood ids (see src/constants/moods.js) and their labels. */
export const MOOD_LABELS = {
    happy: 'Vibing',
    chill: 'Chill',
    energetic: 'Hyped',
    sad: 'Low',
    romantic: 'Love',
};
export const SPIRIT_MOODS = ['happy', 'energetic']; // Vibing, Hyped
export const BOOSTER_MOODS = ['sad', 'romantic']; // Low, Love

export const SPIRIT_NOTE = 'Spirit is just for fun. It never changes Food, Water, or Shelter, and it never decides whether the camp makes it.';
export const WASHED_ASHORE_TEXT = 'Washed ashore. Supplies reset to 30. Nobody is out.';
export const ORDER_NOTE = 'At day end the winning move applies first, then the event. Storm strength is decided by Shelter at the start of the day. Bars stay between 0 and 100.';

export const TAGLINE = 'Mystery Isle — a 7-day camp. Survive together, solve the isle.';

/**
 * Mysteries. Each island gets one, picked from the seed.
 * 6 clues (one each morning, days 1-6) and 1 answer, revealed after Day 7.
 * Clues never change supplies and never block a vote.
 */
export const CLUE_DAYS = 6;
export const MYSTERIES = [
    {
        id: 'locked_hut',
        title: 'The locked hut',
        clues: [
            'A small wooden hut stands past the palms. The door is locked, and the lock looks new.',
            'Through a crack in the wall: rows of glass jars on a shelf, each with a paper label.',
            'Fresh boot prints lead to the hut and back to the shore, but no boat is tied up.',
            'The key is not under the mat. A note on the door says "Back at low tide."',
            'At low tide a rowing boat comes round the point. A woman waves and holds up a key.',
            'She opens the hut for the camp. The jars hold seeds, labelled by island and year.',
        ],
        answer: 'The hut is a seed store. A botanist from the next island rows over at low tide to check and swap seeds, and keeps it locked against goats. She leaves the camp a jar of melon seeds.',
        cardLine: 'Mystery solved: the locked hut was a seed store, kept by a botanist who rows over at low tide.',
    },
    {
        id: 'lighthouse_light',
        title: 'The light in the lighthouse',
        clues: [
            'The old lighthouse on the cliff has been dark for years, says a faded sign.',
            'Last night, for a few minutes, a light shone at the top. Then it went dark.',
            'The lighthouse door is rusted shut. No one could have gone in this week.',
            'The light came on again at exactly the same time as the night before.',
            'A cable runs from a solar panel on the roof, half hidden by ivy, into the tower.',
            'A brass plate inside the window reads "Timer fitted by the last keeper, 1988."',
        ],
        answer: 'The light was the old keeper\'s lamp on a timer. Before he left, he fitted a solar panel and a timer so the lamp would shine for a few minutes each night, and it still does.',
        cardLine: 'Mystery solved: the lighthouse light was the old keeper\'s lamp on a timer.',
    },
    {
        id: 'footprints',
        title: 'Footprints that stop mid-beach',
        clues: [
            'A line of footprints crosses the sand toward the sea, then stops in the middle of the beach.',
            'The prints are small and deep at the toes, as if someone was running.',
            'Next to where the prints stop: a long, thin mark in the sand, like a line drawn with a pole.',
            'Up the beach, a tall pole leans against a rock. It is bent, light, and strong.',
            'High on a dune, a kite is caught in a bush, its string trailing toward the sea.',
            'Carved on the pole: "Pole vault practice — please return to the boathouse."',
        ],
        answer: 'Someone was practising pole vault on the beach. They ran, planted the pole, and landed far down the sand on firmer ground that the tide later smoothed over, so the prints seemed to stop.',
        cardLine: 'Mystery solved: the footprints stopped where a pole-vaulter took off.',
    },
    {
        id: 'message_bottle',
        title: 'The message in a bottle',
        clues: [
            'A green glass bottle washes up with a rolled paper inside.',
            'The paper is a map of this island, drawn by hand, with an X near the tall rocks.',
            'The handwriting is neat and young. The corner says "Class 4, page 1 of 2".',
            'A second bottle washes up. Inside: "page 2 of 2" and a list of school names.',
            'Near the tall rocks, a tin box is buried just under the sand.',
            'The box holds letters from children in a faraway school, asking the finder to write back.',
        ],
        answer: 'The bottles were a school project. A class drew a map of a real island, buried a box of letters there on a trip, and sent the map out to sea to see who would find it. The camp writes back.',
        cardLine: 'Mystery solved: the bottle map was a school class\'s letter-box project.',
    },
    {
        id: 'old_radio',
        title: 'The old radio',
        clues: [
            'In the dunes sits an old radio in a wooden case, aerial up.',
            'At sunset it plays one song, the same song, then falls silent.',
            'There is no battery inside, only a small crank on the side and a coil of wire.',
            'The crank has been turned recently: the dust is wiped off the handle.',
            'A fisherman\'s hut nearby has a matching radio set, switched to "send".',
            'On the hut wall, a calendar marks every evening with a small music note.',
        ],
        answer: 'The fisherman plays one song every evening from his hut to tell his family on the next island that he is safe. The old radio in the dunes picks it up. He winds it now and then so passers-by can hear.',
        cardLine: 'Mystery solved: the radio song was a fisherman\'s nightly "all is well" signal.',
    },
    {
        id: 'stone_carvings',
        title: 'The stone carvings',
        clues: [
            'A flat stone by the stream is covered in carved lines and circles.',
            'Some circles are full, some half, some just thin curves.',
            'There are about thirty marks in each row, and several rows.',
            'Beside some marks are tiny carved fish and a wave shape.',
            'At night the moon above the island is a thin curve, like one of the carvings.',
            'The newest mark matches tonight\'s moon exactly.',
        ],
        answer: 'The carvings are a moon calendar. Islanders long ago carved each night\'s moon and marked the nights when fishing was best and the tides were highest. Someone still adds a mark each night.',
        cardLine: 'Mystery solved: the stone carvings are an old moon and tide calendar.',
    },
];

export const mysteryById = (id) => MYSTERIES.find((m) => m.id === id) || null;

/** Clue for a morning (days 1-6). Day 7 has no new clue. */
export const clueForDay = (mysteryId, day) => {
    const m = mysteryById(mysteryId);
    if (!m || day < 1 || day > CLUE_DAYS) return null;
    return m.clues[day - 1];
};

/** All clues seen so far (kept even if the camp is washed ashore). */
export const cluesThrough = (mysteryId, day) => {
    const m = mysteryById(mysteryId);
    if (!m) return [];
    return m.clues.slice(0, Math.min(day, CLUE_DAYS));
};

// ---------------------------------------------------------------------------
// Seeded random generator
// ---------------------------------------------------------------------------

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isDateString = (s) => {
    if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

/** String -> 32-bit seed (xmur3 hash). */
export const hashSeed = (str) => {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
        h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
};

/** mulberry32: seed -> function returning floats in [0, 1). */
export const seededRandom = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

const NAME_FIRST = ['Coral', 'Driftwood', 'Lantern', 'Pelican', 'Mango', 'Seaglass', 'Turtle', 'Palm', 'Moonlit', 'Saltwind', 'Sunny', 'Hidden'];
const NAME_SECOND = ['Cove', 'Reef', 'Key', 'Atoll', 'Bay', 'Point', 'Shoal', 'Lagoon', 'Isle', 'Sands'];
const WEATHER = ['Breezy', 'Humid', 'Bright', 'Misty', 'Changeable', 'Warm and cloudy'];

/**
 * Same seed date -> same island (name, weather, 7 events, mystery), always.
 * @param {string} seedDate 'YYYY-MM-DD' (the camp's start date)
 */
export const generateIsland = (seedDate) => {
    if (!isDateString(seedDate)) {
        throw new Error(`Island seed must be a date like 2026-12-01, got: ${seedDate}`);
    }
    const rng = seededRandom(hashSeed(`mysteryisle:${seedDate}`));
    const name = `${pick(rng, NAME_FIRST)} ${pick(rng, NAME_SECOND)}`;
    const weather = pick(rng, WEATHER);
    const events = [];
    for (let i = 0; i < CAMP_DAYS; i++) events.push(pick(rng, EVENTS));
    const mysteryId = pick(rng, MYSTERIES).id;
    return { seed: seedDate, name, weather, events, mysteryId };
};

/** Event for a given day (1..7) of an island. */
export const eventForDay = (island, day) => island.events[day - 1];

// ---------------------------------------------------------------------------
// Events and moves
// ---------------------------------------------------------------------------

/**
 * Changes an event makes. Storm depends on Shelter at the start of the day.
 * @returns {{food?:number, water?:number, shelter?:number}}
 */
export const eventChanges = (event, startShelter) => {
    switch (event) {
        case 'rain': return { water: 15 };
        case 'storm': return { shelter: startShelter >= STORM_STRONG_SHELTER ? -5 : -20 };
        case 'heat': return { water: -15 };
        case 'calm': return {};
        default: throw new Error(`Unknown event: ${event}`);
    }
};

const signed = (n) => (n >= 0 ? `+${n}` : `${n}`);

const changeList = (changes) => {
    const parts = Object.entries(changes).map(([k, v]) => `${BAR_LABELS[k]} ${signed(v)}`);
    return parts.length ? parts.join(', ') : 'no change';
};

/** Plain words shown in the morning, before voting. */
export const describeEventMorning = (event, startShelter) => {
    const changes = eventChanges(event, startShelter);
    const label = EVENT_LABELS[event];
    if (event === 'storm') {
        const why = startShelter >= STORM_STRONG_SHELTER
            ? `Shelter is ${startShelter}, which is 60 or more`
            : `Shelter is ${startShelter}, which is under 60`;
        return `${label} today: ${changeList(changes)} at day end (${why}).`;
    }
    if (event === 'calm') return `${label} today: no change.`;
    return `${label} today: ${changeList(changes)} at day end.`;
};

export const describeMove = (moveId) => `${MOVES[moveId].label}: ${changeList(MOVES[moveId].changes)}`;

/**
 * Most-voted move. Ties use TIE_BREAK_ORDER. No votes -> null.
 * @param {Array<{move:string}>} votes
 */
export const pickWinningMove = (votes) => {
    const counts = { forage: 0, fetch_water: 0, build: 0 };
    for (const v of votes) {
        if (!MOVES[v.move]) throw new Error(`Unknown move: ${v.move}`);
        counts[v.move] += 1;
    }
    const top = Math.max(...Object.values(counts));
    if (top === 0) return { move: null, counts, tie: false };
    const leaders = TIE_BREAK_ORDER.filter((m) => counts[m] === top);
    return { move: leaders[0], counts, tie: leaders.length > 1 };
};

const clamp = (n) => Math.min(BAR_MAX, Math.max(BAR_MIN, n));

/** Apply one change, returning a plain line that shows before, after, and any cap. */
const applyChange = (bars, key, delta, prefix) => {
    const before = bars[key];
    const raw = before + delta;
    const after = clamp(raw);
    bars[key] = after;
    let note = '';
    if (raw > BAR_MAX) note = ` (capped at ${BAR_MAX}, actual change ${signed(after - before)})`;
    if (raw < BAR_MIN) note = ` (stopped at ${BAR_MIN}, actual change ${signed(after - before)})`;
    return `${prefix}: ${BAR_LABELS[key]} ${before} → ${after} (${signed(delta)})${note}`;
};

// ---------------------------------------------------------------------------
// Day end
// ---------------------------------------------------------------------------

/**
 * Resolve one day. Pure: returns new values and every line to show.
 *
 * @param {object} camp
 * @param {number} camp.day             current day, 1..7
 * @param {{food:number, water:number, shelter:number, spirit:number}} camp.bars
 * @param {number} camp.washedAshoreCount
 * @param {string} camp.islandName
 * @param {string} camp.event           the day's event
 * @param {string} [camp.mysteryId]    the island's mystery (answer shown after Day 7)
 * @param {Array<{displayName:string, move:string, moodId:string|null}>} votes
 * @returns {{
 *   day:number, bars:object, washedAshoreCount:number, washedAshore:boolean,
 *   won:boolean, winningMove:string|null, lines:Array<{kind:string, text:string, moodId?:string}>
 * }}
 */
export const resolveDay = (camp, votes) => {
    const { day, islandName, event } = camp;
    if (!Number.isInteger(day) || day < 1 || day > CAMP_DAYS) {
        throw new Error(`Day must be 1..${CAMP_DAYS}, got: ${day}`);
    }
    const bars = { ...camp.bars };
    const startShelter = bars.shelter;
    const lines = [];
    const line = (kind, text, extra = {}) => lines.push({ kind, text, ...extra });

    line('header', `Day ${day} of ${CAMP_DAYS} ends.`);

    // 1. Winning move
    const { move, counts, tie } = pickWinningMove(votes);
    line('votes', `Votes: Forage ${counts.forage}, Fetch Water ${counts.fetch_water}, Build ${counts.build}.`);
    if (move) {
        line('move', tie
            ? `Winning move: ${MOVES[move].label}. It was a tie, so the tie-break applies (Forage first, then Fetch Water, then Build).`
            : `Winning move: ${MOVES[move].label}.`);
        for (const [key, delta] of Object.entries(MOVES[move].changes)) {
            line('move', applyChange(bars, key, delta, MOVES[move].label));
        }
    } else {
        line('move', 'No votes today, so no move applies.');
    }

    // 2. Event
    const evChanges = eventChanges(event, startShelter);
    const evLabel = `Event — ${EVENT_LABELS[event]}`;
    if (Object.keys(evChanges).length === 0) {
        line('event', `${evLabel}: no change.`);
    } else {
        for (const [key, delta] of Object.entries(evChanges)) {
            let text = applyChange(bars, key, delta, evLabel);
            if (event === 'storm') {
                text += startShelter >= STORM_STRONG_SHELTER
                    ? ` (Shelter was ${startShelter} at the start of the day: 60 or more)`
                    : ` (Shelter was ${startShelter} at the start of the day: under 60)`;
            }
            line('event', text);
        }
    }

    // 3. Mood flavour — Spirit and boosters only, never supplies
    let spiritGain = 0;
    for (const v of votes) {
        const moodLabel = MOOD_LABELS[v.moodId] || 'no mood set';
        if (SPIRIT_MOODS.includes(v.moodId)) {
            spiritGain += SPIRIT_PER_VOTER;
            line('spirit', `${v.displayName} (${moodLabel}): Spirit ${signed(SPIRIT_PER_VOTER)}`);
        } else if (BOOSTER_MOODS.includes(v.moodId)) {
            line('spirit', `${v.displayName} (${moodLabel}): Spirit +0. Mood Booster line below.`);
            line('booster', `For ${v.displayName}:`, { moodId: v.moodId });
        } else {
            line('spirit', `${v.displayName} (${moodLabel}): Spirit +0`);
        }
    }
    if (votes.length > 0) {
        line('spirit', applyChange(bars, 'spirit', spiritGain, 'Spirit total'));
    }
    line('spirit', SPIRIT_NOTE);

    // 4. Washed ashore — never death
    let washedAshore = false;
    let washedAshoreCount = camp.washedAshoreCount;
    if (SUPPLY_KEYS.some((k) => bars[k] === 0)) {
        washedAshore = true;
        for (const k of SUPPLY_KEYS) bars[k] = RESET_SUPPLY;
        line('washed', WASHED_ASHORE_TEXT);
        line('washed', `Washed-ashore count: ${washedAshoreCount} → ${washedAshoreCount + 1}. The day count stays where it is.`);
        washedAshoreCount += 1;
    }

    // 5. New bars, one per line
    for (const k of ['food', 'water', 'shelter', 'spirit']) {
        line('bars', `${BAR_LABELS[k]}: ${bars[k]}`);
    }

    // 6. Next day or island complete
    const won = day === CAMP_DAYS;
    if (won) {
        line('result', `Day ${CAMP_DAYS} complete. The camp made it through ${CAMP_DAYS} days on ${islandName}.`);
        const mystery = mysteryById(camp.mysteryId);
        if (mystery) {
            line('mystery', `${mystery.title}: ${mystery.answer}`);
        }
    } else {
        line('result', `Next: Day ${day + 1} of ${CAMP_DAYS}.`);
    }

    return {
        day: won ? day : day + 1,
        bars,
        washedAshoreCount,
        washedAshore,
        won,
        winningMove: move,
        lines,
    };
};

// ---------------------------------------------------------------------------
// Calendar helpers (date strings only; the caller supplies "today")
// ---------------------------------------------------------------------------

/** Local calendar date of a Date as 'YYYY-MM-DD'. */
export const localDateString = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

/** 'YYYY-MM-DD' plus n days. */
export const addDays = (dateStr, n) => {
    const d = new Date(`${dateStr}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

/** Calendar date of camp day N (day 1 = start date). */
export const calendarDateForDay = (startDate, day) => addDays(startDate, day - 1);
