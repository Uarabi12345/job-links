'use client';

import { useState, useEffect } from 'react';

interface ReferralClaimProps {
  jobId: string;
  onClaimed: () => void;
}

type ReferralInfo = {
  progress: number;
  needed: number;
  nextClaimAt: string | null;
};

export default function ReferralClaim({ jobId, onClaimed }: ReferralClaimProps) {
  const [info, setInfo] = useState<ReferralInfo | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/referral');
        if (res.ok) {
          setInfo(await res.json());
        }
      } catch (err) {
        // If this fails the box simply stays hidden. Paying still works.
      }
    };
    load();
  }, []);

  if (!info) return null;

  const counted = Math.min(info.progress, info.needed);
  const ready = info.progress >= info.needed && !info.nextClaimAt;

  const handleClaim = async () => {
    setClaiming(true);
    setError('');
    try {
      const res = await fetch('/api/referral/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not claim the free unlock.');
        setClaiming(false);
        return;
      }
      onClaimed();
    } catch (err) {
      setError('Network problem. Please try again.');
      setClaiming(false);
    }
  };

  return (
    <div className="mt-6 pt-5 border-t border-slate-800">
      <p className="text-sm font-medium text-white mb-1">Invite friends, unlock free</p>
      <p className="text-xs text-slate-400 mb-3">
        {counted} of {info.needed} friends counted. A friend counts after joining with your link and making their first unlock.
      </p>

      {error && (
        <div className="mb-3 p-3 bg-red-500/10 text-red-400 rounded-xl text-sm">{error}</div>
      )}

      {ready ? (
        <button
          type="button"
          onClick={handleClaim}
          disabled={claiming}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold rounded-xl transition disabled:opacity-50"
        >
          {claiming ? 'Claiming...' : 'Claim free unlock'}
        </button>
      ) : info.nextClaimAt ? (
        <p className="text-xs text-slate-500">
          Your next free unlock is available after {new Date(info.nextClaimAt).toLocaleDateString()}.
        </p>
      ) : (
        <p className="text-xs text-slate-500">
          Share your link from the home page. Your free unlock appears here when {info.needed} friends are counted.
        </p>
      )}
    </div>
  );
}