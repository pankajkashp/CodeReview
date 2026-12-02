import { useEffect, useState } from "react";
import "../../styles/analysis-loader.css";

export function AnalysisLoader({ filename = "your code" }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="analysis-loader-overlay" role="status" aria-live="polite">
      <div className="analysis-loader-card">
        <span className="analysis-loader-spinner" aria-hidden="true" />
        <div className="analysis-loader-text">
          <strong>Reviewing <code>{filename}</code></strong>
          <span>
            {seconds < 20
              ? "Hunting for bugs and slow spots. Usually 10 to 30 seconds."
              : "Big file. Still digging through it."}
          </span>
        </div>
        <span className="analysis-loader-time">{seconds}s</span>
      </div>
    </div>
  );
}
