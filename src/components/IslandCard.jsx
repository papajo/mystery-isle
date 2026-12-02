import React, { useEffect, useRef, useState } from 'react';
import { Share2, Download } from 'lucide-react';

const W = 1080;
const H = 1350;

// Colours from src/index.css (--background, --primary, --secondary, --accent).
const COLORS = { background: '#0f172a', primary: '#8b5cf6', secondary: '#ec4899', accent: '#06b6d4', text: '#f8fafc', muted: '#94a3b8' };

const wrap = (ctx, text, maxWidth) => {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = w;
        } else {
            line = test;
        }
    }
    if (line) lines.push(line);
    return lines;
};

/** Draws the island card. No ranking, no "best player": names in join order. */
export const drawIslandCard = (canvas, { islandName, days, memberNames, washedAshoreCount, spiritTotal, mysteryLine }) => {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, COLORS.background);
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Soft glow circles (glass look)
    const glow = (x, y, r, color) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `${color}66`);
        g.addColorStop(1, `${color}00`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    };
    glow(200, 220, 420, COLORS.primary);
    glow(900, 1100, 460, COLORS.secondary);
    glow(950, 300, 300, COLORS.accent);

    // Glass panel
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    const px = 80; const py = 160; const pw = W - 160; const ph = H - 320;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(px, py, pw, ph, 48); else ctx.rect(px, py, pw, ph);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.muted;
    ctx.font = '600 40px Inter, sans-serif';
    ctx.fillText('MYSTERY ISLE', W / 2, 270);

    ctx.fillStyle = COLORS.text;
    ctx.font = '700 88px Inter, sans-serif';
    let y = 400;
    for (const l of wrap(ctx, islandName, pw - 100)) { ctx.fillText(l, W / 2, y); y += 100; }

    ctx.fillStyle = COLORS.primary;
    ctx.font = '700 56px Inter, sans-serif';
    ctx.fillText(`${days} days on the island`, W / 2, y + 20);
    y += 130;

    ctx.fillStyle = COLORS.muted;
    ctx.font = '600 36px Inter, sans-serif';
    ctx.fillText('Camp', W / 2, y);
    y += 60;
    ctx.fillStyle = COLORS.text;
    ctx.font = '500 44px Inter, sans-serif';
    for (const l of wrap(ctx, memberNames.join(' · ') || '—', pw - 120).slice(0, 5)) { ctx.fillText(l, W / 2, y); y += 58; }
    y += 40;

    ctx.font = '500 44px Inter, sans-serif';
    ctx.fillText(`Washed ashore: ${washedAshoreCount} ${washedAshoreCount === 1 ? 'time' : 'times'}`, W / 2, y);
    y += 70;
    ctx.fillText(`Spirit total: ${spiritTotal}`, W / 2, y);
    y += 90;

    if (mysteryLine) {
        ctx.fillStyle = COLORS.accent;
        ctx.font = 'italic 500 38px Inter, sans-serif';
        for (const l of wrap(ctx, mysteryLine, pw - 120).slice(0, 4)) { ctx.fillText(l, W / 2, y); y += 50; }
    }

    ctx.fillStyle = COLORS.muted;
    ctx.font = '500 34px Inter, sans-serif';
    ctx.fillText('MoodMingle · a game for fun and company', W / 2, H - 90);
};

const IslandCard = ({ islandName, days, memberNames, washedAshoreCount, spiritTotal, mysteryLine }) => {
    const canvasRef = useRef(null);
    const [src, setSrc] = useState(null);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        drawIslandCard(canvas, { islandName, days, memberNames, washedAshoreCount, spiritTotal, mysteryLine });
        try { setSrc(canvas.toDataURL('image/png')); } catch { setSrc(null); }
    }, [islandName, days, memberNames, washedAshoreCount, spiritTotal, mysteryLine]);

    const fileName = `mystery-isle-${islandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;

    const download = (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('Picture downloaded.');
    };

    const handleShare = () => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.toBlob) return;
        canvas.toBlob(async (blob) => {
            if (!blob) { setStatus('Could not make the picture.'); return; }
            const file = new File([blob], fileName, { type: 'image/png' });
            const text = `We made it through ${days} days on ${islandName} in Mystery Isle on MoodMingle.`;
            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                try {
                    await navigator.share({ files: [file], title: 'Mystery Isle', text });
                    setStatus(null);
                    return;
                } catch (err) {
                    if (err && err.name === 'AbortError') return; // user closed the share sheet
                }
            }
            download(blob); // fallback
        }, 'image/png');
    };

    return (
        <div className="space-y-3">
            <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
            {src && <img src={src} alt={`Island card: ${islandName}, ${days} days`} className="w-full rounded-2xl border border-white/10" />}
            <button
                onClick={handleShare}
                className="w-full py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/80 flex items-center justify-center gap-2"
            >
                <Share2 size={16} /> Share <span className="opacity-60 text-xs flex items-center gap-1">(or <Download size={12} /> download)</span>
            </button>
            {status && <p className="text-xs text-gray-400">{status}</p>}
        </div>
    );
};

export default IslandCard;
