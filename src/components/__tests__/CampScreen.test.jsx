// CampScreen tests. All camps and players here are TEST DATA.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import CampScreen from '../CampScreen';

const rules = {
    moves: [
        { id: 'forage', label: 'Forage', text: 'Forage: Food +20, Water -10' },
        { id: 'fetch_water', label: 'Fetch Water', text: 'Fetch Water: Water +20, Food -5' },
        { id: 'build', label: 'Build', text: 'Build: Shelter +20, Food -10, Water -10' },
    ],
    tieBreak: 'Tie-break: Forage first, then Fetch Water, then Build.',
    spiritNote: 'Spirit is just for fun. It never changes Food, Water, or Shelter, and it never decides whether the camp makes it.',
    orderNote: 'order note',
    days: 7,
    tagline: 'Mystery Isle — a 7-day camp. Survive together, solve the isle.',
    clueNote: 'One clue each morning.',
};

const makeSocket = (state) => {
    const handlers = {};
    return {
        handlers,
        on: vi.fn((ev, fn) => { handlers[ev] = fn; }),
        off: vi.fn(),
        emit: vi.fn((ev, data, ack) => {
            if (ev === 'camp:get') { handlers['camp:state']?.(state); ack?.({ ok: true }); }
            else ack?.({ ok: true });
        }),
    };
};

const user = { id: 1, username: 'test_ava' };

describe('CampScreen', () => {
    it('start screen shows the 18+ label and Start camp', () => {
        const socket = makeSocket({ roomId: 'chill', canStartNew: true, handEndDayAllowed: false, rules, camp: null });
        render(<CampScreen socket={socket} roomId="chill" user={user} onClose={() => {}} />);
        expect(screen.getByText(/18\+ only/)).toBeInTheDocument();
        expect(screen.getByText(/Survive together, solve the isle/)).toBeInTheDocument();
        fireEvent.click(screen.getByText('Start camp'));
        expect(socket.emit).toHaveBeenCalledWith('camp:start', expect.objectContaining({ roomId: 'chill', userId: 1 }), expect.any(Function));
    });

    it('playing screen shows lines, booster quote, washed ashore text; Leave exits at once; Report emits', () => {
        const onClose = vi.fn();
        const socket = makeSocket({
            roomId: 'chill', canStartNew: false, handEndDayAllowed: false, rules,
            camp: {
                id: 9, islandName: 'Test Cove', weather: 'Breezy', day: 2, dayDate: '2026-12-02', state: 'playing',
                bars: { food: 30, water: 30, shelter: 30, spirit: 2 }, washedAshoreCount: 1,
                eventText: 'Calm today: no change.',
                members: [{ userId: 1, displayName: 'test_ava' }, { userId: 2, displayName: 'test_ben' }],
                votes: [],
                mystery: { title: 'The locked hut', clueToday: 'Test clue two.', cluesSoFar: ['Test clue one.', 'Test clue two.'], answer: null, cardLine: null },
                lastDayResult: { day: 1, lines: [
                    { kind: 'header', text: 'Day 1 of 7 ends.' },
                    { kind: 'booster', text: 'For test_ben:', moodId: 'sad' },
                    { kind: 'washed', text: 'Washed ashore. Supplies reset to 30. Nobody is out.' },
                ] },
            },
        });
        render(<CampScreen socket={socket} roomId="chill" user={user} onClose={onClose} />);
        expect(screen.getByText('Test Cove')).toBeInTheDocument();
        expect(screen.getByText('Clue 2: Test clue two.')).toBeInTheDocument();
        expect(screen.getByText('Washed ashore. Supplies reset to 30. Nobody is out.')).toBeInTheDocument();
        expect(screen.getByText(/This too shall pass/)).toBeInTheDocument();
        expect(screen.queryByText(/End day/)).toBeNull(); // 2 players, switch off
        act(() => { fireEvent.click(screen.getByText('Report')); });
        expect(socket.emit).toHaveBeenCalledWith('camp:report', { roomId: 'chill' }, expect.any(Function));
        fireEvent.click(screen.getByText('Leave'));
        expect(socket.emit).toHaveBeenCalledWith('camp:leave', { roomId: 'chill', userId: 1, campId: 9 });
        expect(onClose).toHaveBeenCalled();
    });
});
