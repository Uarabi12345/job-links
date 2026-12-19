'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import ReferralClaim from './ReferralClaim';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobTitle: string;
  price: number;
  jobId: string;
}

export default function UnlockModal({ isOpen, onClose, jobTitle, price, jobId }: UnlockModalProps) {
  const router = useRouter();

  // 1. ALL useState hooks MUST be at the top, before any returns
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unlockedLink, setUnlockedLink] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(null);

  // 2. ALL useEffect hooks MUST be at the top, before any returns
  useEffect(() => {
    if (isOpen) {
      const checkAuth = async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            onClose();
            router.push('/login');
            return;
          }
          setUserId(user.id);
          setCheckingAuth(false);
        } catch (err) {
          console.error('Auth check failed:', err);
          setCheckingAuth(false);
        }
      };
      checkAuth();
    } else {
      // Reset state when modal closes
      setCheckingAuth(true);
      setCheckoutRequestId(null);
    }
  }, [isOpen, onClose, router]);

  // REPLACED: Secure polling useEffect
  useEffect(() => {
    if (!checkoutRequestId) return;

    const pollInterval = setInterval(async () => {
      try {
        const statusRes = await fetch(`/api/mpesa/status?id=${checkoutRequestId}`); const pending = await statusRes.json();

        if (pending?.status === 'completed') {
          clearInterval(pollInterval);

          // SECURITY FIX: Fetch the link securely from our new API route
          const res = await fetch(`/api/jobs/${jobId}/link`);
          const data = await res.json();

          if (res.ok && data.link) {
            setUnlockedLink(data.link);
            setMessage('\u2705 Payment confirmed! Job unlocked.');
          } else {
            setMessage('\u274C Payment successful, but could not fetch link.');
          }
          setIsLoading(false);
        } else if (pending?.status === 'failed') {
          clearInterval(pollInterval);
          setIsLoading(false);
          setMessage('\u274C Payment failed or cancelled.');
        }
      } catch (err) {
        clearInterval(pollInterval);
        setIsLoading(false);
        setMessage('\u274C Error checking payment status.');
      }
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [checkoutRequestId, jobId]);

  // 3. NOW it is safe to have early returns, because all hooks are already declared
  if (!isOpen) return null;

  if (checkingAuth) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 text-center">
          <p className="text-white">Checking your account...</p>
        </div>
      </div>
    );
  }

  // 4. Helper functions
  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: phone,
          amount: price,
          jobId: jobId,
          userId: userId
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to initiate payment');

      setCheckoutRequestId(data.checkoutRequestID);
      setMessage('\u{1F4F1} Check your phone! Enter your M-Pesa PIN to complete the payment.');
    } catch (err: any) {
      setIsLoading(false);
      setMessage(`\u274C ${err.message}`);
    }
  };

  // Runs after a free unlock was claimed with 5 invited friends
  const handleClaimed = async () => {
    try {
      const res = await fetch(`/api/jobs/${jobId}/link`);
      const data = await res.json();

      if (res.ok && data.link) {
        setUnlockedLink(data.link);
        setMessage('\u2705 Free unlock claimed! Job unlocked.');
      } else {
        setMessage('\u274C Free unlock claimed, but could not fetch the link. Please close and reopen this job.');
      }
    } catch (err) {
      setMessage('\u274C Error loading the link. Please close and reopen this job.');
    }
  };

  const handleClose = () => {
    setPhone('');
    setMessage('');
    setUnlockedLink(null);
    setIsLoading(false);
    setCheckingAuth(true);
    setCheckoutRequestId(null);
    onClose();
  };

  // 5. Main JSX return
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <button onClick={handleClose} className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl">{'\u2715'}</button>

        <h2 className="text-xl font-bold text-white mb-2">{'\u{1F513}'} Unlock Job</h2>
        <p className="text-sm text-slate-400 mb-6">{jobTitle}</p>

        {unlockedLink && (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <p className="text-emerald-400 font-bold mb-2">{'\u2705'} Job Unlocked!</p>
              <a
                href={unlockedLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition"
              >
                Open Job Link {'\u2192'}
              </a>
            </div>
            <button onClick={handleClose} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition">
              Close
            </button>
          </div>
        )}

        {!unlockedLink && (
          <>
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">M-Pesa Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712345678"
                  disabled={isLoading}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
                  required
                />
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Amount:</span>
                  <span className="text-white font-bold">KES {price}</span>
                </div>
              </div>
              {message && (
                <div className={`p-3 rounded-xl text-sm ${message.includes('\u274C') ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                  {message}
                </div>
              )}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Waiting for M-Pesa...' : `Pay KES ${price} via M-Pesa`}
              </button>
            </form>

            {!isLoading && <ReferralClaim jobId={jobId} onClaimed={handleClaimed} />}
          </>
        )}
      </div>
    </div>
  );
}