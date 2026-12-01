"use client";

import { useEffect, useRef } from "react";

const LAT_SEGMENTS = 28;
const LON_SEGMENTS = 42;
const CURVE_STEPS = 96;
/** Fixed tilt (radians) — matches previous ~8° hub tilt */
const TILT_X = 0.14;
const SPIN_MS = 72_000;

type Vec3 = { x: number; y: number; z: number };

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function onSphere(lat: number, lon: number): Vec3 {
  const cl = Math.cos(lat);
  const co = Math.cos(lon);
  const so = Math.sin(lon);
  const sl = Math.sin(lat);
  return { x: cl * co, y: sl, z: cl * so };
}

/** Round 3D wireframe — lat/long grid projected so it stays a sphere while spinning */
export default function GlobeWireframe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const side = Math.max(1, Math.min(box.width, box.height));
      const ratio = dpr();
      canvas.width = Math.round(side * ratio);
      canvas.height = Math.round(side * ratio);
    };

    const draw = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const spin = ((time % SPIN_MS) / SPIN_MS) * Math.PI * 2;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.43;
      const depth = 2.65;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const project = (p: Vec3) => {
        let v = rotY(p, spin);
        v = rotX(v, TILT_X);
        const z = v.z + depth;
        const k = depth / z;
        return {
          x: cx + v.x * radius * k,
          y: cy - v.y * radius * k,
          z: v.z,
          k,
        };
      };

      const strokeLine = (pts: Vec3[], alpha: number) => {
        const proj = pts.map(project);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = Math.max(0.45, 0.65 * dpr());
        ctx.beginPath();
        proj.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      };

      for (let i = 0; i < LON_SEGMENTS; i++) {
        const lon = (i / LON_SEGMENTS) * Math.PI * 2;
        const pts: Vec3[] = [];
        for (let s = 0; s <= CURVE_STEPS; s++) {
          const lat = (s / CURVE_STEPS) * Math.PI - Math.PI / 2;
          pts.push(onSphere(lat, lon));
        }
        strokeLine(pts, 0.2);
      }

      for (let j = 0; j <= LAT_SEGMENTS; j++) {
        const lat = (j / LAT_SEGMENTS) * Math.PI - Math.PI / 2;
        const pts: Vec3[] = [];
        for (let s = 0; s <= CURVE_STEPS; s++) {
          const lon = (s / CURVE_STEPS) * Math.PI * 2;
          pts.push(onSphere(lat, lon));
        }
        const alpha = Math.abs(lat) < 0.08 ? 0.28 : 0.18;
        strokeLine(pts, alpha);
      }

      for (let i = 0; i < LON_SEGMENTS; i++) {
        for (let j = 0; j <= LAT_SEGMENTS; j++) {
          const lon = (i / LON_SEGMENTS) * Math.PI * 2;
          const lat = (j / LAT_SEGMENTS) * Math.PI - Math.PI / 2;
          const p = project(onSphere(lat, lon));
          if (p.z < -0.1) continue;
          const r = Math.max(0.55, 0.85 * dpr() * p.k);
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${0.12 + (p.z + 1) * 0.1})`;
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas className="profile-globe__wireframe-canvas" ref={canvasRef} aria-hidden />;
}