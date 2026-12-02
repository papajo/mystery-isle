/**
 * Mood Booster content, keyed by mood id.
 * Used by MoodBooster and by the Mystery Isle day-end screen.
 */
export const BOOSTER_CONTENT = {
    happy: [
        { type: 'quote', text: "Happiness is not something ready made. It comes from your own actions." },
        { type: 'gif', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3R5eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7abKhOpu0NwenH3O/giphy.gif', label: 'Keep shining!' },
    ],
    chill: [
        { type: 'quote', text: "Peace comes from within. Do not seek it without." },
        { type: 'gif', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3R5eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHJGHe3yAMhdQY/giphy.gif', label: 'Relax & Unwind' },
    ],
    energetic: [
        { type: 'quote', text: "The only way to do great work is to love what you do." },
        { type: 'gif', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3R5eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHJGHe3yAMhdQY/giphy.gif', label: 'Let\'s Gooo!' }, // Placeholder GIF
    ],
    sad: [
        { type: 'quote', text: "This too shall pass." },
        { type: 'gif', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3R5eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o6vXVzKWtkvM390aY/giphy.gif', label: 'Sending good vibes' },
    ],
    romantic: [
        { type: 'quote', text: "Love is the whole thing. We are only pieces." },
        { type: 'gif', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3R5eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eXJ6eSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/26BRv0ThflsHCqDrG/giphy.gif', label: 'Heart eyes' },
    ],
};

/** First quote line for a mood (same line on every screen). */
export const boosterLineForMood = (moodId) => {
    const item = (BOOSTER_CONTENT[moodId] || []).find((c) => c.type === 'quote');
    return item ? item.text : null;
};
