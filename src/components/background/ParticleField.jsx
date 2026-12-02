import { useEffect, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Clock, Color, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer } from "three";

function createParticles(count) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    sizes[i] = Math.random() * 1.5 + 0.5;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("size", new BufferAttribute(sizes, 1));
  return geometry;
}

const vertexShader = `
  attribute float size;
  uniform float uPixelRatio;
  varying float vDepth;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp((mvPosition.z + 12.0) / 10.0, 0.0, 1.0);
    gl_PointSize = size * uPixelRatio * (6.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.0, d) * mix(0.15, 0.7, vDepth);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export default function ParticleField({ simple = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, simple ? 1 : 1.5);

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.z = 6;

    const geometry = createParticles(simple ? 220 : 900);
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uColor: { value: new Color("#22D3EE") },
        uPixelRatio: { value: pixelRatio }
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending
    });
    const points = new Points(geometry, material);
    scene.add(points);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      const { clientWidth, clientHeight } = mount;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    };

    let frameId = null;
    let visible = true;
    const clock = new Clock();

    const render = () => {
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.02;
      points.rotation.x = Math.sin(t * 0.1) * 0.05;
      camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.03;
      camera.position.y += (-pointer.y * 0.4 - camera.position.y) * 0.03;
      camera.position.z = 6 + window.scrollY * 0.0015;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!visible) {
        frameId = null;
        return;
      }
      render();
      frameId = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !reducedMotion && frameId === null) loop();
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    if (reducedMotion) {
      render();
    } else {
      if (!simple) window.addEventListener("pointermove", onPointerMove, { passive: true });
      loop();
    }

    return () => {
      visible = false;
      if (frameId !== null) cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [simple]);

  return <div ref={mountRef} className="bg-particles" aria-hidden="true" />;
}
