'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const FRIENDS_NEEDED = 20;

type ReferralInfo = {
  code: string;
  progress: number;
  needed: number;
  nextClaimAt: string | null;
};

export default function ReferralBanner() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [info, setInfo] = useState<ReferralInfo | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Remember the code from a friend's link, so the signup page can use it later
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      if (ref && /^[a-z0-9]{6,16}$/.test(ref)) {
        localStorage.setItem('jl_ref', ref);
      }
    } catch (err) {
      // Storage can be blocked in some browsers. The page still works without it.
    }

    const load = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setLoggedIn(true);
        const res = await fetch('/api/referral');
        if (res.ok) {
          setInfo(await res.json());
        }
      } catch (err) {
        // If this fails the banner simply shows the offer without progress
      }
    };
    load();
  }, []);

  const shareLink = () => {
    if (!info) return '';
    return window.location.origin + '/?ref=' + info.code;
  };

  const handleWhatsApp = () => {
    if (!info) return;
    const text =
      'Join me on JobLinks and unlock high-paying online jobs. Sign up with my link: ' + shareLink();
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('Could not copy. Please copy the link from the share message instead.');
    }
  };

  const progress = info ? Math.min(info.progress, info.needed) : 0;
  const needed = info ? info.needed : FRIENDS_NEEDED;

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 pb-16">
      <div className="max-w-2xl mx-auto bg-gradient-to-r from-emerald-500/10 via-slate-900/60 to-blue-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center">
        <h3 className="text-xl font-bold text-white mb-2">Invite {FRIENDS_NEEDED} friends, unlock 1 job free</h3>
        <p className="text-sm text-slate-400 mb-5">
          Share your link on WhatsApp. When {FRIENDS_NEEDED} friends join with it and make their first unlock, your next job is free.
          One free unlock every 30 days.
        </p>

        {!loggedIn && (
          <Link
            href="/signup"
            className="inline-block px-6 py-3 text-sm font-bold bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white rounded-xl transition"
          >
            Sign up to get your invite link
          </Link>
        )}

        {loggedIn && info && (
          <div className="space-y-4">
            <div>
              <div className="w-full max-w-xs mx-auto h-2.5 rounded-full bg-slate-700 overflow-hidden mb-2">
                <div
                  className="h-full bg-emerald-400 transition-all"
                  style={{ width: (progress / needed) * 100 + '%' }}
                />
              </div>
              <p className="text-sm text-slate-300">
                {progress} of {needed} friends counted
              </p>
              {progress >= needed && (
                <p className="text-sm text-emerald-400 mt-1">
                  You did it! Open any job, tap Unlock Link, then Claim free unlock.
                </p>
              )}
              {info.nextClaimAt && (
                <p className="text-xs text-slate-500 mt-1">
                  Your next free unlock is available after {new Date(info.nextClaimAt).toLocaleDateString()}.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="px-6 py-3 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition"
              >
                Share on WhatsApp
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-6 py-3 text-sm font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700 transition"
              >
                {copied ? 'Link copied!' : 'Copy my link'}
              </button>
            </div>
          </div>
        )}

        {loggedIn && !info && (
          <p className="text-sm text-slate-500">Loading your invite link...</p>
        )}
      </div>
    </section>
  );
}