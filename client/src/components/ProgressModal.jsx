import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, TrendingUp, CheckCircle2 } from 'lucide-react';

const ProgressModal = ({ isOpen, onClose, task }) => {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  const updateMutation = useMutation({
    mutationFn: (data) => api.put(`/tasks/${task._id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success('Progress updated successfully! 🚀');
      reset();
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed')
  });

  if (!isOpen || !task) return null;

  const onSubmit = (data) => {
    const progress = parseInt(data.progressPercentage);
    const status = progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending';
    updateMutation.mutate({ progressPercentage: progress, status });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black gradient-text">Update Progress</h2>
            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mt-1">Task: {task.title}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-muted)]"><X /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
                <div className="flex justify-between mb-2">
                    <label className="form-label">Completion %</label>
                    <span className="text-indigo-400 font-black text-lg">
                        {register('progressPercentage').value || task.progressPercentage}%
                    </span>
                </div>
                <input 
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    defaultValue={task.progressPercentage}
                    {...register('progressPercentage', { required: true })}
                    className="w-full h-2 bg-indigo-500/20 rounded-lg appearance-none cursor-pointer accent-indigo-500 shadow-lg shadow-indigo-500/10"
                />
                <div className="flex justify-between mt-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                    <span>Started</span>
                    <span>Halfway</span>
                    <span>Done</span>
                </div>
            </div>

            <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/20 flex gap-4">
                <div className="p-2 bg-indigo-500/20 rounded-lg h-fit text-indigo-400">
                    <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-white mb-1">Growth Tracking</h4>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        Updating progress helps Managers see your performance in real-time. Aim for 100% to boost your task score!
                    </p>
                </div>
            </div>

            <button
                type="submit"
                disabled={updateMutation.isPending}
                className="btn-primary w-full justify-center h-12 shadow-lg shadow-indigo-500/30 font-bold tracking-wide"
            >
                {updateMutation.isPending ? <div className="spinner border-t-white w-5 h-5"></div> : <><CheckCircle2 className="w-4 h-4" /> Save Improvement</>}
            </button>
        </form>
      </div>
    </div>
  );
};

export default ProgressModal;
