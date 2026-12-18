'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeView, setActiveView] = useState<string | null>(null);

  // Form State
  const [editingJob, setEditingJob] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expectedEarnings, setExpectedEarnings] = useState('');
  const [price, setPrice] = useState('');
  const [actualLink, setActualLink] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Access State
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  // Data State
  const [realJobs, setRealJobs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0, todayRevenue: 0, weekRevenue: 0, monthRevenue: 0, yearRevenue: 0,
    totalUsers: 0, activeJobs: 0
  });

  const loadJobs = async () => {
    const res = await fetch('/api/admin/jobs');
    if (res.ok) {
      const data = await res.json();
      setRealJobs(data.jobs || []);
      setStats(prev => ({ ...prev, activeJobs: (data.jobs || []).length }));
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const statsRes = await fetch('/api/admin/stats');
        if (!statsRes.ok) {
          setAllowed(false);
          setChecking(false);
          return;
        }
        const statsData = await statsRes.json();
        setStats(prev => ({
          ...prev,
          totalRevenue: statsData.totalRevenue,
          todayRevenue: statsData.todayRevenue,
          weekRevenue: statsData.weekRevenue,
          monthRevenue: statsData.monthRevenue,
          yearRevenue: statsData.yearRevenue,
          totalUsers: statsData.totalUsers,
        }));
        setAllowed(true);
        await loadJobs();
      } catch (err) {
        console.log('Admin load error');
        setAllowed(false);
      } finally {
        setChecking(false);
      }
    };
    loadData();
  }, []);

  const handleEditClick = (job: any) => {
    setEditingJob(job);
    setTitle(job.title);
    setDescription(job.description);
    setExpectedEarnings(String(job.expected_earnings));
    setPrice(String(job.price));
    setActualLink(job.actual_link);
    setIsFormOpen(true);
    setMessage('');
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setExpectedEarnings(''); setPrice(''); setActualLink('');
    setEditingJob(null);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    try {
      const payload = {
        title,
        description,
        expected_earnings: expectedEarnings,
        price,
        actual_link: actualLink,
      };

      const res = editingJob
        ? await fetch('/api/admin/jobs/' + editingJob.id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/admin/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const data = await res.json();

      if (!res.ok) {
        setMessage('Error: ' + (data.error || 'Something went wrong'));
      } else {
        setMessage('Job ' + (editingJob ? 'updated' : 'published') + ' successfully!');
        resetForm();
        setIsFormOpen(false);
        await loadJobs();
      }
    } catch (err) {
      setMessage('Error: Network problem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (confirm('Delete this job?')) {
      const res = await fetch('/api/admin/jobs/' + id, { method: 'DELETE' });
      if (res.ok) {
        setRealJobs(realJobs.filter(job => job.id !== id));
        setStats(prev => ({ ...prev, activeJobs: prev.activeJobs - 1 }));
      } else {
        alert('Could not delete the job.');
      }
    }
  };

  const handleCardClick = (id: string) => setActiveView(activeView === id ? null : id);

  const renderView = () => {
    switch (activeView) {
      case 'revenue':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">Revenue Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Today', value: stats.todayRevenue },
                { label: 'This Week', value: stats.weekRevenue },
                { label: 'This Month', value: stats.monthRevenue },
                { label: 'This Year', value: stats.yearRevenue },
              ].map((item) => (
                <div key={item.label} className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-center">
                  <p className="text-slate-400 text-sm mb-2">{item.label}</p>
                  <p className="text-2xl font-bold text-emerald-400">KES {item.value.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">Registered Users ({stats.totalUsers})</h3>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-center">
              <p className="text-4xl font-bold text-purple-400 mb-2">{stats.totalUsers}</p>
              <p className="text-slate-400">Total registered users</p>
            </div>
          </div>
        );
      case 'jobs':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">Active Jobs ({realJobs.length})</h3>
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              {realJobs.length > 0 ? realJobs.map((job) => (
                <div key={job.id} className="flex justify-between items-center p-4 border-b border-slate-800 last:border-0 hover:bg-slate-900 transition">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="font-medium text-white truncate">{job.title}</p>
                    <p className="text-xs text-slate-500 truncate">{job.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-blue-400">KES {job.price}</span>
                    <button onClick={() => handleEditClick(job)} className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition">Edit</button>
                    <button onClick={() => handleDeleteJob(job.id)} className="text-xs bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg transition">Delete</button>
                  </div>
                </div>
              )) : <div className="p-8 text-center text-slate-500">No jobs yet.</div>}
            </div>
          </div>
        );
      default:
        return <div className="text-slate-400 text-center py-10">Click a card above to view details.</div>;
    }
  };

  if (checking) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Checking admin access...</p>
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Admins only</h1>
          <p className="text-slate-400 mb-6">Please log in with an admin account to view this page.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/login" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded-lg">Login</Link>
            <Link href="/" className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700">Back to site</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Admin Command Center</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your platform with precision.</p>
        </div>
        <Link href="/" className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700">Back to Site</Link>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <button onClick={() => handleCardClick('revenue')} className={`text-left p-4 rounded-xl border transition ${activeView === 'revenue' ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-slate-900/50 border-slate-800'}`}>
          <p className="text-xl font-bold text-emerald-400">KES {stats.totalRevenue.toLocaleString()}</p>
          <p className="text-xs text-slate-400">Total Revenue</p>
        </button>
        <button onClick={() => handleCardClick('users')} className={`text-left p-4 rounded-xl border transition ${activeView === 'users' ? 'bg-purple-500/10 border-purple-500/50' : 'bg-slate-900/50 border-slate-800'}`}>
          <p className="text-xl font-bold text-purple-400">{stats.totalUsers}</p>
          <p className="text-xs text-slate-400">Registered Users</p>
        </button>
        <button onClick={() => handleCardClick('jobs')} className={`text-left p-4 rounded-xl border transition ${activeView === 'jobs' ? 'bg-orange-500/10 border-orange-500/50' : 'bg-slate-900/50 border-slate-800'}`}>
          <p className="text-xl font-bold text-orange-400">{realJobs.length}</p>
          <p className="text-xs text-slate-400">Active Jobs</p>
        </button>
        <Link href="/admin/activity" className="text-left p-4 rounded-xl border bg-slate-900/50 border-slate-800 hover:bg-slate-900">
          <p className="text-xl font-bold text-blue-400">View All</p>
          <p className="text-xs text-slate-400">Recent Activity</p>
        </Link>
        <Link href="/admin/testimonials" className="text-left p-4 rounded-xl border bg-slate-900/50 border-slate-800 hover:bg-slate-900">
          <p className="text-xl font-bold text-pink-400">Manage</p>
          <p className="text-xs text-slate-400">Testimonials</p>
        </Link>
      </div>

      {activeView && (
        <div className="max-w-5xl mx-auto bg-slate-900/30 border border-slate-800 rounded-2xl p-6 mb-8">
          <div className="flex justify-end"><button onClick={() => setActiveView(null)} className="text-slate-400 hover:text-white">Close</button></div>
          {renderView()}
        </div>
      )}

      <div className="max-w-5xl mx-auto mb-8">
        <button
          onClick={() => {
            setIsFormOpen(!isFormOpen);
            if (!isFormOpen) { resetForm(); setMessage(''); }
          }}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 text-lg"
        >
          <span className="text-2xl">+</span> {isFormOpen ? 'Hide Form' : 'Add Job to Website'}
        </button>

        {isFormOpen && (
          <form onSubmit={handlePublish} className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">{editingJob ? 'Edit Job' : 'Create New Job'}</h2>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job Title" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" required />
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={3} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none resize-none" required />
            <div className="grid grid-cols-2 gap-4">
              <input type="number" value={expectedEarnings} onChange={(e) => setExpectedEarnings(e.target.value)} placeholder="Expected Earnings (KES)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-emerald-400 font-bold focus:border-emerald-500 outline-none" required />
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Unlock Price (KES)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-blue-400 font-bold focus:border-blue-500 outline-none" required />
            </div>
            <input type="url" value={actualLink} onChange={(e) => setActualLink(e.target.value)} placeholder="Hidden Job Link (https://...)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" required />
            {message && <div className={`p-4 rounded-xl text-sm font-medium ${message.startsWith('Error') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>{message}</div>}
            <button type="submit" disabled={isSubmitting} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition disabled:opacity-50">
              {isSubmitting ? 'Processing...' : (editingJob ? 'Update Job' : 'Publish Job Now')}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}