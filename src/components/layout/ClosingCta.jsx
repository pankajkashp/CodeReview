import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../../styles/closing.css";

gsap.registerPlugin(ScrollTrigger);

export function ClosingCta({ onLaunch }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".closing-card", {
          y: 40,
          opacity: 0,
          scale: 0.97,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%", once: true }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="closing-section" ref={sectionRef} aria-labelledby="closing-heading">
      <div className="closing-card">
        <h2 id="closing-heading" className="closing-heading">
          Your next commit deserves <span className="text-gradient">a second pair of eyes.</span>
        </h2>
        <p className="closing-sub">
          Free to use. Sign in, paste a file and get your first review in under a minute.
        </p>
        <button type="button" className="hero-primary-btn closing-btn" onClick={onLaunch}>
          Review your code
        </button>
      </div>
    </section>
  );
}
