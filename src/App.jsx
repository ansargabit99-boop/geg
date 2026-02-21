import { GameProvider, useGame } from './context/GameContext'
import { useState, useEffect } from 'react';
import StatusWindow from './components/StatusWindow';
import QuestLog from './components/QuestLog';
import CalendarView from './components/CalendarView';
import NutritionPanel from './components/NutritionPanel';
import SocialPanel from './components/SocialPanel';
import BattleArena from './components/BattleArena';
import LevelUpModal from './components/LevelUpModal';
import SystemTalker from './components/SystemTalker';
import StatTestModal from './components/StatTestModal';
import GuildHall from './components/GuildHall';
import ShadowArmy from './components/ShadowArmy';
import DungeonGate from './components/DungeonGate';
import ShopModal from './components/ShopModal';
import EnglishTestSystem from './components/EnglishTestSystem';
import SettingsModal from './components/SettingsModal';
import { Home, Swords, Shield, Ghost, DoorOpen, ShoppingBag, Settings, Star, Bot } from 'lucide-react';

function GameUI() {
  const { player, notifications, loading, logout, saySystem, toggleSystemChat } = useGame();
  const [showTest, setShowTest] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('quests');
  const [quote, setQuote] = useState("ARISE. BECOME STRONGER.");

  useEffect(() => {
    // Show test for new players who haven't calculated IQ yet
    if (player && player.iq === 100 && !localStorage.getItem('hunter_tested')) {
      setShowTest(true);
      localStorage.setItem('hunter_tested', 'true');
    }

    // Theme Initialization
    if (player?.settings?.theme === 'light') {
      document.documentElement.classList.add('light-mode');
    }

    // Fetch Motivational Quote
    const fetchQuote = async () => {
      try {
        const res = await fetch('/api/gemini/quote');
        const data = await res.json();
        if (data.quote) setQuote(data.quote);
      } catch (err) { console.error("Quote fetch failed"); }
    };
    fetchQuote();

    const handleOpenTest = () => setShowTest(true);
    window.addEventListener('open-test', handleOpenTest);

    // Initial System Voice
    saySystem("SYSTEM ONLINE. WELCOME HUNTER.");

    // Voice Command Listener for Navigation
    const handleVoiceNav = (e) => {
      const cmd = e.detail?.command?.toLowerCase() || '';
      if (cmd.includes('open shop')) setShowShop(true);
      if (cmd.includes('close shop')) setShowShop(false);
      if (cmd.includes('battle') || cmd.includes('arena')) setActiveTab('battle');
      if (cmd.includes('guild')) setActiveTab('guild');
      if (cmd.includes('dungeon')) setActiveTab('dungeon');
      if (cmd.includes('army') || cmd.includes('shadows')) setActiveTab('army');
      if (cmd.includes('home') || cmd.includes('quests')) setActiveTab('quests');
    };
    window.addEventListener('voice-command', handleVoiceNav);

    return () => {
      window.removeEventListener('open-test', handleOpenTest);
      window.removeEventListener('voice-command', handleVoiceNav);
    };
  }, [player]);

  if (!player) {
    return <LoginScreen />;
  }

  const NavButton = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex flex-col items-center justify-center p-2 rounded transition-all w-full
            ${activeTab === id ? 'bg-solo-primary/20 text-solo-primary border border-solo-primary/50' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
    >
      <Icon size={20} className="mb-1" />
      <span className="text-[10px] tracking-widest">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-solo-bg text-white font-orbitron selection:bg-solo-primary selection:text-black pb-20 md:pb-0">
      <div className="container mx-auto p-4 relative z-10">
        <header className="flex flex-col sm:flex-row justify-between items-center mb-6 border-b border-solo-primary/30 pb-4 gap-4 text-center sm:text-left">
          <h1 className="text-3xl font-bold text-solo-primary drop-shadow-[0_0_10px_rgba(0,234,255,0.5)] flex items-center gap-2">
            SYSTEM <span className="text-xs text-gray-500 bg-black/40 px-2 py-1 rounded border border-gray-800">V2.0</span>
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-gray-500 hover:text-solo-primary transition-all rounded-full hover:bg-solo-primary/5"
              title="SYSTEM SETTINGS"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={toggleSystemChat}
              className="p-2 text-solo-primary hover:text-white transition-all rounded-full hover:bg-solo-primary/10 animate-pulse"
              title="COMMUNICATE WITH SYSTEM"
            >
              <Bot size={22} />
            </button>
            <button
              onClick={() => setShowShop(true)}
              className="flex items-center gap-2 px-3 py-1 bg-yellow-900/20 text-yellow-400 border border-yellow-600/50 rounded hover:bg-yellow-900/40 transition-all text-xs font-bold"
            >
              <ShoppingBag size={14} /> SHOP
            </button>
            <div className="text-right ml-2 border-l border-gray-800 pl-4">
              <h2 className="text-sm font-bold tracking-widest text-white uppercase">{player.name}</h2>
              <p className="text-[10px] text-solo-primary font-mono tracking-[0.3em] uppercase">{player.title || "Elite Hunter"}</p>
            </div>
            <button
              onClick={logout}
              className="px-3 py-1 text-[10px] border border-red-500/50 text-red-400 hover:bg-red-500/20 hover:border-red-500 transition-all rounded ml-2"
            >
              Logout
            </button>
          </div>
        </header>

        {/* System Message Banner */}
        <div className="mb-8 p-4 bg-solo-primary/5 border border-solo-primary/10 rounded-lg flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-solo-primary/5 to-transparent animate-pulse" />
          <Star size={24} className="text-solo-primary animate-spin-slow opacity-50" />
          <div className="relative z-10 flex-1">
            <div className="text-[9px] text-solo-primary/60 tracking-[0.5em] mb-1">SYSTEM MOTIVATION</div>
            <p className="text-sm font-cinzel italic text-white tracking-wider">"{quote}"</p>
          </div>
          <div className="h-full w-1 bg-solo-primary absolute right-0" />
        </div>

        {/* Notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
          {notifications.map(n => (
            <div key={n.id} className={`p-4 rounded border ${n.type === 'danger' ? 'bg-red-900/90 border-red-500 text-red-100' : 'bg-solo-bg/90 border-solo-primary text-solo-primary'} shadow-[0_0_15px_rgba(0,0,0,0.5)] animate-bounce-in`}>
              {n.message}
            </div>
          ))}
        </div>

        <div className={`grid grid-cols-1 lg:grid-cols-4 gap-6 transition-all duration-500 ${loading ? 'opacity-50 blur-sm' : 'opacity-100'}`}>

          {/* Left Column: Status (Sticky on Large Screens) */}
          <div className="space-y-6 lg:col-span-1">
            <StatusWindow />

            {/* Desktop Navigation */}
            <div className="hidden lg:flex flex-col gap-2 bg-black/40 p-2 rounded border border-gray-800">
              <NavButton id="quests" icon={Home} label="HOME" />
              <NavButton id="battle" icon={Swords} label="ARENA" />
              <NavButton id="guild" icon={Shield} label="GUILD" />
              <NavButton id="dungeon" icon={DoorOpen} label="DUNGEON" />
              <NavButton id="army" icon={Ghost} label="ARMY" />
            </div>

            <SocialPanel />
          </div>

          {/* Middle Column: Dynamic Content */}
          <div className="space-y-6 lg:col-span-2 min-h-[500px]">
            {activeTab === 'quests' && (
              <div className="space-y-6 animate-fade-in">
                <CalendarView />
                <QuestLog />
              </div>
            )}

            {activeTab === 'battle' && <div className="animate-fade-in"><BattleArena /></div>}
            {activeTab === 'guild' && <div className="animate-fade-in"><GuildHall /></div>}
            {activeTab === 'dungeon' && <div className="animate-fade-in"><DungeonGate /></div>}
            {activeTab === 'army' && <div className="animate-fade-in"><ShadowArmy /></div>}
          </div>

          {/* Right Column: Nutrition / Extras */}
          <div className="space-y-6 lg:col-span-1">
            <NutritionPanel />
            <EnglishTestSystem />
          </div>

        </div>

        <LevelUpModal />
        <SystemTalker />
        <StatTestModal isOpen={showTest} onClose={() => setShowTest(false)} />
        <ShopModal isOpen={showShop} onClose={() => setShowShop(false)} />
        <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

        {/* Mobile Navigation Bar (Bottom) */}
        <div className="fixed bottom-0 left-0 right-0 bg-black/90 border-t border-solo-primary/30 p-2 flex justify-around lg:hidden z-40 backdrop-blur-md">
          <NavButton id="quests" icon={Home} label="HOME" />
          <NavButton id="battle" icon={Swords} label="ARENA" />
          <NavButton id="guild" icon={Shield} label="GUILD" />
          <NavButton id="dungeon" icon={DoorOpen} label="GATES" />
          <NavButton id="army" icon={Ghost} label="ARMY" />
        </div>

      </div>

      {/* Advanced Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Animated Grid */}
        <div className="absolute inset-0 opacity-10 animate-grid-drift"
          style={{
            backgroundImage: 'linear-gradient(rgba(0, 234, 255, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 234, 255, 0.2) 1px, transparent 1px)',
            backgroundSize: '80px 80px'
          }}>
        </div>

        {/* Dynamic Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-solo-primary/5 blur-[120px] rounded-full animate-float-slow" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-blue-500/5 blur-[100px] rounded-full animate-float-delayed" />

        {/* Floating Particles */}
        <div className="absolute inset-0 solo-noise opacity-[0.03] pointer-events-none" />
      </div>
    </div>
  )
}

import LoginScreen from './components/LoginScreen';

function App() {
  return (
    <GameProvider>
      <GameUI />
    </GameProvider>
  )
}

export default App
