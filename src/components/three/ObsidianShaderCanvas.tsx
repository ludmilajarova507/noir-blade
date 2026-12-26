"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ObsidianShaderCanvasProps {
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    vec2 m = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);

    float t = uTime * 0.14;
    float n1 = fbm(p * 2.2 + vec2(t, -t * 0.6));
    float n2 = fbm(p * 3.1 - vec2(t * 0.7, t * 0.4) + n1 * 1.15);

    // Subtle silk wave ridge
    float ridge = smoothstep(0.32, 0.78, n2);
    float mouseDist = length(p - m);
    float cursorGlow = exp(-mouseDist * mouseDist * 3.8);

    // Razor thin slow diagonal brass sheen sweep
    float sweepPos = fract(uTime * 0.045) * 2.8 - 1.4;
    float sweep = exp(-pow((p.x + p.y * 0.42 - sweepPos) * 18.0, 2.0)) * 0.16;

    // Fine crimson hairline scan echo (Oversight Supply reference)
    float hairlinePos = mod(uTime * 0.09, 1.4) - 0.2;
    float hairline = smoothstep(0.0022, 0.0, abs(uv.y - hairlinePos)) * 0.065;

    vec3 obsidian = vec3(0.02, 0.018, 0.016);
    vec3 espresso = vec3(0.075, 0.058, 0.042);
    vec3 brass = vec3(0.788, 0.643, 0.420);
    vec3 crimson = vec3(0.72, 0.19, 0.15);

    vec3 color = mix(obsidian, espresso, ridge * 0.85);
    color += brass * (pow(ridge, 3.2) * 0.2 + cursorGlow * 0.18 + sweep);
    color += crimson * hairline;

    // Vignette & gentle film grain
    float vignette = 1.0 - smoothstep(0.35, 1.18, length(p));
    color *= (0.45 + 0.55 * vignette);
    color += (hash(uv * uResolution * 0.35 + fract(uTime)) - 0.5) * 0.018;

    gl_FragColor = vec4(color, 0.88);
  }
`;

export function ObsidianShaderCanvas({ className = "" }: ObsidianShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationId = 0;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const gl = renderer;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.setSize(width, height);
    gl.domElement.style.width = "100%";
    gl.domElement.style.height = "100%";
    gl.domElement.style.display = "block";
    container.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const currentMouse = new THREE.Vector2(0.5, 0.5);

    const uniforms = {
      uTime: { value: 12.0 },
      uMouse: { value: currentMouse },
      uResolution: { value: new THREE.Vector2(width, height) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetMouse.x = (e.clientX - rect.left) / rect.width;
      targetMouse.y = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      gl.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    });

    resizeObserver.observe(container);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const clock = new THREE.Clock();

    const renderFrame = () => {
      currentMouse.lerp(targetMouse, 0.045);
      uniforms.uTime.value = 12.0 + clock.getElapsedTime();
      gl.render(scene, camera);
    };

    if (prefersReduced) {
      renderFrame();
    } else {
      const animate = () => {
        animationId = window.requestAnimationFrame(animate);
        renderFrame();
      };
      animate();
    }

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      geometry.dispose();
      material.dispose();
      gl.dispose();
      if (gl.domElement.parentNode === container) {
        container.removeChild(gl.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none bg-[radial-gradient(ellipse_at_60%_30%,rgba(201,164,107,0.14),transparent_60%),radial-gradient(ellipse_at_20%_80%,rgba(184,50,39,0.08),transparent_55%),#050505] ${className}`}
    />
  );
}
