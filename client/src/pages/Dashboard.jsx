import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Target, Star, ShieldCheck, AlertCircle, ArrowUpRight } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e'];

const Dashboard = () => {
  const { user, isManager, isAdmin } = useAuth();
  
  // Dashboard is split: Employee sees their stats, Manager/Admin sees team stats
  const { data: myPerf } = useQuery({ 
    queryKey: ['myPerf'], 
    queryFn: () => api.get('/performance/my').then(r => r.data.data),
    retry: false
  });
  const { data: teamStats } = useQuery({ 
    queryKey: ['teamStats'], 
    queryFn: () => api.get('/performance/team-analytics').then(r => r.data.data),
    enabled: !!(isManager || isAdmin),
    retry: false
  });
  const { data: taskStats } = useQuery({ 
    queryKey: ['taskStats'], 
    queryFn: () => api.get('/tasks/stats').then(r => r.data.data),
    retry: false
  });

  const renderScoreRing = (score, label, colorCls, borderCls) => (
    <div className="flex flex-col items-center gap-2 animate-fade-in-up">
      <div className={`score-ring ${borderCls} ${colorCls} shadow-lg shadow-indigo-500/10`}>
        {score || 0}<span className="text-xs ml-[2px]">%</span>
      </div>
      <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">{label}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg shadow-indigo-500/5 glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
            Performance Overview
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">
            Real-time analytics for your {isManager || isAdmin ? 'team' : 'work'} metrics
          </p>
        </div>
        
        {/* Score Rings Container */}
        <div className="flex gap-8">
          {myPerf && !isManager && !isAdmin && (
            <>
              {renderScoreRing(myPerf.finalScore, 'Overall', 'text-indigo-400', 'border-indigo-500')}
              {renderScoreRing(myPerf.taskScore, 'Tasks', 'text-cyan-400', 'border-cyan-500')}
              {renderScoreRing(myPerf.natureScore, 'Nature', 'text-emerald-400', 'border-emerald-500')}
              {renderScoreRing(myPerf.attendanceScore, 'Attendance', 'text-amber-400', 'border-amber-500')}
            </>
          )}
          {(isManager || isAdmin) && teamStats && (
            <>
              {renderScoreRing(teamStats.avgFinalScore, 'Avg Overall', 'text-indigo-400', 'border-indigo-500')}
              {renderScoreRing(teamStats.avgTaskScore, 'Avg Tasks', 'text-cyan-400', 'border-cyan-500')}
              {renderScoreRing(teamStats.avgNatureScore, 'Avg Nature', 'text-emerald-400', 'border-emerald-500')}
            </>
          )}
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(isManager || isAdmin) && teamStats ? (
          <>
            <div className="stat-card">
              <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl glow-purple"><Target /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Total Team Size</h3><p className="text-2xl font-black">{teamStats?.teamSize || 0}</p></div>
            </div>
            <div className="stat-card">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl glow-green"><Star /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Best Mbr Score</h3><p className="text-2xl font-black">{teamStats?.bestEmployee ? teamStats.bestEmployee.score : 0}%</p></div>
            </div>
            <div className="stat-card">
              <div className="p-3 bg-fuchsia-500/20 text-fuchsia-400 rounded-xl glow-purple"><ArrowUpRight /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Increment Eligible</h3><p className="text-2xl font-black">{teamStats?.incrementEligibleCount || 0}</p></div>
            </div>
          </>
        ) : myPerf ? (
          <>
            <div className="stat-card">
              <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl glow-purple"><Target /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Tasks Done / Assigned</h3><p className="text-2xl font-black">{myPerf?.tasksCompleted || 0} / {myPerf?.tasksAssigned || 0}</p></div>
            </div>
            <div className="stat-card">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl glow-green"><ShieldCheck /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Tasks On Time</h3><p className="text-2xl font-black">{myPerf?.tasksOnTime || 0}</p></div>
            </div>
            <div className="stat-card">
              <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl glow-purple"><AlertCircle /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Attendance Rate</h3><p className="text-2xl font-black">{myPerf?.totalWorkingDays > 0 ? Math.round((myPerf.totalDaysPresent/myPerf.totalWorkingDays)*100) : 0}%</p></div>
            </div>
          </>
        ) : null}
        
        {taskStats && (
            <div className="stat-card">
              <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl glow-cyan"><ShieldCheck className="w-6 h-6" /></div>
              <div><h3 className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-wider">Pending Tasks</h3><p className="text-2xl font-black">{taskStats?.pending || 0}</p></div>
            </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        <div className="glass-card p-6 min-h-[400px]">
          <h3 className="text-lg font-bold mb-6 gradient-text">Task Status Distribution</h3>
          {taskStats && (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Pending', value: taskStats.pending || 0 },
                    { name: 'In Progress', value: taskStats.in_progress || 0 },
                    { name: 'Completed', value: taskStats.completed || 0 },
                    { name: 'Overdue', value: taskStats.overdue || 0 },
                  ].filter(i => i.value > 0)}
                  cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {React.Children.toArray(COLORS.map((color) => <Cell fill={color} />))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1e293b', borderRadius: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-card p-6 min-h-[400px]">
          <h3 className="text-lg font-bold mb-6 gradient-text">
            {(isManager || isAdmin) ? 'Team Scores Overview' : 'My Skill Ratings'}
          </h3>
          {(isManager || isAdmin) && teamStats && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={(teamStats.performances || []).slice(0, 5).map(p => ({
                 name: p.userId?.name?.split(' ')[0] || 'Unknown', 
                 Score: p.finalScore || 0
               }))}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: '#111827', border: '1px solid #1e293b', borderRadius: '10px' }} />
                <Bar dataKey="Score" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
          {!isManager && !isAdmin && myPerf && (
             <ResponsiveContainer width="100%" height={300}>
               <BarChart data={[
                 { subject: 'Tasks', A: myPerf.taskScore, fullMark: 100 },
                 { subject: 'Nature', A: myPerf.natureScore, fullMark: 100 },
                 { subject: 'Attendance', A: myPerf.attendanceScore, fullMark: 100 },
               ]}>
                 <XAxis dataKey="subject" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                 <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: '#111827', border: '1px solid #1e293b', borderRadius: '10px' }} />
                 <Bar dataKey="A" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={50} />
               </BarChart>
             </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
