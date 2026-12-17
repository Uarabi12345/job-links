'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ActivityPage() {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock Data (We will replace this with real Supabase data soon!)
  const activities = [
    { id: 1, user: 'John Doe', email: 'john***@gmail.com', action: 'Unlocked Data Entry', amount: 'KES 200', time: '2 mins ago', status: 'Success' },
    { id: 2, user: 'Mary W.', email: 'mary***@yahoo.com', action: 'Registered Account', amount: '-', time: '15 mins ago', status: 'Pending' },
    { id: 3, user: 'Kevin O.', email: 'kev***@gmail.com', action: 'Unlocked App Review', amount: 'KES 350', time: '1 hour ago', status: 'Success' },
    { id: 4, user: 'Alice M.', email: 'alice***@gmail.com', action: 'Unlocked Survey', amount: 'KES 100', time: '2 hours ago', status: 'Success' },
    { id: 5, user: 'Brian K.', email: 'brian***@safaricom.co.ke', action: 'Failed Payment', amount: 'KES 200', time: '3 hours ago', status: 'Failed' },
  ];

  // Filter activities based on search
  const filteredActivities = activities.filter(act => 
    act.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    act.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      {/* Header with Back and Close */}
      <div className="max-w-5xl mx-auto mb-8 flex justify-between items-center">
        <Link href="/admin" className="flex items-center gap-2 text-slate-400 hover:text-white transition group">
          <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
          <span className="font-medium">Back to Dashboard</span>
        </Link>
        
        <button 
          onClick={() => window.history.back()} 
          className="p-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 rounded-full transition"
          title="Close"
        >
          ✕
        </button>
      </div>

      {/* Page Title & Search */}
      <div className="max-w-5xl mx-auto mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Recent Activity</h1>
        <p className="text-slate-400 text-sm mb-6">Track all user registrations, unlocks, and payments in real-time.</p>
        
        {/* Search Bar */}
        <div className="relative max-w-md">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
          <input 
            type="text" 
            placeholder="Search by user name or action..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Activity Table */}
      <div className="max-w-5xl mx-auto bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/50 border-b border-slate-800">
              <tr className="text-slate-400 text-sm">
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Action</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-800">
              {filteredActivities.length > 0 ? (
                filteredActivities.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{act.user}</p>
                      <p className="text-xs text-slate-500">{act.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{act.action}</td>
                    <td className="px-6 py-4 font-bold text-emerald-400">{act.amount}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                        act.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' :
                        act.status === 'Failed' ? 'bg-red-500/10 text-red-400' :
                        'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {act.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">{act.time}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No activities found matching "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex justify-between items-center text-sm text-slate-400">
          <span>Showing 1 to {filteredActivities.length} of 128 entries</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-slate-800 rounded-lg hover:bg-slate-700 transition disabled:opacity-50" disabled>Previous</button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition">Next</button>
          </div>
        </div>
      </div>
    </main>
  );
}