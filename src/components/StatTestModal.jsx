import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Brain, Heart, CheckCircle, ChevronRight, X, Play, RotateCcw } from 'lucide-react';

const StatTestModal = ({ isOpen, onClose }) => {
    const { player, updatePlayer, updatePlayerState, saySystem, playSound, addNotification } = useGame();
    const [step, setStep] = useState(1); // 1: Intro, 2: Metrics, 3: IQ, 4: Fitness, 5: Social, 6: Results
    const [metrics, setMetrics] = useState({ weight: player?.weight || 70, height: player?.height || 175 });
    const [iqScore, setIqScore] = useState(0);
    const [fitnessScore, setFitnessScore] = useState(0);
    const [socialScore, setSocialScore] = useState(0);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            saySystem("ENTERING SYNC CENTER. PREPARE FOR ASSESSMENT.");
        }
    }, [isOpen, saySystem]);

    if (!isOpen) return null;

    const completeAssessment = async () => {
        // Calculate new established stats
        const realIQ = 80 + (iqScore * 12); // Max score 5 -> ~140 IQ
        const newFitness = 40 + (fitnessScore * 10);
        const newSocial = 40 + (socialScore * 10);

        // BMI Calculation
        const bmi = metrics.weight / ((metrics.height / 100) ** 2);
        let healthBonus = 0;
        if (bmi >= 18.5 && bmi <= 25) healthBonus = 5; // Healthy range
        else if (bmi > 25 && bmi < 30) healthBonus = 2; // Overweight
        else healthBonus = -2; // Underweight or Obese

        // Growth logic: Removed safety floors for high-stakes assessment
        const updates = {
            weight: metrics.weight,
            height: metrics.height,
            iq: Math.round(realIQ),
            fitness: Math.round(newFitness),
            social: Math.round(newSocial),
            health: Math.max(10, (player.health || 10) + healthBonus),
        };

        updatePlayerState(updates);
        setStep(6);
        setSyncing(false);

        playSound('level_up');
        saySystem("SYNC COMPLETE. PARAMETERS STABILIZED.");
        addNotification("Assessment Finalized", "system");

        updatePlayer(updates).catch(err => {
            console.error("Background save failed:", err);
        });
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in scanline-overlay font-orbitron">
            <div className="glass-panel p-8 rounded-lg max-w-lg w-full relative border border-solo-primary/30 animate-slide-up shadow-[0_0_100px_rgba(0,234,255,0.1)]">
                {/* Decorative BG Grid */}
                <div className="absolute inset-0 solo-noise opacity-10 pointer-events-none" />

                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-900 overflow-hidden">
                    <div className="h-full bg-solo-primary shadow-[0_0_15px_#00EAFF] transition-all duration-700" style={{ width: `${(step / 6) * 100}%` }} />
                </div>

                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition-all z-20">
                    <X size={20} />
                </button>

                {syncing ? (
                    <div className="text-center py-20 space-y-6">
                        <div className="relative inline-block">
                            <Brain size={64} className="text-solo-primary animate-pulse blur-sm absolute" />
                            <Brain size={64} className="text-solo-primary animate-spin-slow" />
                        </div>
                        <h2 className="text-2xl tracking-[0.3em] text-glow animate-glitch">CALCULATING</h2>
                    </div>
                ) : (
                    <div className="relative z-10 min-h-[450px] flex flex-col justify-center">
                        {step === 1 && (
                            <div className="text-center space-y-10">
                                <div className="p-6 rounded-full bg-solo-primary/5 border border-solo-primary/20 inline-block">
                                    <Brain size={60} className="text-solo-primary" />
                                </div>
                                <div className="space-y-4">
                                    <h2 className="text-3xl font-bold tracking-[0.4em] text-glow">RE-SYNC</h2>
                                    <p className="text-gray-400 text-sm font-cinzel italic leading-loose">
                                        "The System must verify your physical and mental state to calibrate the neural link."
                                    </p>
                                </div>
                                <button onClick={() => setStep(2)} className="solo-btn-primary w-full py-4 uppercase tracking-[0.3em]">
                                    Begin Test
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-8">
                                <h3 className="text-solo-primary text-sm tracking-widest border-b border-solo-primary/20 pb-2">PHASE 2: BIOMETRICS</h3>
                                <div className="grid gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] text-gray-450 uppercase">Height (cm)</label>
                                        <input type="number" value={metrics.height} onChange={e => setMetrics({ ...metrics, height: e.target.value })} className="solo-input text-xl" />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] text-gray-450 uppercase">Weight (kg)</label>
                                        <input type="number" value={metrics.weight} onChange={e => setMetrics({ ...metrics, weight: e.target.value })} className="solo-input text-xl" />
                                    </div>
                                </div>
                                <button onClick={() => setStep(3)} className="solo-btn-primary w-full py-3">Next Phase</button>
                            </div>
                        )}

                        {step === 3 && <IQTest onComplete={(s) => { setIqScore(s); setStep(4); }} />}
                        {step === 4 && <FitnessTest onComplete={(s) => { setFitnessScore(s); setStep(5); }} />}
                        {step === 5 && <SocialTest onComplete={(s) => { setSocialScore(s); completeAssessment(); }} />}

                        {step === 6 && (
                            <div className="text-center space-y-8 animate-bounce-in">
                                <CheckCircle size={80} className="text-green-500 mx-auto drop-shadow-glow" />
                                <h2 className="text-2xl text-white tracking-[0.2em]">SYNC COMPLETE</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-white/5 border border-gray-800 rounded">
                                        <div className="text-[10px] text-gray-500 mb-1">IQ RANK</div>
                                        <div className="text-2xl font-bold text-solo-primary">{player.iq}</div>
                                    </div>
                                    <div className="p-4 bg-white/5 border border-gray-800 rounded">
                                        <div className="text-[10px] text-gray-500 mb-1">BMI INDEX</div>
                                        <div className="text-2xl font-bold text-blue-400">{(metrics.weight / ((metrics.height / 100) ** 2)).toFixed(1)}</div>
                                    </div>
                                </div>
                                <button onClick={onClose} className="solo-btn-outline w-full py-3">Finish</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const IQTest = ({ onComplete }) => {
    const [idx, setIdx] = useState(0);
    const [score, setScore] = useState(0);

    const questions = [
        { q: "If all hunters are strong, and Jim is a hunter, is Jim strong?", opts: ["Yes", "No", "Maybe"], correct: 0 },
        { q: "Solve: 15 * 3 - 10 / 2", opts: ["40", "35", "20"], correct: 0 },
        { q: "Next in sequence: O, T, T, F, F, S, S, E, ?", opts: ["N (Nine)", "T (Ten)", "E (Eleven)"], correct: 0 },
        { q: "A shadow is always ____ than the object.", opts: ["Darker", "Longer", "Dependent"], correct: 2 },
        { q: "Which word means 'infinite'?", opts: ["Perpetual", "Finite", "Terminal"], correct: 0 }
    ];

    const handleAnswer = (i) => {
        if (i === questions[idx].correct) setScore(score + 1);
        if (idx < questions.length - 1) setIdx(idx + 1);
        else onComplete(score + (i === questions[idx].correct ? 1 : 0));
    };

    return (
        <div className="space-y-8 animate-slide-up">
            <div className="flex justify-between text-[10px] text-gray-500">
                <span>MENTAL ASSESSMENT</span>
                <span>{idx + 1} / {questions.length}</span>
            </div>
            <h3 className="text-lg text-white font-cinzel leading-relaxed min-h-[80px]">{questions[idx].q}</h3>
            <div className="grid gap-3">
                {questions[idx].opts.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(i)} className="solo-btn-outline w-full py-4 text-left px-6 text-sm">
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};

const FitnessTest = ({ onComplete }) => {
    const [val, setVal] = useState(0);
    return (
        <div className="space-y-8 animate-slide-up">
            <h3 className="text-solo-primary text-sm tracking-widest border-b border-solo-primary/20 pb-2">PHASE 4: KINETIC</h3>
            <p className="text-xs text-gray-400">Record your current record of MAX pushups:</p>
            <div className="text-center">
                <div className="text-6xl font-bold text-solo-primary mb-4">{val}</div>
                <input type="range" min="0" max="150" value={val} onChange={e => setVal(parseInt(e.target.value))} className="w-full accent-solo-primary" />
            </div>
            <button onClick={() => onComplete(val / 30)} className="solo-btn-primary w-full py-4">Verify Strength</button>
        </div>
    );
};

const SocialTest = ({ onComplete }) => {
    const [idx, setIdx] = useState(0);
    const [score, setScore] = useState(0);
    const questions = [
        { q: "A low-rank hunter is being bullied. You?", opts: ["Intervene", "Ignore", "Join"], correct: 0 },
        { q: "A massive gate appears in the city. You?", opts: ["Help Evacuate", "Go Solo", "Call Guild"], correct: 0 }
    ];

    const handleAnswer = (i) => {
        if (i === questions[idx].correct) setScore(score + 1);
        if (idx < questions.length - 1) setIdx(idx + 1);
        else onComplete(score + (i === questions[idx].correct ? 1 : 0));
    };

    return (
        <div className="space-y-8 animate-slide-up">
            <h3 className="text-solo-primary text-sm tracking-widest border-b border-solo-primary/20 pb-2">PHASE 5: SOCIAL</h3>
            <h3 className="text-lg text-white font-cinzel leading-relaxed min-h-[80px] italic">"{questions[idx].q}"</h3>
            <div className="grid gap-3">
                {questions[idx].opts.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(i)} className="solo-btn-outline w-full py-4 text-sm">
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default StatTestModal;
