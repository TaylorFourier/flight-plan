import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { usePlanQuery } from "./api/hooks";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { Toaster } from "./components/Toaster";
import { useDesktopTray } from "./hooks/useDesktopTray";
import { PomodoroFinish, usePomodoroEngine } from "./hooks/usePomodoroEngine";
import { PlanProvider } from "./lib/plan";
import { HomePage } from "./pages/HomePage";
import { LogPage } from "./pages/LogPage";
import { PassportPage } from "./pages/PassportPage";
import { RoutePage } from "./pages/RoutePage";

export function App() {
  const plan = usePlanQuery();
  const location = useLocation();
  const finish = usePomodoroEngine();
  useDesktopTray();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (plan.isError) return <ServerDown message={plan.error.message} onRetry={() => plan.refetch()} />;
  if (!plan.data) return <div className="grid min-h-screen place-items-center text-muted">正在载入航线…</div>;

  return (
    <PlanProvider plan={plan.data}>
      <PomodoroFinish.Provider value={finish}>
        <Nav />
        <main>
          {/* Enter-only page transition. An exit animation (AnimatePresence mode="wait") can hang
              when the leaving page holds shared-layout elements, leaving a blank screen. */}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/route" element={<RoutePage />} />
              <Route path="/log" element={<LogPage />} />
              <Route path="/passport" element={<PassportPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </motion.div>
        </main>
        <Footer />
        <Toaster />
      </PomodoroFinish.Provider>
    </PlanProvider>
  );
}

function ServerDown({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="wrap grid min-h-screen place-items-center">
      <div className="card max-w-md p-8 text-center">
        <h1 className="font-art text-4xl">航线暂时连不上</h1>
        <p className="mt-3 text-muted">{message}</p>
        <pre className="mt-4 rounded-lg bg-paper px-4 py-3 text-left text-sm">cd flight-plan{"\n"}npm run dev</pre>
        <button type="button" className="btn mt-5" onClick={onRetry}>重新连接</button>
      </div>
    </div>
  );
}
