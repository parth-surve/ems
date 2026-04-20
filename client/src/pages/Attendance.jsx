import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Clock, CalendarCheck, FileMinus, FileCheck } from 'lucide-react';

const Attendance = () => {
  const { isManager, isAdmin } = useAuth();
  
  const { data: records, isLoading } = useQuery({
    queryKey: ['attendance', (isManager || isAdmin) ? 'team' : 'my'],
    queryFn: () => {
      const endpoint = (isManager || isAdmin) ? '/attendance/team' : '/attendance/my';
      return api.get(endpoint).then(r => r.data.data);
    }
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return 'badge-green glow-green';
      case 'late': return 'badge-amber glow-purple';
      case 'absent': return 'badge-red glow-red';
      case 'on_leave': return 'badge-cyan glow-cyan';
      default: return 'badge-gray';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black gradient-text">Attendance Log</h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">
            {isManager || isAdmin ? "Today's team presence and status" : 'Your recent attendance records'}
          </p>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="h-64 flex justify-center items-center"><div className="spinner"></div></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                {isManager || isAdmin ? <th>Employee</th> : <th>Day</th>}
                <th className="text-center">Status</th>
                <th className="text-center">Check In</th>
                <th className="text-center">Check Out</th>
                <th className="text-right">Work Hours</th>
              </tr>
            </thead>
            <tbody>
              {isManager || isAdmin ? (
                // Manager Team View
                records?.map((r, i) => (
                  <tr key={r.employee._id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                    <td className="font-bold text-white">{new Date().toISOString().split('T')[0]}</td>
                    <td className="font-medium text-[var(--text-secondary)]">{r.employee.name}</td>
                    <td className="text-center"><span className={`badge ${getStatusColor(r.attendance?.status || 'absent')}`}>{r.attendance?.status || 'absent'}</span></td>
                    <td className="text-center font-medium text-[var(--text-muted)]">{r.attendance?.checkInTime ? new Date(r.attendance.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    <td className="text-center font-medium text-[var(--text-muted)]">{r.attendance?.checkOutTime ? new Date(r.attendance.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    <td className="text-right font-medium text-[var(--text-muted)]">{r.attendance?.workHours || 0} hrs</td>
                  </tr>
                ))
              ) : (
                // Employee My View
                records?.map((r, i) => (
                  <tr key={r._id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                    <td className="font-bold text-white">{r.date}</td>
                    <td className="font-medium text-[var(--text-secondary)]">{new Date(r.date).toLocaleDateString(undefined, { weekday: 'long' })}</td>
                    <td className="text-center"><span className={`badge ${getStatusColor(r.status)}`}>{r.status}</span></td>
                    <td className="text-center font-medium text-[var(--text-muted)]">{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    <td className="text-center font-medium text-[var(--text-muted)]">{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    <td className="text-right font-medium text-[var(--text-muted)]">{r.workHours} hrs</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Attendance;
