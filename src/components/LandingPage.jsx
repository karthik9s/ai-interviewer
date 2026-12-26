import { Brain, Zap, Layers, BarChart3, Mic, Camera, FileText, History, Trophy, ArrowRight, ChevronDown } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'Adaptive Questioning',
    description: 'AI dynamically adjusts question difficulty based on your responses and experience level for a truly personalized session.',
    color: 'from-blue-500/20 to-blue-600/10',
    iconColor: 'text-blue-400',
    border: 'border-blue-500/20',
  },
  {
    icon: Zap,
    title: 'Real-time Feedback',
    description: 'Get instant, detailed evaluations with strengths, weaknesses, and actionable insights after every answer.',
    color: 'from-purple-500/20 to-purple-600/10',
    iconColor: 'text-purple-400',
    border: 'border-purple-500/20',
  },
  {
    icon: Layers,
    title: 'Multiple Job Roles',
    description: 'Covers Python Developer, Data Scientist, AI Engineer, ML Engineer, Full Stack, and Data Analyst tracks.',
    color: 'from-emerald-500/20 to-emerald-600/10',
    iconColor: 'text-emerald-400',
    border: 'border-emerald-500/20',
  },
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    description: 'Detailed dashboard with competency radar charts, score breakdowns, and personalized improvement roadmaps.',
    color: 'from-amber-500/20 to-amber-600/10',
    iconColor: 'text-amber-400',
    border: 'border-amber-500/20',
  },
];

const roadmap = [
  { icon: Mic, label: 'Voice Interview' },
  { icon: Camera, label: 'Webcam Proctoring' },
  { icon: FileText, label: 'PDF Report Engine' },
  { icon: History, label: 'Historical Analytics' },
  { icon: Trophy, label: 'Leaderboard Ranking' },
];

export default function LandingPage({ onStart }) {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-white">AI Interviewer</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          <a href="#features" className="hover:text-white transition-colors duration-200">Features</a>
          <a href="#roadmap" className="hover:text-white transition-colors duration-200">Roadmap</a>
        </div>
        <button
          onClick={onStart}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium hover:opacity-90 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
        >
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        {/* Badge */}
        <div className="relative mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-blue-500/30 text-sm text-blue-400">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          AI-Powered Interview Platform
        </div>

        {/* Title */}
        <h1 className="relative text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-6">
          <span className="gradient-text">AI Interviewer</span>
        </h1>

        {/* Subtitle */}
        <p className="relative max-w-2xl text-lg md:text-xl text-slate-400 mb-12 leading-relaxed">
          Practice real technical interviews with an adaptive AI interviewer.
          Get instant feedback, detailed analytics, and land your dream role.
        </p>

        {/* CTAs */}
        <div className="relative flex flex-col sm:flex-row gap-4 mb-16">
          <button
            onClick={onStart}
            className="group flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg hover:opacity-90 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-blue-500/25 cursor-pointer"
          >
            Start Interview
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-200" />
          </button>
          <a
            href="#features"
            className="flex items-center gap-2 px-8 py-4 rounded-xl glass border border-slate-600 text-slate-300 font-semibold text-lg hover:border-slate-500 hover:text-white transition-all duration-300 hover:scale-[1.02]"
          >
            Learn More
            <ChevronDown size={20} />
          </a>
        </div>

        {/* Stats */}
        <div className="relative flex flex-wrap justify-center gap-8 md:gap-16 text-center">
          {[
            { value: '17', label: 'Job Roles' },
            { value: '10', label: 'Questions/Session' },
            { value: 'AI', label: 'Powered Feedback' },
            { value: '∞', label: 'Practice Sessions' },
          ].map(({ value, label }) => (
            <div key={label}>
              <div className="text-3xl font-black gradient-text">{value}</div>
              <div className="text-sm text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Everything you need to ace your interview
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              Purpose-built tools to simulate the real interview experience and accelerate your growth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description, color, iconColor, border }) => (
              <div
                key={title}
                className={`glass-hover glass rounded-2xl p-6 border ${border} bg-gradient-to-br ${color}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 glass border ${border}`}>
                  <Icon size={24} className={iconColor} />
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-slate-800/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg">Three steps to interview readiness</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Set Up Your Profile',
                desc: 'Choose your target role, experience level, and candidate name to personalize your session.',
                color: 'text-blue-400',
                bg: 'from-blue-500/10 to-transparent',
              },
              {
                step: '02',
                title: 'Answer 10 Questions',
                desc: 'Respond to AI-generated technical questions at your own pace with a live character counter.',
                color: 'text-purple-400',
                bg: 'from-purple-500/10 to-transparent',
              },
              {
                step: '03',
                title: 'Get Your Report',
                desc: 'Receive a comprehensive analysis with scores, competency breakdown, and improvement roadmap.',
                color: 'text-emerald-400',
                bg: 'from-emerald-500/10 to-transparent',
              },
            ].map(({ step, title, desc, color, bg }) => (
              <div key={step} className={`glass rounded-2xl p-8 border border-slate-700/50 bg-gradient-to-b ${bg} text-center`}>
                <div className={`text-5xl font-black ${color} opacity-50 mb-4`}>{step}</div>
                <h3 className="font-bold text-white text-xl mb-3">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap / Coming Soon */}
      <section id="roadmap" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Coming Soon</h2>
            <p className="text-slate-400">Powerful features on the horizon</p>
          </div>

          <div className="glass rounded-2xl border border-slate-700/50 p-6">
            <div className="flex flex-wrap justify-center gap-4">
              {roadmap.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="opacity-50 pointer-events-none flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-400"
                >
                  <Icon size={18} />
                  <span className="text-sm font-medium">{label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-500">Soon</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="glass rounded-3xl border border-blue-500/20 p-12 bg-gradient-to-br from-blue-500/10 to-purple-500/10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to practice?
            </h2>
            <p className="text-slate-400 mb-8 text-lg">
              Start your first AI-powered mock interview now — no account needed.
            </p>
            <button
              onClick={onStart}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg hover:opacity-90 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-blue-500/25 cursor-pointer"
            >
              Start Interview Now
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-200" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6 text-center text-slate-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain size={12} className="text-white" />
          </div>
          <span className="text-slate-500 font-medium">AI Interviewer</span>
        </div>
        <p>Built with React · Tailwind CSS · Lucide React</p>
      </footer>
    </div>
  );
}
