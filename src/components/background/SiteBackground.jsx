import { lazy, Suspense, useEffect, useState } from "react";
import "../../styles/background.css";

const ParticleField = lazy(() => import("./ParticleField.jsx"));

function useSimpleMode() {
  const query = "(max-width: 768px), (pointer: coarse)";
  const [simple, setSimple] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setSimple(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return simple;
}

export function SiteBackground() {
  const simple = useSimpleMode();

  return (
    <div className="site-bg" aria-hidden="true">
      <div className="bg-gradient" />
      <div className="bg-art" />
      <div className="bg-grid" />
      <Suspense fallback={null}>
        <ParticleField simple={simple} />
      </Suspense>
      <div className="bg-noise" />
    </div>
  );
}
