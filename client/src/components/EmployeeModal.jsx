import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, User, Mail, Shield, Briefcase, DollarSign, Phone, MapPin, Trash2, Power } from 'lucide-react';

const EmployeeModal = ({ isOpen, onClose, employee }) => {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    if (employee) {
      setValue('name', employee.name);
      setValue('email', employee.email);
      setValue('role', employee.role);
      setValue('designation', employee.profile?.designation || '');
      setValue('department', employee.profile?.department || 'Engineering');
      setValue('salary', employee.profile?.salary || 0);
      setValue('phone', employee.profile?.phone || '');
      setValue('address', employee.profile?.address || '');
      setValue('isActive', employee.isActive);
    } else {
      reset();
    }
  }, [employee, setValue, reset]);

  const mutation = useMutation({
    mutationFn: (data) => {
        if (employee) {
            return api.put(`/users/${employee._id}`, data);
        }
        return api.post('/users', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success(employee ? 'Profile updated successfully!' : 'Employee onboarded successfully!');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Operation failed')
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/users/${employee._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast.success('Employee record deleted permanently');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Delete failed')
  });

  if (!isOpen) return null;

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this employee? This action is IRREVERSIBLE.')) {
        deleteMutation.mutate();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-2xl animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black gradient-text">
            {employee ? `Manage: ${employee.name}` : 'Add New Employee'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-muted)]"><X /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400">Account Details</h3>
                    <div>
                        <label className="form-label">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                            <input {...register('name', { required: true })} className="input-field pl-10" placeholder="John Doe" />
                        </div>
                    </div>
                    <div>
                        <label className="form-label">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                            <input {...register('email', { required: true })} type="email" className="input-field pl-10" placeholder="john@ems.com" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="form-label">Role</label>
                            <div className="relative">
                                <Shield className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                                <select {...register('role')} className="select-field pl-10">
                                    <option value="employee">Employee</option>
                                    <option value="manager">Manager</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="form-label">Status</label>
                            <div className="relative">
                                <Power className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                                <select {...register('isActive')} className="select-field pl-10">
                                    <option value="true">Active</option>
                                    <option value="false">Ex-Employee</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Professional Info */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400">Professional Profile</h3>
                    <div>
                        <label className="form-label">Designation</label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                            <input {...register('designation', { required: true })} className="input-field pl-10" placeholder="Software Engineer" />
                        </div>
                    </div>
                    <div>
                        <label className="form-label">Department</label>
                        <select {...register('department')} className="select-field">
                            <option value="Engineering">Engineering</option>
                            <option value="Marketing">Marketing</option>
                            <option value="HR">HR</option>
                            <option value="Design">Design</option>
                            <option value="Sales">Sales</option>
                        </select>
                    </div>
                    <div>
                        <label className="form-label text-emerald-400">Annual Salary (₹) — Increment/Decrement</label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                            <input {...register('salary', { required: true })} type="number" className="input-field pl-10 border-emerald-500/30 focus:border-emerald-500" placeholder="800000" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-6">
                <div>
                    <label className="form-label">Phone Number</label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <input {...register('phone')} className="input-field pl-10" placeholder="+91 9876543210" />
                    </div>
                </div>
                <div>
                    <label className="form-label">Address</label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400/50" />
                        <input {...register('address')} className="input-field pl-10" placeholder="City, Country" />
                    </div>
                </div>
            </div>

            <div className="flex gap-4 pt-4">
                {employee && (
                    <button type="button" onClick={handleDelete} className="btn-secondary text-red-400 border-red-400/20 hover:bg-red-400/10 px-6">
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
                <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
                    {mutation.isPending ? <div className="spinner border-t-white w-4 h-4"></div> : (employee ? 'Save Changes' : 'Confirm Onboarding')}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeModal;
