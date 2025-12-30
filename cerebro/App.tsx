
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TelemetryBar from './components/TelemetryBar';
import BrainStream from './components/BrainStream';
import ModelManager from './components/ModelManager';
import DriveSettings from './components/DriveSettings';
import ChatInterface from './components/ChatInterface';
import KnowledgeBase from './components/KnowledgeBase';
import { generateSystemStats, getInitialModels, generateMockEvent } from './services/systemService';
import { SystemStats, OllamaModel, LearningEvent, DriveConfig, AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  const [stats, setStats] = useState<SystemStats>(generateSystemStats());
  const [models, setModels] = useState<OllamaModel[]>(getInitialModels());
  const [events, setEvents] = useState<LearningEvent[]>([]);
  const [driveConfig, setDriveConfig] = useState<DriveConfig>({
    isConnected: false,
    lastSync: null,
    syncInterval: 15,
    mappedFolders: [
      { cloudPath: '/Research', localPath: '~/documents/research', status: 'synced' },
      { cloudPath: '/Datasets', localPath: '~/data/raw', status: 'pending' }
    ],
    isSimulated: true
  });

  // 1. System Stats Throttling (Visibility Aware)
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setStats(generateSystemStats());
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // 2. Brain Stream Throttling (View & Visibility Aware)
  useEffect(() => {
    const initialEvents = [
        generateMockEvent(true),
        generateMockEvent(true),
        generateMockEvent(true)
    ];
    setEvents(initialEvents);

    const interval = setInterval(() => {
      // Only burn cycles generating and rendering events if the user is actually looking at the dashboard
      if (document.visibilityState === 'visible' && currentView === AppView.DASHBOARD) {
        if (Math.random() > 0.3) { 
          setEvents(prev => [...prev, generateMockEvent(Math.random() > 0.5)].slice(-50));
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [currentView]); // Re-run when view changes to ensure logic respects current context

  const handleKillModel = (id: string) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, status: 'stopped' } : m));
  };

  const handleStartModel = (id: string) => {
    setModels(prev => prev.map(m => 
        m.id === id ? { ...m, status: 'running' } : { ...m, status: m.status === 'running' ? 'idle' : m.status }
    ));
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <BrainStream events={events} />;
      case AppView.MODELS:
        return <ModelManager models={models} onKillProcess={handleKillModel} onStartModel={handleStartModel} />;
      case AppView.DRIVE:
        return <DriveSettings config={driveConfig} onUpdateConfig={setDriveConfig} />;
      case AppView.CHAT:
        return <ChatInterface systemStats={stats} />;
      case AppView.KNOWLEDGE:
        return <KnowledgeBase />;
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-cerebro-bg text-cerebro-text font-sans selection:bg-purple-500 selection:text-white overflow-hidden">
      <TelemetryBar stats={stats} />
      
      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar currentView={currentView} setView={setCurrentView} />
        <main className="flex-1 overflow-y-auto relative custom-scrollbar bg-cerebro-bg">
           {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
