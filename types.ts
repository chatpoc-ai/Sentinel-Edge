export enum CameraStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  MAINTENANCE = 'MAINTENANCE',
  RECORDING = 'RECORDING'
}

export interface Camera {
  id: string;
  name: string;
  type: 'WEBCAM' | 'RTSP_SIMULATION';
  location: string;
  status: CameraStatus;
  lastActive?: number;
}

export enum EventSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL'
}

export interface SecurityEvent {
  id: string;
  cameraId: string;
  timestamp: number;
  type: string;
  description: string;
  severity: EventSeverity;
  confidence: number;
  snapshotUrl?: string; // Data URL of the frame
}

export interface SystemStats {
  uptime: number;
  cpuUsage: number;
  memoryUsage: number;
  storageUsed: number;
  activeCameras: number;
}

export interface SystemConfig {
  nodeName: string;
  sensitivity: number; // 0-100
  offlineMode: boolean;
  notificationEmail: string;
}

export type ViewMode = 'DASHBOARD' | 'EVENTS' | 'ANALYTICS' | 'SETTINGS';

export interface AnalysisResult {
  detectedObjects: string[];
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  isThreat: boolean;
  eventTitle?: string;
}