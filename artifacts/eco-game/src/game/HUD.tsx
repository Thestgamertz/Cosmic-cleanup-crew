import { useGame } from "./GameContext";

const WEAPON_NAMES = { none: "", shotgun: "🔫 Shotgun", rocketLauncher: "🚀 Rocket Launcher" };
const TRASH_COLORS_MAP: Record<string, string> = { plastic: "#29B6F6", paper: "#FFA726", glass: "#66BB6A", metal: "#90A4AE" };

function HealthBar({ health }: { health: number }) {
  const color = health > 60 ? "#69F0AE" : health > 30 ? "#FFC107" : "#F44336";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
      <span style={{ color: "#ccc", fontSize: 12 }}>HP</span>
      <div style={{ width: 100, height: 10, background: "#333", borderRadius: 5, overflow: "hidden" }}>
        <div style={{ width: `${health}%`, height: "100%", background: color, borderRadius: 5, transition: "width 0.2s" }} />
      </div>
      <span style={{ fontSize: 12, color }}>{health}</span>
    </div>
  );
}

function MetalProgress({ collected, needed }: { collected: number; needed: number }) {
  const pct = Math.min(collected / needed, 1);
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ fontSize: 12, color: "#90A4AE", marginBottom: 3 }}>
        ⚙️ Metal: {collected} / {needed}
      </div>
      <div style={{ width: 140, height: 8, background: "#333", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${pct * 100}%`, height: "100%", background: "#90A4AE", borderRadius: 4, transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

export default function HUD() {
  const {
    level, score, treesPlanted, trashSorted, trashItems,
    heldTrash, metalCount, weapon, bossHealth,
    zombies, playerHealth, message, messageTimer,
    levelComplete, gameWon, advanceLevel, restartGame,
  } = useGame();

  const totalTrash = trashItems.length;
  const remaining = trashItems.filter(t => !t.collected).length;
  const aliveZombies = zombies.filter(z => !z.dead).length;

  return (
    <div className="fixed inset-0 pointer-events-none select-none" style={{ fontFamily: "monospace" }}>
      {/* Score Panel */}
      <div style={{
        position: "absolute", top: 16, left: 16,
        background: "rgba(0,0,0,0.78)", border: "1px solid rgba(100,220,100,0.35)",
        borderRadius: 10, padding: "12px 18px", color: "#A5D6A7", minWidth: 190,
      }}>
        <div style={{ fontSize: 11, color: "#80CBC4", letterSpacing: 2, marginBottom: 4 }}>
          LEVEL {level} {level === 1 ? "— ECO RESCUE" : level === 2 ? "— TRASH ATTACK" : "— BOSS FIGHT"}
        </div>
        <div style={{ fontSize: 22, fontWeight: "bold", color: "#69F0AE" }}>Score: {score}</div>

        {level === 1 && (
          <>
            <div style={{ fontSize: 12, marginTop: 5, color: "#80CBC4" }}>🌳 Trees: {treesPlanted} / 8</div>
            <div style={{ fontSize: 12, marginTop: 2, color: "#80CBC4" }}>♻️ Sorted: {trashSorted} / {totalTrash}</div>
            <div style={{ fontSize: 12, marginTop: 2, color: "#80CBC4" }}>🗑️ Left: {remaining}</div>
          </>
        )}

        {level === 2 && (
          <>
            <div style={{ fontSize: 12, marginTop: 5, color: "#CDDC39" }}>🗑️ Trash Monsters: {aliveZombies} remaining</div>
            <MetalProgress collected={metalCount} needed={5} />
            {weapon !== "none" && (
              <div style={{ fontSize: 12, marginTop: 4, color: "#90A4AE", fontWeight: "bold" }}>
                {WEAPON_NAMES[weapon]}
              </div>
            )}
          </>
        )}

        {level === 3 && (
          <>
            <div style={{ fontSize: 12, marginTop: 5, color: "#76FF03" }}>
              🗑️ Trash Boss HP: {bossHealth} / 10
            </div>
            <MetalProgress collected={metalCount} needed={25} />
            {weapon !== "none" && (
              <div style={{ fontSize: 12, marginTop: 4, color: "#FF8F00", fontWeight: "bold" }}>
                {WEAPON_NAMES[weapon]}
              </div>
            )}
          </>
        )}

        <HealthBar health={playerHealth} />
      </div>

      {/* Held item */}
      {heldTrash && (
        <div style={{
          position: "absolute", top: 16, right: 16,
          background: "rgba(0,0,0,0.82)",
          border: `2px solid ${TRASH_COLORS_MAP[heldTrash.type] ?? "#fff"}`,
          borderRadius: 10, padding: "10px 16px", color: "#fff", fontSize: 14, textAlign: "center",
        }}>
          <div style={{ color: TRASH_COLORS_MAP[heldTrash.type], fontWeight: "bold", fontSize: 15 }}>
            Holding: {heldTrash.type.charAt(0).toUpperCase() + heldTrash.type.slice(1)}
          </div>
          <div style={{ color: "#ccc", marginTop: 3, fontSize: 11 }}>
            Take to the {heldTrash.type} bin ♻️
          </div>
        </div>
      )}

      {/* Message */}
      {messageTimer > 0 && message && (
        <div style={{
          position: "absolute", bottom: 110, left: "50%", transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.84)", border: "1px solid rgba(100,220,100,0.4)",
          borderRadius: 10, padding: "10px 24px", color: "#E8F5E9",
          fontSize: 14, textAlign: "center", maxWidth: 420,
          opacity: messageTimer < 0.8 ? messageTimer / 0.8 : 1,
        }}>
          {message}
        </div>
      )}

      {/* Controls */}
      <div style={{
        position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)",
        background: "rgba(0,0,0,0.72)", border: "1px solid rgba(100,200,100,0.25)",
        borderRadius: 10, padding: "7px 18px", color: "#81C784",
        fontSize: 11, textAlign: "center", display: "flex", gap: 14,
      }}>
        <span>WASD Move</span>
        <span>Space Jump</span>
        <span><b style={{ color: "#A5D6A7" }}>[E]</b> Interact</span>
        {(level === 2 || level === 3) && weapon !== "none" && (
          <span><b style={{ color: "#FF8F00" }}>[F]</b> Fire {level === 2 ? "Shotgun" : "Rocket"}</span>
        )}
      </div>

      {/* Low health warning */}
      {playerHealth <= 30 && playerHealth > 0 && (
        <div style={{
          position: "absolute", inset: 0, border: "4px solid rgba(244,67,54,0.5)",
          borderRadius: 4, pointerEvents: "none",
          animation: "pulse-border 0.8s infinite",
        }} />
      )}

      {/* Game Over */}
      {playerHealth <= 0 && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.75)",
        }}>
          <div style={{
            background: "rgba(80,0,0,0.95)", border: "2px solid #F44336", borderRadius: 16,
            padding: "40px 60px", textAlign: "center", color: "#fff",
          }}>
            <div style={{ fontSize: 44 }}>💀</div>
            <div style={{ fontSize: 26, fontWeight: "bold", color: "#EF9A9A", marginTop: 10 }}>You died!</div>
            <div style={{ fontSize: 14, marginTop: 6, color: "#ccc" }}>Score: {score}</div>
            <button
              onClick={restartGame}
              style={{ marginTop: 20, padding: "10px 28px", background: "#B71C1C", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15, pointerEvents: "all" }}
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Level Complete */}
      {levelComplete && playerHealth > 0 && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.65)",
        }}>
          <div style={{
            background: level === 3 ? "rgba(74,20,140,0.95)" : "rgba(27,94,32,0.95)",
            border: `2px solid ${level === 3 ? "#CE93D8" : "#69F0AE"}`,
            borderRadius: 16, padding: "42px 64px", textAlign: "center", color: "#E8F5E9",
          }}>
            <div style={{ fontSize: 48 }}>
              {level === 1 ? "🌍" : level === 2 ? "💪" : "🏆"}
            </div>
            <div style={{ fontSize: 26, fontWeight: "bold", color: level === 3 ? "#CE93D8" : "#69F0AE", marginTop: 12 }}>
              {level === 1 ? "Planet Saved!" : level === 2 ? "Trash Monsters Defeated!" : "🎉 YOU WIN! World Saved!"}
            </div>
            <div style={{ fontSize: 15, marginTop: 8 }}>Score: <strong>{score}</strong></div>
            {level < 3 ? (
              <button
                onClick={advanceLevel}
                style={{ marginTop: 20, padding: "12px 32px", background: level === 3 ? "#6A1B9A" : "#1B5E20", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16, pointerEvents: "all" }}
              >
                {level === 1 ? "Enter Level 2 →" : "FINAL BATTLE →"}
              </button>
            ) : (
              <button
                onClick={restartGame}
                style={{ marginTop: 20, padding: "12px 32px", background: "#4A148C", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16, pointerEvents: "all" }}
              >
                Play Again
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse-border { 0%,100%{opacity:0.4} 50%{opacity:1} }
      `}</style>
    </div>
  );
}
