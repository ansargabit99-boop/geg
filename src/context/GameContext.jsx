import { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
    // --- STATE ---
    const [player, setPlayer] = useState(() => {
        // Try to restore player from localStorage on initial load
        const savedPlayer = localStorage.getItem('soloLevelingPlayer');
        return savedPlayer ? JSON.parse(savedPlayer) : null;
    });
    const [quests, setQuests] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [systemChat, setSystemChat] = useState({
        visible: false,
        messages: [],
        type: 'normal' // 'normal', 'danger', 'levelup'
    });
    const [loading, setLoading] = useState(false);
    const [visualEffect, setVisualEffect] = useState(null); // 'shake', 'flash', 'levelup'
    const [selectedDate, setSelectedDate] = useState(new Date());

    const triggerVisualEffect = (effect) => {
        setVisualEffect(effect);
        setTimeout(() => setVisualEffect(null), 1000); // Auto clear after 1s
    };

    // --- API HELPERS ---
    const API_BASE = import.meta.env.VITE_API_URL || '/api';

    const api = {
        get: async (endpoint) => {
            const res = await fetch(`${API_BASE}${endpoint}`);
            if (!res.ok) throw new Error('API Error');
            return res.json();
        },
        post: async (endpoint, body) => {
            console.log(`API POST [${endpoint}]:`, body);
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            console.log(`API POST [${endpoint}] Status:`, res.status);
            // Check if response is JSON
            const contentType = res.headers.get('content-type');
            if (!res.ok) {
                if (contentType && contentType.includes('application/json')) {
                    const errData = await res.json();
                    throw new Error(errData.error || 'API Error');
                } else {
                    throw new Error(`Server Error: ${res.status} ${res.statusText}`);
                }
            }

            if (contentType && contentType.includes('application/json')) {
                return res.json();
            }
            return { message: 'Success' };
        },
        put: async (endpoint, body) => {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error('API Error');
            return res.json();
        },
        delete: async (endpoint) => {
            const res = await fetch(`${API_BASE}${endpoint}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('API Error');
            return res.json();
        }
    };

    // --- VOICE SYSTEM ---
    // --- SYSTEM CHAT (NEW) ---
    const saySystem = (message, type = 'normal', role = 'model') => {
        setSystemChat(prev => ({
            ...prev,
            visible: true,
            messages: [...prev.messages, { content: message, type, role, id: Date.now() }],
            type
        }));
        if (role === 'model') speak(message);
    };

    const toggleSystemChat = () => {
        setSystemChat(prev => ({ ...prev, visible: !prev.visible }));
    };

    const speak = async (text) => {
        try {
            if (!window.speechSynthesis) return;

            // Wait for voices to be loaded if they aren't already
            let voices = window.speechSynthesis.getVoices();
            if (voices.length === 0) {
                await new Promise(resolve => {
                    window.speechSynthesis.onvoiceschanged = () => {
                        voices = window.speechSynthesis.getVoices();
                        resolve();
                    };
                });
            }

            const utterance = new SpeechSynthesisUtterance(text);

            // Selection priority for "Solo Leveling System" feel:
            // 1. Microsoft Edge "Natural" voices (Male/Female)
            // 2. Google Neural voices
            // 3. Any voice containing "Neural"
            // 4. Fallback to default
            const preferredVoice =
                voices.find(v => v.name.includes('Natural') && v.lang.startsWith('en')) ||
                voices.find(v => v.name.includes('Neural') && v.lang.startsWith('en')) ||
                voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) ||
                voices.find(v => v.lang.startsWith('en'));

            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            utterance.rate = 0.95;
            utterance.pitch = 0.85; // Slightly deeper for authority
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.warn('Neural speech synthesis failed, falling back.', err);
        }
    };

    const chatWithSystem = async (message) => {
        try {
            const context = {
                name: player?.name,
                level: player?.level,
                rank: player?.rank,
                health: player?.hp / player?.maxHp
            };
            const history = systemChat.messages
                .filter(m => m.content !== message) // Avoid sending current message in history
                .slice(-10);
            const data = await api.post('/gemini/chat', { message, context, history });
            return data.reply;
        } catch (err) {
            console.error('System Chat Error:', err);
            return "SYSTEM ERROR: NEURAL CONNECTION INTERRUPTED.";
        }
    };

    const playSound = (type) => {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        if (type === 'level_up') {
            // Arpeggio for Level Up
            const now = audioCtx.currentTime;
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(261.63, now); // C4
            oscillator.frequency.exponentialRampToValueAtTime(329.63, now + 0.1); // E4
            oscillator.frequency.exponentialRampToValueAtTime(392.00, now + 0.2); // G4
            oscillator.frequency.exponentialRampToValueAtTime(523.25, now + 0.3); // C5

            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

            oscillator.start();
            oscillator.stop(now + 0.5);
        } else if (type === 'quest_complete') {
            // Double beep for Quest Complete
            const now = audioCtx.currentTime;
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, now); // A5
            oscillator.frequency.setValueAtTime(1108.73, now + 0.1); // C#6

            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

            oscillator.start();
            oscillator.stop(now + 0.3);
        } else if (type === 'battle_hit') {
            const now = audioCtx.currentTime;
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(150, now);
            oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.1);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            oscillator.start();
            oscillator.stop(now + 0.1);
        } else if (type === 'battle_miss') {
            const now = audioCtx.currentTime;
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(600, now);
            oscillator.frequency.exponentialRampToValueAtTime(300, now + 0.2);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            oscillator.start();
            oscillator.stop(now + 0.2);
        } else if (type === 'button_click') {
            const now = audioCtx.currentTime;
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(1200, now);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            oscillator.start();
            oscillator.stop(now + 0.05);
        }
    };

    // Persist player to localStorage whenever it changes
    useEffect(() => {
        if (player) {
            localStorage.setItem('soloLevelingPlayer', JSON.stringify(player));
        } else {
            localStorage.removeItem('soloLevelingPlayer');
        }
    }, [player]);

    // Load quests when player is restored from localStorage
    useEffect(() => {
        const loadQuests = async () => {
            if (player && quests.length === 0) {
                try {
                    const questsData = await api.get(`/quests/${player._id}`);
                    setQuests(questsData);
                } catch (err) {
                    console.error('Failed to load quests:', err);
                }
            }
        };
        loadQuests();
    }, [player]);

    useEffect(() => {
        // Simple Voice Command Listener
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.lang = 'en-US';

            recognition.onresult = (event) => {
                const last = event.results.length - 1;
                const command = event.results[last][0].transcript.trim().toLowerCase();
                console.log('Voice Command:', command);

                if (command.includes('system status')) {
                    speak('Opening status window.');
                    // Visual feedback could be added here
                } else if (command.includes('system scan')) {
                    speak('Scanning for daily quests.');
                }
            };

            recognition.start();
            setIsListening(true);

            return () => recognition.stop();
        }
    }, []);

    // --- ACTIONS ---

    const addNotification = (message, type = 'system') => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message, type }]);

        // Voice feedback for important events
        if (type === 'levelup') speak('Level up!');
        if (type === 'danger') speak('Warning! Health critical.');

        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 3000);
    };

    const closeLevelUp = () => setShowLevelUp(false);

    const login = async (name, password) => {
        setLoading(true);
        try {
            const playerData = await api.post('/auth/login', { name, password });
            setPlayer(playerData);

            const questsData = await api.get(`/quests/${playerData._id}`);
            setQuests(questsData);

            addNotification(`Welcome back, Hunter ${playerData.name}`);
            saySystem(`Welcome back, Hunter ${playerData.name}. Synchronizing HUNTER data... complete.`);
        } catch (err) {
            console.error(err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const sendVerificationCode = async (email) => {
        try {
            await api.post('/auth/send-verification', { email });
            addNotification('Verification code sent');
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const verifyEmailCode = async (email, code) => {
        try {
            const response = await api.post('/auth/verify-email', { email, code });
            addNotification('Email verified');
            return response.verificationToken;
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const register = async (email, name, password, verificationToken) => {
        setLoading(true);
        try {
            const playerData = await api.post('/auth/register', {
                email,
                name,
                password,
                verificationToken
            });
            setPlayer(playerData);
            setQuests([]);
            addNotification(`Welcome, Hunter ${playerData.name}`);
            saySystem(`Awakening sequence initiated. Welcome to the System, Hunter ${playerData.name}.`);
        } catch (err) {
            console.error(err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updatePlayer = async (updates) => {
        if (!player) return;
        try {
            const updated = await api.put(`/player/${player._id}`, updates);
            setPlayer(updated);
            return updated;
        } catch (err) {
            console.error(err);
            throw err; // Rethrow to let components handle it
        }
    };

    // Refresh player data from server (use this instead of updatePlayer({}))
    const refreshPlayer = async () => {
        if (!player) return null;
        try {
            const fresh = await api.get(`/player/${player._id}`);
            setPlayer(fresh);
            return fresh;
        } catch (err) {
            console.error('Failed to refresh player:', err);
            return player;
        }
    };

    const updatePlayerState = (updates) => {
        setPlayer(prev => ({ ...prev, ...updates }));
    };

    const levelUp = async (currentXp, currentLevel) => {
        const TITLES = [
            "The One Who Found a Way",
            "Determined Runner",
            "System Reconstructor",
            "E-Rank Survivor",
            "Health Enthusiast",
            "Logic Master"
        ];
        const randomTitle = TITLES[Math.floor(Math.random() * TITLES.length)];

        const nextLevel = currentLevel + 1;
        const newMaxHp = 100 + (nextLevel * 10);
        const newMaxMp = 10 + (nextLevel * 2);

        const updates = {
            level: nextLevel,
            xp: currentXp,
            xpToNextLevel: nextLevel * 100,
            hp: newMaxHp,
            maxHp: newMaxHp,
            maxMp: newMaxMp,
            mp: newMaxMp,
            statPoints: (player.statPoints || 0) + 5,
            rank: nextLevel > 10 ? 'C' : nextLevel > 5 ? 'D' : 'E'
        };

        if (nextLevel % 3 === 0) {
            updates.title = randomTitle;
            saySystem(`NEW TITLE EARNED: [${randomTitle}]`);
        }

        setPlayer(prev => ({ ...prev, ...updates }));
        setShowLevelUp(true);
        playSound('level_up');
        addNotification(`LEVEL UP! You are now level ${nextLevel}`, 'levelup');
        saySystem(`LEVEL UP! You have attained level ${nextLevel}. Rank ${updates.rank} stabilization complete.`);

        await updatePlayer(updates);
    };

    const gainXp = async (amount) => {
        if (!player) return;
        let newXp = player.xp + amount;
        let currentLevel = player.level;
        let requiredXp = player.xpToNextLevel;

        if (newXp >= requiredXp) {
            const remainingXp = newXp - requiredXp;
            await levelUp(remainingXp, currentLevel);
        } else {
            setPlayer(prev => ({ ...prev, xp: newXp }));
            await updatePlayer({ xp: newXp });
        }
    };

    const addQuest = async (title, difficulty = 'E', date = null) => {
        if (!player) return;
        const xpReward = difficulty === 'E' ? 10 : difficulty === 'D' ? 20 : 50;

        try {
            const newQuest = await api.post('/quests', {
                playerId: player._id,
                title,
                difficulty,
                xpReward,
                isDaily: true,
                dueDate: date
            });
            setQuests(prev => [...prev, newQuest]);
            speak('New quest assigned.');
        } catch (err) {
            console.error(err);
            addNotification('Failed to add quest', 'danger');
        }
    };

    const completeQuest = async (id) => {
        const quest = quests.find(q => q._id === id);
        if (!quest || quest.completed) return;

        // Optimistic UI update
        setQuests(prev => prev.map(q => q._id === id ? { ...q, completed: true } : q));
        playSound('quest_complete');
        addNotification(`Quest Completed: ${quest.title} (+${quest.xpReward} XP)`);
        speak('Quest complete.');

        try {
            await api.put(`/quests/${id}`, { completed: true });
            await gainXp(quest.xpReward);
        } catch (err) {
            console.error(err);
            // Revert on failure
            setQuests(prev => prev.map(q => q._id === id ? { ...q, completed: false } : q));
            addNotification('Sync Error', 'danger');
        }
    };

    const failQuest = async (id) => {
        const quest = quests.find(q => q._id === id);
        if (!quest || quest.failed || quest.completed) return;

        setQuests(prev => prev.map(q => q._id === id ? { ...q, failed: true } : q));
        const damage = 20;

        // Take Damage Logic
        const newHp = Math.max(0, player.hp - damage);
        setPlayer(prev => ({ ...prev, hp: newHp }));
        if (newHp === 0) addNotification('CRITICAL HEALTH!', 'danger');
        else addNotification(`Took ${damage} damage!`, 'danger');

        try {
            await api.put(`/quests/${id}`, { failed: true });
            await updatePlayer({ hp: newHp });
        } catch (err) {
            console.error(err);
        }
    };

    const removeQuest = async (id) => {
        setQuests(prev => prev.filter(q => q._id !== id));
        try {
            await api.delete(`/quests/${id}`);
        } catch (err) {
            console.error(err);
            addNotification('Failed to remove quest', 'danger');
        }
    };

    const clearAllQuests = async () => {
        if (!player) return;
        setQuests([]);
        try {
            await api.delete(`/quests/all/${player._id}`);
            addNotification('All quests cleared');
            speak('All quests neutralized.');
        } catch (err) {
            console.error(err);
            addNotification('Failed to clear quests', 'danger');
        }
    };

    const allocateStat = async (statName) => {
        if (!player || player.statPoints <= 0) return;

        const updates = {
            [statName]: (player[statName] || 10) + 1,
            statPoints: player.statPoints - 1
        };

        // Optimistic update
        setPlayer(prev => ({ ...prev, ...updates }));

        try {
            await updatePlayer(updates);
            speak(`${statName.toUpperCase()} increased.`);
        } catch (err) {
            console.error(err);
        }
    };

    // --- SOCIAL & BATTLE ACTIONS ---
    const searchPlayers = async (name) => {
        try {
            return await api.get(`/social/search/${name}`);
        } catch (err) {
            console.error(err);
            return [];
        }
    };

    const getFriends = async () => {
        if (!player) return [];
        try {
            return await api.get(`/social/friends/${player._id}`);
        } catch (err) {
            console.error(err);
            return [];
        }
    };

    const getFriendRequests = async () => {
        if (!player) return [];
        try {
            return await api.get(`/social/requests/${player._id}`);
        } catch (err) {
            return [];
        }
    };

    const sendFriendRequest = async (recipientId) => {
        try {
            const res = await api.post('/social/request', { requesterId: player._id, recipientId });
            addNotification(res.message || "Request Sent");
            saySystem("Friend request transmitted.");
            return true;
        } catch (err) {
            addNotification(err.message, 'danger');
            return false;
        }
    };

    const acceptFriendRequest = async (friendshipId, requesterName) => {
        try {
            await api.post('/social/accept', { friendshipId });
            addNotification(`You are now friends with ${requesterName}`);
            saySystem(`Social connection established with Hunter ${requesterName}.`);
            return true;
        } catch (err) {
            addNotification("Failed to accept", 'danger');
            return false;
        }
    };

    const startBattle = async (targetId, type, bossId = null) => {
        try {
            const data = await api.post('/battle/start', {
                challengerId: player._id,
                targetId,
                type,
                bossId
            });
            // Refresh player stats (hp, gold, xp, shadows) after battle
            await refreshPlayer();
            return data;
        } catch (err) {
            addNotification(err.message, 'danger');
            throw err;
        }
    };

    const sendBattleRequest = async (targetId) => {
        try {
            const res = await api.post('/battle/request', { challengerId: player._id, targetId });
            addNotification(res.message);
            saySystem("Challenge transmitted.");
            return true;
        } catch (err) {
            addNotification(err.message, 'danger');
            return false;
        }
    };

    const getBattleRequests = async () => {
        if (!player) return [];
        return await api.get(`/battle/requests/${player._id}`);
    };

    const acceptBattleRequest = async (requestId) => {
        try {
            const res = await api.post('/battle/accept', { requestId });
            addNotification(res.message);
            // Immediately start battle upon acceptance
            // The server route returns challengerId and targetId
            return await startBattle(res.challengerId, 'PVP'); // Note: In this flow, the Accepter becomes the "Initiator" of the API call, effectively flipping roles or just resolving. 
            // Actually, startBattle takes challengerId from context usually? NO, startBattle takes challengerId from body.
            // Wait, my startBattle uses `player._id` as challengerId. 
            // If I Accept, I am `player._id`. The original challenger is `targetId` for the API?
            // Let's adjust startBattle to allow specifying challenger? 
            // Re-reading startBattle:
            // const data = await api.post('/battle/start', { challengerId: player._id, targetId ... });
            // This forces ME to be challenger.
            // If the original challenger was A, and I (B) accept.
            // If I call startBattle(A), I become challenger. A becomes target.
            // This is effectively fine for the result (Battle is calculated).
        } catch (err) {
            addNotification(err.message, 'danger');
            throw err;
        }
    };

    const declineBattleRequest = async (requestId) => {
        try {
            await api.post('/battle/decline', { requestId });
            addNotification("Challenge Declined");
            return true;
        } catch (err) {
            return false;
        }
    };

    const getActiveBattles = async () => {
        if (!player) return [];
        try {
            return await api.get(`/battle/active-battles/${player._id}`);
        } catch (err) {
            console.error(err);
            return [];
        }
    };

    const clearBattleRequest = async (requestId) => {
        try {
            await api.post('/battle/clear-request', { requestId });
            return true;
        } catch (err) {
            console.error(err);
            return false;
        }
    };

    const getOpponents = async () => {
        if (!player) return [];
        return await api.get(`/battle/opponents/${player._id}`);
    };

    // --- SHOP ACTIONS ---
    const getShopItems = async () => await api.get('/shop/items');

    const buyItem = async (itemId) => {
        try {
            const res = await api.post('/shop/buy', { playerId: player._id, itemId });
            setPlayer(res.player);
            addNotification(res.message);
            playSound('level_up'); // reuse sound for buy
            return true;
        } catch (err) {
            addNotification(err.message, 'danger');
            return false;
        }
    };

    // --- GUILD ACTIONS ---
    const createGuild = async (name, description) => {
        try {
            const guild = await api.post('/guild/create', { playerId: player._id, name, description });
            // Refresh player to get updated guildId
            await refreshPlayer();
            addNotification(`Guild ${name} created!`);
            return guild;
        } catch (err) {
            addNotification(err.message, 'danger');
            throw err;
        }
    };

    const joinGuild = async (guildId) => {
        try {
            const res = await api.post('/guild/join', { playerId: player._id, guildId });
            await refreshPlayer();
            addNotification(res.message);
            return true;
        } catch (err) {
            addNotification(err.message, 'danger');
            return false;
        }
    };

    const getGuild = async (guildId) => await api.get(`/guild/${guildId}`);
    const getGuilds = async () => await api.get('/guild');

    // --- DUNGEON ACTIONS ---
    const useDungeonKey = async () => {
        try {
            return await api.post('/dungeon/use-key', { playerId: player._id });
        } catch (err) {
            addNotification(err.message, 'danger');
            throw err;
        }
    };

    const completeDungeon = async (taskId) => {
        try {
            const res = await api.post('/dungeon/complete', { playerId: player._id, taskId });
            // Full refresh to accurately get gold, xp, and inventory updates
            await refreshPlayer();

            addNotification(`Dungeon Cleared! +${res.rewards.gold} Gold, +${res.rewards.xp} XP`);
            if (res.rewards.item) addNotification(`Found Item: ${res.rewards.item.name}!`, 'levelup');
            playSound('quest_complete');
            return res;
        } catch (err) {
            addNotification(err.message, 'danger');
            throw err;
        }
    };

    const logout = () => {
        setPlayer(null);
        setQuests([]);
        localStorage.removeItem('soloLevelingPlayer');
        addNotification('Logged out successfully');
    };

    return (
        <GameContext.Provider value={{
            player,
            quests,
            notifications,
            showLevelUp,
            closeLevelUp,
            login,
            register,
            logout,
            loading,
            refreshPlayer,
            sendVerificationCode,
            verifyEmailCode,
            addQuest,
            completeQuest,
            failQuest,
            removeQuest,
            clearAllQuests,
            allocateStat,
            updatePlayerState,
            isListening,
            systemChat,
            saySystem,
            chatWithSystem,
            toggleSystemChat,
            playSound,
            api,
            // Social
            searchPlayers,
            getFriends,
            getFriendRequests,
            sendFriendRequest,
            acceptFriendRequest,
            startBattle,
            getOpponents,
            sendBattleRequest,
            getBattleRequests,
            acceptBattleRequest,
            declineBattleRequest,
            getActiveBattles,
            clearBattleRequest,
            // Shop
            getShopItems,
            buyItem,
            // Guild
            createGuild,
            joinGuild,
            getGuild,
            getGuilds,
            // Dungeon
            useDungeonKey,
            completeDungeon,
            // Messaging
            getMessages: async (friendId) => {
                if (!player) return [];
                return await api.get(`/message/conversation/${player._id}/${friendId}`);
            },
            sendMessage: async (recipientId, content) => {
                if (!player) return;
                return await api.post('/message/send', {
                    senderId: player._id,
                    recipientId,
                    content
                });
            },
            markMessagesRead: async (senderId) => {
                if (!player) return;
                return await api.post('/message/read-all', {
                    senderId,
                    recipientId: player._id
                });
            },
            getUnreadCounts: async () => {
                if (!player) return [];
                return await api.get(`/message/unread/${player._id}`);
            },
            // Visuals
            visualEffect,
            triggerVisualEffect,
            // Date Sync
            selectedDate,
            setSelectedDate
        }}>
            {children}
            {/* Global Visual Effects Layer */}
            {visualEffect === 'shake' && <div className="fixed inset-0 pointer-events-none z-[100] animate-shake bg-red-500/10" />}
            {visualEffect === 'flash' && <div className="fixed inset-0 pointer-events-none z-[100] animate-fade-in bg-white/30" />}
            {visualEffect === 'levelup' && <div className="fixed inset-0 pointer-events-none z-[100] animate-pulse bg-solo-primary/20" />}
        </GameContext.Provider>
    );
};
