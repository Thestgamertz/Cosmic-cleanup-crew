import { Component, ReactNode } from "react";
import { GameProvider } from "@/game/GameContext";
import Scene from "@/game/Scene";
import HUD from "@/game/HUD";
import type { CharacterType } from "@/game/types";

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          width: "100vw", height: "100vh",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "#050a0f", color: "#A5D6A7", flexDirection: "column",
          fontFamily: "monospace", textAlign: "center", padding: 40,
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌍</div>
          <div style={{ fontSize: 22, fontWeight: "bold", marginBottom: 12 }}>Eco World 3D</div>
          <div style={{ fontSize: 14, color: "#80CBC4", maxWidth: 400 }}>
            Your browser needs WebGL to play this 3D game.<br />
            Please open in a modern browser with hardware acceleration enabled.
          </div>
          <div style={{ fontSize: 12, color: "#4CAF50", marginTop: 20, opacity: 0.6 }}>
            Error: {this.state.error}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface GameProps {
  character: CharacterType;
}

export default function Game({ character }: GameProps) {
  return (
    <WebGLErrorBoundary>
      <GameProvider>
        <div style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden", background: "#050a0f" }}>
          <Scene character={character} />
          <HUD />
        </div>
      </GameProvider>
    </WebGLErrorBoundary>
  );
}
