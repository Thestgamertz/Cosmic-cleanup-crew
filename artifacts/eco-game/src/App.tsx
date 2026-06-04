import { Switch, Route, Router as WouterRouter } from "wouter";
import Game from "@/pages/Game";

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/" component={Game} />
      </Switch>
    </WouterRouter>
  );
}

export default App;
