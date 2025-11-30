import React from 'react';
import { ViewMode } from '../types';
import { LayoutDashboard, Shield, BarChart3, Settings, LogOut, Video } from 'lucide-react';

interface LayoutProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onViewChange, children }) => {
  const navItems = [
    { id: 'DASHBOARD', label: 'Monitor', icon: LayoutDashboard },
    { id: 'EVENTS', label: 'Events', icon: Shield },
    { id: 'ANALYTICS', label: 'Analytics', icon: BarChart3 },
    { id: 'SETTINGS', label: 'Configuration', icon: Settings },
  ] as const;

  return (
    <div className="flex h-screen w-full bg-gray-950 text-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col flex-shrink-0">
        <div className="p-6 flex items-center space-x-3 border-b border-gray-800">
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/50">
            <Video className="text-primary" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">Sentinel<span className="text-primary">Edge</span></h1>
            <p className="text-[10px] text-gray-400 font-mono tracking-wider">V1.0.4 POC</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewMode)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                currentView === item.id 
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/5' 
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <item.icon size={20} className={currentView === item.id ? 'text-primary' : 'text-gray-500 group-hover:text-white'} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
           <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
             <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-mono text-gray-300">SYSTEM ONLINE</span>
             </div>
             <div className="flex justify-between text-[10px] text-gray-500 font-mono">
               <span>CPU: 12%</span>
               <span>MEM: 2.4GB</span>
             </div>
             <div className="w-full bg-gray-700 h-1 mt-1 rounded-full overflow-hidden">
               <div className="bg-green-500 h-full w-[12%]"></div>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 bg-gray-900/50 backdrop-blur-md border-b border-gray-800 flex items-center justify-between px-6 z-10">
          <h2 className="text-lg font-medium text-white">
            {navItems.find(n => n.id === currentView)?.label}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="px-3 py-1 bg-gray-800 rounded-full text-xs text-gray-400 border border-gray-700 flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              Edge Node: JETSON-01
            </span>
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-xs font-bold text-gray-300 border border-gray-600">
              AD
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-5">
           {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
