import { useGame } from '../context/GameContext';

const StatusWindow = () => {
    const { player, isListening, allocateStat } = useGame();

    // Calculate percentages for bars
    const hpPercent = (player.hp / player.maxHp) * 100;
    const xpPercent = (player.xp / player.xpToNextLevel) * 100;

    return (
        <section className="bg-solo-bg/50 border border-solo-primary/30 p-6 rounded-lg backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-solo-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            <h2 className="text-xl text-solo-primary mb-4 border-b border-solo-primary/20 pb-2 flex flex-col xs:flex-row justify-between items-start xs:items-center gap-2">
                <span>STATUS</span>
                <div className="flex items-center gap-4">
                    {isListening && <span className="text-[10px] text-green-400 animate-pulse font-mono tracking-tighter">● VOICE ACTIVE</span>}
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('open-test'))}
                        className="text-[10px] bg-solo-primary/20 hover:bg-solo-primary text-solo-primary hover:text-black border border-solo-primary/50 px-2 py-0.5 rounded transition-all font-bold tracking-widest"
                    >
                        RE-SYNC
                    </button>
                </div>
            </h2>
            <div className="space-y-3 font-mono text-sm">
                <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-xs tracking-widest">HUNTER RANK</span>
                    <span className="text-3xl text-solo-primary font-bold drop-shadow-[0_0_8px_rgba(0,234,255,0.4)]">
                        {player.rank || 'E'}
                    </span>
                </div>

                <div className="flex flex-wrap justify-between items-center text-xs text-gray-400 gap-2">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>WGT: <span className="text-solo-primary">{player.weight || 70}kg</span></span>
                        <span>HGT: <span className="text-solo-primary">{player.height || 175}cm</span></span>
                    </div>
                    <span>LEVEL <span className="text-yellow-400 text-lg">{player.level}</span></span>
                </div>

                {/* HP Bar */}
                <div className="space-y-1 group/hp relative">
                    <div className="flex justify-between text-[10px] tracking-tighter">
                        <span className="text-solo-danger font-bold">VITALITY STATUS</span>
                        <span className="font-mono">{Math.round(player.hp)} / {player.maxHp}</span>
                    </div>
                    <div className="h-2 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                        <div
                            className="h-full bg-solo-danger transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(255,50,50,0.5)] relative overflow-hidden"
                            style={{ width: `${hpPercent}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-[scanline_2s_infinite]" />
                        </div>
                    </div>
                </div>

                {/* XP Bar */}
                <div className="space-y-1 group/xp">
                    <div className="flex justify-between text-[10px] tracking-tighter">
                        <span className="text-blue-400 font-bold">SYSTEM SYNC</span>
                        <span className="font-mono">{Math.round(xpPercent)}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                        <div
                            className="h-full bg-blue-400 transition-all duration-1000 ease-out shadow-[0_0_5px_rgba(0,100,255,0.5)] relative overflow-hidden"
                            style={{ width: `${xpPercent}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-[scanline_3s_infinite]" />
                        </div>
                    </div>
                </div>

                {/* STATS Section */}
                <div className="pt-4 border-t border-solo-primary/20 space-y-2">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-solo-primary text-xs font-bold tracking-widest flex items-center gap-2">
                            HUNTER ABILITIES
                        </span>
                        {player.statPoints > 0 && (
                            <span className="text-[10px] bg-yellow-400 text-black px-1.5 py-0.5 rounded animate-pulse font-bold border border-yellow-200 shadow-[0_0_10px_rgba(250,204,21,0.5)]">
                                +{player.statPoints} AP AVAILABLE
                            </span>
                        )}
                    </div>

                    {[
                        { key: 'health', label: 'HEALTH', desc: 'Increases Max HP and Durability', color: 'text-red-400' },
                        { key: 'diet', label: 'DIET', desc: 'Improves Energy Recovery', color: 'text-green-400' },
                        { key: 'iq', label: 'IQ', desc: 'Increases Critical Hit Chance & XP Gain', color: 'text-purple-400' },
                        { key: 'fitness', label: 'FITNESS', desc: 'Boosts Physical Damage', color: 'text-blue-400' },
                        { key: 'social', label: 'SOCIAL', desc: 'Improves Guild Relations & Shop Prices', color: 'text-yellow-400' }
                    ].map(stat => (
                        <div key={stat.key} className="flex justify-between items-center group/stat py-1 relative hover:bg-white/5 px-2 rounded-sm transition-all cursor-help border-l-2 border-transparent hover:border-solo-primary">
                            {/* Inner Scanning Bar */}
                            <div className="absolute inset-y-0 left-0 w-1 bg-solo-primary opacity-0 group-hover/stat:opacity-100 transition-opacity" />

                            {/* Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-black/95 text-[10px] text-gray-300 p-2 rounded border border-solo-primary/30 opacity-0 group-hover/stat:opacity-100 pointer-events-none transition-all z-20 text-center shadow-[0_0_15px_rgba(0,234,255,0.2)]">
                                <span className={`${stat.color} font-bold`}>{stat.label}:</span> {stat.desc}
                            </div>

                            <span className="text-gray-400 text-[10px] tracking-wider font-bold group-hover/stat:text-white transition-colors">{stat.label}</span>
                            <div className="flex items-center gap-3">
                                <span className={`font-mono font-bold text-sm ${player[stat.key] > 80 ? 'text-solo-primary text-glow' : 'text-white'}`}>
                                    {player[stat.key] || 0}
                                </span>
                                {player.statPoints > 0 && (
                                    <button
                                        onClick={() => allocateStat(stat.key)}
                                        className="w-5 h-5 flex items-center justify-center bg-solo-primary/10 border border-solo-primary/30 text-solo-primary rounded hover:bg-solo-primary hover:text-black transition-all text-xs font-bold active:scale-90"
                                    >
                                        +
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Badges Section */}
                {player.badges && player.badges.length > 0 && (
                    <div className="pt-4 mt-4 border-t border-solo-primary/20">
                        <span className="text-[10px] text-gray-500 tracking-[0.2em] block mb-2">EARNED BADGES</span>
                        <div className="flex flex-wrap gap-2">
                            {player.badges.map(badge => (
                                <div key={badge.id} className="w-8 h-8 bg-black/40 border border-gray-700 rounded flex items-center justify-center group/badge relative cursor-help hover:border-solo-primary transition-all">
                                    <span className="text-lg opacity-80 group-hover/badge:opacity-100">🏆</span>
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 bg-black text-[9px] p-2 rounded border border-gray-700 opacity-0 group-hover/badge:opacity-100 pointer-events-none transition-opacity z-20 whitespace-normal">
                                        <p className="font-bold text-white mb-1">{badge.name}</p>
                                        <p className="text-gray-400">{badge.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default StatusWindow;
