import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Quote } from 'lucide-react';
import { BOOSTER_CONTENT as CONTENT } from '../constants/boosters';

const MoodBooster = ({ currentMood }) => {
    if (!currentMood) return null;

    const content = CONTENT[currentMood.id] || [];

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Sparkles className="text-yellow-400" />
                Mood Boosters
            </h3>

            <div className="grid gap-4">
                {content.map((item, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-panel p-4"
                    >
                        {item.type === 'quote' ? (
                            <div className="flex gap-3">
                                <Quote className="text-primary flex-shrink-0" size={24} />
                                <p className="text-lg italic text-gray-200 font-serif">"{item.text}"</p>
                            </div>
                        ) : (
                            <GifItem item={item} />
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

const GifItem = ({ item }) => {
    const [hasError, setHasError] = React.useState(false);

    if (hasError) {
        return (
            <div className="rounded-xl h-48 bg-white/10 flex items-center justify-center text-gray-400 p-4 text-center">
                <div className="flex flex-col items-center gap-2">
                    <span className="text-2xl">😕</span>
                    <span className="text-sm">Image failed to load</span>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl overflow-hidden relative group">
            <img
                src={item.url}
                alt={item.label}
                className="w-full h-48 object-cover"
                onError={() => setHasError(true)}
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white font-bold text-xl">{item.label}</span>
            </div>
        </div>
    );
};

export default MoodBooster;
