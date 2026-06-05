import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import StartPage from "@/game/StartPage";
import CharacterSelect from "@/game/CharacterSelect";
import Game from "@/pages/Game";
import type { CharacterType } from "@/game/types";

type Phase = "menu" | "select" | "playing";

function App() {
  const [phase, setPhase]         = useState<Phase>("menu");
  const [character, setCharacter] = useState<CharacterType>("alex");

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/">
          {phase === "menu" && (
            <StartPage onStart={() => setPhase("select")} />
          )}
          {phase === "select" && (
            <CharacterSelect
              selected={character}
              onSelect={setCharacter}
              onStart={() => setPhase("playing")}
            />
          )}
          {phase === "playing" && (
            <Game character={character} />
          )}
        </Route>
      </Switch>
    </WouterRouter>
  );
}

export default App;
