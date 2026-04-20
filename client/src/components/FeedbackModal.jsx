import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Star, MessageSquare, Send } from 'lucide-react';

const FeedbackModal = ({ isOpen, onClose, task }) => {
  const queryClient = useQueryClient();
  const [ratings, setRatings] = useState({ collaboration: 5, communication: 5, contribution: 5 });
  const [comment, setComment] = useState('');
  const [selectedUser, setSelectedUser] = useState('');

  const submitMutation = useMutation({
    mutationFn: (data) => api.post('/feedback', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success('Feedback submitted! 🌟');
      setComment('');
      setSelectedUser('');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Submission failed')
  });

  if (!isOpen || !task) return null;

  // Filter out the current user from the teammates list
  // The user would have the ID in localStorage/context
  const currentUserId = JSON.parse(atob(localStorage.getItem('ems_token').split('.')[1])).id;
  const teammates = task.assignedTo.filter(u => u._id !== currentUserId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedUser) return toast.error('Please select a teammate');
    submitMutation.mutate({
      taskId: task._id,
      givenTo: selectedUser,
      ratings,
      comment
    });
  };

  const renderStars = (category) => (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => setRatings(prev => ({ ...prev, [category]: s }))}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
            ratings[category] >= s ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-white/5 text-[var(--text-muted)]'
          }`}
        >
          <Star className={`w-4 h-4 ${ratings[category] >= s ? 'fill-current' : ''}`} />
        </button>
      ))}
    </div>
  );

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black gradient-text">Team Nature Review</h2>
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold mt-1">Rate your collaboration experience</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-muted)]"><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="form-label text-indigo-400">Select Teammate</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                    {teammates.map(u => (
                        <button
                            key={u._id}
                            type="button"
                            onClick={() => setSelectedUser(u._id)}
                            className={`p-3 rounded-xl border text-sm font-bold transition-all flex items-center gap-2 ${
                                selectedUser === u._id 
                                ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400 glow-purple' 
                                : 'bg-white/5 border-white/5 text-[var(--text-muted)]'
                            }`}
                        >
                            <div className="w-6 h-6 rounded-full bg-indigo-500/30 flex items-center justify-center text-[10px]">{u.name.charAt(0)}</div>
                            {u.name.split(' ')[0]}
                        </button>
                    ))}
                    {teammates.length === 0 && <p className="col-span-2 text-xs text-[var(--text-muted)] italic">No other teammates found.</p>}
                </div>
            </div>

            <div className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                {['collaboration', 'communication', 'contribution'].map(cat => (
                    <div key={cat} className="flex items-center justify-between">
                        <span className="text-sm font-bold capitalize text-[var(--text-secondary)]">{cat}</span>
                        {renderStars(cat)}
                    </div>
                ))}
            </div>

            <div>
                <label className="form-label">Private Comments</label>
                <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-indigo-400/50" />
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What was it like working together? (Optional)"
                        className="input-field pl-10 h-24 resize-none"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={submitMutation.isPending || !selectedUser}
                className="btn-primary w-full justify-center h-12 shadow-lg shadow-indigo-500/30"
            >
                {submitMutation.isPending ? <div className="spinner border-t-white w-5 h-5"></div> : <><Send className="w-4 h-4" /> Submit Review</>}
            </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
