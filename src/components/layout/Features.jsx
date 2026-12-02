import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTilt } from "../../lib/useTilt.js";
import "../../styles/features.css";

gsap.registerPlugin(ScrollTrigger);

function BugsExample() {
  return (
    <div className="feature-example">
      <pre>
        <span className="fx-line fx-del">for (let i = 0; i &lt;= items.length; i++)</span>
        <span className="fx-line fx-add">for (let i = 0; i &lt; items.length; i++)</span>
      </pre>
      <p className="fx-note">Line 4 reads one item past the end.</p>
    </div>
  );
}

function PerformanceExample() {
  return (
    <div className="feature-example">
      <div className="fx-bars" role="img" aria-label="Operations for 10,000 items: 100 million before, 10 thousand after">
        <div className="fx-bar-row">
          <span className="fx-bar-label">O(n²)</span>
          <span className="fx-bar fx-bar-before" />
          <span className="fx-bar-value">100M ops</span>
        </div>
        <div className="fx-bar-row">
          <span className="fx-bar-label">O(n)</span>
          <span className="fx-bar fx-bar-after" />
          <span className="fx-bar-value">10K ops</span>
        </div>
      </div>
      <p className="fx-note">Same result for 10,000 items, 10,000× less work.</p>
    </div>
  );
}

function SecurityExample() {
  return (
    <div className="feature-example">
      <pre>
        <span className="fx-line fx-del">strcpy(buf, input);</span>
        <span className="fx-line fx-add">strncpy(buf, input, sizeof(buf) - 1);</span>
      </pre>
      <p className="fx-note">Long input no longer overflows the buffer.</p>
    </div>
  );
}

function MinimalExample() {
  return (
    <div className="feature-example">
      <div className="fx-diffstat">
        <span className="fx-stat-add">+2</span>
        <span className="fx-stat-del">−1</span>
        <span className="fx-stat-files">across 148 lines</span>
      </div>
      <div className="fx-blocks" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className={i === 9 ? "is-del" : i === 10 || i === 11 ? "is-add" : ""} />
        ))}
      </div>
      <p className="fx-note">Your names, your structure, your style. Untouched.</p>
    </div>
  );
}

const FEATURES = [
  {
    tag: "Bugs",
    title: "Catches the bug before your users do.",
    desc: "Off-by-one errors, null inputs, empty arrays and the edge cases your tests never tried.",
    example: <BugsExample />
  },
  {
    tag: "Performance",
    title: "Turns O(n²) into O(n).",
    desc: "Spots nested loops and repeated work, then shows the time and space complexity before and after the fix.",
    example: <PerformanceExample />
  },
  {
    tag: "Security",
    title: "Flags the line that gets you hacked.",
    desc: "Unchecked input, unsafe string copies and risky buffer handling, called out with the exact line.",
    example: <SecurityExample />
  },
  {
    tag: "Minimal fixes",
    title: "Changes 2 lines, not 200.",
    desc: "Only what needs fixing gets touched. If your code is already solid, it says so and leaves it alone.",
    example: <MinimalExample />
  }
];

function FeatureCard({ tag, title, desc, example }) {
  const cardRef = useRef(null);
  useTilt(cardRef, 3);

  return (
    <article className="feature-card" ref={cardRef}>
      <span className="feature-tag">{tag}</span>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-desc">{desc}</p>
      {example}
    </article>
  );
}

export function Features() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-features-reveal]", {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true }
        });

        ScrollTrigger.batch(".feature-card", {
          start: "top 88%",
          once: true,
          onEnter: (cards) =>
            gsap.from(cards, { y: 48, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 })
        });

        gsap.from(".fx-bar-before, .fx-bar-after", {
          scaleX: 0,
          duration: 1.2,
          ease: "power2.out",
          stagger: 0.25,
          scrollTrigger: { trigger: ".fx-bars", start: "top 85%", once: true }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="features-section" ref={sectionRef} aria-labelledby="features-heading">
      <div className="features-header">
        <span className="eyebrow-pill" data-features-reveal>
          <span className="eyebrow-dot" aria-hidden="true" />
          What it catches
        </span>
        <h2 id="features-heading" className="features-heading" data-features-reveal>
          Four kinds of problems. <span className="text-gradient">One review.</span>
        </h2>
        <p className="features-sub" data-features-reveal>
          Every finding comes with the line number, why it matters and the exact fix.
        </p>
      </div>

      <div className="features-grid">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.tag} {...feature} />
        ))}
      </div>
    </section>
  );
}
