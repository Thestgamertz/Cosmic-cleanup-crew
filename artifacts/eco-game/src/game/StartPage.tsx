import React, { useMemo, useState } from "react";
import { soundManager } from "./SoundManager";

// Pre-compute star positions — no Math.random in render
function useStars(count: number) {
  return useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i * 137.508 * Math.PI) / 180;
    const r = Math.sqrt(i / count);
    return {
      left: `${50 + r * 52 * Math.cos(a)}%`,
      top:  `${50 + r * 52 * Math.sin(a)}%`,
      size: (i % 4 === 0) ? 3 : (i % 3 === 0) ? 2 : 1,
      delay: `${((i * 0.23) % 5).toFixed(2)}s`,
      dur:   `${2.5 + (i % 4) * 0.8}s`,
      op: 0.15 + (i % 7) * 0.1,
    };
  }), [count]);
}

interface StartPageProps {
  onStart: () => void;
}

export default function StartPage({ onStart }: StartPageProps) {
  const stars = useStars(110);
  const [showSound, setShowSound] = useState(false);
  const [musicVol, setMusicVol] = useState(soundManager._musicVol);
  const [sfxVol, setSfxVol]     = useState(soundManager._sfxVol);

  const handlePlay = () => {
    soundManager.init();
    soundManager.resume();
    soundManager.click();
    soundManager.startMusic(0);
    onStart();
  };

  const handleSoundToggle = () => {
    soundManager.init();
    soundManager.resume();
    soundManager.click();
    setShowSound(s => !s);
  };

  return (
    <div style={{
      width: "100vw", height: "100vh", overflow: "hidden",
      background: "radial-gradient(ellipse at 50% 40%, #061428 0%, #020810 55%, #000005 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", position: "relative", userSelect: "none",
      fontFamily: "'Segoe UI', monospace",
    }}>
      <style>{`
        @keyframes starTwinkle {
          0%,100% { opacity: var(--op); transform: scale(1); }
          50%      { opacity: calc(var(--op)*0.2); transform: scale(0.4); }
        }
        @keyframes titleGlow {
          0%,100% { text-shadow: 0 0 30px #4CAF50, 0 0 60px #388E3C, 0 0 90px #1B5E20; }
          50%      { text-shadow: 0 0 50px #69F0AE, 0 0 90px #4CAF50, 0 0 130px #2E7D32; }
        }
        @keyframes earthAtmosphere {
          0%,100% { box-shadow: 0 0 60px rgba(76,175,80,0.5), 0 0 120px rgba(21,101,192,0.3), 0 0 180px rgba(76,175,80,0.15); }
          50%      { box-shadow: 0 0 80px rgba(76,175,80,0.7), 0 0 160px rgba(21,101,192,0.45), 0 0 240px rgba(76,175,80,0.25); }
        }
        @keyframes orbitSpin {
          from { transform: translate(-50%,-50%) perspective(500px) rotateX(74deg) rotate(0deg); }
          to   { transform: translate(-50%,-50%) perspective(500px) rotateX(74deg) rotate(360deg); }
        }
        @keyframes orbitSpin2 {
          from { transform: translate(-50%,-50%) perspective(500px) rotateX(68deg) rotate(120deg); }
          to   { transform: translate(-50%,-50%) perspective(500px) rotateX(68deg) rotate(480deg); }
        }
        @keyframes floatEarth {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes nebulaPulse {
          0%,100% { opacity: 0.6; }
          50%      { opacity: 1; }
        }
        @keyframes btnGlow {
          0%,100% { box-shadow: 0 0 25px rgba(76,175,80,0.5), 0 0 50px rgba(76,175,80,0.25); }
          50%      { box-shadow: 0 0 45px rgba(76,175,80,0.8), 0 0 90px rgba(76,175,80,0.4); }
        }
        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
        @keyframes bgGrid {
          0%,100% { opacity: 0.04; }
          50%      { opacity: 0.08; }
        }
        .play-btn { transition: transform 0.18s, box-shadow 0.18s !important; }
        .play-btn:hover { transform: scale(1.06) !important; box-shadow: 0 0 60px rgba(76,175,80,0.9), 0 0 120px rgba(76,175,80,0.5) !important; }
        .play-btn:active { transform: scale(0.97) !important; }
        .sound-btn { transition: all 0.18s !important; }
        .sound-btn:hover { background: rgba(255,255,255,0.12) !important; }
        .sound-btn:active { transform: scale(0.97) !important; }
      `}</style>

      {/* Stars */}
      {stars.map((s, i) => (
        <div key={i} style={{
          position: "absolute", left: s.left, top: s.top,
          width: s.size, height: s.size, borderRadius: "50%", background: "white",
          "--op": s.op,
          animation: `starTwinkle ${s.dur} ${s.delay} ease-in-out infinite`,
        } as React.CSSProperties} />
      ))}

      {/* Tech grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(0,255,150,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,150,0.05) 1px, transparent 1px)",
        backgroundSize: "80px 80px",
        animation: "bgGrid 5s ease-in-out infinite",
        pointerEvents: "none",
      }} />

      {/* Nebula clouds */}
      <div style={{ position: "absolute", width: 500, height: 350, left: "5%", top: "15%",
        background: "radial-gradient(ellipse, rgba(76,175,80,0.08) 0%, transparent 70%)",
        filter: "blur(50px)", animation: "nebulaPulse 6s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: 450, height: 380, right: "3%", bottom: "10%",
        background: "radial-gradient(ellipse, rgba(21,101,192,0.1) 0%, transparent 70%)",
        filter: "blur(55px)", animation: "nebulaPulse 8s 2s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: 380, height: 280, left: "18%", bottom: "20%",
        background: "radial-gradient(ellipse, rgba(120,0,220,0.07) 0%, transparent 70%)",
        filter: "blur(45px)", animation: "nebulaPulse 7s 1s ease-in-out infinite" }} />

      {/* ── EARTH ── */}
      <div style={{ position: "relative", marginBottom: 28 }}>
        {/* Atmosphere ring */}
        <div style={{
          position: "absolute", width: 290, height: 290, top: -25, left: -25,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(100,200,255,0.04) 70%, rgba(76,175,80,0.08) 100%)",
          filter: "blur(18px)",
          animation: "earthAtmosphere 4s ease-in-out infinite",
        }} />

        {/* Orbit ring 1 */}
        <div style={{
          position: "absolute", width: 330, height: 330, top: "50%", left: "50%",
          borderRadius: "50%", border: "1px solid rgba(100,200,255,0.25)",
          animation: "orbitSpin 9s linear infinite",
        }}>
          <div style={{ position: "absolute", top: -5, left: "50%", transform: "translateX(-50%)",
            width: 10, height: 10, borderRadius: "50%", background: "#B3E5FC",
            boxShadow: "0 0 14px #B3E5FC, 0 0 28px #81D4FA" }} />
        </div>

        {/* Orbit ring 2 (smaller, opposite tilt) */}
        <div style={{
          position: "absolute", width: 270, height: 270, top: "50%", left: "50%",
          borderRadius: "50%", border: "1px solid rgba(76,175,80,0.2)",
          animation: "orbitSpin2 12s linear infinite",
        }}>
          <div style={{ position: "absolute", top: -4, left: "50%", transform: "translateX(-50%)",
            width: 7, height: 7, borderRadius: "50%", background: "#69F0AE",
            boxShadow: "0 0 10px #69F0AE, 0 0 20px #4CAF50" }} />
        </div>

        {/* Earth sphere */}
        <div style={{
          width: 240, height: 240, borderRadius: "50%",
          background: "radial-gradient(circle at 30% 35%, #66BB6A 0%, #4CAF50 14%, #388E3C 24%, #1565C0 40%, #0D47A1 60%, #01579B 78%, #001529 100%)",
          animation: "floatEarth 4.5s ease-in-out infinite, earthAtmosphere 4s ease-in-out infinite",
          position: "relative", overflow: "hidden",
          boxShadow: "0 0 60px rgba(76,175,80,0.5), 0 0 120px rgba(21,101,192,0.3), inset -18px -18px 40px rgba(0,0,0,0.65)",
        }}>
          {/* Cloud overlay 1 */}
          <div style={{ position: "absolute", top: "18%", left: "35%", width: "55%", height: "35%",
            background: "radial-gradient(ellipse, rgba(255,255,255,0.18) 0%, transparent 65%)",
            borderRadius: "50%", filter: "blur(6px)" }} />
          {/* Cloud overlay 2 */}
          <div style={{ position: "absolute", top: "55%", left: "10%", width: "45%", height: "30%",
            background: "radial-gradient(ellipse, rgba(255,255,255,0.13) 0%, transparent 65%)",
            borderRadius: "50%", filter: "blur(5px)" }} />
          {/* Specular highlight */}
          <div style={{ position: "absolute", top: "10%", left: "15%", width: "35%", height: "28%",
            background: "radial-gradient(ellipse, rgba(255,255,255,0.2) 0%, transparent 70%)",
            borderRadius: "50%", filter: "blur(4px)" }} />
          {/* Night side */}
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%",
            background: "radial-gradient(circle at 80% 70%, transparent 40%, rgba(0,0,20,0.55) 100%)" }} />
        </div>
      </div>

      {/* ── TITLE ── */}
      <div style={{ textAlign: "center", marginBottom: 36, animation: "slideUp 0.8s ease-out" }}>
        <div style={{
          fontSize: "clamp(44px, 8vw, 82px)", fontWeight: 900,
          letterSpacing: "0.18em", textTransform: "uppercase",
          color: "#E8F5E9",
          animation: "titleGlow 3.5s ease-in-out infinite",
          lineHeight: 1.05,
        }}>
          ECO WORLD
        </div>
        <div style={{ width: 280, height: 1, background: "linear-gradient(90deg, transparent, #4CAF50, transparent)", margin: "10px auto" }} />
        <div style={{ fontSize: 14, color: "#81C784", letterSpacing: "0.35em", marginTop: 6, textTransform: "uppercase" }}>
          Save the Planet · Survive the Monsters
        </div>
      </div>

      {/* ── BUTTONS ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center", animation: "slideUp 1s ease-out" }}>
        <button
          className="play-btn"
          onClick={handlePlay}
          style={{
            padding: "17px 70px",
            background: "linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)",
            border: "2px solid #4CAF50",
            borderRadius: 60, cursor: "pointer",
            fontSize: 20, fontWeight: 900, color: "#E8F5E9",
            letterSpacing: "0.2em", textTransform: "uppercase",
            animation: "btnGlow 2.5s ease-in-out infinite",
          }}
        >
          ▶  PLAY
        </button>

        <button
          className="sound-btn"
          onClick={handleSoundToggle}
          style={{
            padding: "11px 32px",
            background: showSound ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 40, cursor: "pointer",
            fontSize: 14, fontWeight: 600, color: "#90A4AE",
            letterSpacing: "0.12em",
          }}
        >
          {showSound ? "✕ Close Settings" : "🔊 Sound Settings"}
        </button>
      </div>

      {/* ── SOUND SETTINGS PANEL ── */}
      {showSound && (
        <div style={{
          position: "absolute", bottom: 80, left: "50%", transform: "translateX(-50%)",
          background: "rgba(5,15,30,0.97)", border: "1px solid rgba(76,175,80,0.3)",
          borderRadius: 16, padding: "22px 36px", minWidth: 300,
          animation: "slideUp 0.3s ease-out",
          boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        }}>
          <div style={{ fontSize: 12, color: "#80CBC4", letterSpacing: "0.2em", marginBottom: 16, textAlign: "center" }}>
            AUDIO SETTINGS
          </div>

          {/* Music */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "#B2DFDB" }}>🎵 Music</span>
              <span style={{ fontSize: 13, color: "#4CAF50" }}>{musicVol}%</span>
            </div>
            <input type="range" min={0} max={100} value={musicVol}
              onChange={e => {
                const v = parseInt(e.target.value);
                setMusicVol(v);
                soundManager.init();
                soundManager.setMusicVol(v);
              }}
              style={{ width: "100%", accentColor: "#4CAF50", cursor: "pointer" }}
            />
          </div>

          {/* SFX */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "#B2DFDB" }}>💥 Sound FX</span>
              <span style={{ fontSize: 13, color: "#4CAF50" }}>{sfxVol}%</span>
            </div>
            <input type="range" min={0} max={100} value={sfxVol}
              onChange={e => {
                const v = parseInt(e.target.value);
                setSfxVol(v);
                soundManager.init();
                soundManager.setSfxVol(v);
                soundManager.click();
              }}
              style={{ width: "100%", accentColor: "#4CAF50", cursor: "pointer" }}
            />
          </div>
        </div>
      )}

      {/* Controls bar */}
      <div style={{
        position: "absolute", bottom: 16, color: "#37474F", fontSize: 11,
        letterSpacing: "0.12em", textAlign: "center",
      }}>
        WASD/Arrows Move · Space Jump · E Interact · F Fire Weapon
      </div>
    </div>
  );
}
