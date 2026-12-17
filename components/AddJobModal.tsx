'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface AddJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobAdded: () => void;
}

export default function AddJobModal({ isOpen, onClose, onJobAdded }: AddJobModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expectedEarnings, setExpectedEarnings] = useState('');
  const [price, setPrice] = useState('');
  const [actualLink, setActualLink] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.from('jobs').insert([{
        title,
        description,
        expected_earnings: parseInt(expectedEarnings),
        price: parseInt(price),
        actual_link: actualLink,
        status: 'available'
      }]);

      if (error) {
        setMessage('❌ Error: ' + error.message);
      } else {
        setMessage('✅ Job published successfully!');
        setTitle(''); setDescription(''); setExpectedEarnings(''); setPrice(''); setActualLink('');
        setTimeout(() => {
          onJobAdded();
          onClose();
        }, 1500);
      }
    } catch (err) {
      setMessage('❌ Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6 md:p-8 my-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl">✕</button>
        <h2 className="text-2xl font-bold text-white mb-6">🚀 Add New Job to Website</h2>
        <form onSubmit={handlePublish} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Job Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 resize-none" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Expected Earnings (KES)</label>
              <input type="number" value={expectedEarnings} onChange={(e) => setExpectedEarnings(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-emerald-400 font-bold focus:outline-none focus:border-emerald-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Unlock Price (KES)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-blue-400 font-bold focus:outline-none focus:border-blue-500" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Hidden Job Link</label>
            <input type="url" value={actualLink} onChange={(e) => setActualLink(e.target.value)} placeholder="https://..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" required />
          </div>
          {message && (
            <div className={`p-4 rounded-xl text-sm font-medium ${message.includes('❌') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
              {message}
            </div>
          )}
          <button type="submit" disabled={isLoading} className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-bold rounded-xl hover:scale-[1.01] transition disabled:opacity-50">
            {isLoading ? 'Publishing...' : 'Publish Job Now'}
          </button>
        </form>
      </div>
    </div>
  );
}