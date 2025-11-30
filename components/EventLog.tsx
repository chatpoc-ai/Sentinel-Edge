import React from 'react';
import { SecurityEvent, EventSeverity } from '../types';
import { AlertTriangle, Info, ShieldAlert, Clock } from 'lucide-react';

interface EventLogProps {
  events: SecurityEvent[];
}

const EventLog: React.FC<EventLogProps> = ({ events }) => {
  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/50">
        <h2 className="text-lg font-semibold text-white flex items-center">
          <ShieldAlert className="mr-2 text-primary" size={20} />
          Event Log
        </h2>
        <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">{events.length} Events</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {events.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            <Info size={32} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No events detected yet.</p>
          </div>
        ) : (
          events.slice().reverse().map((event) => (
            <div 
              key={event.id} 
              className={`p-3 rounded-lg border flex gap-3 transition-colors ${
                event.severity === EventSeverity.CRITICAL 
                  ? 'bg-red-900/20 border-red-900/50 hover:bg-red-900/30' 
                  : event.severity === EventSeverity.WARNING
                  ? 'bg-yellow-900/10 border-yellow-900/30 hover:bg-yellow-900/20'
                  : 'bg-gray-700/30 border-gray-700 hover:bg-gray-700/50'
              }`}
            >
              {/* Snapshot thumbnail if available */}
              {event.snapshotUrl && (
                <div className="w-16 h-12 flex-shrink-0 bg-black rounded overflow-hidden border border-gray-600">
                  <img src={event.snapshotUrl} alt="Event" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded border ${
                    event.severity === EventSeverity.CRITICAL ? 'text-red-400 border-red-900/50 bg-red-950' :
                    event.severity === EventSeverity.WARNING ? 'text-yellow-400 border-yellow-900/50 bg-yellow-950' :
                    'text-blue-400 border-blue-900/50 bg-blue-950'
                  }`}>
                    {event.type.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-gray-400 flex items-center">
                    <Clock size={10} className="mr-1" />
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-gray-300 truncate font-mono">{event.description}</p>
                <div className="mt-1 flex items-center justify-between">
                   <span className="text-[10px] text-gray-500">Cam: {event.cameraId}</span>
                   <span className="text-[10px] text-gray-500">Conf: {(event.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EventLog;
