import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Topbar = () => {
  const { user, profile } = useAuth();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await api.get('/attendance/today');
        if (data.data?.checkInTime && !data.data?.checkOutTime) {
          setIsCheckedIn(true);
        } else {
          setIsCheckedIn(false);
        }
      } catch (err) {
        console.error('Failed to fetch attendance status');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchStatus();
  }, [user]);

  const handleCheckInOut = async () => {
    try {
      if (!isCheckedIn) {
        await api.post('/attendance/checkin');
        setIsCheckedIn(true);
        toast.success('Successfully checked in for the day!');
      } else {
        await api.post('/attendance/checkout');
        setIsCheckedIn(false);
        toast.success('Successfully checked out. Great job!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update attendance');
    }
  };

  return (
    <div className="topbar">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Welcome back, {user?.name.split(' ')[0]} 👋
        </h2>
        <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-wider mt-1">
          {user?.role} • {profile?.department || 'General'}
        </p>
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={handleCheckInOut}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all shadow-lg ${
            isCheckedIn
              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/30 hover:bg-rose-500/20 glow-red'
              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/20 glow-green'
          }`}
        >
          {loading ? (
             <div className="spinner border-t-white w-4 h-4"></div>
          ) : (
            <>
              {isCheckedIn ? <LogOut className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {isCheckedIn ? 'Check Out' : 'Check In'}
            </>
          )}
        </button>

        <div className="w-px h-8 bg-white/10 mx-2"></div>

        <button className="relative p-2 text-[var(--text-muted)] hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
        </button>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-white">{user?.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{profile?.designation}</p>
          </div>
          <div className="avatar ring-2 ring-indigo-500/30">
            {user?.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
