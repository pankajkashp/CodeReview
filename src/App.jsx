import { useState, useEffect, lazy, Suspense } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import supabase from "./lib/supabaseClient.js";

import { Hero } from "./components/layout/Hero.jsx";
import { Features } from "./components/layout/Features.jsx";
import { ClosingCta } from "./components/layout/ClosingCta.jsx";
import { SiteFooter } from "./components/layout/SiteFooter.jsx";
import { TopNavigation } from "./components/layout/TopNavigation.jsx";
import { About } from "./pages/About.jsx";
import { PageLoading } from "./components/layout/PageLoading.jsx";
import { SiteBackground } from "./components/background/SiteBackground.jsx";
import { useSmoothScroll } from "./lib/useSmoothScroll.js";

const CodeIntegrityEngine = lazy(() =>
  import("./components/dashboard/CodeIntegrityEngine.jsx").then((m) => ({ default: m.CodeIntegrityEngine }))
);

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const isMarketingPage = location.pathname !== "/dashboard";

  useSmoothScroll(isMarketingPage);

  // ✅ AUTH INITIALIZATION & SINGLE LISTENER (Part 3 & Part 4)
  useEffect(() => {
    let isMounted = true;

    // 1. Initial session restoration
    supabase.auth.getSession().then(({ data, error }) => {
      if (error && typeof window !== "undefined" && window.location.hostname === "localhost") {
        console.warn("[App] Session restoration error:", error);
      }
      if (isMounted) {
        setUser(data?.session?.user || null);
        setAuthLoading(false);
      }
    }).catch((err) => {
      console.error("[App] Failed to restore auth session:", err);
      if (isMounted) {
        setUser(null);
        setAuthLoading(false);
      }
    });

    // 2. Auth state change listener (single subscription)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setUser(session?.user || null);
          setAuthLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []); // Run ONCE on mount! NOT on location changes.

  // ✅ PROTECTED ROUTE REDIRECTION (Only when authLoading is completely done!)
  useEffect(() => {
    if (!authLoading && !user && location.pathname === "/dashboard") {
      navigate("/login", { replace: true });
    }
  }, [authLoading, user, location.pathname, navigate]);

  // 🔐 LOGIN → REDIRECT
  const handleLogin = () => {
    navigate("/login");
  };

  // 🚀 ENGINE ACCESS
  const handleLaunchEngine = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  // If on /dashboard and session is still resolving, show clean loading state instead of bouncing to landing
  if (authLoading && location.pathname === "/dashboard") {
    return <PageLoading />;
  }

  return (
    <div className="app-root-animate">
      {location.pathname === "/dashboard" && user ? (
        <Suspense fallback={<PageLoading />}>
          <CodeIntegrityEngine
            user={user}
            onBack={() => navigate("/")}
            onLogout={() => navigate("/logout")}
          />
        </Suspense>
      ) : (
        <div className="site-shell">
          <SiteBackground />
          <TopNavigation
            user={user}
            onLoginClick={handleLogin}
            onLogout={() => navigate("/logout")}
          />

          {location.pathname === "/about" ? (
            <About onBack={() => navigate("/")} />
          ) : (
            <>
              <Hero onLaunch={handleLaunchEngine} />
              <Features />
              <ClosingCta onLaunch={handleLaunchEngine} />
            </>
          )}
          <SiteFooter />
        </div>
      )}
    </div>
  );
}
