'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AddJobPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expectedEarnings, setExpectedEarnings] = useState('');
  const [price, setPrice] = useState('');
  const [actualLink, setActualLink] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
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
        setMessage('✅ Job published successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = '/admin';
        }, 1500);
      }
    } catch (err) {
      setMessage('❌ A network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header with Back Button */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Add New Job
            </h1>
            <p className="text-slate-400 text-sm mt-1">Fill in the details below</p>
          </div>
          <Link
            href="/admin"
            className="px-5 py-2.5 text-sm font-medium bg-slate-800 hover:bg-slate-700 rounded-lg transition border border-slate-700 flex items-center gap-2"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* The Form */}
        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 md:p-8">
          <form onSubmit={handlePublish} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Job Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Data Entry Specialist"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe what the user needs to do..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Expected Earnings (KES)</label>
                <input
                  type="number"
                  value={expectedEarnings}
                  onChange={(e) => setExpectedEarnings(e.target.value)}
                  placeholder="e.g., 1500"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Unlock Price (KES)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g., 200"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-blue-400 font-bold focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Hidden Job Link</label>
              <input
                type="url"
                value={actualLink}
                onChange={(e) => setActualLink(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-medium ${message.includes('❌') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-bold rounded-xl hover:scale-[1.01] transition disabled:opacity-50"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Job Now'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}