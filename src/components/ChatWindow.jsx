import { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { X, Send, User } from 'lucide-react';

const ChatWindow = ({ friend, onClose }) => {
    const { player, getMessages, sendMessage, markMessagesRead, playSound } = useGame();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef(null);

    useEffect(() => {
        loadMessages();
        markMessagesRead(friend._id);

        const interval = setInterval(loadMessages, 3000); // Poll every 3s
        return () => clearInterval(interval);
    }, [friend._id]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const loadMessages = async () => {
        try {
            const data = await getMessages(friend._id);
            setMessages(data);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const content = newMessage.trim();
        setNewMessage('');

        try {
            await sendMessage(friend._id, content);
            playSound('quest_complete');
            loadMessages();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="flex flex-col h-full bg-black/95 border border-solo-primary/30 rounded-lg overflow-hidden animate-fade-in shadow-[0_0_30px_rgba(0,0,0,0.8)]">
            {/* Header */}
            <div className="bg-solo-primary/20 p-3 flex justify-between items-center border-b border-solo-primary/30">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-solo-primary/10 border border-solo-primary/50 flex items-center justify-center text-solo-primary">
                        <User size={16} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white leading-tight">{friend.name}</p>
                        <p className="text-[10px] text-solo-primary uppercase tracking-widest">{friend.rank} RANK HUNTER</p>
                    </div>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar solo-grid"
            >
                {loading && <p className="text-center text-gray-500 text-xs py-10 animate-pulse">Establishing secure link...</p>}

                {messages.length === 0 && !loading && (
                    <div className="text-center py-10">
                        <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em]">Start of transmission</p>
                    </div>
                )}

                {messages.map((msg, i) => {
                    const isMe = msg.sender === player._id;
                    return (
                        <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded p-2 text-xs relative
                                ${isMe
                                    ? 'bg-solo-primary/10 border border-solo-primary/40 text-white rounded-tr-none'
                                    : 'bg-gray-800/80 border border-gray-700 text-gray-200 rounded-tl-none'}`}
                            >
                                <p>{msg.content}</p>
                                <p className="text-[8px] text-gray-500 mt-1 text-right">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 bg-black/40 border-t border-solo-primary/20 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Enter message..."
                    className="flex-1 bg-black/60 border border-gray-800 rounded px-3 py-2 text-xs text-white focus:border-solo-primary outline-none transition-all"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-solo-primary text-black p-2 rounded hover:bg-white transition-all disabled:opacity-50 disabled:grayscale"
                >
                    <Send size={16} />
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
