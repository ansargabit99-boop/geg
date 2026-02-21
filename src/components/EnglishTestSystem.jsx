import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { BookOpen, CheckCircle, Brain, Globe, MessageSquare } from 'lucide-react';

const EnglishTestSystem = () => {
    const { player, updatePlayer, addNotification, playSound, saySystem, triggerVisualEffect } = useGame();
    const [testState, setTestState] = useState('idle'); // idle, active, finished
    const [qIndex, setQIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [loading, setLoading] = useState(false);

    const questions = [
        { q: "Select the correct sentence:", a: ["He don't know.", "He doesn't know.", "He no know.", "He doesn't knows."], correct: 1 },
        { q: "What is the synonym of 'BRAVE'?", a: ["Coward", "Fearless", "Shy", "Weak"], correct: 1 },
        { q: "Which word is an ADJECTIVE?", a: ["Run", "Quickly", "Beautiful", "Happiness"], correct: 2 },
        { q: "I have been waiting here ____ two hours.", a: ["since", "for", "at", "during"], correct: 1 },
        { q: "Which of these is a PAST TENSE verb?", a: ["Sing", "Sang", "Song", "Sings"], correct: 1 }
    ];

    const startTest = () => {
        setTestState('active');
        setQIndex(0);
        setScore(0);
        saySystem("LINGUISTIC ASSESSMENT INITIATED. COMMENCE TEST.");
    };

    const handleAnswer = (idx) => {
        if (idx === questions[qIndex].correct) {
            setScore(prev => prev + 1);
            playSound('quest_complete');
        }

        if (qIndex < questions.length - 1) {
            setQIndex(prev => prev + 1);
        } else {
            finishTest(score + (idx === questions[qIndex].correct ? 1 : 0));
        }
    };

    const finishTest = async (finalScore) => {
        setTestState('finished');
        setLoading(true);

        const iqGain = finalScore >= 4 ? 2 : finalScore >= 3 ? 1 : 0;
        const socialGain = finalScore >= 4 ? 1 : 0;

        if (iqGain > 0 || socialGain > 0) {
            const updates = {
                iq: (player.iq || 100) + iqGain,
                social: (player.social || 50) + socialGain
            };
            try {
                await updatePlayer(updates);
                addNotification(`English Test Complete! +${iqGain} IQ, +${socialGain} Social`, 'levelup');
                triggerVisualEffect('flash');
                saySystem(`LINGUISTIC SYNC SUCCESSFUL. PARAMETERS UPDATED.`);
            } catch (err) {
                console.error(err);
            }
        } else {
            addNotification("Improvement needed in linguistic proficiency.", "danger");
            saySystem("ASSESSMENT FAILED. RETAKE RECOMMENDED.");
        }
        setLoading(false);
    };

    return (
        <section className="bg-solo-bg/50 border border-blue-900/30 p-6 rounded-lg backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <h2 className="text-xl text-blue-400 mb-4 border-b border-blue-900/20 pb-2 flex justify-between items-center font-orbitron">
                <span className="flex items-center gap-2"><Globe className="w-5 h-5" /> ENGLISH TEST</span>
                <BookOpen size={16} className="text-gray-500" />
            </h2>

            {testState === 'idle' && (
                <div className="text-center py-6 space-y-4">
                    <p className="text-xs text-gray-400 italic font-cinzel">
                        "The ability to communicate is the bridge between Hunters. Verify your linguistic proficiency."
                    </p>
                    <button
                        onClick={startTest}
                        className="w-full bg-blue-900/20 border border-blue-500/50 text-blue-400 py-3 rounded font-bold tracking-[0.2em] hover:bg-blue-500 hover:text-white transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                    >
                        START ASSESSMENT
                    </button>
                </div>
            )}

            {testState === 'active' && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex justify-between items-center text-[10px] text-blue-400 font-mono">
                        <span>QUESTION {qIndex + 1} / {questions.length}</span>
                        <span>SCORE: {score}</span>
                    </div>

                    <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${((qIndex + 1) / questions.length) * 100}%` }}
                        />
                    </div>

                    <h3 className="text-sm text-gray-200 font-medium leading-relaxed min-h-[48px]">
                        {questions[qIndex].q}
                    </h3>

                    <div className="grid grid-cols-1 gap-2">
                        {questions[qIndex].a.map((ans, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleAnswer(idx)}
                                className="text-left px-4 py-3 bg-black/40 border border-gray-800 rounded text-xs text-gray-300 hover:border-blue-500 hover:bg-blue-500/10 transition-all flex items-center gap-2 group"
                            >
                                <div className="w-1.5 h-1.5 rounded-full bg-gray-600 group-hover:bg-blue-400 transition-colors" />
                                {ans}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {testState === 'finished' && (
                <div className="text-center py-6 space-y-6 animate-bounce-in">
                    <div>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Final Result</p>
                        <p className="text-4xl font-bold text-blue-400 tracking-tighter shadow-blue-500/20 drop-shadow-lg">
                            {score} / {questions.length}
                        </p>
                    </div>

                    <div className="flex justify-center gap-4">
                        <div className="p-2 bg-black/40 border border-gray-800 rounded">
                            <p className="text-[8px] text-gray-500">IQ GAIN</p>
                            <p className="text-lg font-bold text-blue-400">+{score >= 4 ? 2 : score >= 3 ? 1 : 0}</p>
                        </div>
                        <div className="p-2 bg-black/40 border border-gray-800 rounded">
                            <p className="text-[8px] text-gray-500">SOCIAL</p>
                            <p className="text-lg font-bold text-purple-400">+{score >= 4 ? 1 : 0}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setTestState('idle')}
                        disabled={loading}
                        className="w-full bg-transparent border border-gray-700 text-gray-500 py-2 rounded text-xs font-bold hover:border-blue-500 hover:text-blue-400 transition-all uppercase tracking-widest"
                    >
                        {loading ? 'CALIBRATING...' : 'CLOSE ASSESSMENT'}
                    </button>
                </div>
            )}
        </section>
    );
};

export default EnglishTestSystem;
