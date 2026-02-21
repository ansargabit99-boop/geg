import { useGame } from '../context/GameContext';
import { Ghost, Users } from 'lucide-react';

const ShadowArmy = () => {
    const { player } = useGame();
    const shadows = player?.shadows || [];

    if (shadows.length === 0) {
        return (
            <div className="text-center p-8 border border-dashed border-gray-700 rounded-lg">
                <Ghost className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">NO SHADOWS EXTRACTED YET</p>
                <p className="text-xs text-gray-700 mt-1">Defeat enemies for a chance to extract their shadow.</p>
            </div>
        );
    }

    return (
        <section className="bg-solo-bg/50 border border-purple-500/30 p-6 rounded-lg backdrop-blur-sm relative min-h-[200px]">
            <h2 className="text-xl text-purple-400 mb-4 border-b border-purple-500/20 pb-2 flex justify-between items-center font-orbitron">
                <span className="flex items-center gap-2"><Users className="w-5 h-5" /> SHADOW ARMY</span>
                <span className="text-[10px] text-gray-500">COUNT: {shadows.length}</span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                {shadows.map((shadow, index) => (
                    <div key={index} className="relative bg-black/60 border border-purple-900/50 p-2 rounded group hover:border-purple-500 transition-all overflow-hidden">
                        {/* Shadow Effect */}
                        <div className="absolute inset-0 bg-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative z-10 text-center">
                            <Ghost className="w-6 h-6 text-purple-500 mx-auto mb-1 animate-pulse" />
                            <h3 className="text-xs font-bold text-gray-200 truncate">{shadow.name}</h3>
                            <p className="text-[10px] text-purple-400 mt-1">{shadow.rank}</p>
                            <div className="mt-2 text-[9px] bg-purple-900/30 py-1 rounded text-purple-200">
                                {shadow.bonus}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 text-center">
                <div className="text-[10px] text-gray-500 font-mono">
                    TOTAL ARMY BONUS: +{shadows.reduce((acc, s) => acc + (s.bonusValue || 0), 0)}% STATS
                </div>
            </div>
        </section>
    );
};

export default ShadowArmy;
