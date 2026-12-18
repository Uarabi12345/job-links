'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import JobCard from './JobCard';

export default function JobFeed() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('id, title, description, expected_earnings, price, status, created_at')
          .eq('status', 'available')
          .order('created_at', { ascending: false });

        if (!error && data) setJobs(data);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  if (loading) return <div className="text-center py-12 text-slate-400">Loading available jobs...</div>;
  if (jobs.length === 0) return <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed"><p className="text-slate-400 text-lg">No jobs available right now.</p></div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {jobs.map((job) => (
        <JobCard key={job.id} id={job.id} title={job.title} description={job.description} expectedEarnings={job.expected_earnings} price={job.price} />
      ))}
    </div>
  );
}