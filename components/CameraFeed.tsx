import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, CameraStatus, AnalysisResult, EventSeverity, SecurityEvent } from '../types';
import { analyzeFrame } from '../services/geminiService';
import { AlertCircle, Activity, Camera as CameraIcon, Wifi, WifiOff } from 'lucide-react';

interface CameraFeedProps {
  camera: Camera;
  onEventDetected: (event: SecurityEvent) => void;
  isActive: boolean;
  sensitivity?: number;
}

const SIMULATION_SCENARIOS = [
  {
    objects: ['Unauthorized Person'],
    title: 'Intrusion Detected',
    description: 'Unauthorized person detected in secure zone.',
    threatLevel: 'HIGH',
    img: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?q=80&w=400&auto=format&fit=crop'
  },
   {
    objects: ['Fire', 'Smoke'],
    title: 'Fire Hazard',
    description: 'Potential fire or smoke signature detected.',
    threatLevel: 'HIGH',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=400&auto=format&fit=crop'
  },
  {
    objects: ['Package'],
    title: 'Suspicious Object',
    description: 'Unattended package identified in hallway.',
    threatLevel: 'MEDIUM',
    img: 'https://images.unsplash.com/photo-1554625206-a79679f18b32?q=80&w=400&auto=format&fit=crop'
  },
  {
    objects: ['Vehicle'],
    title: 'Unauthorized Parking',
    description: 'Vehicle detected in emergency lane.',
    threatLevel: 'MEDIUM',
    img: 'https://images.unsplash.com/photo-1551522435-a13afa10f103?q=80&w=400&auto=format&fit=crop'
  },
  {
    objects: ['Person', 'PPE Violation'],
    title: 'Safety Violation',
    description: 'Personnel detected without required helmet/vest.',
    threatLevel: 'MEDIUM',
    img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=400&auto=format&fit=crop'
  }
];

const CameraFeed: React.FC<CameraFeedProps> = ({ camera, onEventDetected, isActive, sensitivity = 50 }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize Camera Stream
  useEffect(() => {
    const startStream = async () => {
      if (camera.type === 'WEBCAM') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: { ideal: 1280 }, height: { ideal: 720 } } 
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setIsStreaming(true);
            setError(null);
          }
        } catch (err) {
          console.error("Error accessing webcam:", err);
          setError("Camera access denied or unavailable.");
        }
      } else {
        // Simulation mode for RTSP (Static Placeholder for demo)
        setIsStreaming(true);
      }
    };

    if (isActive) {
      startStream();
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [camera.type, isActive]);

  // AI Analysis Loop
  const captureAndAnalyze = useCallback(async () => {
    if (analyzing || !isStreaming) return;

    setAnalyzing(true);
    try {
      let result: AnalysisResult;
      let snapshot: string | undefined;

      if (camera.type === 'WEBCAM') {
        if (!videoRef.current || !canvasRef.current) {
          setAnalyzing(false); 
          return;
        }

        const context = canvasRef.current.getContext('2d');
        if (!context) {
          setAnalyzing(false);
          return;
        }

        // Draw video frame to canvas
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        snapshot = canvasRef.current.toDataURL('image/jpeg', 0.7);

        // Actual API call for Webcam
        result = await analyzeFrame(snapshot);
      } else {
        // --- RTSP SIMULATION LOGIC ---
        // Simulate network delay for "Edge" feel
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Dynamic threat probability based on sensitivity setting
        // Base probability is low (5%) + up to 25% more based on sensitivity slider (0-100)
        const baseProb = 0.05;
        const sensitivityFactor = (sensitivity / 100) * 0.25;
        const threatThreshold = baseProb + sensitivityFactor;
        
        const isThreat = Math.random() < threatThreshold; 
        
        let scenario = SIMULATION_SCENARIOS[0];
        if (isThreat) {
           // Pick a random threat scenario
           scenario = SIMULATION_SCENARIOS[Math.floor(Math.random() * SIMULATION_SCENARIOS.length)];
        }

        result = {
          detectedObjects: isThreat ? scenario.objects : ['Static Background'],
          threatLevel: (isThreat ? scenario.threatLevel : 'LOW') as 'LOW'|'MEDIUM'|'HIGH',
          isThreat: isThreat,
          eventTitle: isThreat ? scenario.title : undefined,
          description: isThreat ? scenario.description : 'No significant activity detected.'
        };
        
        // Use scenario snapshot if threat, otherwise undefined (placeholder logic in UI handles undefined)
        if (isThreat) {
           snapshot = scenario.img;
        }
      }

      setLastAnalysis(result);

      if (result.isThreat) {
        onEventDetected({
          id: crypto.randomUUID(),
          cameraId: camera.id,
          timestamp: Date.now(),
          type: result.eventTitle || 'Security Alert',
          description: result.description,
          severity: result.threatLevel === 'HIGH' ? EventSeverity.CRITICAL : EventSeverity.WARNING,
          confidence: 0.95, // Simulated confidence
          snapshotUrl: snapshot
        });
      }

    } catch (err) {
      console.error("Analysis failed", err);
    } finally {
      setAnalyzing(false);
    }
  }, [analyzing, isStreaming, camera.id, camera.type, onEventDetected, sensitivity]);

  // Set up polling interval for analysis (every 4 seconds to balance API usage)
  useEffect(() => {
    if (isActive && isStreaming) {
      intervalRef.current = setInterval(captureAndAnalyze, 4000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, isStreaming, captureAndAnalyze]);

  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden border border-gray-700 shadow-xl aspect-video group">
      
      {/* Video Layer */}
      {camera.type === 'WEBCAM' ? (
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-500 flex-col relative overflow-hidden">
          {/* Scanline effect for simulation */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20"></div>
          <CameraIcon size={48} className="mb-4 opacity-50" />
          <p>RTSP Simulation Feed</p>
          <span className="text-xs mt-2 bg-gray-700 px-2 py-1 rounded">rtsp://192.168.1.10{camera.id.slice(-1)}/stream</span>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {/* Overlays */}
      <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center space-x-2">
          <div className={`h-2.5 w-2.5 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs font-mono font-bold text-white tracking-wider">{camera.name.toUpperCase()}</span>
          {analyzing && (
            <span className="flex items-center text-[10px] text-blue-400 font-mono bg-blue-900/50 px-1.5 py-0.5 rounded ml-2 border border-blue-500/30">
              <Activity size={10} className="mr-1 animate-spin" /> PROCESSING
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-[10px] font-mono text-gray-300 bg-black/40 px-2 py-1 rounded border border-gray-600">
             REC ●
           </span>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90 z-20">
          <div className="text-center text-red-500">
            <WifiOff size={32} className="mx-auto mb-2" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        </div>
      )}

      {/* Analysis Overlay (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent transform transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
        {lastAnalysis ? (
          <div className="text-xs font-mono">
            <div className="flex items-center justify-between mb-1">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                lastAnalysis.threatLevel === 'HIGH' ? 'bg-red-900 text-red-200 border border-red-700' :
                lastAnalysis.threatLevel === 'MEDIUM' ? 'bg-yellow-900 text-yellow-200 border border-yellow-700' :
                'bg-green-900 text-green-200 border border-green-700'
              }`}>
                THREAT: {lastAnalysis.threatLevel}
              </span>
              <span className="text-gray-400 text-[10px]">{new Date().toLocaleTimeString()}</span>
            </div>
            <p className="text-gray-200 truncate">{lastAnalysis.description}</p>
            {lastAnalysis.detectedObjects.length > 0 && (
              <div className="mt-1 flex gap-1 flex-wrap">
                {lastAnalysis.detectedObjects.map((obj, i) => (
                  <span key={i} className="bg-gray-700 text-gray-300 px-1 rounded text-[9px] border border-gray-600">
                    {obj}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-gray-500 font-mono flex items-center">
            <Wifi size={12} className="mr-2" /> Waiting for analysis...
          </div>
        )}
      </div>

      {/* Detection Box (Simulated Overlay Effect) */}
      {lastAnalysis?.isThreat && (
        <div className="absolute inset-0 border-4 border-red-500/50 pointer-events-none animate-pulse z-10 box-border">
          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 font-bold rounded shadow-lg animate-bounce">
            ALERT
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraFeed;