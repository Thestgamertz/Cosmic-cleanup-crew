import React, { useState, useEffect, useMemo } from "react";
import type { CharacterType } from "./types";

// ─── Character Data ───────────────────────────────────────────────────────────
// Add new entries here to extend the roster
export const CHARACTERS: {
  id: CharacterType;
  name: string;
  description: string;
  stats: { speed: number; power: number; agility: number };
  color: string;
  badge: string;
}[] = [
  {
    id: "alex",
    name: "Alex",
    description: "Balanced speed and agility.",
    stats: { speed: 70, power: 55, agility: 80 },
    color: "#00ACC1",
    badge: "AGILE",
  },
  {
    id: "crewmate",
    name: "Red Crewmate",
    description: "Small and quick.",
    stats: { speed: 90, power: 40, agility: 95 },
    color: "#C62828",
    badge: "SPEEDY",
  },
  {
    id: "steve",
    name: "Steve",
    description: "Strong and durable.",
    stats: { speed: 55, power: 90, agility: 50 },
    color: "#1565C0",
    badge: "TOUGH",
  },
  {
    id: "adventurer",
    name: "Adventurer",
    description: "Balanced all-rounder.",
    stats: { speed: 65, power: 70, agility: 70 },
    color: "#78909C",
    badge: "HERO",
  },
];

// ─── Character SVG Portraits ─────────────────────────────────────────────────
function AlexPortrait() {
  return (
    <svg viewBox="0 0 100 120" style={{ width: "100%", height: "100%" }}>
      <rect x="34" y="84" width="13" height="28" rx="2" fill="#1976D2"/>
      <rect x="53" y="84" width="13" height="28" rx="2" fill="#1976D2"/>
      <rect x="30" y="46" width="40" height="40" fill="#00ACC1"/>
      <rect x="30" y="76" width="40" height="6" fill="#00796B"/>
      <rect x="18" y="46" width="12" height="32" rx="3" fill="#F4C186"/>
      <rect x="70" y="46" width="12" height="32" rx="3" fill="#F4C186"/>
      <rect x="26" y="7" width="48" height="41" rx="4" fill="#F4C186"/>
      <rect x="26" y="7" width="48" height="13" rx="4" fill="#6D4C41"/>
      <rect x="70" y="7" width="6" height="42" fill="#6D4C41"/>
      <rect x="36" y="26" width="9" height="9" rx="2" fill="#1A237E"/>
      <rect x="55" y="26" width="9" height="9" rx="2" fill="#1A237E"/>
      <rect x="40" y="40" width="20" height="3" rx="1" fill="#D4956A"/>
      <rect x="30" y="42" width="40" height="5" fill="#4CAF50"/>
    </svg>
  );
}

function CrewmatePortrait() {
  return (
    <svg viewBox="0 0 100 130" style={{ width: "100%", height: "100%" }}>
      <ellipse cx="50" cy="90" rx="26" ry="32" fill="#C62828"/>
      <ellipse cx="50" cy="42" rx="28" ry="30" fill="#C62828"/>
      <ellipse cx="54" cy="36" rx="20" ry="16" fill="#81D4FA"/>
      <ellipse cx="54" cy="36" rx="14" ry="11" fill="#B3E5FC" opacity="0.6"/>
      <ellipse cx="60" cy="30" rx="5" ry="4" fill="white" opacity="0.5"/>
      <rect x="72" y="70" width="14" height="30" rx="5" fill="#B71C1C"/>
      <ellipse cx="37" cy="122" rx="13" ry="8" fill="#B71C1C"/>
      <ellipse cx="63" cy="122" rx="13" ry="8" fill="#B71C1C"/>
    </svg>
  );
}

function StevePortrait() {
  return (
    <svg viewBox="0 0 100 120" style={{ width: "100%", height: "100%" }}>
      <rect x="29" y="82" width="18" height="30" fill="#5C6BC0"/>
      <rect x="53" y="82" width="18" height="30" fill="#5C6BC0"/>
      <rect x="22" y="47" width="56" height="37" fill="#1565C0"/>
      <rect x="6" y="47" width="16" height="34" fill="#F4C186"/>
      <rect x="78" y="47" width="16" height="34" fill="#F4C186"/>
      <rect x="20" y="5" width="60" height="44" fill="#F4C186"/>
      <rect x="20" y="5" width="60" height="16" fill="#5D4037"/>
      <rect x="20" y="5" width="11" height="32" fill="#5D4037"/>
      <rect x="35" y="26" width="11" height="11" fill="#3949AB"/>
      <rect x="54" y="26" width="11" height="11" fill="#3949AB"/>
      <rect x="34" y="40" width="32" height="4" fill="#D4956A"/>
      <rect x="22" y="43" width="56" height="6" fill="#0D47A1"/>
    </svg>
  );
}

function AdventurerPortrait() {
  return (
    <svg viewBox="0 0 100 120" style={{ width: "100%", height: "100%" }}>
      <polygon points="72,46 84,46 76,116" fill="#880E4F"/>
      <rect x="29" y="80" width="17" height="32" rx="2" fill="#455A64"/>
      <rect x="54" y="80" width="17" height="32" rx="2" fill="#455A64"/>
      <rect x="29" y="100" width="17" height="12" rx="2" fill="#37474F"/>
      <rect x="54" y="100" width="17" height="12" rx="2" fill="#37474F"/>
      <rect x="22" y="46" width="56" height="36" rx="4" fill="#546E7A"/>
      <rect x="28" y="50" width="44" height="28" rx="3" fill="#607D8B"/>
      <rect x="36" y="56" width="28" height="3" fill="#78909C"/>
      <rect x="36" y="63" width="28" height="3" fill="#78909C"/>
      <rect x="6" y="46" width="16" height="34" rx="3" fill="#546E7A"/>
      <rect x="78" y="46" width="16" height="34" rx="3" fill="#546E7A"/>
      <rect x="2" y="18" width="5" height="48" rx="1" fill="#CFD8DC"/>
      <rect x="-2" y="27" width="13" height="5" rx="1" fill="#FFD54F"/>
      <rect x="20" y="4" width="60" height="44" rx="10" fill="#78909C"/>
      <rect x="28" y="22" width="44" height="15" rx="4" fill="#FFF176" opacity="0.88"/>
      <rect x="20" y="4" width="60" height="11" rx="10" fill="#546E7A"/>
    </svg>
  );
}

const PORTRAITS: Record<CharacterType, () => React.ReactElement> = {
  alex: AlexPortrait,
  crewmate: CrewmatePortrait,
  steve: StevePortrait,
  adventurer: AdventurerPortrait,
};

// ─── Stat Bar ─────────────────────────────────────────────────────────────────
function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#90A4AE", marginBottom: 3 }}>
        <span>{label}</span>
        <span style={{ color }}>{value}</span>
      </div>
      <div style={{ height: 5, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 3, boxShadow: `0 0 6px ${color}` }} />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface CharacterSelectProps {
  selected: CharacterType;
  onSelect: (c: CharacterType) => void;
  onStart: () => void;
}

export default function CharacterSelect({ selected, onSelect, onStart }: CharacterSelectProps) {
  const [hovered, setHovered] = useState<CharacterType | null>(null);

  // Pre-compute star positions using golden angle (no Math.random in render)
  const stars = useMemo(() => {
    return Array.from({ length: 90 }, (_, i) => {
      const angle = (i * 137.508 * Math.PI) / 180;
      const r = Math.sqrt(i / 90);
      return {
        left: `${50 + r * 55 * Math.cos(angle)}%`,
        top: `${50 + r * 55 * Math.sin(angle)}%`,
        size: (i % 3) + 1,
        delay: ((i * 0.23) % 4).toFixed(2),
        opacity: 0.2 + (i % 6) * 0.08,
      };
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const idx = CHARACTERS.findIndex(c => c.id === selected);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        onSelect(CHARACTERS[(idx + 1) % CHARACTERS.length].id);
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        onSelect(CHARACTERS[(idx + CHARACTERS.length - 1) % CHARACTERS.length].id);
      }
      if (e.key === "Enter") onStart();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selected, onSelect, onStart]);

  const selectedChar = CHARACTERS.find(c => c.id === selected)!;

  return (
    <div style={{
      width: "100vw", height: "100vh", overflow: "hidden",
      background: "radial-gradient(ellipse at 50% 30%, #0d1b2a 0%, #020810 100%)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', monospace", position: "relative", userSelect: "none",
    }}>
      <style>{`
        @keyframes twinkle {
          0%,100% { opacity: var(--op); transform: scale(1); }
          50% { opacity: calc(var(--op) * 0.3); transform: scale(0.5); }
        }
        @keyframes titleGlow {
          0%,100% { text-shadow: 0 0 20px #00E5FF, 0 0 40px #00ACC1, 0 0 80px #006064; }
          50% { text-shadow: 0 0 40px #00E5FF, 0 0 80px #00ACC1, 0 0 120px #006064; }
        }
        @keyframes selectedPulse {
          0%,100% { box-shadow: 0 0 0 2px var(--char-color), 0 0 20px var(--char-color), 0 0 40px var(--char-color); }
          50% { box-shadow: 0 0 0 3px var(--char-color), 0 0 35px var(--char-color), 0 0 70px var(--char-color); }
        }
        @keyframes floatUp {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes bgPulse {
          0%,100% { opacity: 0.06; }
          50% { opacity: 0.12; }
        }
        @keyframes badgePop {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .char-card:hover .char-portrait { transform: scale(1.05); }
        .char-card .char-portrait { transition: transform 0.25s; }
        .start-btn:hover { transform: scale(1.06) !important; box-shadow: 0 0 40px #00E5FF, 0 0 80px #00ACC1 !important; }
        .start-btn:active { transform: scale(0.97) !important; }
      `}</style>

      {/* Stars */}
      {stars.map((s, i) => (
        <div key={i} style={{
          position: "absolute",
          left: s.left, top: s.top,
          width: s.size, height: s.size,
          borderRadius: "50%",
          background: "white",
          "--op": s.opacity,
          animation: `twinkle ${2 + parseFloat(s.delay)}s ease-in-out ${s.delay}s infinite`,
        } as React.CSSProperties} />
      ))}

      {/* Animated bg grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(0,200,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.06) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        animation: "bgPulse 4s ease-in-out infinite",
        pointerEvents: "none",
      }} />

      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 8, zIndex: 1 }}>
        <div style={{
          fontSize: "clamp(32px, 6vw, 60px)", fontWeight: 900, letterSpacing: "0.15em",
          color: "#E0F7FA",
          animation: "titleGlow 3s ease-in-out infinite",
          textTransform: "uppercase",
        }}>
          🌍 Eco World
        </div>
        <div style={{ fontSize: 14, color: "#80CBC4", letterSpacing: "0.3em", marginTop: 4 }}>
          CHOOSE YOUR HERO
        </div>
      </div>

      {/* Character Cards Grid */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 16,
        justifyContent: "center", padding: "16px 24px",
        zIndex: 1,
      }}>
        {CHARACTERS.map(char => {
          const Portrait = PORTRAITS[char.id];
          const isSelected = char.id === selected;
          const isHovered = char.id === hovered;
          return (
            <div
              key={char.id}
              className="char-card"
              onClick={() => onSelect(char.id)}
              onMouseEnter={() => setHovered(char.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                width: "clamp(150px, 18vw, 200px)",
                background: isSelected
                  ? `radial-gradient(ellipse at 50% 0%, ${char.color}22 0%, rgba(0,0,0,0.85) 70%)`
                  : "rgba(255,255,255,0.04)",
                border: `2px solid ${isSelected ? char.color : isHovered ? char.color + "66" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 16,
                padding: "16px 14px 14px",
                cursor: "pointer",
                transition: "border-color 0.2s, background 0.25s, transform 0.2s",
                transform: isSelected ? "scale(1.04)" : isHovered ? "scale(1.02)" : "scale(1)",
                "--char-color": char.color,
                animation: isSelected ? "selectedPulse 2s ease-in-out infinite" : "none",
                position: "relative",
              } as React.CSSProperties}
            >
              {/* Badge */}
              {isSelected && (
                <div style={{
                  position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                  background: char.color, color: "#000", fontSize: 10, fontWeight: 800,
                  padding: "3px 10px", borderRadius: 20, letterSpacing: "0.15em",
                  animation: "badgePop 0.3s ease-out",
                }}>
                  {char.badge}
                </div>
              )}

              {/* Portrait */}
              <div className="char-portrait" style={{
                height: "clamp(100px, 12vw, 140px)",
                display: "flex", alignItems: "center", justifyContent: "center",
                animation: isSelected ? "floatUp 2.5s ease-in-out infinite" : "none",
                filter: isSelected ? `drop-shadow(0 0 12px ${char.color})` : "none",
              }}>
                <Portrait />
              </div>

              {/* Name */}
              <div style={{
                fontSize: 15, fontWeight: 700, color: isSelected ? char.color : "#E0F7FA",
                textAlign: "center", marginTop: 8, marginBottom: 4,
                transition: "color 0.2s",
              }}>
                {char.name}
              </div>

              {/* Description */}
              <div style={{ fontSize: 11, color: "#78909C", textAlign: "center", marginBottom: 12, minHeight: 28 }}>
                {char.description}
              </div>

              {/* Stats */}
              <StatBar label="Speed"  value={char.stats.speed}  color="#00E5FF" />
              <StatBar label="Power"  value={char.stats.power}  color="#FF6D00" />
              <StatBar label="Agility" value={char.stats.agility} color="#76FF03" />
            </div>
          );
        })}
      </div>

      {/* Selected info */}
      <div style={{ fontSize: 13, color: "#546E7A", marginTop: 4, letterSpacing: "0.1em", zIndex: 1 }}>
        ← → Navigate &nbsp;·&nbsp; Click or Enter to select
      </div>

      {/* START Button */}
      <button
        className="start-btn"
        onClick={onStart}
        style={{
          marginTop: 20, padding: "14px 52px",
          background: `linear-gradient(135deg, ${selectedChar.color}, ${selectedChar.color}99)`,
          color: "#fff", border: `2px solid ${selectedChar.color}`,
          borderRadius: 50, cursor: "pointer",
          fontSize: 18, fontWeight: 800, letterSpacing: "0.2em",
          textTransform: "uppercase",
          boxShadow: `0 0 24px ${selectedChar.color}66`,
          transition: "transform 0.15s, box-shadow 0.15s",
          zIndex: 1, position: "relative",
        }}
      >
        ▶ Start Game
      </button>

      {/* Controls */}
      <div style={{ position: "absolute", bottom: 14, color: "#37474F", fontSize: 11, letterSpacing: "0.1em" }}>
        WASD/Arrows Move · Space Jump · E Interact · F Fire
      </div>
    </div>
  );
}
