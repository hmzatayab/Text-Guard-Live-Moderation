import ToxicityChecker from "./components/ToxicityChecker";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <>
      <MainLayout />
      <Toaster />
    </>
  );
}

function MainLayout() {
  return (
    <>
      <>
        <div className="App">
          <ToxicityChecker />
        </div>
      </>
    </>
  );
}

export default App;
