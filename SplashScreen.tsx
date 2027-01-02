import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowLeft, Sparkles } from 'lucide-react';
import { playWelcomeMusic, stopWelcomeMusic } from '../lib/audio';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    // Attempt gentle welcome music immediately
    const stop = playWelcomeMusic();

    const start = Date.now();
    const duration = 5200;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        setTimeout(() => {
          stopWelcomeMusic();
          onFinish();
        }, 250);
      }
    }, 60);

    return () => {
      window.clearInterval(timer);
      stop();
    };
  }, [onFinish]);

  const toggleSound = () => {
    if (muted) {
      playWelcomeMusic();
      setMuted(false);
    } else {
      stopWelcomeMusic();
      setMuted(true);
    }
  };

  const handleFirstTap = () => {
    if (!muted) {
      playWelcomeMusic();
    }
  };

  return (
    <div
      onClick={handleFirstTap}
      className="fixed inset-0 z-50 overflow-hidden bg-gradient-to-b from-motaman-900 via-motaman-800 to-motaman-600 flex flex-col justify-between select-none"
    >
      {/* Layer 1: Full-screen merchant picture (base layer with gentle pulse) */}
      <img
        src="./assets/merchant.jpg"
        alt="Merchant welcoming customers"
        className="absolute inset-0 w-full h-full object-cover object-top animate-pulse-slow opacity-95"
      />

      {/* Layer 2: Large marketplace picture positioned at the top, layered with pulsing blend */}
      <div className="absolute inset-x-0 top-0 h-[44%] overflow-hidden">
        <img
          src="./assets/market.jpg"
          alt="Grand Marketplace"
          className="w-full h-full object-cover animate-pulse-layer mix-blend-screen opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-motaman-950/65 via-motaman-800/35 to-transparent" />
      </div>

      {/* Layer 3: Harmonious white & blue gradient wash for crisp readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-motaman-900/55 via-motaman-700/20 to-white/95 pointer-events-none" />

      {/* Innovative floating glowing rings & particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-16 -right-12 w-56 h-56 rounded-full bg-sky-300/25 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-32 -left-12 w-64 h-64 rounded-full bg-white/40 blur-3xl animate-pulse-slow" />
      </div>

      {/* Top Bar: Sound toggle + Icon Badge */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-6 safe-top">
        <div className="flex items-center gap-2.5 bg-white/90 backdrop-blur-md rounded-full py-1.5 pl-4 pr-1.5 shadow-lg border border-sky-100">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-white shadow-inner flex items-center justify-center border border-motaman-200">
            <img src="./assets/icon-192.png" alt="Mo'taman" className="w-8 h-8 object-contain" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-extrabold text-motaman-900">مؤتمن</p>
            <p className="text-[10px] font-bold text-motaman-500">Mo'taman</p>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSound();
          }}
          className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md text-motaman-700 shadow-lg flex items-center justify-center hover:bg-white active:scale-95 transition-all"
          title="Toggle welcome music"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Center Pulsing Emblem */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-32 h-32 rounded-full border-2 border-white/60 animate-ring-expand" />
          <div
            className="absolute w-28 h-28 rounded-full border-2 border-sky-200/80 animate-ring-expand"
            style={{ animationDelay: '0.9s' }}
          />
          <div className="relative w-24 h-24 rounded-3xl bg-white/95 backdrop-blur-md p-2 shadow-2xl shadow-motaman-900/35 border-2 border-sky-100 animate-float-soft flex flex-col items-center justify-center">
            <img src="./assets/icon-512.png" alt="Mo'taman Icon" className="w-16 h-16 object-contain" />
            <span className="text-[11px] font-black text-motaman-700">مؤتمن</span>
          </div>
        </div>
      </div>

      {/* Bottom White-Blue Harmony Card */}
      <div className="relative z-10 px-6 pb-8 safe-bottom text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-motaman-600/10 border border-motaman-300/60 px-3.5 py-1 text-xs font-bold text-motaman-800 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-motaman-600" />
          <span>منصة التجار والعملاء الذكية</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-motaman-950 tracking-tight drop-shadow-sm">
          شكراً لاستخدامك تطبيق مؤتمن
        </h1>
        <p className="text-sm sm:text-base font-extrabold text-motaman-700 mt-1">
          Thank you for using the Mo’taman app
        </p>

        {/* Shimmer progress bar */}
        <div className="mt-5 mx-auto max-w-xs h-2 rounded-full bg-motaman-100 overflow-hidden shadow-inner">
          <div
            className="relative h-full rounded-full bg-gradient-to-l from-motaman-700 via-motaman-500 to-sky-400 transition-all duration-100 overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer-slide" />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stopWelcomeMusic();
              onFinish();
            }}
            className="motaman-btn-primary px-8 py-3 text-sm"
          >
            <span>دخول الآن / Enter Now</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-[11px] font-bold text-motaman-900/70">
          Developed by <span className="text-motaman-700">ashraf Salah</span>
        </p>
      </div>
    </div>
  );
};
