import { useGame } from "./GameContext";

const BOSS_MAX_HP = 20;

const WEAPON_NAMES: Record<string, string> = {
  none: "", shotgun: "🔫 Shotgun", pistol: "🔫 Pistol",
  machineGun: "⚡ Machine Gun", rocketLauncher: "🚀 Rocket Launcher",
};
const TRASH_COLORS: Record<string, string> = {
  plastic: "#29B6F6", paper: "#FFA726", glass: "#66BB6A", metal: "#90A4AE",
};
const LEVEL_LABELS: Record<number, string> = {
  1: "ECO RESCUE", 2: "TRASH ATTACK", 3: "MONSTER SURGE", 4: "ELITE ASSAULT", 5: "BOSS FIGHT",
};
const LEVEL_COMPLETE_MSG: Record<number, string> = {
  1: "Planet Saved! 🌍", 2: "Trash Monsters Defeated! 💪",
  3: "Surge Stopped! ⚔️", 4: "Elites Eliminated! 💥", 5: "🎉 WORLD SAVED! 🏆",
};
const METAL_NEEDED: Record<number, number> = { 1: 0, 2: 5, 3: 8, 4: 15, 5: 30 };

function HealthBar({ health }: { health: number }) {
  const color = health > 60 ? "#69F0AE" : health > 30 ? "#FFC107" : "#F44336";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:6 }}>
      <span style={{ color:"#90A4AE", fontSize:12 }}>HP</span>
      <div style={{ width:110, height:10, background:"rgba(0,0,0,0.6)", borderRadius:5, overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ width:`${health}%`, height:"100%", background:color, borderRadius:5, transition:"width 0.25s", boxShadow:`0 0 8px ${color}` }} />
      </div>
      <span style={{ fontSize:12, color, fontWeight:"bold" }}>{health}</span>
    </div>
  );
}

function MetalBar({ collected, needed }: { collected: number; needed: number }) {
  const pct = Math.min(collected / needed, 1);
  return (
    <div style={{ marginTop:6 }}>
      <div style={{ fontSize:12, color:"#90A4AE", marginBottom:3 }}>⚙️ Metal: {collected} / {needed}</div>
      <div style={{ width:140, height:8, background:"rgba(0,0,0,0.6)", borderRadius:4, overflow:"hidden", border:"1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ width:`${pct*100}%`, height:"100%", background:"#90A4AE", borderRadius:4, transition:"width 0.3s", boxShadow:"0 0 6px #90A4AE" }} />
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

  const totalTrash  = trashItems.length;
  const remaining   = trashItems.filter(t => !t.collected).length;
  const aliveMonsters = zombies.filter(z => !z.dead).length;
  const eliteAlive  = zombies.filter(z => !z.dead && z.elite).length;
  const metalNeeded = METAL_NEEDED[level] ?? 5;
  const isMonsterLevel = level === 2 || level === 3 || level === 4;

  const lvlColor = level >= 5 ? "#CE93D8" : level >= 4 ? "#FF8A65" : level >= 2 ? "#FFCC02" : "#69F0AE";

  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", userSelect:"none", fontFamily:"monospace" }}>

      {/* ── HUD Panel ── */}
      <div style={{
        position:"absolute", top:16, left:16,
        background:"rgba(0,0,0,0.85)", backdropFilter:"blur(6px)",
        border:`1px solid ${lvlColor}33`,
        borderRadius:12, padding:"12px 18px", color:"#A5D6A7", minWidth:210,
        boxShadow:`0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 ${lvlColor}22`,
      }}>
        <div style={{ fontSize:10, color:lvlColor, letterSpacing:"0.2em", marginBottom:4, textTransform:"uppercase" }}>
          Level {level} — {LEVEL_LABELS[level]}
        </div>
        <div style={{ fontSize:22, fontWeight:"bold", color:"#69F0AE", textShadow:"0 0 12px #69F0AE66" }}>
          Score: {score}
        </div>

        {level === 1 && (
          <>
            <div style={{ fontSize:12, marginTop:5, color:"#80CBC4" }}>🌳 Trees: {treesPlanted} / 8</div>
            <div style={{ fontSize:12, marginTop:2, color:"#80CBC4" }}>♻️ Sorted: {trashSorted} / {totalTrash}</div>
            <div style={{ fontSize:12, marginTop:2, color:"#80CBC4" }}>🗑️ Left: {remaining}</div>
          </>
        )}

        {isMonsterLevel && (
          <>
            <div style={{ fontSize:12, marginTop:5, color:"#FFCC02" }}>
              🗑️ Monsters: {aliveMonsters} remaining
              {level === 4 && eliteAlive > 0 && (
                <span style={{ color:"#FF6D00", marginLeft:6 }}>({eliteAlive} ELITE)</span>
              )}
            </div>
            <MetalBar collected={metalCount} needed={metalNeeded} />
            {weapon !== "none" && (
              <div style={{ fontSize:12, marginTop:4, color:"#90A4AE", fontWeight:"bold" }}>{WEAPON_NAMES[weapon]}</div>
            )}
          </>
        )}

        {level === 5 && (
          <>
            <div style={{ fontSize:12, marginTop:5, color:"#FF6D00", fontWeight:"bold" }}>
              👾 Trash Boss HP: {bossHealth} / {BOSS_MAX_HP}
            </div>
            <div style={{ width:140, height:10, background:"rgba(0,0,0,0.6)", borderRadius:5, overflow:"hidden", marginTop:4, border:"1px solid rgba(255,109,0,0.3)" }}>
              <div style={{
                width:`${Math.max(0,(bossHealth/BOSS_MAX_HP)*100)}%`, height:"100%", borderRadius:5, transition:"width 0.25s",
                background: bossHealth > BOSS_MAX_HP*0.5 ? "#76FF03" : bossHealth > BOSS_MAX_HP*0.25 ? "#FFC107" : "#FF1744",
                boxShadow:"0 0 10px currentColor",
              }} />
            </div>
            <MetalBar collected={metalCount} needed={metalNeeded} />
            {weapon !== "none" && (
              <div style={{ fontSize:12, marginTop:4, color:"#FF8F00", fontWeight:"bold" }}>{WEAPON_NAMES[weapon]}</div>
            )}
          </>
        )}

        <HealthBar health={playerHealth} />
      </div>

      {/* ── Held Trash ── */}
      {heldTrash && (
        <div style={{
          position:"absolute", top:16, right:16,
          background:"rgba(0,0,0,0.88)", backdropFilter:"blur(6px)",
          border:`2px solid ${TRASH_COLORS[heldTrash.type] ?? "#fff"}`,
          borderRadius:12, padding:"10px 16px", color:"#fff",
          boxShadow:`0 0 20px ${TRASH_COLORS[heldTrash.type]}44`,
        }}>
          <div style={{ color:TRASH_COLORS[heldTrash.type], fontWeight:"bold", fontSize:15 }}>
            Holding: {heldTrash.type.charAt(0).toUpperCase() + heldTrash.type.slice(1)}
          </div>
          <div style={{ color:"#90A4AE", marginTop:3, fontSize:11 }}>Find the {heldTrash.type} recycling bin ♻️</div>
        </div>
      )}

      {/* ── Message ── */}
      {messageTimer > 0 && message && (
        <div style={{
          position:"absolute", bottom:110, left:"50%", transform:"translateX(-50%)",
          background:"rgba(0,0,0,0.88)", backdropFilter:"blur(8px)",
          border:"1px solid rgba(100,220,100,0.35)", borderRadius:12,
          padding:"10px 26px", color:"#E8F5E9", fontSize:14, textAlign:"center",
          maxWidth:460, whiteSpace:"nowrap",
          opacity: messageTimer < 0.8 ? messageTimer / 0.8 : 1,
          boxShadow:"0 4px 24px rgba(0,0,0,0.5)",
        }}>
          {message}
        </div>
      )}

      {/* ── Controls Bar ── */}
      <div style={{
        position:"absolute", bottom:16, left:"50%", transform:"translateX(-50%)",
        background:"rgba(0,0,0,0.75)", backdropFilter:"blur(4px)",
        border:"1px solid rgba(100,200,100,0.2)", borderRadius:10,
        padding:"7px 18px", color:"#81C784", fontSize:11,
        display:"flex", gap:14, whiteSpace:"nowrap",
      }}>
        <span>WASD Move</span>
        <span>Space Jump</span>
        <span><b style={{ color:"#A5D6A7" }}>[E]</b> Interact</span>
        {(isMonsterLevel || level === 5) && weapon !== "none" && (
          <span>
            <b style={{ color:"#FF8F00" }}>[F]</b>{" "}
            {weapon === "machineGun" ? "Hold to fire" : "Fire"} {WEAPON_NAMES[weapon]}
          </span>
        )}
      </div>

      {/* ── Low HP border flash ── */}
      {playerHealth <= 30 && playerHealth > 0 && (
        <div style={{ position:"absolute", inset:0, border:"4px solid rgba(244,67,54,0.55)", borderRadius:4, pointerEvents:"none", animation:"pulseRed 0.8s infinite" }} />
      )}

      {/* ── Game Over ── */}
      {playerHealth <= 0 && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.8)" }}>
          <div style={{ background:"rgba(80,0,0,0.97)", border:"2px solid #F44336", borderRadius:18, padding:"44px 64px", textAlign:"center", color:"#fff", boxShadow:"0 0 60px rgba(244,67,54,0.4)" }}>
            <div style={{ fontSize:52 }}>💀</div>
            <div style={{ fontSize:28, fontWeight:"bold", color:"#EF9A9A", marginTop:10 }}>You Died!</div>
            <div style={{ fontSize:14, marginTop:6, color:"#ccc" }}>Level {level} · Score: {score}</div>
            <button onClick={restartGame} style={{ marginTop:22, padding:"11px 30px", background:"#B71C1C", color:"#fff", border:"none", borderRadius:10, cursor:"pointer", fontSize:15, pointerEvents:"all", boxShadow:"0 0 20px rgba(244,67,54,0.5)" }}>
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* ── Level Complete ── */}
      {levelComplete && playerHealth > 0 && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.7)" }}>
          <div style={{
            background: level === 5 ? "rgba(50,0,80,0.97)" : level >= 3 ? "rgba(40,20,0,0.97)" : "rgba(15,50,15,0.97)",
            border:`2px solid ${lvlColor}`, borderRadius:18, padding:"46px 68px", textAlign:"center", color:"#E8F5E9",
            boxShadow:`0 0 60px ${lvlColor}44`,
          }}>
            <div style={{ fontSize:56 }}>{level===1?"🌍":level===2?"💪":level===3?"⚔️":level===4?"💥":"🏆"}</div>
            <div style={{ fontSize:28, fontWeight:"bold", marginTop:12, color:lvlColor }}>{LEVEL_COMPLETE_MSG[level]}</div>
            <div style={{ fontSize:15, marginTop:8, color:"#ccc" }}>Score: <strong style={{ color:"#69F0AE" }}>{score}</strong></div>
            {level < 5 ? (
              <button onClick={advanceLevel} style={{
                marginTop:22, padding:"13px 34px", border:"none", borderRadius:10, cursor:"pointer", fontSize:16, fontWeight:"bold", pointerEvents:"all",
                background: level >= 3 ? "#BF360C" : "#1B5E20", color:"#fff",
                boxShadow:`0 0 24px ${lvlColor}66`,
              }}>
                {level===1?"Enter Level 2 →":level===2?"Level 3: Monster Surge →":level===3?"Level 4: Elite Assault →":"FINAL BOSS →"}
              </button>
            ) : (
              <button onClick={restartGame} style={{ marginTop:22, padding:"13px 34px", background:"#4A148C", color:"#fff", border:"none", borderRadius:10, cursor:"pointer", fontSize:16, pointerEvents:"all" }}>
                Play Again 🌍
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`@keyframes pulseRed { 0%,100%{opacity:0.4} 50%{opacity:1} }`}</style>
    </div>
  );
}
