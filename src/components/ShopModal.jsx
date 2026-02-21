import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { ShoppingBag, Coins, Lock } from 'lucide-react';

const ShopModal = ({ isOpen, onClose }) => {
    const { player, getShopItems, buyItem, playSound } = useGame();
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (isOpen) {
            getShopItems().then(setItems);
        }
    }, [isOpen]);

    const handleBuy = async (item) => {
        if (player.gold < item.price) {
            setMessage("INSUFFICIENT FUNDS");
            setTimeout(() => setMessage(''), 2000);
            return;
        }

        const success = await buyItem(item.id);
        if (success) {
            setMessage("PURCHASE SUCCESSFUL");
            setTimeout(() => setMessage(''), 2000);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-2xl bg-solo-bg border border-solo-primary rounded-lg shadow-[0_0_30px_rgba(0,234,255,0.2)] flex flex-col max-h-[90vh]">

                {/* HEADER */}
                <div className="p-4 border-b border-solo-primary/30 flex justify-between items-center">
                    <h2 className="text-xl font-orbitron text-solo-primary flex items-center gap-2">
                        <ShoppingBag /> SYSTEM SHOP
                    </h2>
                    <div className="flex items-center gap-4">
                        <span className="text-yellow-400 font-mono flex items-center gap-1">
                            <Coins size={16} /> {player.gold}
                        </span>
                        <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar">
                    {items.map(item => (
                        <div key={item.id} className="border border-gray-700 bg-black/40 p-3 rounded group hover:border-solo-primary/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-white group-hover:text-solo-primary transition-colors">{item.name}</h3>
                                <span className="bg-yellow-900/40 text-yellow-400 text-xs px-2 py-1 rounded border border-yellow-700">
                                    {item.price} G
                                </span>
                            </div>
                            <p className="text-gray-400 text-xs mb-3 min-h-[32px]">{item.description}</p>

                            <button
                                onClick={() => handleBuy(item)}
                                disabled={player.gold < item.price}
                                className={`w-full py-2 rounded text-xs font-bold font-orbitron tracking-wider transition-all
                                    ${player.gold >= item.price
                                        ? 'bg-solo-primary/20 text-solo-primary border border-solo-primary hover:bg-solo-primary hover:text-black'
                                        : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                            >
                                {player.gold >= item.price ? 'PURCHASE' : 'LOCKED'}
                            </button>
                        </div>
                    ))}
                </div>

                {/* FOOTER MESSAGE */}
                <div className="p-2 text-center text-xs font-mono h-8">
                    {message && <span className="text-solo-primary animate-pulse">{message}</span>}
                </div>

            </div>
        </div>
    );
};

export default ShopModal;
