import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Type, FileText, Calendar, Users, Star, UsersRound } from 'lucide-react';

const TaskModal = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  // Load employees for assignment
  const { data: employees } = useQuery({
    queryKey: ['employees-for-assign'],
    queryFn: () => api.get('/users?role=employee').then(r => r.data.data),
    enabled: isOpen
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success('Task assigned successfully!');
      reset();
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Assignment failed')
  });

  if (!isOpen) return null;

  const onSubmit = (data) => {
    // Convert assignedTo to array if it is not already
    const assignedIds = Array.isArray(data.assignedTo) ? data.assignedTo : [data.assignedTo];
    const taskData = { ...data, assignedTo: assignedIds };
    createMutation.mutate(taskData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black gradient-text">Assign New Task</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-muted)]"><X /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="form-label">Task Title</label>
              <div className="relative">
                <Type className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                <input 
                    type="text"
                    {...register('title', { required: 'Title is required' })}
                    placeholder="Enter task heading..."
                    className="input-field pl-10 h-12"
                />
              </div>
            </div>

            <div>
              <label className="form-label flex justify-between">
                Assign To <span className="text-[10px] text-indigo-400/50">Hold Ctrl for multiple selection</span>
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                <select 
                    multiple
                    {...register('assignedTo', { required: 'Selection required' })}
                    className="select-field pl-10 h-32"
                >
                    <option value="" disabled>Select Employee(s)</option>
                    {employees?.map(e => <option key={e._id} value={e._id}>{e.name} ({e.profile?.department})</option>)}
                </select>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm font-bold text-[var(--text-secondary)]">
                    <UsersRound className="w-5 h-5 text-indigo-400" />
                    <span>Create as Team Task?</span>
                </div>
                <input type="checkbox" {...register('isTeamTask')} className="w-5 h-5 accent-indigo-500 rounded border-white/10 bg-transparent" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="form-label">Priority</label>
                    <div className="relative">
                        <Star className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <select {...register('priority')} className="select-field pl-10">
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="form-label">Due Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <input 
                            type="date"
                            {...register('dueDate', { required: 'Required' })}
                            className="input-field pl-10"
                        />
                    </div>
                </div>
            </div>

            <div>
              <label className="form-label">Description</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-indigo-400/50" />
                <textarea 
                    {...register('description', { required: 'Description is required' })}
                    placeholder="Provide details for the task..."
                    className="input-field pl-10 h-28 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
                <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1 justify-center">
                    {createMutation.isPending ? <div className="spinner border-t-white w-4 h-4"></div> : 'Assign Task'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
