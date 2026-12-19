'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type Testimonial = {
  id: string;
  name: string;
  town: string;
  comment: string;
  photo_url: string | null;
  active: boolean;
};

export default function AdminTestimonials() {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [items, setItems] = useState<Testimonial[]>([]);

  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [name, setName] = useState('');
  const [town, setTown] = useState('');
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await fetch('/api/admin/testimonials');
    if (!res.ok) {
      setAllowed(false);
      return;
    }
    const data = await res.json();
    setItems(data.testimonials || []);
    setAllowed(true);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await load();
      } catch (err) {
        setAllowed(false);
      } finally {
        setChecking(false);
      }
    };
    init();
  }, []);

  const resetForm = () => {
    setName('');
    setTown('');
    setComment('');
    setPhoto(null);
    setFileKey((k) => k + 1);
    setEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      let res: Response;
      if (editing) {
        res = await fetch('/api/admin/testimonials/' + editing.id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, town, comment }),
        });
      } else {
        const form = new FormData();
        form.append('name', name);
        form.append('town', town);
        form.append('comment', comment);
        if (photo) form.append('photo', photo);
        res = await fetch('/api/admin/testimonials', { method: 'POST', body: form });
      }

      const data = await res.json();
      if (!res.ok) {
        setMessage('Error: ' + (data.error || 'Something went wrong'));
      } else {
        setMessage(editing ? 'Testimonial updated!' : 'Testimonial added!');
        resetForm();
        await load();
      }
    } catch (err) {
      setMessage('Error: Network problem.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (t: Testimonial) => {
    setEditing(t);
    setName(t.name);
    setTown(t.town);
    setComment(t.comment);
    setPhoto(null);
    setFileKey((k) => k + 1);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleActive = async (t: Testimonial) => {
    const res = await fetch('/api/admin/testimonials/' + t.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !t.active }),
    });
    if (res.ok) {
      setItems(items.map((i) => (i.id === t.id ? { ...i, active: !t.active } : i)));
    } else {
      alert('Could not update the testimonial.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    const res = await fetch('/api/admin/testimonials/' + id, { method: 'DELETE' });
    if (res.ok) {
      setItems(items.filter((i) => i.id !== id));
      if (editing && editing.id === id) resetForm();
    } else {
      alert('Could not delete the testimonial.');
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

  const showingCount = items.filter((i) => i.active).length;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-6">
      <div className="max-w-4xl mx-auto mb-5 flex justify-between items-center">
        <div>
          <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Testimonials</h1>
          <p className="text-slate-500 text-xs mt-0.5">Real comments from real customers only.</p>
        </div>
        <Link href="/admin" className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700">Back to Admin</Link>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
          {editing && <span className="text-[11px] text-blue-400">Editing {editing.name}</span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" required />
          <input value={town} onChange={(e) => setTown(e.target.value)} placeholder="Town" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" required />
        </div>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What they said" rows={2} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none resize-none" required />

        {!editing && (
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Photo (optional, JPG, PNG or WebP, up to 2 MB). No photo shows a coloured circle with their first letter.</label>
            <input
              key={fileKey}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-white file:text-xs hover:file:bg-slate-700"
            />
          </div>
        )}

        {message && (
          <div className={`px-3 py-2 rounded-lg text-xs font-medium ${message.startsWith('Error') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>{message}</div>
        )}

        <div className="flex gap-2">
          <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white text-sm font-bold rounded-lg transition disabled:opacity-50">
            {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Add Testimonial'}
          </button>
          {editing && (
            <button type="button" onClick={() => { resetForm(); setMessage(''); }} className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-lg border border-slate-700 transition">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white">All Testimonials ({items.length})</h2>
          <span className="text-[11px] text-slate-500">{showingCount} showing on site</span>
        </div>

        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((t) => (
              <div
                key={t.id}
                className={`bg-slate-900 border rounded-xl p-3 flex flex-col gap-2 ${editing && editing.id === t.id ? 'border-blue-500/60' : 'border-slate-800'} ${t.active ? '' : 'opacity-60'}`}
              >
                <div className="flex items-center gap-3">
                  {t.photo_url ? (
                    <img src={t.photo_url} alt={t.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {t.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{t.name} <span className="text-slate-500 font-normal">· {t.town}</span></p>
                    <p className={`text-[11px] flex items-center gap-1 ${t.active ? 'text-emerald-400' : 'text-orange-400'}`}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${t.active ? 'bg-emerald-400' : 'bg-orange-400'}`}></span>
                      {t.active ? 'Showing on site' : 'Hidden'}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 break-words">{t.comment}</p>

                <div className="flex gap-1.5">
                  <button onClick={() => startEdit(t)} className="flex-1 text-[11px] bg-blue-600 hover:bg-blue-500 text-white py-1.5 rounded-md transition">Edit</button>
                  <button onClick={() => toggleActive(t)} className="flex-1 text-[11px] bg-slate-700 hover:bg-slate-600 text-white py-1.5 rounded-md transition">{t.active ? 'Hide' : 'Show'}</button>
                  <button onClick={() => handleDelete(t.id)} className="flex-1 text-[11px] bg-red-600 hover:bg-red-500 text-white py-1.5 rounded-md transition">Delete</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-500">No testimonials yet.</div>
        )}
      </div>
    </main>
  );
}