
import React, { useState, useEffect } from 'react';
import { AppView, Level, UserProgress, AuthState } from './types';
import { LEVELS, PREMIUM_PRICE } from './constants';
import Layout from './components/Layout';
import VoiceSession from './components/VoiceSession';
import { 
  Play, 
  Lock, 
  CheckCircle, 
  TrendingUp, 
  Clock, 
  Star, 
  Award, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Mail,
  Lock as LockIcon,
  ChevronRight
} from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.LANDING);
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, user: null });
  const [progress, setProgress] = useState<UserProgress>({
    currentLevel: 1,
    unlockedLevels: [1],
    isPremium: false,
    subscriptionExpiry: null,
    totalSpeakingTime: 0
  });
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);

  // Persistence
  useEffect(() => {
    const savedProgress = localStorage.getItem('sarah_progress');
    const savedAuth = localStorage.getItem('sarah_auth');
    if (savedProgress) setProgress(JSON.parse(savedProgress));
    if (savedAuth) {
      const parsedAuth = JSON.parse(savedAuth);
      setAuth(parsedAuth);
      if (parsedAuth.isAuthenticated) setActiveView(AppView.DASHBOARD);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sarah_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('sarah_auth', JSON.stringify(auth));
  }, [auth]);

  const handleStartLesson = (level: Level) => {
    if (level.id > 1 && !progress.unlockedLevels.includes(level.id) && !progress.isPremium) {
      setActiveView(AppView.SUBSCRIPTION);
      return;
    }
    setActiveLevel(level);
    setActiveView(AppView.LEARN);
  };

  const handleLessonComplete = () => {
    if (activeLevel) {
      const nextId = activeLevel.id + 1;
      setProgress(prev => ({
        ...prev,
        unlockedLevels: [...new Set([...prev.unlockedLevels, nextId])],
        currentLevel: Math.max(prev.currentLevel, nextId),
        totalSpeakingTime: prev.totalSpeakingTime + 300 // Simulating 5 mins per lesson
      }));
    }
    setActiveView(AppView.DASHBOARD);
    setActiveLevel(null);
  };

  const handleSubscribe = async () => {
    // Check if user has selected key for Veo/advanced models if we were using them
    // For this specific app, we just simulate a payment
    const confirmPayment = window.confirm(`Pay ₹${PREMIUM_PRICE} via UPI for 30 days of full access?`);
    if (confirmPayment) {
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + 30);
      setProgress(prev => ({
        ...prev,
        isPremium: true,
        subscriptionExpiry: expiry.toISOString()
      }));
      alert("Payment successful! Premium features unlocked.");
      setActiveView(AppView.DASHBOARD);
    }
  };

  const handleLogout = () => {
    setAuth({ isAuthenticated: false, user: null });
    setActiveView(AppView.LANDING);
  };

  const renderAuth = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-gray-500">Sign in to continue your English journey</p>
        </div>
        
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          setAuth({ isAuthenticated: true, user: { name: 'Student', email: 'student@example.com' } });
          setActiveView(AppView.DASHBOARD);
        }}>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <Mail className="w-4 h-4 mr-2" /> Email Address
            </label>
            <input 
              type="email" 
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <LockIcon className="w-4 h-4 mr-2" /> Password
            </label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
          >
            Start Learning
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-500">
          New to Sarah? <button onClick={() => {}} className="text-indigo-600 font-bold">Create an account</button>
        </div>
      </div>
    </div>
  );

  const renderLanding = () => (
    <div className="min-h-screen flex flex-col">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-2 text-indigo-600 font-bold text-2xl">
          <CheckCircle className="w-8 h-8" />
          <span>Sarah</span>
        </div>
        <div className="space-x-4">
          <button onClick={() => setActiveView(AppView.AUTH)} className="text-gray-600 font-medium">Login</button>
          <button onClick={() => setActiveView(AppView.AUTH)} className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold shadow-md">Join Free</button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-5xl mx-auto w-full">
        <div className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-indigo-600 uppercase bg-indigo-50 rounded-full">
          AI-Powered Voice Tutor
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
          Master English by <br/><span className="text-indigo-600 italic underline decoration-indigo-200">Just Speaking</span>.
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl">
          Meet Sarah, your personal AI tutor who helps you gain speaking confidence through human-like conversation. No boring books, just talking.
        </p>
        
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
          <button 
            onClick={() => setActiveView(AppView.AUTH)}
            className="flex items-center justify-center space-x-3 bg-indigo-600 text-white px-12 py-5 rounded-2xl text-xl font-bold shadow-2xl shadow-indigo-300 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
          >
            <Play className="fill-current w-6 h-6" />
            <span>Start Speaking</span>
          </button>
          <div className="flex flex-col justify-center text-left">
            <div className="flex -space-x-2 mb-2">
              {[1, 2, 3, 4].map(i => (
                <img key={i} src={`https://picsum.photos/seed/${i+10}/50/50`} className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
              ))}
            </div>
            <p className="text-sm text-gray-500 font-medium">Joined by 10,000+ students this month</p>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {[
            { title: "Voice-First", desc: "Learn by talking naturally, not just tapping screens.", icon: TrendingUp },
            { title: "Personal Coach", desc: "Sarah corrects your grammar and pronunciation instantly.", icon: Award },
            { title: "55 Levels", desc: "From basic words to advanced business conversation.", icon: Star },
          ].map((feature, i) => (
            <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 mx-auto md:mx-0">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 text-center md:text-left">{feature.title}</h3>
              <p className="text-gray-500 text-center md:text-left">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );

  const renderDashboard = () => {
    const currentLevel = LEVELS.find(l => l.id === progress.currentLevel) || LEVELS[0];
    const stats = [
      { label: "Speaking Time", value: `${Math.round(progress.totalSpeakingTime / 60)} min`, icon: Clock },
      { label: "Levels Mastered", value: progress.unlockedLevels.length - 1, icon: Award },
      { label: "Current Streak", value: "3 Days", icon: TrendingUp },
    ];

    return (
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hello, {auth.user?.name}!</h1>
            <p className="text-gray-500">Ready for your next English lesson with Sarah?</p>
          </div>
          <div className="flex items-center space-x-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-bold text-sm">
            <Star className="w-4 h-4 fill-current" />
            <span>Level {progress.currentLevel} / 55</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center space-x-4 shadow-sm">
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <s.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-medium">{s.label}</p>
                <p className="text-xl font-bold text-gray-800">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
          <div className="relative z-10 max-w-lg">
            <h2 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">Continue Learning</h2>
            <h3 className="text-4xl font-bold mb-4">{currentLevel.title}</h3>
            <p className="text-indigo-100 mb-8 text-lg">{currentLevel.description}</p>
            <button 
              onClick={() => handleStartLesson(currentLevel)}
              className="flex items-center space-x-3 bg-white text-indigo-600 px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-900/20 hover:scale-105 transition-transform active:scale-95"
            >
              <Play className="fill-current w-5 h-5" />
              <span>Start Speaking Now</span>
            </button>
          </div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-10 scale-150 rotate-12 hidden lg:block">
            <MessageSquare className="w-64 h-64" />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Progress</h2>
            <button onClick={() => setActiveView(AppView.LEVELS)} className="text-indigo-600 font-bold flex items-center">
              View all 55 levels <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex space-x-2">
            {LEVELS.slice(0, 55).map(l => (
              <div 
                key={l.id} 
                className={`h-2 flex-1 rounded-full ${
                  progress.unlockedLevels.includes(l.id) ? 'bg-indigo-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-400 mt-3 font-medium">You are ahead of 78% of new students!</p>
        </div>
      </div>
    );
  };

  const renderLevels = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">All Levels</h1>
        <p className="text-gray-500">Master spoken English step-by-step from beginner to advanced.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LEVELS.map((level) => {
          const isUnlocked = progress.unlockedLevels.includes(level.id);
          const isCurrent = progress.currentLevel === level.id;
          
          return (
            <button
              key={level.id}
              onClick={() => isUnlocked && handleStartLesson(level)}
              disabled={!isUnlocked}
              className={`p-6 rounded-3xl border text-left transition-all ${
                isCurrent 
                  ? 'bg-indigo-50 border-indigo-200 shadow-md ring-2 ring-indigo-500 ring-opacity-20' 
                  : isUnlocked 
                  ? 'bg-white border-gray-200 hover:border-indigo-300 shadow-sm' 
                  : 'bg-gray-50 border-gray-100 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${
                  level.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : 
                  level.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700' : 
                  'bg-purple-100 text-purple-700'
                }`}>
                  {level.difficulty}
                </span>
                {isUnlocked ? (
                  <CheckCircle className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{level.title}</h3>
              <p className="text-sm text-gray-500">{level.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderSubscription = () => (
    <div className="max-w-3xl mx-auto space-y-12 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Go Premium</h1>
        <p className="text-xl text-gray-500">Unlock Sarah's full potential for better feedback.</p>
      </div>

      <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-indigo-100 border border-indigo-50 flex flex-col items-center">
        <div className="bg-indigo-50 text-indigo-600 px-6 py-2 rounded-full font-bold mb-6">
          MOST POPULAR PLAN
        </div>
        <div className="flex items-baseline mb-10">
          <span className="text-3xl font-bold text-gray-400 mr-2">₹</span>
          <span className="text-7xl font-extrabold text-gray-900">2</span>
          <span className="text-xl text-gray-500 ml-2">/ month</span>
        </div>

        <ul className="space-y-4 w-full max-w-md mb-12">
          {[
            "Instant Grammar Corrections",
            "Unlimited Speaking Practice",
            "Unlock all 55 Levels",
            "Advanced Business Vocabulary",
            "Premium Voice Support",
            "No Auto-Renewal (Manual Pay)"
          ].map((feat, i) => (
            <li key={i} className="flex items-center space-x-3 text-lg text-gray-700">
              <ShieldCheck className="w-6 h-6 text-green-500 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <button 
          onClick={handleSubscribe}
          className="w-full bg-indigo-600 text-white py-6 rounded-3xl text-2xl font-bold shadow-2xl shadow-indigo-300 hover:bg-indigo-700 transition-all flex items-center justify-center space-x-3"
        >
          <CreditCard className="w-6 h-6" />
          <span>Pay ₹2 Now</span>
        </button>
        <p className="mt-4 text-sm text-gray-400">Secure one-time payment via UPI</p>
      </div>

      <div className="text-center">
        <p className="text-gray-500">Need help? Contact support@sarah-ai.com</p>
      </div>
    </div>
  );

  const renderContent = () => {
    if (activeView === AppView.AUTH) return renderAuth();
    if (activeView === AppView.LANDING) return renderLanding();
    if (activeView === AppView.DASHBOARD) return renderDashboard();
    if (activeView === AppView.LEVELS) return renderLevels();
    if (activeView === AppView.SUBSCRIPTION) return renderSubscription();
    if (activeView === AppView.LEARN && activeLevel) {
      return (
        <VoiceSession 
          level={activeLevel} 
          onClose={() => setActiveView(AppView.DASHBOARD)} 
          onComplete={handleLessonComplete}
        />
      );
    }
    return null;
  };

  return (
    <Layout 
      activeView={activeView} 
      onNavigate={setActiveView} 
      onLogout={handleLogout}
      isAuthenticated={auth.isAuthenticated}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;

import { MessageSquare } from 'lucide-react';
