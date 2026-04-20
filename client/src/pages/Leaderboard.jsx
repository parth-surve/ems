import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import gsap from 'gsap';

const getStatusBadge = (status) => {
  switch (status) {
    case 'completed': return <span className="badge badge-green">Completed</span>;
    case 'in_progress': return <span className="badge badge-amber">In Progress</span>;
    case 'overdue': return <span className="badge badge-red">Overdue</span>;
    default: return <span className="badge badge-gray">Pending</span>;
  }
};

const Leaderboard = () => {
  const { data: board, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.get('/performance/leaderboard').then(r => r.data.data)
  });

  if (isLoading) return <div className="h-64 flex items-center justify-center"><div className="spinner"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black gradient-text">Performance Leaderboard</h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Ranking based on Task, Nature, and Attendance scores</p>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-16">Rank</th>
              <th>Employee</th>
              <th className="text-center">Overall Score</th>
              <th className="text-center">Task Score</th>
              <th className="text-center">Nature Score</th>
              <th className="text-right">Increment Eligibility</th>
            </tr>
          </thead>
          <tbody>
            {board?.map((p, i) => (
              <tr key={p._id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <td>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    p.rank === 1 ? 'bg-amber-500/20 text-amber-500 ring-1 ring-amber-500/50 glow-amber' : 
                    p.rank === 2 ? 'bg-slate-300/20 text-slate-300 ring-1 ring-slate-400/50' :
                    p.rank === 3 ? 'bg-orange-800/30 text-orange-400 ring-1 ring-orange-800/50' :
                    'bg-white/5 text-[var(--text-muted)]'
                  }`}>
                    #{p.rank}
                  </div>
                </td>
                <td className="font-medium text-white">
                  <div className="flex items-center gap-3">
                    <div className="avatar ring-1 ring-indigo-500/30 w-8 h-8 text-xs">{p.userId?.name?.charAt(0)}</div>
                    <div>
                      <p>{p.userId?.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{p.userId?.email}</p>
                    </div>
                  </div>
                </td>
                <td className="text-center">
                  <div className="inline-flex items-center justify-center px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full font-bold text-lg border border-indigo-500/20">
                    {p.finalScore}%
                  </div>
                </td>
                <td className="text-center text-[var(--text-muted)] font-medium">{p.taskScore}%</td>
                <td className="text-center text-[var(--text-muted)] font-medium">{p.natureScore}%</td>
                <td className="text-right">
                  {p.incrementEligible ? (
                    <span className="badge badge-green px-3 py-1 font-bold">+ {p.incrementSuggestion}% Suggested</span>
                  ) : (
                    <span className="badge badge-gray">Not Eligible Yet</span>
                  )}
                </td>
              </tr>
            ))}
            {(!board || board.length === 0) && (
              <tr><td colSpan="6" className="text-center py-8 text-[var(--text-muted)]">No data available for leaderboard.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;
