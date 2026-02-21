import { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Bot, AlertTriangle, Zap, Send, Minimize2, Maximize2 } from 'lucide-react';

const SystemTalker = () => {
    const { systemChat, chatWithSystem, saySystem, toggleSystemChat } = useGame();
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [systemChat.messages, loading]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        setLoading(true);

        saySystem(userMsg, 'normal', 'user');

        const reply = await chatWithSystem(userMsg);
        saySystem(reply, 'normal', 'model');
        setLoading(false);
    };

    if (!systemChat.visible) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] max-w-sm w-full animate-slide-up">
            <div className="glass-panel border-t-2 border-solo-primary shadow-[0_0_30px_rgba(0,234,255,0.2)] overflow-hidden rounded-xl bg-black/90 backdrop-blur-md flex flex-col h-[400px]">

                {/* Header */}
                <div className="bg-solo-primary/20 p-3 flex justify-between items-center border-b border-solo-primary/30">
                    <div className="flex items-center gap-2">
                        <Bot size={16} className="text-solo-primary animate-pulse" />
                        <span className="text-[10px] font-bold tracking-[0.2em] text-solo-primary uppercase">System Architect (Gemini 1.5)</span>
                    </div>
                    <button onClick={toggleSystemChat} className="text-gray-400 hover:text-white transition-colors">
                        <Minimize2 size={16} />
                    </button>
                </div>

                {/* Message Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
                    {systemChat.messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center opacity-30">
                            <Bot size={40} className="mb-2 text-solo-primary" />
                            <p className="text-[10px] tracking-widest text-center">SYSTEM IDLE.<br />WAITING FOR QUERY...</p>
                        </div>
                    )}

                    {systemChat.messages.map((msg, idx) => (
                        <div key={msg.id || idx} className={`flex gap-3 items-start ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`p-1.5 rounded border ${msg.role === 'user' ? 'bg-solo-primary/20 border-solo-primary/40' : 'bg-solo-bg border-solo-primary/20'}`}>
                                {msg.role === 'user' ? <Zap size={14} className="text-solo-primary" /> : <Bot size={14} className="text-solo-primary" />}
                            </div>
                            <div className={`flex-1 max-w-[85%] ${msg.role === 'user' ? 'text-right' : ''}`}>
                                <div className={`text-[11px] leading-relaxed p-2.5 rounded-lg border ${msg.role === 'user'
                                        ? 'bg-solo-primary/10 border-solo-primary/30 text-white rounded-tr-none'
                                        : 'bg-white/5 border-white/10 text-gray-200 rounded-tl-none'
                                    }`}>
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex gap-3 items-start">
                            <div className="bg-solo-bg p-1.5 rounded border border-solo-primary/20">
                                <Bot size={14} className="text-solo-primary animate-spin-slow" />
                            </div>
                            <div className="text-[10px] text-solo-primary animate-pulse py-2">CONNECTING TO NEURAL NETWORK...</div>
                        </div>
                    )}
                </div>

                {/* Input Field */}
                <form onSubmit={handleSend} className="p-3 bg-black/60 border-t border-solo-primary/20 flex gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="COMMUNICATE WITH SYSTEM..."
                        disabled={loading}
                        className="flex-1 bg-transparent border border-white/10 rounded px-2 py-1.5 text-[10px] text-white focus:border-solo-primary outline-none placeholder:text-gray-600 font-mono"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="text-solo-primary p-1 hover:scale-110 transition-transform disabled:opacity-30"
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SystemTalker;
