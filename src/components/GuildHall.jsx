import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Shield, UserPlus, Users, Crown } from 'lucide-react';

const GuildHall = () => {
    const { player, createGuild, joinGuild, getGuild, getGuilds } = useGame();
    const [activeTab, setActiveTab] = useState('overview'); // overview, find, create
    const [guildData, setGuildData] = useState(null);
    const [guildList, setGuildList] = useState([]);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => {
        if (player?.guildId) {
            getGuild(player.guildId)
                .then(setGuildData)
                .catch(err => {
                    console.error("Failed to load guild:", err);
                    setGuildData(null);
                    // If 404, maybe we should clear the guildId from player? 
                    // For now, just don't crash.
                });
        } else {
            setActiveTab('find');
        }
    }, [player?.guildId]);

    useEffect(() => {
        if (activeTab === 'find') {
            getGuilds()
                .then(setGuildList)
                .catch(err => {
                    console.error("Failed to load guild list:", err);
                    setGuildList([]);
                });
        }
    }, [activeTab]);

    const handleCreate = async (e) => {
        e.preventDefault();
        await createGuild(formData.name, formData.description);
        setActiveTab('overview');
    };

    const handleJoin = async (guildId) => {
        await joinGuild(guildId);
        setActiveTab('overview');
    };

    return (
        <section className="bg-solo-bg/50 border border-blue-500/30 p-6 rounded-lg backdrop-blur-sm relative min-h-[300px]">
            <h2 className="text-xl text-blue-400 mb-4 border-b border-blue-500/20 pb-2 flex justify-between items-center font-orbitron">
                <span className="flex items-center gap-2"><Shield className="w-5 h-5" /> HUNTER GUILD</span>
                {guildData && <span className="text-[10px] text-gray-500">{guildData.name}</span>}
            </h2>

            {/* TABS (If not in guild) */}
            {!player?.guildId && (
                <div className="flex bg-black/40 rounded p-1 mb-4">
                    <button onClick={() => setActiveTab('find')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'find' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>FIND GUILD</button>
                    <button onClick={() => setActiveTab('create')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'create' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>CREATE GUILD</button>
                </div>
            )}

            {/* CONTENT */}
            <div className="animate-fade-in">
                {/* MY GUILD VIEW */}
                {player?.guildId && guildData && (
                    <div className="space-y-4">
                        <div className="text-center p-4 bg-blue-900/10 rounded border border-blue-500/20">
                            <h3 className="text-2xl font-cinzel text-blue-300">{guildData.name}</h3>
                            <p className="text-xs text-gray-400 italic">"{guildData.description}"</p>
                            <div className="mt-2 text-xs flex justify-center gap-4">
                                <span className="bg-blue-900/50 px-2 py-1 rounded border border-blue-500/30">LVL {guildData.level}</span>
                                <span className="bg-blue-900/50 px-2 py-1 rounded border border-blue-500/30">MEMBERS: {guildData.members.length}</span>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-xs text-gray-500 uppercase mb-2">Guild Members</h4>
                            <div className="space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar">
                                {guildData.members.map(m => (
                                    <div key={m._id} className="flex justify-between items-center bg-black/40 p-2 rounded text-xs">
                                        <div className="flex items-center gap-2">
                                            {m.rank === 'Leader' && <Crown size={12} className="text-yellow-500" />}
                                            <span className="text-gray-300">{m.playerId?.name || 'Unknown'}</span>
                                        </div>
                                        <span className="text-gray-500">{m.rank}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* FIND GUILD VIEW */}
                {!player?.guildId && activeTab === 'find' && (
                    <div className="space-y-2">
                        {guildList.length === 0 && <p className="text-center text-gray-500 text-xs py-4">No guilds found.</p>}
                        {guildList.map(g => (
                            <div key={g._id} className="flex justify-between items-center bg-black/40 p-3 rounded border border-gray-800 hover:border-blue-500 transition-all">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-200">{g.name}</h3>
                                    <p className="text-[10px] text-gray-500">{g.memberCount} Members • Lvl {g.level}</p>
                                </div>
                                <button
                                    onClick={() => handleJoin(g._id)}
                                    className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-600/50 rounded text-xs hover:bg-blue-600 hover:text-white transition-colors"
                                >
                                    JOIN
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* CREATE GUILD VIEW */}
                {!player?.guildId && activeTab === 'create' && (
                    <form onSubmit={handleCreate} className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Guild Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-black/50 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none text-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-black/50 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none text-white h-20 resize-none"
                            />
                        </div>
                        <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-sm transition-colors">
                            ESTABLISH GUILD
                        </button>
                    </form>
                )}
            </div>
        </section>
    );
};

export default GuildHall;
