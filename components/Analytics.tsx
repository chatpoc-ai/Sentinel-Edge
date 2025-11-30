import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, AreaChart, Area } from 'recharts';
import { SecurityEvent } from '../types';

interface AnalyticsProps {
  events: SecurityEvent[];
}

const Analytics: React.FC<AnalyticsProps> = ({ events }) => {
  // Mock data for demonstration - in a real app, this would aggregate `events`
  const data = [
    { name: '00:00', detections: 4, threats: 0 },
    { name: '04:00', detections: 2, threats: 0 },
    { name: '08:00', detections: 15, threats: 1 },
    { name: '12:00', detections: 35, threats: 4 },
    { name: '16:00', detections: 28, threats: 2 },
    { name: '20:00', detections: 12, threats: 1 },
    { name: '23:59', detections: 6, threats: 0 },
  ];

  const typeData = [
    { name: 'Person', count: 45 },
    { name: 'Vehicle', count: 32 },
    { name: 'Animal', count: 8 },
    { name: 'Unknown', count: 5 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stat Cards */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-2">Total Detections (24h)</h3>
          <p className="text-4xl font-bold text-white">142</p>
          <span className="text-green-400 text-xs font-mono">↑ 12% vs yesterday</span>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-2">Critical Threats</h3>
          <p className="text-4xl font-bold text-red-500">8</p>
          <span className="text-red-400 text-xs font-mono">Needs Review</span>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-2">System Uptime</h3>
          <p className="text-4xl font-bold text-blue-400">99.8%</p>
          <span className="text-gray-500 text-xs font-mono">Last reboot: 3d ago</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm">
          <h3 className="text-lg font-semibold text-white mb-6">Activity Volume</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorDetections" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                  itemStyle={{ color: '#e5e7eb' }}
                />
                <Area type="monotone" dataKey="detections" stroke="#10b981" fillOpacity={1} fill="url(#colorDetections)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threat Level */}
         <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm">
          <h3 className="text-lg font-semibold text-white mb-6">Threat Correlation</h3>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip 
                  cursor={{fill: '#374151', opacity: 0.2}}
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                />
                <Bar dataKey="threats" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
