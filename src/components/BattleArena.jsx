import { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { Swords, Skull, Trophy, ShieldAlert, Ghost, Search, Users } from 'lucide-react';

const BOSSES = [
    { id: 'PROCRASTINATION', name: 'Swamp of Procrastination', level: 5, recommendedLvl: 3, maxHp: 500 },
    { id: 'LAZINESS', name: 'Titan of Laziness', level: 10, recommendedLvl: 8, maxHp: 1200 },
    { id: 'DOUBT', name: 'Shadow of Doubt', level: 20, recommendedLvl: 15, maxHp: 3000 }
];

const BattleArena = () => {
    const {
        player, getOpponents, startBattle, playSound, saySystem, triggerVisualEffect,
        sendBattleRequest, getBattleRequests, acceptBattleRequest, declineBattleRequest,
        getActiveBattles, clearBattleRequest
    } = useGame();
    const [mode, setMode] = useState('PVE'); // PVE, PVP
    const [opponents, setOpponents] = useState([]);
    const [selectedOpponent, setSelectedOpponent] = useState(null); // ID of boss or player
    const [battleLog, setBattleLog] = useState([]);
    const [battling, setBattling] = useState(false);
    const [result, setResult] = useState(null); // VICTORY, DEFEAT
    const [requests, setRequests] = useState([]);
    const [rewards, setRewards] = useState(null);

    // VISUAL STATES
    const [currentEnemyHp, setCurrentEnemyHp] = useState(100);
    const [maxEnemyHp, setMaxEnemyHp] = useState(100);
    const [currentPlayerHp, setCurrentPlayerHp] = useState(100);
    const [damageNumbers, setDamageNumbers] = useState([]); // { id, val, type: 'player'|'enemy', isCrit }

    useEffect(() => {
        if (mode === 'PVP') {
            loadRequests();
            const interval = setInterval(loadRequests, 10000); // Poll every 10s
            return () => clearInterval(interval);
        }
    }, [mode]);

    useEffect(() => {
        if (mode === 'PVP') {
            loadOpponents();
            setSelectedOpponent(null);
        } else {
            setSelectedOpponent(BOSSES[0].id);
        }
    }, [mode]);

    const loadRequests = () => {
        getBattleRequests().then(setRequests);
    };

    const loadOpponents = async () => {
        const ops = await getOpponents();
        setOpponents(ops);
    };

    useEffect(() => {
        // Poll for active battles (Request accepted by opponent)
        // Check every 5s
        const interval = setInterval(checkActiveBattles, 5000);
        return () => clearInterval(interval);
    }, [battling, result]); // Don't interrupt if already battling

    const checkActiveBattles = async () => {
        if (battling || result) return;

        const battles = await getActiveBattles();
        if (battles && battles.length > 0) {
            const req = battles[0];
            const battle = req.battleId;

            // Clear the request first to avoid double-trigger
            await clearBattleRequest(req._id);

            // Reconstruct Result & Rewards
            const isVictory = battle.winnerId === player._id;
            const resType = isVictory ? 'VICTORY' : 'DEFEAT';

            // Approximate rewards for display (since they aren't stored explicitly in Battle model yet)
            // PVP Log usually contains "Victory! Gained X XP." but PVP rewards are fixed in current logic:
            // 50 XP, 50+Lvl*10 Gold.
            // We can try to parse or just hardcode visually.
            const rewards = isVictory ? {
                gold: 100, // Placeholder
                xp: 50,
                shadow: false
            } : null;

            handleBattleResult({ battle, result: resType, rewards });
        }
    };

    const addDamageNumber = (val, type, isCrit) => {
        const id = Date.now() + Math.random();
        setDamageNumbers(prev => [...prev, { id, val, type, isCrit }]);
        setTimeout(() => setDamageNumbers(prev => prev.filter(d => d.id !== id)), 1000);
    };

    const handleBattleResult = (data) => {
        setBattling(true);
        setBattleLog([]);
        setResult(null);
        setRewards(null);
        setDamageNumbers([]);

        // Setup HP (Current/Max)
        const isPlayerChallenger = data.battle.challengerId === player._id;
        const pInitialHp = isPlayerChallenger ? data.battle.challengerHp : data.battle.defenderHp;
        const eInitialHp = isPlayerChallenger ? data.battle.defenderHp : data.battle.challengerHp;

        setCurrentPlayerHp(pInitialHp || player.maxHp);
        setCurrentEnemyHp(eInitialHp || 100);
        setMaxEnemyHp(eInitialHp || 100);

        saySystem("COMBAT MODE INITIATED.");
        playSound('quest_complete');

        let i = 0;
        const logLines = data.battle.log;
        const interval = setInterval(() => {
            if (i < logLines.length) {
                const line = logLines[i];
                setBattleLog(prev => [...prev, line]);

                if (line.includes('hits for')) {
                    // Optimized parsing using regex for robustness
                    const dmgMatch = line.match(/hits for (\d+) dmg/);
                    const dmgVal = dmgMatch ? parseInt(dmgMatch[1]) : 0;
                    const isCrit = line.includes('CRIT');

                    // Attacker Detection: Check if the player name appears before "hits for"
                    const playerPrefix = `${player.name} hits for`;

                    if (line.includes(playerPrefix)) {
                        setCurrentEnemyHp(prev => Math.max(0, prev - dmgVal));
                        addDamageNumber(dmgVal, 'enemy', isCrit);
                        triggerVisualEffect('flash');
                        playSound('battle_hit');
                    } else {
                        setCurrentPlayerHp(prev => Math.max(0, prev - dmgVal));
                        addDamageNumber(dmgVal, 'player', isCrit);
                        triggerVisualEffect('shake');
                        playSound('battle_hit');

                        // Low health warning
                        if (currentPlayerHp < player.maxHp * 0.3) {
                            saySystem("WARNING: VITAL SIGNS UNSTABLE.");
                        }
                    }
                } else if (line.includes('BLOCKED')) {
                    playSound('battle_miss');
                    saySystem("TARGET DEFENSE IMPERMEABLE.");
                }
                i++;
            } else {
                clearInterval(interval);
                setResult(data.result);
                setRewards(data.rewards);
                setBattling(false);
                if (data.result === 'VICTORY') {
                    playSound('level_up');
                    triggerVisualEffect('levelup');
                } else {
                    triggerVisualEffect('shake');
                }
            }
        }, 800);
    };

    const handleChallenge = async (opponentId) => {
        const success = await sendBattleRequest(opponentId);
        if (success) playSound('level_up');
    };

    const handleAcceptRequest = async (reqId, challengerName) => {
        try {
            const res = await acceptBattleRequest(reqId);
            handleBattleResult(res);
        } catch (err) {
            console.error(err);
        }
    };

    const handleStartBattle = async () => {
        if (!selectedOpponent) return;

        if (mode === 'PVP') {
            handleChallenge(selectedOpponent);
            return;
        }

        setBattling(true);
        setBattleLog([]);
        setResult(null);
        setRewards(null);
        setDamageNumbers([]);

        // HP Setup is now handled in handleBattleResult from the returned battle data
        saySystem("COMBAT MODE INITIATED.");
        playSound('quest_complete');

        try {
            const data = await startBattle(selectedOpponent, mode, mode === 'PVE' ? selectedOpponent : null);
            handleBattleResult(data);
        } catch (err) {
            setBattling(false);
            console.error(err);
        }
    };

    return (
        <section className="bg-solo-bg/50 border border-solo-primary/30 p-6 rounded-lg backdrop-blur-sm relative min-h-[500px] flex flex-col overflow-hidden">
            <h2 className="text-xl text-solo-primary mb-4 border-b border-solo-primary/20 pb-2 flex justify-between items-center font-orbitron">
                <span className="flex items-center gap-2"><Swords className="w-5 h-5" /> BATTLE ARENA</span>
                <span className="text-[10px] text-gray-500">RATING: {player?.rating || 1000}</span>
            </h2>

            {/* REQUESTS INBOX */}
            {!battling && !result && requests.length > 0 && (
                <div className="mb-4 bg-red-900/20 border border-red-500/50 rounded p-3 animate-pulse-slow">
                    <h3 className="text-red-400 font-bold text-xs mb-2 flex items-center gap-2">
                        <Swords size={12} /> INCOMING CHALLENGES
                    </h3>
                    <div className="space-y-2">
                        {requests.map(req => (
                            <div key={req._id} className="flex justify-between items-center bg-black/60 p-2 rounded border border-gray-700">
                                <div>
                                    <span className="text-white font-bold text-sm">{req.challengerId.name}</span>
                                    <span className="text-[10px] text-gray-500 ml-2">Lvl {req.challengerId.level}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleAcceptRequest(req._id, req.challengerId.name)}
                                        className="bg-green-600/20 text-green-400 border border-green-600 px-3 py-1 rounded text-[10px] hover:bg-green-600 hover:text-white transition-all font-bold"
                                    >
                                        ACCEPT
                                    </button>
                                    <button
                                        onClick={() => declineBattleRequest(req._id).then(loadRequests)}
                                        className="bg-red-600/20 text-red-400 border border-red-600 px-3 py-1 rounded text-[10px] hover:bg-red-600 hover:text-white transition-all font-bold"
                                    >
                                        DECLINE
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* BATTLE VISUALIZATION LAYER */}
            {(battling || result) && (
                <div className="absolute inset-0 z-10 p-4 flex flex-col pointer-events-none mt-12 bg-black/80">

                    {/* ENEMY HP */}
                    <div className="mb-8 p-4 border border-red-900 bg-black/60 rounded relative">
                        <div className="flex justify-between text-xs text-red-500 mb-1 font-bold">
                            <span>ENEMY TARGET</span>
                            <span>{Math.round(currentEnemyHp)} / {maxEnemyHp}</span>
                        </div>
                        <div className="h-4 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                            <div
                                className="h-full bg-red-600 transition-all duration-300 ease-out"
                                style={{ width: `${(currentEnemyHp / maxEnemyHp) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* VS */}
                    <div className="text-center my-4 font-bold text-4xl text-gray-800 font-cinzel opacity-20">VS</div>

                    {/* PLAYER HP */}
                    <div className="mt-auto mb-8 p-4 border border-solo-primary/50 bg-black/60 rounded relative">
                        <div className="flex justify-between text-xs text-solo-primary mb-1 font-bold">
                            <span>{player.name}</span>
                            <span>{Math.round(currentPlayerHp)} / {player.maxHp}</span>
                        </div>
                        <div className="h-4 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                            <div
                                className="h-full bg-solo-primary transition-all duration-300 ease-out"
                                style={{ width: `${(currentPlayerHp / player.maxHp) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* FLOATING DAMAGE NUMBERS */}
                    {damageNumbers.map(d => (
                        <div
                            key={d.id}
                            className={`absolute font-black text-2xl animate-damage text-outline 
                                ${d.type === 'enemy'
                                    ? 'top-[20%] right-[30%] text-yellow-400'
                                    : 'bottom-[20%] left-[30%] text-red-600'}`}
                        >
                            {d.isCrit ? 'CRIT! ' : ''}-{d.val}
                        </div>
                    ))}
                </div>
            )}

            {!battling && !result && (
                <div className="space-y-6 animate-fade-in flex-1">
                    {/* MODE SELECT */}
                    <div className="flex bg-black/40 rounded p-1">
                        <button
                            onClick={() => setMode('PVE')}
                            className={`flex-1 py-2 text-sm font-bold rounded transition-colors ${mode === 'PVE' ? 'bg-solo-primary text-black' : 'text-gray-500 hover:text-white'}`}
                        >
                            BOSS RAIDS
                        </button>
                        <button
                            onClick={() => setMode('PVP')}
                            className={`flex-1 py-2 text-sm font-bold rounded transition-colors ${mode === 'PVP' ? 'bg-solo-primary text-black' : 'text-gray-500 hover:text-white'}`}
                        >
                            RANKED PVP
                        </button>
                    </div>

                    {/* OPPONENT SELECT */}
                    <div className="space-y-3">
                        <p className="text-xs text-gray-400 uppercase tracking-widest flex justify-between">
                            <span>Select Target</span>
                            {mode === 'PVP' && <button onClick={loadOpponents} className="text-solo-primary hover:underline flex items-center gap-1"><Search size={10} /> Refresh</button>}
                        </p>

                        {mode === 'PVE' && (
                            <div className="grid grid-cols-1 gap-2">
                                {BOSSES.map(boss => (
                                    <button
                                        key={boss.id}
                                        onClick={() => setSelectedOpponent(boss.id)}
                                        className={`p-3 border rounded text-left transition-all relative overflow-hidden group
                                            ${selectedOpponent === boss.id
                                                ? 'border-red-500 bg-red-900/20 text-white'
                                                : 'border-gray-800 bg-black/40 text-gray-400 hover:border-red-500/50'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center relative z-10">
                                            <span className="font-cinzel font-bold">{boss.name}</span>
                                            <span className="text-[10px] bg-red-900/50 px-2 py-1 rounded text-red-300">LVL {boss.level}</span>
                                        </div>
                                        {player.level < boss.recommendedLvl && (
                                            <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
                                                <ShieldAlert size={10} /> DANGER: High Level
                                            </p>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {mode === 'PVP' && (
                            <div className="space-y-2">
                                {opponents.length === 0 && <p className="text-gray-500 text-sm italic">Searching for opponents...</p>}
                                {opponents.map(op => (
                                    <button
                                        key={op._id}
                                        onClick={() => setSelectedOpponent(op._id)}
                                        className={`w-full p-3 border rounded text-left transition-all flex justify-between items-center
                                            ${selectedOpponent === op._id
                                                ? 'border-solo-primary bg-solo-primary/10 text-white'
                                                : 'border-gray-800 bg-black/40 text-gray-400 hover:border-solo-primary/50'
                                            }`}
                                    >
                                        <div>
                                            <div className="font-bold text-sm text-white">{op.name}</div>
                                            <div className="text-[10px] text-gray-500">{op.title || 'Hunter'}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs text-solo-primary">Rating: {op.rating || 1000}</div>
                                            <div className="text-[10px] text-gray-500">Lvl {op.level}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleStartBattle}
                        disabled={!selectedOpponent}
                        className={`w-full text-white py-4 rounded font-bold tracking-[0.2em] font-orbitron transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-auto
                            ${mode === 'PVP' ? 'bg-blue-600 hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.5)]' : 'bg-red-600 hover:bg-red-500 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]'}`}
                    >
                        {mode === 'PVP' ? <><Users size={20} /> SEND CHALLENGE</> : <><Swords size={20} /> ENTER GATE</>}
                    </button>
                </div>
            )}

            {/* RESULT LOG (Overlaid at bottom of battle view) */}
            {(battling || result) && (
                <div className="absolute bottom-0 left-0 right-0 z-20 bg-black/90 p-4 rounded-t-lg max-h-[150px] overflow-y-auto flex flex-col font-mono text-xs custom-scrollbar">
                    {battleLog.slice(-3).map((line, i) => ( // Only show last 3 lines
                        <p key={i} className="animate-slide-up text-gray-300 border-l-2 border-red-900 pl-2">
                            {line}
                        </p>
                    ))}

                    {result && (
                        <div className="mt-4 text-center animate-bounce-in space-y-4 bg-black/95 absolute inset-0 flex flex-col items-center justify-center z-30">
                            <h2 className={`text-5xl font-orbitron ${result === 'VICTORY' ? 'text-solo-primary text-glow' : 'text-red-600'}`}>
                                {result}
                            </h2>

                            {result === 'VICTORY' && rewards && (
                                <div className="bg-solo-primary/10 border border-solo-primary/30 p-4 rounded w-3/4">
                                    <p className="text-sm text-white mb-2 font-bold tracking-widest">REWARDS ACQUIRED</p>
                                    <div className="flex justify-center gap-8 text-sm font-mono">
                                        <span className="text-yellow-400 flex items-center gap-2">
                                            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" /> +{rewards.gold} GOLD
                                        </span>
                                        <span className="text-blue-400 flex items-center gap-2">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" /> +{rewards.xp} XP
                                        </span>
                                    </div>
                                    {rewards.shadow && (
                                        <div className="mt-4 text-purple-400 font-bold animate-shadow-arise flex flex-col items-center gap-2 border-t border-purple-500/30 pt-2">
                                            <Ghost size={32} />
                                            <span className="tracking-[0.2em]">SHADOW EXTRACTION SUCCESSFUL</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            <button
                                onClick={() => { setBattling(false); setResult(null); setBattleLog([]); }}
                                className="px-8 py-2 bg-gray-800 hover:bg-white hover:text-black text-white rounded font-bold transition-all mt-4"
                            >
                                CLOSE GATE
                            </button>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};

export default BattleArena;
