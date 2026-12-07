import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 1500,
}) => {
  const [closing, setClosing] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("turnlevel_splash_shown");
    if (alreadyShown) {
      setHidden(true);
      onFinish?.();
      return;
    }

    const fadeTimer = setTimeout(() => {
      setClosing(true);
    }, durationMs);

    const endTimer = setTimeout(() => {
      sessionStorage.setItem("turnlevel_splash_shown", "1");
      setHidden(true);
      onFinish?.();
    }, durationMs + 350);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [durationMs, onFinish]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090d0a] transition-opacity duration-300 ${
        closing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <style>{`
        @keyframes tlGlowIn {
          0% {
            opacity: 0;
            transform: scale(0.86);
            filter: drop-shadow(0 0 0 rgba(74, 222, 128, 0));
          }
          65% {
            opacity: 1;
            transform: scale(1.03);
            filter: drop-shadow(0 0 18px rgba(74, 222, 128, 0.45));
          }
          100% {
            opacity: 1;
            transform: scale(1);
            filter: drop-shadow(0 0 12px rgba(74, 222, 128, 0.28));
          }
        }

        @keyframes tlLetterT {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes tlArrowPush {
          0% {
            opacity: 0;
            transform: translateX(-10px);
          }
          65% {
            opacity: 1;
            transform: translateX(3px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes tlBrandReveal {
          0% {
            opacity: 0;
            transform: translateY(8px);
            letter-spacing: 0.08em;
          }
          100% {
            opacity: 1;
            transform: translateY(0);
            letter-spacing: 0.02em;
          }
        }

        .tl-frame-anim {
          animation: tlGlowIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .tl-t-anim {
          opacity: 0;
          animation: tlLetterT 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards;
        }

        .tl-arrow-anim {
          opacity: 0;
          animation: tlArrowPush 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.5s forwards;
        }

        .tl-brand-anim {
          opacity: 0;
          animation: tlBrandReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.72s forwards;
        }
      `}</style>

      <div className="tl-frame-anim relative flex items-center justify-center">
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="TurnLevel"
        >
          <rect
            x="8"
            y="8"
            width="80"
            height="80"
            rx="22"
            fill="#0e1510"
            stroke="#4ade80"
            strokeWidth="3.5"
          />

          {/* Letra T */}
          <g className="tl-t-anim" fill="#f4f7f5">
            <rect x="25" y="31" width="26" height="7.5" rx="2" />
            <rect x="34.25" y="31" width="7.5" height="34" rx="2" />
          </g>

          {/* Seta > com impulso */}
          <path
            className="tl-arrow-anim"
            d="M55 41L66.5 48.5L55 56"
            stroke="#4ade80"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="tl-brand-anim mt-4 text-center">
        <span className="text-xl font-bold text-white">Turn</span>
        <span className="text-xl font-bold text-[#4ade80]">Level</span>
      </div>
    </div>
  );
};

export default SplashScreen;
