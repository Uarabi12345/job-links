'use client';

import { useState } from 'react';

const steps = [
  {
    icon: '🔓',
    color: 'bg-blue-500/10 border-blue-500/20',
    title: '1. Unlock Access',
    short: 'Get instant access to high-paying jobs for as low as KES 100',
    details: [
      'Create a free account and log in.',
      'Pick a job from the Available Jobs list and tap Unlock.',
      'Enter your M-Pesa number, then type your PIN on the prompt that appears on your phone.',
      'As soon as the payment is confirmed, the job link opens for you.',
    ],
  },
  {
    icon: '💼',
    color: 'bg-emerald-500/10 border-emerald-500/20',
    title: '2. Do the Job',
    short: 'Complete simple online tasks from anywhere in the world',
    details: [
      'Open the link you unlocked and follow the instructions.',
      'All you need is a phone or computer and an internet connection.',
      'Work at your own pace, from wherever you are.',
    ],
  },
  {
    icon: '💰',
    color: 'bg-purple-500/10 border-purple-500/20',
    title: '3. Get Paid Big',
    short: 'Earn up to KES 5,000 per job, paid directly to M-Pesa',
    details: [
      'Complete the tasks as described in the job.',
      'Your earnings are sent straight to your M-Pesa.',
      'Come back any time to unlock more jobs.',
    ],
  },
];

export default function HowItWorks() {
  const [open, setOpen] = useState(false);

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
      <div className="text-center mb-8">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-3 px-8 py-4 text-xl md:text-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 rounded-2xl shadow-2xl transition"
        >
          How It Works
          <span className={`text-base transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>▼</span>
        </button>
        {!open && <p className="mt-3 text-sm text-slate-400">Tap to see how it works</p>}
      </div>

      {open && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div key={step.title} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 text-center">
              <div className={`w-16 h-16 mx-auto mb-4 border rounded-2xl flex items-center justify-center text-3xl ${step.color}`}>
                {step.icon}
              </div>
              <h4 className="text-xl font-bold text-white mb-2">{step.title}</h4>
              <p className="text-slate-300 mb-4">{step.short}</p>
              <ul className="text-left text-sm text-slate-400 space-y-2">
                {step.details.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="text-emerald-400">✓</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}