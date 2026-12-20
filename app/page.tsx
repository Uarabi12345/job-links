import JobFeed from '@/components/JobFeed';
import Navbar from '@/components/Navbar';
import HowItWorks from '@/components/HowItWorks';
import Testimonials from '@/components/Testimonials';
import ReferralBanner from '@/components/ReferralBanner';
import OnlineBadge from '@/components/OnlineBadge';
import ChristmasBanner from '@/components/ChristmasBanner';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>

      <OnlineBadge />

      <nav className="relative z-10 flex justify-between items-center p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">JobLinks</h1>
        <Navbar />
      </nav>

      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-20 text-center">
        <div className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full">💰 Premium Exclusive Gigs</div>
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
          Unlock High-Paying <br />
          <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">Online Jobs Today.</span>
        </h2>
        <p className="max-w-2xl mx-auto text-lg text-slate-400 mb-10">We connect you to verified, high-paying online tasks. Pay a small fee to unlock the link, do the job, and earn big. It's that simple.</p>

        <div className="max-w-md mx-auto p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div><p className="text-2xl font-bold text-white">500+</p><p className="text-xs text-slate-400">Jobs Posted</p></div>
            <div className="border-x border-white/10"><p className="text-2xl font-bold text-emerald-400">1.5M</p><p className="text-xs text-slate-400">KES Earned</p></div>
            <div><p className="text-2xl font-bold text-white">24/7</p><p className="text-xs text-slate-400">Support</p></div>
          </div>
        </div>
      </section>

      <ChristmasBanner />

      <HowItWorks />

      <ReferralBanner />

      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-bold text-white">Available Jobs</h3>
          <span className="text-sm text-slate-400">First come, first served</span>
        </div>
        <JobFeed />
      </section>

      <Testimonials />
    </main>
  );
}