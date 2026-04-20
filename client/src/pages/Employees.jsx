import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Mail, Phone, MapPin, Briefcase, DollarSign, Plus } from 'lucide-react';
import EmployeeModal from '../components/EmployeeModal';
import { useState } from 'react';

const Employees = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  const { data: users, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: () => api.get('/users').then(r => r.data.data)
  });

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-[var(--bg-card)] p-6 rounded-2xl border border-indigo-500/20 shadow-lg glow-purple animate-slide-in-left">
        <div>
          <h1 className="text-3xl font-black gradient-text">Team Directory</h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">Manage and view employee profiles and access levels</p>
        </div>
        <button className="btn-primary shadow-lg shadow-indigo-500/20 transition-transform hover:-translate-y-1" onClick={openAddModal}>
           <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      <EmployeeModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedEmployee(null); }} employee={selectedEmployee} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 flex justify-center"><div className="spinner"></div></div>
        ) : users?.length === 0 ? (
          <div className="col-span-full text-center py-10 text-[var(--text-muted)]">No employees found.</div>
        ) : (
          users?.map((u, i) => (
            <div key={u._id} className="glass-card p-6 flex flex-col items-center justify-between animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="w-16 h-16 rounded-full bg-indigo-500 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/10 mb-4">
                {u.name.charAt(0)}
              </div>
              <h2 className="text-xl font-bold text-white mb-1">{u.name} {!u.isActive && <span className="text-[10px] text-red-400 border border-red-400/30 px-1.5 rounded uppercase tracking-tighter ml-1">Ex-Staff</span>}</h2>
              <div className="flex gap-2 mb-4">
                <div className="badge badge-purple">{u.role}</div>
                {u.isActive ? <div className="badge badge-green">Active</div> : <div className="badge badge-gray">Inactive</div>}
              </div>

              <div className="w-full space-y-3 mt-2 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)] font-medium">
                  <Mail className="w-4 h-4 text-indigo-400" /> <span className="truncate">{u.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)] font-medium">
                  <Briefcase className="w-4 h-4 text-cyan-400" /> {u.profile?.designation || 'Staff'} • {u.profile?.department || 'General'}
                </div>
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)] font-medium">
                  <DollarSign className="w-4 h-4 text-emerald-400" /> ₹{u.profile?.salary?.toLocaleString() || '0'} / year
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--border-color)] w-full text-center">
                <button 
                    className="text-indigo-400 hover:text-indigo-300 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 mx-auto" 
                    onClick={() => openEditModal(u)}
                >
                  View & Edit Profile <Briefcase className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Employees;
