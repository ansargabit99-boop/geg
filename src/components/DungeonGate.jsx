import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { DoorOpen, Key, Sparkles } from 'lucide-react';

const DungeonGate = () => {
    const { player, useDungeonKey, completeDungeon, playSound, triggerVisualEffect } = useGame();
    const [currentTask, setCurrentTask] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    const handleEnter = async () => {
        if (!player || (player.dungeonKeys || 0) <= 0) return;
        setLoading(true);
        setIsAnimating(true);
        playSound('quest_complete'); // Gate sound

        // Wait for animation
        try {
            // Simulate network delay during animation
            const resPromise = useDungeonKey();
            const animationPromise = new Promise(resolve => setTimeout(resolve, 2000));

            const [res] = await Promise.all([resPromise, animationPromise]);

            setCurrentTask(res.task);
            triggerVisualEffect('flash');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setIsAnimating(false);
        }
    };

    const handleComplete = async () => {
        if (!currentTask) return;
        setLoading(true);
        try {
            await completeDungeon(currentTask.id);
            triggerVisualEffect('levelup');
            setCurrentTask(null);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="bg-solo-bg/50 border border-red-900/30 p-6 rounded-lg backdrop-blur-sm relative min-h-[300px] flex flex-col items-center justify-center text-center overflow-hidden">
            <h2 className="absolute top-4 left-6 text-xl text-red-700/80 mb-4 border-b border-red-900/20 pb-2 flex justify-between items-center font-orbitron w-[calc(100%-48px)]">
                <span className="flex items-center gap-2"><DoorOpen className="w-5 h-5" /> INSTANT DUNGEON</span>
                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                    <Key size={12} className={player?.dungeonKeys > 0 ? 'text-yellow-400' : 'text-gray-600'} />
                    KEYS: {player?.dungeonKeys || 0}
                </span>
            </h2>

            {/* GATE ANIMATION */}
            {isAnimating && (
                <div className="absolute inset-0 z-50 bg-black flex items-center justify-center">
                    <div className="w-32 h-64 border-4 border-red-500 bg-red-900/20 shadow-[0_0_50px_rgba(255,0,0,0.5)] animate-gate-open flex items-center justify-center">
                        <div className="w-full h-full bg-white/10 animate-pulse" />
                    </div>
                </div>
            )}

            <div className="mt-10 w-full relative z-10">
                {!currentTask ? (
                    <div className="space-y-4 animate-fade-in">
                        <div className="group cursor-pointer" onClick={handleEnter}>
                            <div className="w-24 h-24 mx-auto bg-black/50 rounded-full border-2 border-dashed border-gray-700 flex items-center justify-center group-hover:border-red-500 group-hover:shadow-[0_0_20px_rgba(255,0,0,0.3)] transition-all">
                                <DoorOpen size={40} className="text-gray-600 group-hover:text-red-500 transition-colors" />
                            </div>
                        </div>
                        <p className="text-sm text-gray-400 max-w-[200px] mx-auto">
                            Use a Dungeon Key to generate a random high-reward task.
                        </p>
                        <button
                            onClick={handleEnter}
                            disabled={(player?.dungeonKeys || 0) <= 0 || loading || isAnimating}
                            className="px-8 py-3 bg-red-900/80 hover:bg-red-800 text-white rounded font-bold tracking-[0.2em] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                        >
                            {loading ? 'GATE OPENING...' : 'USE KEY'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6 animate-scale-in">
                        <div className="bg-gradient-to-br from-red-900/40 to-black border border-red-600/50 p-8 rounded relative overflow-hidden shadow-[0_0_30px_rgba(220,38,38,0.2)]">
                            <div className="absolute top-0 right-0 bg-red-600 text-white font-bold text-xs px-3 py-1 rounded-bl shadow-md">RANK {currentTask.difficulty}</div>

                            <h3 className="text-2xl text-white font-bold mb-4 flex items-center justify-center gap-2">
                                <Sparkles size={20} className="text-yellow-400" /> DUNGEON TASK
                            </h3>
                            <p className="text-xl text-red-300 font-mono mb-6">{currentTask.description}</p>

                            <div className="flex justify-center gap-2 text-xs text-gray-500 uppercase tracking-widest border-t border-red-900/50 pt-4">
                                <span>TYPE: {currentTask.type}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleComplete}
                            disabled={loading}
                            className="w-full py-4 bg-green-600/90 hover:bg-green-500 text-white rounded font-bold shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all text-lg tracking-widest"
                        >
                            {loading ? 'VERIFYING...' : 'COMPLETE TASK'}
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
};

export default DungeonGate;
