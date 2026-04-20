import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Check, X } from 'lucide-react';
import LeaveModal from '../components/LeaveModal';
import { useState } from 'react';

const Leaves = () => {
  const { isManager, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: leaves, isLoading } = useQuery({
    queryKey: ['leaves', isManager || isAdmin ? 'team' : 'my'],
    queryFn: () => api.get(isManager || isAdmin ? '/leaves/team' : '/leaves/my').then(r => r.data.data)
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/leaves/${id}/review`, { status, managerComment: '' }),
    onSuccess: () => {
      queryClient.invalidateQueries(['leaves']);
      toast.success('Leave status updated successfully');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed')
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'badge-green glow-green';
      case 'rejected': return 'badge-red glow-red';
      default: return 'badge-amber';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black gradient-text">Leave Requests</h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">
            {isManager || isAdmin ? 'Review and manage team time-off' : 'Track your leave balance and applications'}
          </p>
        </div>
        {!isManager && !isAdmin && (
          <button className="btn-primary shadow-lg shadow-indigo-500/20 transition-transform hover:-translate-y-1" onClick={() => setIsModalOpen(true)}>
             <Plus className="w-4 h-4" /> Apply Leave
          </button>
        )}
      </div>

      <LeaveModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              {isManager || isAdmin ? <th>Employee</th> : null}
              <th>Leave Type</th>
              <th>Duration</th>
              <th>Reason</th>
              <th className="text-center">Status</th>
              {(isManager || isAdmin) && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="6" className="text-center py-8"><div className="spinner mx-auto"></div></td></tr>
            ) : leaves?.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-8 text-[var(--text-muted)]">No leave records found.</td></tr>
            ) : (
              leaves?.map((l, i) => (
                <tr key={l._id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  {(isManager || isAdmin) && (
                    <td className="font-bold text-white">{l.userId?.name}</td>
                  )}
                  <td className="font-medium text-[var(--text-secondary)] capitalize">{l.leaveType}</td>
                  <td className="font-medium text-[var(--text-muted)]">
                    {new Date(l.startDate).toLocaleDateString()} - {new Date(l.endDate).toLocaleDateString()} <br />
                    <span className="text-xs text-indigo-400 font-bold">{l.totalDays} Days</span>
                  </td>
                  <td className="text-[var(--text-muted)] max-w-xs truncate" title={l.reason}>{l.reason}</td>
                  <td className="text-center"><span className={`badge ${getStatusColor(l.status)}`}>{l.status}</span></td>
                  
                  {(isManager || isAdmin) && (
                    <td className="text-right">
                      {l.status === 'pending' ? (
                        <div className="flex justify-end gap-2">
                           <button onClick={() => reviewMutation.mutate({ id: l._id, status: 'approved' })} className="p-1.5 bg-emerald-500/10 text-emerald-500 rounded-lg hover:bg-emerald-500/20 border border-emerald-500/30 transition-all shadow-md shadow-emerald-500/10">
                              <Check className="w-4 h-4" />
                           </button>
                           <button onClick={() => reviewMutation.mutate({ id: l._id, status: 'rejected' })} className="p-1.5 bg-rose-500/10 text-rose-500 rounded-lg hover:bg-rose-500/20 border border-rose-500/30 transition-all shadow-md shadow-rose-500/10">
                              <X className="w-4 h-4" />
                           </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider">Reviewed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaves;
