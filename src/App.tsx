import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import Home from "./pages/Home";

const Packs = lazy(() => import("./pages/Packs"));
const Open = lazy(() => import("./pages/Open"));
const Collection = lazy(() => import("./pages/Collection"));
const Trade = lazy(() => import("./pages/Trade"));
const Stake = lazy(() => import("./pages/Stake"));
const Earn = lazy(() => import("./pages/Earn"));
const Mint = lazy(() => import("./pages/Mint"));
const Rewards = lazy(() => import("./pages/Rewards"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const Fair = lazy(() => import("./pages/Fair"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 120);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[70vh]" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/packs" element={<Packs />} />
            <Route path="/open" element={<Open />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/trade" element={<Trade />} />
            <Route path="/stake" element={<Stake />} />
            <Route path="/earn" element={<Earn />} />
            <Route path="/mint" element={<Mint />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/fair" element={<Fair />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
