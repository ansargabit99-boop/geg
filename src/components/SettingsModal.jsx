import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { X, Moon, Sun, Save, User, FileText } from 'lucide-react';

const SettingsModal = ({ isOpen, onClose }) => {
    const { player, updatePlayer, updatePlayerState, saySystem, addNotification } = useGame();
    const [name, setName] = useState(player?.name || '');
    const [bio, setBio] = useState(player?.bio || '');
    const [theme, setTheme] = useState(player?.settings?.theme || 'dark');
    const [saving, setSaving] = useState(false);

    if (!isOpen) return null;

    const handleSave = async () => {
        setSaving(true);
        try {
            const updates = {
                name,
                bio,
                settings: { ...player?.settings, theme }
            };

            updatePlayerState(updates);
            await updatePlayer(updates);

            saySystem("PROFILE PARAMETERS UPDATED.");
            addNotification("Settings Saved", "system");

            // Apply theme classes to body for simplicity
            if (theme === 'light') {
                document.documentElement.classList.add('light-mode');
            } else {
                document.documentElement.classList.remove('light-mode');
            }

            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md font-orbitron">
            <div className="glass-panel p-8 rounded-lg max-w-md w-full relative border border-solo-primary/30 animate-scale-in">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                    <X size={20} />
                </button>

                <h2 className="text-xl text-solo-primary mb-8 tracking-[0.2em] border-b border-solo-primary/20 pb-4">CONFIGURATION</h2>

                <div className="space-y-6">
                    {/* Nickname */}
                    <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <User size={12} /> Hunter Name
                        </label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="solo-input w-full"
                            placeholder="Set Nickname"
                        />
                    </div>

                    {/* Bio */}
                    <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <FileText size={12} /> Hunter Bio
                        </label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="solo-input w-full h-24 resize-none"
                            placeholder="Enter your legacy..."
                        />
                    </div>

                    {/* Theme Toggle */}
                    <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Visual Interface</label>
                        <div className="flex bg-black/40 p-1 rounded border border-white/5">
                            <button
                                onClick={() => setTheme('dark')}
                                className={`flex-1 py-3 flex items-center justify-center gap-2 rounded transition-all ${theme === 'dark' ? 'bg-solo-primary text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                            >
                                <Moon size={16} /> DARK
                            </button>
                            <button
                                onClick={() => setTheme('light')}
                                className={`flex-1 py-3 flex items-center justify-center gap-2 rounded transition-all ${theme === 'light' ? 'bg-solo-primary text-black font-bold' : 'text-gray-500 hover:text-white'}`}
                            >
                                <Sun size={16} /> LIGHT
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="solo-btn-primary w-full py-4 mt-4 flex items-center justify-center gap-2"
                    >
                        {saving ? "UPLOADING..." : <><Save size={18} /> SAVE CHANGES</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
