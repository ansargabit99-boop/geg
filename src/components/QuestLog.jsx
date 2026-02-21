import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Plus, X, Check } from 'lucide-react';

const QuestLog = () => {
    const { quests, addQuest, completeQuest, removeQuest, clearAllQuests, selectedDate } = useGame();
    const [newQuestTitle, setNewQuestTitle] = useState('');
    const [filter, setFilter] = useState('today'); // 'today', 'all', or 'date'

    const handleAddQuest = (e) => {
        e.preventDefault();
        if (newQuestTitle.trim()) {
            addQuest(newQuestTitle, 'E', filter === 'date' ? selectedDate : new Date());
            setNewQuestTitle('');
        }
    };

    // Auto-switch to 'date' filter when user selects a date on the calendar
    useEffect(() => {
        if (filter !== 'all') {
            setFilter('date');
        }
    }, [selectedDate]);

    const isSameDay = (d1, d2) => {
        const date1 = new Date(d1);
        const date2 = new Date(d2);
        return date1.getDate() === date2.getDate() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getFullYear() === date2.getFullYear();
    };

    const filteredQuests = filter === 'today'
        ? quests.filter(q => isSameDay(q.createdAt, new Date()))
        : filter === 'date'
            ? quests.filter(q => isSameDay(q.dueDate || q.createdAt, selectedDate))
            : quests;

    return (
        <section className="bg-solo-bg/50 border border-solo-primary/30 p-6 rounded-lg backdrop-blur-md relative overflow-hidden font-orbitron">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-solo-primary/5 blur-3xl pointer-events-none" />

            <h2 className="text-xl text-solo-primary mb-6 border-b border-solo-primary/20 pb-4 flex justify-between items-end">
                <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 tracking-[0.3em] font-mono mb-1">DATA LOG</span>
                    <span className="flex items-center gap-2">QUEST LOG <span className="text-xs text-white bg-solo-primary/20 px-2 rounded-full">{filteredQuests.length}</span></span>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="flex bg-black/40 p-1 rounded border border-white/5">
                        <button
                            onClick={() => setFilter('today')}
                            className={`px-3 py-1 text-[10px] rounded transition-all ${filter === 'today' ? 'bg-solo-primary text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                        >
                            TODAY
                        </button>
                        <button
                            onClick={() => setFilter('date')}
                            className={`px-3 py-1 text-[10px] rounded transition-all ${filter === 'date' ? 'bg-solo-primary text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                        >
                            {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </button>
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1 text-[10px] rounded transition-all ${filter === 'all' ? 'bg-solo-primary text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                        >
                            HISTORY
                        </button>
                    </div>
                </div>
            </h2>

            <form onSubmit={handleAddQuest} className="mb-6 flex gap-2">
                <input
                    type="text"
                    value={newQuestTitle}
                    onChange={(e) => setNewQuestTitle(e.target.value)}
                    placeholder="ENTER MISSION OBJECTIVE..."
                    className="flex-1 bg-black/40 border border-white/10 rounded px-4 py-2 focus:border-solo-primary focus:outline-none text-sm font-mono tracking-wider"
                />
                <button type="submit" className="bg-solo-primary/10 border border-solo-primary text-solo-primary px-6 py-2 rounded hover:bg-solo-primary hover:text-black transition-all text-xs font-bold">
                    ADD
                </button>
            </form>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {filteredQuests.length === 0 && (
                    <div className="text-center py-16 border border-dashed border-white/5 rounded-lg">
                        <p className="text-gray-600 italic text-sm">"The System detects no active objectives for this sector."</p>
                    </div>
                )}
                {filteredQuests.map(quest => (
                    <div key={quest._id} className={`group relative p-5 border rounded-lg transition-all duration-500
                        ${quest.completed
                            ? 'border-green-500/20 bg-green-500/5 grayscale-[0.8]'
                            : quest.failed
                                ? 'border-red-500/20 bg-red-500/5'
                                : 'border-white/10 bg-white/5 hover:border-solo-primary/50 hover:bg-solo-primary/5 hover:-translate-y-1 shadow-lg'}`}>

                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h3 className={`font-bold tracking-wide transition-all ${quest.completed ? 'text-green-500/60 line-through' : 'text-white'}`}>
                                    {quest.title}
                                </h3>
                                <div className="text-[9px] text-gray-500 mt-1 uppercase tracking-widest flex gap-3">
                                    <span>{new Date(quest.createdAt).toLocaleDateString()}</span>
                                    <span className="text-blue-400">RANK {quest.difficulty}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center mt-4">
                            <div className="flex items-center gap-2">
                                <div className="text-[10px] text-solo-primary font-bold">+{quest.xpReward} XP</div>
                                <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                                    <div className={`h-full transition-all duration-1000 ${quest.completed ? 'w-full bg-green-500' : 'w-1/3 bg-solo-primary'}`} />
                                </div>
                            </div>

                            {!quest.completed && !quest.failed && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => completeQuest(quest._id)}
                                        className="bg-solo-primary text-black px-4 py-1.5 rounded text-[10px] font-bold hover:scale-105 transition-all shadow-[0_0_15px_rgba(0,234,255,0.3)]"
                                    >
                                        COMPLETE
                                    </button>
                                    <button
                                        onClick={() => removeQuest(quest._id)}
                                        className="text-gray-500 hover:text-red-500 p-1.5"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}

                            {quest.completed && <span className="text-[9px] font-black text-green-500 border border-green-500 px-2 py-0.5 rounded tracking-tighter uppercase opacity-60">Success</span>}
                        </div>
                    </div>
                ))}
            </div>

            {quests.length > 0 && filter === 'all' && (
                <button
                    onClick={() => { if (window.confirm('Wipe History?')) clearAllQuests(); }}
                    className="w-full mt-6 text-[9px] text-red-500/50 hover:text-red-500 tracking-[0.3em] font-bold py-2 border border-red-500/10 hover:border-red-500/30 rounded transition-all"
                >
                    PURGE ALL DATA
                </button>
            )}
        </section>
    );
};

export default QuestLog;
