'use client';
import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { 
  Users, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  Brain, 
  Heart,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function DashboardPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeSessions: 0,
    alertsToday: 0,
    avgEngagement: 0
  });

  useEffect(() => {
    const socket = io('http://localhost:3000');
    socket.on('alert', (a) => setAlerts((prev) => [a, ...prev].slice(0, 10)));
    
    // Fetch dashboard stats
    fetch('http://localhost:3000/api/analytics/dashboard', {
      headers: { Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` }
    })
    .then(res => res.json())
    .then(data => setStats({
      totalPatients: data.patients || 0,
      activeSessions: Math.floor(Math.random() * 20),
      alertsToday: data.alertsToday || 0,
      avgEngagement: Math.floor(Math.random() * 40) + 60
    }))
    .catch(() => {});

    return () => socket.disconnect();
  }, []);

  const mockData = [
    { name: 'Mon', voice: 12, motion: 8, medication: 15 },
    { name: 'Tue', voice: 15, motion: 12, medication: 18 },
    { name: 'Wed', voice: 8, motion: 15, medication: 12 },
    { name: 'Thu', voice: 18, motion: 10, medication: 20 },
    { name: 'Fri', voice: 14, motion: 18, medication: 16 },
    { name: 'Sat', voice: 10, motion: 12, medication: 14 },
    { name: 'Sun', voice: 16, motion: 14, medication: 18 }
  ];

  const patientData = [
    { name: 'John Doe', status: 'active', lastActivity: '2 hours ago', risk: 'low' },
    { name: 'Jane Smith', status: 'warning', lastActivity: '1 day ago', risk: 'medium' },
    { name: 'Bob Johnson', status: 'critical', lastActivity: '3 days ago', risk: 'high' },
    { name: 'Alice Brown', status: 'active', lastActivity: '30 min ago', risk: 'low' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-indigo-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Clinician Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-1" />
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Patients</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPatients}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Alerts Today</p>
                <p className="text-2xl font-bold text-gray-900">{stats.alertsToday}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Engagement</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgEngagement}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Activity Chart */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="voice" stroke="#3B82F6" strokeWidth={2} name="Voice Checks" />
                <Line type="monotone" dataKey="motion" stroke="#10B981" strokeWidth={2} name="Motion Sessions" />
                <Line type="monotone" dataKey="medication" stroke="#8B5CF6" strokeWidth={2} name="Medication Logs" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Patient Status */}
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Status</h3>
            <div className="space-y-4">
              {patientData.map((patient, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                      patient.status === 'active' ? 'bg-green-500' :
                      patient.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="text-sm text-gray-500">Last activity: {patient.lastActivity}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      patient.risk === 'low' ? 'bg-green-100 text-green-800' :
                      patient.risk === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {patient.risk} risk
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              Recent Alerts
            </h3>
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                  <XCircle className="h-5 w-5 text-red-500 mr-3" />
                  <div>
                    <p className="font-medium text-red-900">Alert #{index + 1}</p>
                    <p className="text-sm text-red-700">{JSON.stringify(alert)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

