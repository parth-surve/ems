import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Maximize, AlertTriangle, ArrowRight, MessageSquare, CheckSquare, Clock } from 'lucide-react';
import TaskModal from '../components/TaskModal';
import FeedbackModal from '../components/FeedbackModal';
import ProgressModal from '../components/ProgressModal';

const Tasks = () => {
  const { user, isManager, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', filter],
    queryFn: () => api.get(`/tasks${filter !== 'all' ? `?status=${filter}` : ''}`).then(r => r.data.data)
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/tasks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success('Task updated successfully');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed')
  });

  // Simplified update logic moved to Modal for explicit 'Improvement' tracking
  const handleProgressClick = (task) => {
    setSelectedTask(task);
    setIsProgressOpen(true);
  };

  const getPriorityColor = (p) => {
    if (p === 'high') return 'badge-red';
    if (p === 'medium') return 'badge-amber';
    return 'badge-green';
  };

  const statusFilters = ['all', 'pending', 'in_progress', 'completed', 'overdue'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black gradient-text">Task Management</h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">
            {isManager || isAdmin ? 'Assign and track team deliverables' : 'Manage your assigned work and update progress'}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[rgba(17,24,39,0.8)] border border-[var(--border-color)] rounded-xl p-1 shadow-inner">
            {statusFilters.map(sf => (
              <button
                key={sf}
                onClick={() => setFilter(sf)}
                className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  filter === sf ? 'bg-indigo-500/20 text-indigo-400 glow-purple' : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
                }`}
              >
                {sf.replace('_', ' ')}
              </button>
            ))}
          </div>
          {(isManager || isAdmin) && (
            <button className="btn-primary shadow-indigo-500/20 shadow-lg" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" /> New Task
            </button>
          )}
        </div>
      </div>

      <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} task={selectedTask} />
      <ProgressModal isOpen={isProgressOpen} onClose={() => setIsProgressOpen(false)} task={selectedTask} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 flex justify-center"><div className="spinner"></div></div>
        ) : tasks?.length === 0 ? (
          <div className="col-span-full glass-card p-10 text-center text-[var(--text-muted)] mt-10">
            <CheckSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-white mb-2">No tasks found</h3>
            <p>You're all caught up! Nothing to display for this filter.</p>
          </div>
        ) : (
          tasks?.map((task, i) => (
            <div key={task._id} className="glass-card p-6 flex flex-col justify-between animate-fade-in-up transition-transform hover:-translate-y-1" style={{ animationDelay: `${i * 0.05}s` }}>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`badge ${getPriorityColor(task.priority)}`}>{task.priority} Priority</span>
                  <div className="flex gap-2">
                     {task.isTeamTask && <span className="badge badge-purple">Team Task</span>}
                     {task.status === 'completed' ? (
                       <span className="badge badge-green">Done</span>
                     ) : task.status === 'overdue' ? (
                       <span className="badge badge-red">Overdue</span>
                     ) : (
                       <span className="badge badge-amber">{task.status.replace('_', ' ')}</span>
                     )}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-white mb-2 leading-tight">{task.title}</h3>
                <p className="text-sm text-[var(--text-muted)] mb-6 line-clamp-2">{task.description}</p>
                
                <div className="space-y-3 mb-6">
                  <div>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                       <span className="text-[var(--text-muted)]">Progress</span>
                       <span className="text-indigo-400">{task.progressPercentage}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill shadow-lg shadow-indigo-500/50" style={{ width: `${task.progressPercentage}%` }}></div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs font-medium text-[var(--text-muted)] bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Due: {new Date(task.dueDate).toLocaleDateString()}</div>
                    {task.isTeamTask && <div className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {task.comments?.length || 0}</div>}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-color)] flex justify-between items-center mt-auto">
                <div className="flex -space-x-2">
                  {task.assignedTo?.map((u, idx) => (
                    <div key={idx} className="w-8 h-8 rounded-full bg-indigo-500/20 ring-2 ring-[var(--bg-card)] flex items-center justify-center text-[10px] font-bold text-indigo-300 relative z-10" title={u?.name || 'User'}>
                      {u?.name?.charAt(0) || '?'}
                    </div>
                  ))}
                </div>
                
                {task.status !== 'completed' && (!isAdmin || isManager) ? (
                  <button 
                    onClick={() => handleProgressClick(task)}
                    className="btn-secondary px-3 py-1.5 text-xs h-8"
                  >
                    Update Progress <ArrowRight className="w-3 h-3" />
                  </button>
                ) : task.isTeamTask && task.status === 'completed' && !isManager && !isAdmin && !task.feedbackSubmitted?.includes(user?._id) ? (
                   <button 
                    onClick={() => { setSelectedTask(task); setIsFeedbackOpen(true); }}
                    className="btn-primary px-3 py-1.5 text-xs h-8"
                  >
                    Rate Team Nature
                  </button>
                ) : (
                  <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">{task.status === 'completed' ? 'Completed' : 'View Only'}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;
