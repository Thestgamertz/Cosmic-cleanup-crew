import { useGame } from "./GameContext";
import { TRASH_LABELS, TRASH_COLORS } from "./types";

export default function HUD() {
  const { score, treesPlanted, trashSorted, heldTrash, message, messageTimer, trashItems } = useGame();
  const remaining = trashItems.filter(t => !t.collected).length;
  const total = trashItems.length;

  return (
    <div className="fixed inset-0 pointer-events-none select-none" style={{ fontFamily: "monospace" }}>
      {/* Score Panel */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <div style={{
          background: "rgba(0,0,0,0.75)",
          border: "1px solid rgba(100,220,100,0.4)",
          borderRadius: 10,
          padding: "12px 18px",
          color: "#A5D6A7",
          minWidth: 180,
        }}>
          <div style={{ fontSize: 22, fontWeight: "bold", color: "#69F0AE" }}>
            Score: {score}
          </div>
          <div style={{ fontSize: 13, marginTop: 4, color: "#80CBC4" }}>
            🌳 Trees: {treesPlanted} / 8
          </div>
          <div style={{ fontSize: 13, marginTop: 2, color: "#80CBC4" }}>
            ♻️ Sorted: {trashSorted} / {total}
          </div>
          <div style={{ fontSize: 13, marginTop: 2, color: "#80CBC4" }}>
            🗑️ Remaining: {remaining}
          </div>
        </div>
      </div>

      {/* Held item */}
      {heldTrash && (
        <div className="absolute top-4 right-4">
          <div style={{
            background: "rgba(0,0,0,0.8)",
            border: `2px solid ${TRASH_COLORS[heldTrash.type]}`,
            borderRadius: 10,
            padding: "10px 16px",
            color: "#fff",
            fontSize: 14,
            textAlign: "center",
          }}>
            <div style={{ color: TRASH_COLORS[heldTrash.type], fontWeight: "bold", fontSize: 16 }}>
              Holding: {TRASH_LABELS[heldTrash.type]}
            </div>
            <div style={{ color: "#ccc", marginTop: 4, fontSize: 12 }}>
              Take to the {heldTrash.type} bin
            </div>
          </div>
        </div>
      )}

      {/* Message */}
      {messageTimer > 0 && message && (
        <div
          className="absolute bottom-32 left-1/2"
          style={{
            transform: "translateX(-50%)",
            background: "rgba(0,0,0,0.82)",
            border: "1px solid rgba(100,220,100,0.5)",
            borderRadius: 10,
            padding: "10px 22px",
            color: "#E8F5E9",
            fontSize: 15,
            textAlign: "center",
            maxWidth: 380,
          }}
        >
          {message}
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-4 left-1/2" style={{ transform: "translateX(-50%)" }}>
        <div style={{
          background: "rgba(0,0,0,0.7)",
          border: "1px solid rgba(100,200,100,0.3)",
          borderRadius: 10,
          padding: "8px 20px",
          color: "#81C784",
          fontSize: 12,
          textAlign: "center",
          display: "flex",
          gap: 16,
        }}>
          <span>WASD / ↑↓←→ Move</span>
          <span>Space Jump</span>
          <span><strong style={{ color: "#A5D6A7" }}>[E]</strong> Interact</span>
        </div>
      </div>

      {/* Win state */}
      {treesPlanted >= 8 && trashSorted >= total && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.6)" }}
        >
          <div style={{
            background: "rgba(27,94,32,0.95)",
            border: "2px solid #69F0AE",
            borderRadius: 16,
            padding: "40px 60px",
            textAlign: "center",
            color: "#E8F5E9",
          }}>
            <div style={{ fontSize: 48 }}>🌍</div>
            <div style={{ fontSize: 28, fontWeight: "bold", color: "#69F0AE", marginTop: 12 }}>
              You saved the planet!
            </div>
            <div style={{ fontSize: 18, marginTop: 8 }}>
              Final Score: <strong style={{ color: "#A5D6A7" }}>{score}</strong>
            </div>
            <div style={{ fontSize: 14, marginTop: 8, color: "#A5D6A7" }}>
              {treesPlanted} trees planted · {trashSorted} items sorted
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
