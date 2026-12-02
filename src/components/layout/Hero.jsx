import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../../styles/hero.css';
import { useTilt } from '../../lib/useTilt.js';

gsap.registerPlugin(ScrollTrigger);

function ReviewPreview() {
  const cardRef = useRef(null);
  useTilt(cardRef);

  return (
    <div className="hero-preview" ref={cardRef} aria-label="Example review result">
      <div className="hero-preview-scan" aria-hidden="true" />
      <div className="hero-preview-header">
        <span className="hero-preview-file">orders.js</span>
        <span className="hero-preview-score">Score 72</span>
      </div>

      <pre className="hero-preview-code">
        <span className="hp-line"><span className="hp-num">1</span>function findDuplicates(ids) {'{'}</span>
        <span className="hp-line hp-del"><span className="hp-num">2</span>  return ids.filter((id, i) =&gt; ids.indexOf(id) !== i);</span>
        <span className="hp-line hp-add"><span className="hp-num">2</span>  const seen = new Set();</span>
        <span className="hp-line hp-add"><span className="hp-num">3</span>  return ids.filter((id) =&gt; seen.has(id) || !seen.add(id));</span>
        <span className="hp-line"><span className="hp-num">4</span>{'}'}</span>
      </pre>

      <div className="hero-preview-finding">
        <div className="hero-preview-finding-title">
          <span className="hero-preview-tag">Performance</span>
          <span>Line 2</span>
        </div>
        <p>
          <code>indexOf</code> inside <code>filter</code> scans the array for every item. A <code>Set</code> does the same check in constant time.
        </p>
      </div>

      <div className="hero-preview-stats">
        <div>
          <span className="hero-preview-label">Time</span>
          <span className="hero-preview-value">O(n²) → O(n)</span>
        </div>
        <div>
          <span className="hero-preview-label">Space</span>
          <span className="hero-preview-value">O(1) → O(n)</span>
        </div>
      </div>
    </div>
  );
}

export function Hero({ onLaunch }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-hero-reveal]', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.09,
          delay: 0.1
        });
        gsap.from('.hero-content-right', {
          y: 40,
          opacity: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: 0.35
        });
      });

      mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-content-right', {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
        });
        gsap.to('.hero-content-left', {
          yPercent: 6,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero-section" ref={sectionRef}>
      <div className="hero-inner-grid">
        <div className="hero-content-left">
          <span className="hero-eyebrow" data-hero-reveal>
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            AI code review
          </span>
          <h1 className="hero-headline" data-hero-reveal>
            Code review that shows you <span className="hero-gradient-text">exactly what to change.</span>
          </h1>
          <p className="hero-copy-text" data-hero-reveal>
            Paste a file in JavaScript, Python, Java, C or C++. CodeSage points out bugs, edge cases and slow code, then gives you the corrected file with every change highlighted.
          </p>

          <div className="hero-actions" data-hero-reveal>
            <button type="button" className="hero-primary-btn" onClick={onLaunch}>
              Review your code
            </button>
            <Link to="/about" className="hero-secondary-btn">
              How it works
            </Link>
          </div>
        </div>

        <div className="hero-content-right">
          <ReviewPreview />
        </div>
      </div>
    </section>
  );
}
