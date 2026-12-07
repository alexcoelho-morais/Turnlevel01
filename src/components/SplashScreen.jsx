import React, { useEffect, useState } from "react";

export function SplashScreen({ onFinish, durationMs = 1500 }) {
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
    }, durationMs + 320);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [durationMs, onFinish]);

  if (hidden) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#050505",
        opacity: closing ? 0 : 1,
        pointerEvents: closing ? "none" : "auto",
        transition: "opacity 320ms ease-out",
        willChange: "opacity"
      }}
    >
      <style>{`
        @keyframes tlOuterRing {
          0% {
            opacity: 0.25;
            box-shadow: 0 0 0px rgba(158, 255, 36, 0);
          }
          60% {
            opacity: 0.9;
            box-shadow: 0 0 28px rgba(158, 255, 36, 0.35), inset 0 0 14px rgba(158, 255, 36, 0.15);
          }
          100% {
            opacity: 0.75;
            box-shadow: 0 0 20px rgba(158, 255, 36, 0.25);
          }
        }

        @keyframes tlLimeCore {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes tlGlyphIn {
          0% {
            opacity: 0;
            transform: translateY(4px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes tlArrowSlide {
          0% {
            opacity: 0;
            transform: translateX(-6px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes tlTitleFade {
          0% {
            opacity: 0;
            transform: translateY(5px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tl-splash-ring {
          width: 112px;
          height: 112px;
          border-radius: 30px;
          border: 2px solid #84e619;
          background: radial-gradient(circle at center, rgba(132, 230, 25, 0.16) 0%, rgba(5, 5, 5, 0.95) 75%);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: tlOuterRing 1.1s ease-out forwards;
        }

        .tl-splash-core {
          width: 84px;
          height: 84px;
          border-radius: 22px;
          background-color: #9eff24;
          box-shadow: 0 0 24px rgba(158, 255, 36, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: tlLimeCore 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        .tl-splash-t {
          animation: tlGlyphIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both;
        }

        .tl-splash-arrow {
          animation: tlArrowSlide 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.5s both;
        }

        .tl-splash-wordmark {
          margin-top: 16px;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -0.02em;
          animation: tlTitleFade 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.62s both;
        }
      `}</style>

      <div className="tl-splash-ring">
        <div className="tl-splash-core">
          <svg
            width="54"
            height="54"
            viewBox="0 0 54 54"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="TurnLevel"
          >
            {/* Letra T preta espessa com pontas arredondadas */}
            <g className="tl-splash-t" fill="#050505">
              <rect x="8" y="12" width="26" height="7" rx="3.5" />
              <rect x="17.5" y="12" width="7" height="29" rx="3.5" />
            </g>

            {/* Seta > preta ao lado do T */}
            <path
              className="tl-splash-arrow"
              d="M31 24L41 31.5L31 39"
              stroke="#050505"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="tl-splash-wordmark">
        <span style={{ color: "#ffffff" }}>Turn</span>
        <span style={{ color: "#9eff24" }}>Level</span>
      </div>
    </div>
  );
}

export default SplashScreen;
