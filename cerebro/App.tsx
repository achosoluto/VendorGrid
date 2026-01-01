import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TelemetryBar from './components/TelemetryBar';
import BrainStream from './components/BrainStream';
import ModelManager from './components/ModelManager';
import DriveSettings from './components/DriveSettings';
import ChatInterface from './components/ChatInterface';
import KnowledgeBase from './components/KnowledgeBase';
import VerificationPanel from './components/VerificationPanel';
import { generateSystemStats, generateMockEvent, getRealGpuPower } from './services/systemService';
import { SystemStats, LearningEvent, DriveConfig, AppView } from './types';
import RagDiagnostics from './components/RagDiagnostics';
import { omniDriveService } from './services/omniDriveService';
import { RAGVerifier } from './verify-rag';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const [stats, setStats] = useState<SystemStats>(generateSystemStats());
  const [events, setEvents] = useState<LearningEvent[]>([]);
  const [driveConfig, setDriveConfig] = useState<DriveConfig>({
    isConnected: false,
    lastSync: null,
    syncInterval: 15,
    mappedFolders: [],
    isSimulated: false
  });

  // 1. Omni-Drive Initialization & Status Polling
  useEffect(() => {
    const initDrive = async () => {
      await omniDriveService.initialize();
      const substrates = await omniDriveService.getSubstrates();

      // If we have substrates, try to re-scan to trigger permission check if needed
      if (substrates.length > 0) {
        for (const substrate of substrates) {
          omniDriveService.scanSubstrate(substrate);
        }
      }
    };
    initDrive();

    const pollStatus = async () => {
      const isMounted = await omniDriveService.isDriveMounted();
      const count = await omniDriveService.getFileCount();

      setStats(prev => ({
        ...prev,
        driveStatus: isMounted ? 'Mounted' : 'Unmounted',
        fileCount: count
      }));
    };

    const interval = setInterval(pollStatus, 5000);
    pollStatus();
    return () => clearInterval(interval);
  }, []);

  // 2. System Stats Throttling (Visibility Aware)
  useEffect(() => {
    const updateStats = async () => {
      if (document.visibilityState !== 'visible') return;

      const realPower = await getRealGpuPower();

      setStats(prev => ({
        ...generateSystemStats({
          gpuPower: realPower ?? undefined,
          activeModel: prev.activeModel
        }),
        driveStatus: prev.driveStatus, // Preserve drive stats
        fileCount: prev.fileCount
      }));
    };

    const interval = setInterval(updateStats, 2000);
    updateStats();
    return () => clearInterval(interval);
  }, []);

  // 3. Brain Stream Throttling (View & Visibility Aware)
  useEffect(() => {
    const initialEvents = [
      generateMockEvent(true),
      generateMockEvent(true),
      generateMockEvent(true)
    ];
    setEvents(initialEvents);

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible' && currentView === AppView.DASHBOARD) {
        if (Math.random() > 0.3) {
          setEvents(prev => [...prev, generateMockEvent(Math.random() > 0.5)].slice(-50));
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [currentView]);

  const handleSelectModel = (name: string) => {
    setStats(prev => ({ ...prev, activeModel: name }));
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <BrainStream events={events} />;
      case AppView.MODELS:
        return <ModelManager
          activeModel={stats.activeModel}
          onSelectModel={handleSelectModel}
        />;
      case AppView.DRIVE:
        return <DriveSettings config={driveConfig} onUpdateConfig={setDriveConfig} />;
      case AppView.CHAT:
        return <ChatInterface systemStats={stats} />;
      case AppView.KNOWLEDGE:
        return <KnowledgeBase />;
      case AppView.DIAGNOSTICS:
        return <RagDiagnostics />;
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

      <VerificationPanel onRun={() => new RAGVerifier().runFullVerification()} />
    </div>
  );
};

export default App;
