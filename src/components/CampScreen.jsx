import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palmtree, LogOut, Flag, Loader2, Users } from 'lucide-react';
import IslandCard from './IslandCard';
import { boosterLineForMood } from '../constants/boosters';

// Bar colours reuse the existing mood gradients from src/constants/moods.js.
const BARS = [
    { key: 'food', label: 'Food', color: 'from-yellow-400 to-orange-500' },
    { key: 'water', label: 'Water', color: 'from-blue-400 to-cyan-500' },
    { key: 'shelter', label: 'Shelter', color: 'from-purple-500 to-pink-500' },
    { key: 'spirit', label: 'Spirit', color: 'from-red-400 to-rose-500' },
];

const Bar = ({ label, value, color }) => (
    <div>
        <div className="flex justify-between text-xs text-gray-300 mb-1">
            <span>{label}</span>
            <span>{value} / 100</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <motion.div
                className={`h-full bg-gradient-to-r ${color}`}
                initial={false}
                animate={{ width: `${value}%` }}
                transition={{ duration: 0.4 }}
            />
        </div>
    </div>
);

const DayEndLines = ({ result }) => {
    if (!result) return null;
    return (
        <div className="bg-black/20 border border-white/10 rounded-xl p-3 space-y-1" data-testid="day-end-lines">
            <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Day {result.day} results</p>
            {result.lines.map((l, i) => {
                if (l.kind === 'booster') {
                    const quote = boosterLineForMood(l.moodId);
                    return (
                        <p key={i} className="text-sm text-gray-300 italic">
                            {l.text} {quote ? `"${quote}"` : ''}
                        </p>
                    );
                }
                const style = {
                    header: 'text-white font-semibold',
                    washed: 'text-cyan-300 font-medium',
                    bars: 'text-white',
                    result: 'text-primary font-medium',
                    mystery: 'text-accent font-medium',
                }[l.kind] || 'text-gray-300';
                return <p key={i} className={`text-sm ${style}`}>{l.text}</p>;
            })}
        </div>
    );
};

const CampScreen = ({ socket, roomId, user, onClose }) => {
    const [state, setState] = useState(null);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!socket) return;
        const onState = (s) => { if (s.roomId === roomId) setState(s); };
        socket.on('camp:state', onState);
        socket.emit('camp:get', { roomId }, (res) => {
            if (res && !res.ok) setError(res.error);
        });
        return () => socket.off('camp:state', onState);
    }, [socket, roomId]);

    const act = useCallback((event, extra = {}) => {
        if (!socket) return;
        setBusy(true);
        setError(null);
        socket.emit(event, { roomId, userId: user.id, campId: state?.camp?.id, ...extra }, (res) => {
            setBusy(false);
            if (res && !res.ok) setError(res.error);
        });
    }, [socket, roomId, user, state]);

    const handleLeave = () => {
        // Exit at once; the server update happens in the background.
        if (socket && state?.camp && state.camp.members.some((m) => m.userId === user.id)) {
            socket.emit('camp:leave', { roomId, userId: user.id, campId: state.camp.id });
        }
        onClose();
    };

    const handleReport = () => {
        if (!socket) return;
        socket.emit('camp:report', { roomId }, (res) => {
            if (res && res.ok) setNotice('Report saved for review. Thank you.');
            else setError(res?.error || 'Report failed. Please try again.');
        });
    };

    if (!state) {
        return (
            <div className="glass-panel flex items-center justify-center py-10">
                <Loader2 className="animate-spin h-6 w-6 text-primary" />
            </div>
        );
    }

    const camp = state.camp;
    const isMember = !!camp && camp.members.some((m) => m.userId === user.id);
    const myVote = camp?.votes.find((v) => v.userId === user.id);
    const solo = camp && camp.members.length === 1;
    const showEndDay = camp && camp.state === 'playing' && isMember && (state.handEndDayAllowed || solo);
    const endDayEnabled = state.handEndDayAllowed || (solo && !!myVote);

    const footer = (
        <div className="flex gap-2 pt-2 border-t border-white/10">
            <button onClick={handleLeave} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm text-white">
                <LogOut size={14} /> Leave
            </button>
            <button onClick={handleReport} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm text-yellow-400">
                <Flag size={14} /> Report
            </button>
        </div>
    );

    const messages = (
        <>
            {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
            {notice && <p className="text-sm text-green-400">{notice}</p>}
        </>
    );

    // Start screen: no camp yet, or a new island can begin today.
    if (!camp || (camp.state === 'won' && state.canStartNew)) {
        return (
            <div className="glass-panel space-y-4">
                <h3 className="font-semibold text-white flex items-center gap-2 text-lg">
                    <Palmtree className="text-primary" /> Mystery Isle
                </h3>
                <p className="text-sm text-gray-300">{state.rules.tagline}</p>
                <p className="text-sm font-semibold text-yellow-400 border border-yellow-400/40 rounded-lg px-3 py-2">
                    18+ only. Game rooms are for adults, 18 years and older.
                </p>
                <div className="text-sm text-gray-300 space-y-1">
                    <p>Your room becomes a camp for 7 days. Each day: see the weather event and a clue, vote one move, and the most-voted move applies at day end.</p>
                    <p>{state.rules.clueNote}</p>
                    {state.rules.moves.map((m) => <p key={m.id}>{m.text}</p>)}
                    <p>{state.rules.tieBreak}</p>
                    <p>If a supply hits 0 you wash ashore: supplies reset to 30 and nobody is out.</p>
                    <p>{state.rules.spiritNote}</p>
                    <p>It is a game for fun and company. No purchases, no ads, no rankings.</p>
                </div>
                {messages}
                <button
                    disabled={busy}
                    onClick={() => act('camp:start')}
                    className="w-full py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/80 disabled:opacity-50"
                >
                    Start camp
                </button>
                {footer}
            </div>
        );
    }

    // Island finished.
    if (camp.state === 'won') {
        return (
            <div className="glass-panel space-y-4">
                <DayEndLines result={camp.lastDayResult} />
                {camp.mystery?.answer && (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                        <p className="text-xs uppercase tracking-wide text-gray-400">Mystery solved: {camp.mystery.title}</p>
                        <p className="text-sm text-white">{camp.mystery.answer}</p>
                    </div>
                )}
                <IslandCard
                    mysteryLine={camp.mystery?.cardLine}
                    islandName={camp.islandName}
                    days={state.rules.days}
                    memberNames={camp.members.map((m) => m.displayName)}
                    washedAshoreCount={camp.washedAshoreCount}
                    spiritTotal={camp.bars.spirit}
                />
                <p className="text-sm text-gray-400">This room can start a new island tomorrow.</p>
                {messages}
                {footer}
            </div>
        );
    }

    // Playing.
    return (
        <div className="glass-panel space-y-4">
            <div>
                <h3 className="font-semibold text-white flex items-center gap-2 text-lg">
                    <Palmtree className="text-primary" /> {camp.islandName}
                </h3>
                <p className="text-sm text-gray-400">
                    Day {camp.day} of {state.rules.days} · Weather: {camp.weather} · Washed ashore: {camp.washedAshoreCount}
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Users size={12} /> {camp.members.map((m) => m.displayName).join(', ') || 'No members'}
                </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                <p className="text-xs uppercase tracking-wide text-gray-400">This morning</p>
                <p className="text-sm text-white">{camp.eventText}</p>
                <p className="text-xs uppercase tracking-wide text-gray-400 mt-3">Mystery: {camp.mystery.title}</p>
                <p className="text-sm text-white">
                    {camp.mystery.clueToday
                        ? `Clue ${camp.day}: ${camp.mystery.clueToday}`
                        : 'All 6 clues are in. The answer comes when Day 7 ends.'}
                </p>
                {camp.mystery.cluesSoFar.length > 1 && (
                    <details className="mt-2">
                        <summary className="text-xs text-gray-400 cursor-pointer">Clues so far ({camp.mystery.cluesSoFar.length})</summary>
                        <ol className="list-decimal list-inside text-xs text-gray-300 space-y-1 mt-1">
                            {camp.mystery.cluesSoFar.map((c, i) => <li key={i}>{c}</li>)}
                        </ol>
                    </details>
                )}
            </div>

            <div className="space-y-2">
                {BARS.map((b) => <Bar key={b.key} label={b.label} value={camp.bars[b.key]} color={b.color} />)}
                <p className="text-xs text-gray-400">{state.rules.spiritNote}</p>
            </div>

            {isMember ? (
                <div className="space-y-2">
                    <p className="text-sm text-white">{myVote ? 'Your vote is in for today.' : 'Vote one move for today:'}</p>
                    <div className="grid gap-2">
                        {state.rules.moves.map((m) => (
                            <button
                                key={m.id}
                                disabled={busy || !!myVote}
                                onClick={() => act('camp:vote', { move: m.id })}
                                className={`text-left px-4 py-2 rounded-xl border text-sm transition-colors disabled:cursor-not-allowed ${myVote?.move === m.id
                                    ? 'bg-primary/30 border-primary text-white'
                                    : 'bg-black/20 border-white/10 text-gray-200 hover:border-primary/50 disabled:opacity-50'}`}
                            >
                                {m.text}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-400">{state.rules.tieBreak}</p>
                    <p className="text-xs text-gray-400">{state.rules.orderNote}</p>
                    <p className="text-xs text-gray-400">
                        Votes so far: {camp.votes.length} of {camp.members.length}
                        {camp.votes.length > 0 && ` (${camp.votes.map((v) => v.displayName).join(', ')})`}
                    </p>
                    {!state.handEndDayAllowed && !solo && (
                        <p className="text-xs text-gray-400">This day ends at the end of the calendar day ({camp.dayDate}).</p>
                    )}
                    {showEndDay && (
                        <button
                            disabled={busy || !endDayEnabled}
                            onClick={() => act('camp:end_day')}
                            className="w-full py-2 rounded-full bg-secondary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                        >
                            {state.handEndDayAllowed ? 'End day (test switch on)' : (myVote ? 'End day' : 'Vote first, then End day')}
                        </button>
                    )}
                </div>
            ) : (
                <button
                    disabled={busy}
                    onClick={() => act('camp:join')}
                    className="w-full py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/80 disabled:opacity-50"
                >
                    Join camp
                </button>
            )}

            {messages}

            <AnimatePresence>
                {camp.lastDayResult && (
                    <motion.div key={camp.lastDayResult.day} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <DayEndLines result={camp.lastDayResult} />
                    </motion.div>
                )}
            </AnimatePresence>

            {footer}
        </div>
    );
};

export default CampScreen;
