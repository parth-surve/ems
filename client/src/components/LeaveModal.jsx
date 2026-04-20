import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Calendar, FileText, Type } from 'lucide-react';

const LeaveModal = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const applyMutation = useMutation({
    mutationFn: (data) => api.post('/leaves', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['leaves']);
      toast.success('Leave application submitted!');
      reset();
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Submission failed')
  });

  if (!isOpen) return null;

  const onSubmit = (data) => {
    applyMutation.mutate(data);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black gradient-text">New Leave Request</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-muted)]"><X /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="form-label">Leave Type</label>
              <div className="relative">
                <Type className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                <select 
                    {...register('leaveType', { required: 'Required' })}
                    className="select-field pl-10"
                >
                    <option value="sick">Sick Leave</option>
                    <option value="casual">Casual Leave</option>
                    <option value="privilege">Privilege Leave</option>
                    <option value="maternity">Maternity/Paternity</option>
                    <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="form-label">Start Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <input 
                            type="date"
                            {...register('startDate', { required: 'Required' })}
                            className="input-field pl-10"
                        />
                    </div>
                </div>
                <div>
                    <label className="form-label">End Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <input 
                            type="date"
                            {...register('endDate', { required: 'Required' })}
                            className="input-field pl-10"
                        />
                    </div>
                </div>
            </div>

            <div>
              <label className="form-label">Reason for Leave</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-indigo-400/50" />
                <textarea 
                    {...register('reason', { required: 'Reason is required' })}
                    placeholder="Briefly explain the reason..."
                    className="input-field pl-10 h-32 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
                <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={applyMutation.isPending} className="btn-primary flex-1 justify-center">
                    {applyMutation.isPending ? <div className="spinner border-t-white w-4 h-4"></div> : 'Submit Request'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default LeaveModal;
