import React, { useState } from 'react';
import Layout from './components/Layout';
import CameraFeed from './components/CameraFeed';
import EventLog from './components/EventLog';
import Analytics from './components/Analytics';
import { Camera, CameraStatus, SecurityEvent, ViewMode, EventSeverity, SystemConfig } from './types';
import { Plus, Save, Check, Loader2 } from 'lucide-react';

const INITIAL_EVENTS: SecurityEvent[] = [
  {
    id: 'evt-init-1',
    cameraId: 'CAM-03',
    timestamp: Date.now() - 1000 * 60 * 12, // 12 mins ago
    type: 'Fire Hazard',
    description: 'Smoke detected in Warehouse B sector 4.',
    severity: EventSeverity.CRITICAL,
    confidence: 0.98,
    snapshotUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=400&auto=format&fit=crop'
  },
  {
    id: 'evt-init-2',
    cameraId: 'CAM-02',
    timestamp: Date.now() - 1000 * 60 * 45, // 45 mins ago
    type: 'Loitering',
    description: 'Person standing in no-waiting zone for >5 mins.',
    severity: EventSeverity.WARNING,
    confidence: 0.85,
    snapshotUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?q=80&w=400&auto=format&fit=crop'
  },
  {
    id: 'evt-init-3',
    cameraId: 'CAM-04',
    timestamp: Date.now() - 1000 * 60 * 120, // 2 hours ago
    type: 'System Alert',
    description: 'Camera signal intermittent / Tamper detected.',
    severity: EventSeverity.CRITICAL,
    confidence: 0.99,
    snapshotUrl: undefined
  },
  {
    id: 'evt-init-4',
    cameraId: 'CAM-02',
    timestamp: Date.now() - 1000 * 60 * 180, 
    type: 'Vehicle',
    description: 'Unauthorized vehicle in delivery bay.',
    severity: EventSeverity.INFO,
    confidence: 0.92,
    snapshotUrl: 'https://images.unsplash.com/photo-1551522435-a13afa10f103?q=80&w=400&auto=format&fit=crop'
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>('DASHBOARD');
  const [filter, setFilter] = useState<'ALL' | 'THREATS'>('ALL');
  const [cameras, setCameras] = useState<Camera[]>([
    { id: 'CAM-01', name: 'Main Entrance', type: 'WEBCAM', location: 'Lobby', status: CameraStatus.ONLINE },
    { id: 'CAM-02', name: 'Parking Lot A', type: 'RTSP_SIMULATION', location: 'Exterior', status: CameraStatus.ONLINE },
    { id: 'CAM-03', name: 'Warehouse B', type: 'RTSP_SIMULATION', location: 'Storage', status: CameraStatus.ONLINE },
    { id: 'CAM-04', name: 'Server Room', type: 'RTSP_SIMULATION', location: 'Secure Zone', status: CameraStatus.MAINTENANCE },
  ]);
  const [events, setEvents] = useState<SecurityEvent[]>(INITIAL_EVENTS);
  
  // Settings State
  const [config, setConfig] = useState<SystemConfig>({
    nodeName: 'JETSON-01',
    sensitivity: 65,
    offlineMode: true,
    notificationEmail: 'admin@sentinel.local'
  });
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SAVED'>('IDLE');

  // Sound effect for critical alerts
  const playAlertSound = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); // Simple beep
    audio.volume = 0.3;
    audio.play().catch(e => console.log("Audio play blocked", e));
  };

  const handleEventDetected = (newEvent: SecurityEvent) => {
    setEvents(prev => {
      // Prevent duplicate events within 5 seconds for same type/camera
      const isRecent = prev.some(e => 
        e.cameraId === newEvent.cameraId && 
        e.type === newEvent.type && 
        (newEvent.timestamp - e.timestamp < 5000)
      );
      if (isRecent) return prev;
      
      if (newEvent.severity === 'CRITICAL') {
        playAlertSound();
      }

      return [...prev, newEvent];
    });
  };

  const handleAddCamera = () => {
    // Switch to ALL view so the user actually sees the new camera they just added
    setFilter('ALL');
    
    const newId = `CAM-${(cameras.length + 1).toString().padStart(2, '0')}`;
    const newCamera: Camera = {
      id: newId,
      name: `Camera ${newId}`,
      type: 'RTSP_SIMULATION',
      location: 'New Zone',
      status: CameraStatus.ONLINE
    };
    setCameras(prev => [...prev, newCamera]);
  };

  const handleSaveConfig = () => {
    setSaveStatus('SAVING');
    // Simulate API delay
    setTimeout(() => {
      setSaveStatus('SAVED');
      setTimeout(() => setSaveStatus('IDLE'), 2000);
    }, 800);
  };

  // Render Dashboard View
  const renderDashboard = () => {
    // Identify cameras that have had events logged
    const activeThreatIds = new Set(events.map(e => e.cameraId));
    
    const visibleCameras = filter === 'ALL' 
      ? cameras 
      : cameras.filter(c => activeThreatIds.has(c.id));

    return (
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Camera Grid - Takes up most space */}
        <div className="col-span-12 lg:col-span-8 xl:col-span-9 flex flex-col gap-6">
          <div className="flex justify-between items-center">
             <div className="flex space-x-2">
               <button 
                 onClick={() => setFilter('ALL')}
                 className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                   filter === 'ALL' 
                     ? 'bg-primary text-gray-900 ring-2 ring-primary/50' 
                     : 'bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-700'
                 }`}
               >
                 ALL CAMERAS
               </button>
               <button 
                 onClick={() => setFilter('THREATS')}
                 className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                   filter === 'THREATS' 
                     ? 'bg-primary text-gray-900 ring-2 ring-primary/50' 
                     : 'bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-700'
                 }`}
               >
                 THREATS ONLY
               </button>
             </div>
             <button 
               onClick={handleAddCamera}
               className="flex items-center text-xs bg-gray-800 hover:bg-gray-700 text-primary border border-primary/30 px-3 py-1.5 rounded-md transition font-medium"
             >
               <Plus size={14} className="mr-1" /> ADD CAMERA
             </button>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-min">
            {visibleCameras.length > 0 ? (
              visibleCameras.map(camera => (
                <CameraFeed 
                  key={camera.id} 
                  camera={camera} 
                  onEventDetected={handleEventDetected}
                  isActive={currentView === 'DASHBOARD'}
                  sensitivity={config.sensitivity}
                />
              ))
            ) : (
              <div className="col-span-full h-64 flex flex-col items-center justify-center text-gray-500 border border-gray-800 rounded-lg bg-gray-900/50 border-dashed">
                <p>No cameras match the current filter.</p>
                {filter === 'THREATS' && (
                  <button 
                    onClick={() => setFilter('ALL')} 
                    className="text-primary text-xs mt-2 hover:underline"
                  >
                    Show all cameras
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
  
        {/* Side Panel for Dashboard - Event Stream */}
        <div className="col-span-12 lg:col-span-4 xl:col-span-3 h-full max-h-[calc(100vh-8rem)]">
          <EventLog events={events} />
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return renderDashboard();
      case 'ANALYTICS':
        return <Analytics events={events} />;
      case 'EVENTS':
        return (
          <div className="max-w-4xl mx-auto h-full overflow-hidden flex flex-col">
             <div className="flex-1 min-h-0">
               <EventLog events={events} />
             </div>
          </div>
        );
      case 'SETTINGS':
        return (
          <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-xl border border-gray-700">
            <div className="flex justify-between items-center mb-8">
               <h2 className="text-2xl font-bold text-white">System Configuration</h2>
               <button 
                  onClick={handleSaveConfig}
                  disabled={saveStatus !== 'IDLE'}
                  className={`flex items-center px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                    saveStatus === 'SAVED' 
                      ? 'bg-green-600 text-white' 
                      : saveStatus === 'SAVING'
                      ? 'bg-primary/70 text-gray-900 cursor-wait'
                      : 'bg-primary hover:bg-primary-dark text-gray-900 shadow-lg shadow-primary/20'
                  }`}
               >
                  {saveStatus === 'SAVING' && <Loader2 size={16} className="mr-2 animate-spin" />}
                  {saveStatus === 'SAVED' && <Check size={16} className="mr-2" />}
                  {saveStatus === 'IDLE' && <Save size={16} className="mr-2" />}
                  {saveStatus === 'SAVED' ? 'Saved' : saveStatus === 'SAVING' ? 'Saving...' : 'Save Changes'}
               </button>
            </div>
            
            <div className="space-y-8">
              {/* Node Identity */}
              <div className="space-y-4 pb-6 border-b border-gray-700">
                <h3 className="text-lg font-medium text-white flex items-center">
                   <div className="w-1 h-5 bg-primary mr-3 rounded-full"></div>
                   Identity & Network
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Edge Node Name</label>
                  <input 
                    type="text" 
                    value={config.nodeName} 
                    onChange={(e) => setConfig({...config, nodeName: e.target.value})}
                    className="w-full bg-gray-900 border border-gray-600 focus:border-primary focus:ring-1 focus:ring-primary rounded p-2.5 text-gray-100 outline-none transition" 
                  />
                  <p className="text-xs text-gray-500 mt-1">Unique identifier for this edge processing unit.</p>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Admin Email</label>
                  <input 
                    type="email" 
                    value={config.notificationEmail} 
                    onChange={(e) => setConfig({...config, notificationEmail: e.target.value})}
                    className="w-full bg-gray-900 border border-gray-600 focus:border-primary focus:ring-1 focus:ring-primary rounded p-2.5 text-gray-100 outline-none transition" 
                  />
                </div>
              </div>

              {/* AI Parameters */}
              <div className="space-y-4 pb-6 border-b border-gray-700">
                <h3 className="text-lg font-medium text-white flex items-center">
                   <div className="w-1 h-5 bg-blue-500 mr-3 rounded-full"></div>
                   AI Analysis
                </h3>
                <div>
                  <div className="flex justify-between mb-2">
                     <label className="block text-sm font-medium text-gray-400">Detection Sensitivity</label>
                     <span className="text-xs font-mono bg-gray-700 px-2 py-0.5 rounded text-gray-300">{config.sensitivity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0"
                    max="100"
                    value={config.sensitivity}
                    onChange={(e) => setConfig({...config, sensitivity: parseInt(e.target.value)})}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary" 
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>Low (Strict)</span>
                    <span>High (All Motion)</span>
                  </div>
                </div>
              </div>

              {/* Operation Mode */}
              <div className="space-y-4">
                 <h3 className="text-lg font-medium text-white flex items-center">
                   <div className="w-1 h-5 bg-purple-500 mr-3 rounded-full"></div>
                   Operation Mode
                </h3>
                <div 
                  className="flex items-center justify-between p-4 bg-gray-900 rounded border border-gray-700 cursor-pointer hover:bg-gray-900/80 transition"
                  onClick={() => setConfig({...config, offlineMode: !config.offlineMode})}
                >
                  <div>
                     <span className="text-white text-sm font-medium block">Offline Mode (Local Storage Only)</span>
                     <span className="text-xs text-gray-500">Do not upload video clips to cloud servers.</span>
                  </div>
                  
                  <div className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${config.offlineMode ? 'bg-primary' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-200 ${config.offlineMode ? 'left-7' : 'left-1'}`}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;