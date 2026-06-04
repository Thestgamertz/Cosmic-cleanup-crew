import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import Game from "@/pages/Game";
import CharacterSelect from "@/game/CharacterSelect";
import type { CharacterType } from "@/game/types";

function App() {
  const [phase, setPhase] = useState<"select" | "playing">("select");
  const [character, setCharacter] = useState<CharacterType>("alex");

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/">
          {phase === "select" ? (
            <CharacterSelect
              selected={character}
              onSelect={setCharacter}
              onStart={() => setPhase("playing")}
            />
          ) : (
            <Game character={character} />
          )}
        </Route>
      </Switch>
    </WouterRouter>
  );
}

export default App;
