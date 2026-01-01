import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Database, 
  HardDrive, 
  Settings,
  Cloud,
  Zap
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: AppView.DASHBOARD, label: 'Brain Stream', icon: LayoutDashboard },
    { id: AppView.CHAT, label: 'Chat Interface', icon: MessageSquare },
    { id: AppView.KNOWLEDGE, label: 'Knowledge Base', icon: Database },
    { id: AppView.MODELS, label: 'Model Library', icon: HardDrive },
    { id: AppView.DRIVE, label: 'Drive Sync', icon: Cloud },
    { id: AppView.DIAGNOSTICS, label: 'Diagnostics', icon: Zap },
  ];

  return (
    <div className="w-64 h-screen bg-cerebro-bg border-r border-cerebro-border flex flex-col sticky top-0">
      <div className="p-6">
        <div className="text-xs text-cerebro-dim uppercase tracking-widest font-bold mb-4">Navigation</div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-cerebro-surface text-cerebro-accent border border-cerebro-border' 
                    : 'text-gray-400 hover:text-cerebro-text hover:bg-cerebro-surface/50'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-cerebro-accent' : 'text-gray-500'} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-cerebro-border">
        <button className="flex items-center gap-3 text-sm text-gray-500 hover:text-cerebro-text transition-colors">
          <Settings size={18} />
          System Config
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
