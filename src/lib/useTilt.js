import { useEffect } from "react";
import gsap from "gsap";

export function useTilt(ref, maxDeg = 6) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const canTilt = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    if (!canTilt) return undefined;

    const rotateX = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
    const rotateY = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
    gsap.set(el, { transformPerspective: 900 });

    const onMove = (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      rotateY(x * maxDeg * 2);
      rotateX(-y * maxDeg * 2);
      el.style.setProperty("--glow-x", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--glow-y", `${(y + 0.5) * 100}%`);
    };
    const onLeave = () => {
      rotateX(0);
      rotateY(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, maxDeg]);
}
