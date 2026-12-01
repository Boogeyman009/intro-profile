"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Profile } from "@/lib/profile";
import { ProfileSectionModal, type SectionId } from "./ProfileSectionModal";
import GlobeWireframe from "./GlobeWireframe";

type OrbitNode = {
  id: SectionId;
  title: string;
  accent: string;
};

const NODE_COUNT = 5;
const STEP = 360 / NODE_COUNT;

function normDeg(deg: number) {
  return ((deg % 360) + 360) % 360;
}

function frontIndexFromSpin(spin: number) {
  return Math.round(normDeg(-spin) / STEP) % NODE_COUNT;
}

const NODES: OrbitNode[] = [
  { id: "experience", title: "Experience", accent: "#4a8fd4" },
  { id: "websites", title: "Websites & work", accent: "#c9784a" },
  { id: "skills", title: "Tech skills", accent: "#4ab892" },
  { id: "strengths", title: "Strengths", accent: "#9b7ed4" },
  { id: "education", title: "Education", accent: "#d4a84a" },
];

export default function ProfileCardDeck({ profile }: { profile: Profile }) {
  const [spin, setSpin] = useState(0);
  const [active, setActive] = useState<SectionId | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const drag = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startSpin: 0,
    pointerId: -1,
    moved: false,
    axis: null as null | "x" | "y",
  });

  const nodes = useMemo(() => NODES, []);

  const frontIndex = frontIndexFromSpin(spin);

  const openSection = useCallback((id: SectionId, index: number) => {
    setSpin(-index * STEP);
    setActive(id);
    setAutoSpin(false);
  }, []);

  const scrollToHome = useCallback(() => {
    const home = document.getElementById("home");
    if (home) {
      home.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const close = useCallback(() => {
    setActive(null);
    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", `${base}#home`);
    scrollToHome();
  }, [scrollToHome]);

  const HASH_TO_SECTION: Partial<Record<string, SectionId>> = useMemo(
    () => ({
      experience: "experience",
      work: "websites",
      skills: "skills",
      strengths: "strengths",
      education: "education",
    }),
    [],
  );

  const HOME_HASH_KEYS = useMemo(() => new Set(["", "home", "explore"]), []);

  useEffect(() => {
    const syncFromHash = () => {
      const key = window.location.hash.replace(/^#/, "").toLowerCase();

      if (HOME_HASH_KEYS.has(key)) {
        setActive(null);
        requestAnimationFrame(() => requestAnimationFrame(scrollToHome));
        return;
      }

      if (key === "contact") {
        setActive(null);
        return;
      }

      const id = HASH_TO_SECTION[key];
      if (!id) return;
      const index = nodes.findIndex((n) => n.id === id);
      if (index < 0) return;
      setSpin(-index * STEP);
      setActive(id);
      setAutoSpin(false);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [HASH_TO_SECTION, HOME_HASH_KEYS, nodes, scrollToHome]);

  useEffect(() => {
    if (active) {
      document.body.classList.add("section-page-open");
    } else {
      document.body.classList.remove("section-page-open");
    }
    return () => document.body.classList.remove("section-page-open");
  }, [active]);

  useEffect(() => {
    if (!autoSpin || active) return;
    const id = window.setInterval(() => {
      setSpin((s) => s - 0.35);
    }, 40);
    return () => window.clearInterval(id);
  }, [autoSpin, active]);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startSpin: spin,
      pointerId: e.pointerId,
      moved: false,
      axis: null,
    };
    setAutoSpin(false);
    const el = e.currentTarget as HTMLElement;
    el.focus({ preventScroll: true });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current.active || drag.current.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - drag.current.startX;
    const deltaY = e.clientY - drag.current.startY;
    const el = e.currentTarget as HTMLElement;

    if (!drag.current.axis) {
      if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) return;
      if (Math.abs(deltaY) > Math.abs(deltaX) * 1.1) {
        drag.current.active = false;
        drag.current.axis = "y";
        return;
      }
      drag.current.axis = "x";
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }

    if (drag.current.axis !== "x") return;

    if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) drag.current.moved = true;
    setSpin(drag.current.startSpin + deltaX * 0.45);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const deltaX = e.clientX - drag.current.startX;
    const deltaY = e.clientY - drag.current.startY;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const horizontal = absX >= 28 && absX > absY * 1.15;

    if (horizontal && !drag.current.moved) {
      stepOrbit(deltaX > 0 ? 1 : -1);
    } else if (horizontal && absX < 72) {
      stepOrbit(deltaX > 0 ? 1 : -1);
    } else {
      const raw = drag.current.startSpin + deltaX * 0.45;
      const snapped = -Math.round(normDeg(-raw) / STEP) * STEP;
      setSpin(snapped);
    }

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const stepOrbit = useCallback((dir: -1 | 1) => {
    setAutoSpin(false);
    setSpin((s) => s + dir * STEP);
  }, []);

  const viewportRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef(spin);
  spinRef.current = spin;

  const globeKeyboardActive = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return false;
    const focusedHere = viewport === document.activeElement || viewport.contains(document.activeElement);
    return focusedHere || viewport.matches(":hover");
  }, []);

  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
      return el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (active || isTypingTarget(e.target)) return;
      if (!globeKeyboardActive()) return;

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        stepOrbit(e.key === "ArrowLeft" ? -1 : 1);
        return;
      }

      if (e.key === "Enter") {
        if (e.target instanceof HTMLButtonElement && viewportRef.current?.contains(e.target)) return;
        e.preventDefault();
        const idx = frontIndexFromSpin(spinRef.current);
        const node = nodes[idx];
        if (node) openSection(node.id, idx);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, stepOrbit, openSection, nodes, globeKeyboardActive]);

  return (
    <section className="profile-globe" id="explore" aria-label="Profile sections">
      <div className="profile-globe__controls" aria-label="Orbit controls">
        <button type="button" className="profile-globe__ctrl" onClick={() => stepOrbit(-1)} aria-label="Rotate left">
          ←
        </button>
        <button
          type="button"
          className={`profile-globe__ctrl ${autoSpin ? "profile-globe__ctrl--on" : ""}`}
          onClick={() => setAutoSpin((v) => !v)}
        >
          {autoSpin ? "Pause" : "Spin"}
        </button>
        <button type="button" className="profile-globe__ctrl" onClick={() => stepOrbit(1)} aria-label="Rotate right">
          →
        </button>
      </div>

      <div
        ref={viewportRef}
        className="profile-globe__viewport"
        tabIndex={0}
        role="application"
        aria-label="Orbit carousel. Drag or swipe horizontally, arrow keys to rotate, Enter to open the front section."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="profile-globe__scene">
          <div className="profile-globe__hub">
            <div className="profile-globe__globe" aria-hidden>
              <div className="profile-globe__globe-shell">
                <GlobeWireframe />
              </div>
            </div>

            <div className="profile-globe__orbit-trail" aria-hidden />
            <div className="profile-globe__equator" aria-hidden />

            <div className="profile-globe__ring-tilt">
              <div className="profile-globe__ring" style={{ transform: `rotateY(${spin}deg)` }}>
            {nodes.map((node, index) => {
              const angle = index * STEP;
              const isFront = index === frontIndex;
              const anchorId =
                node.id === "websites" ? "work" : node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  id={anchorId}
                  className={`profile-globe__node ${isFront ? "profile-globe__node--front" : ""}`}
                  style={
                    {
                      "--node-accent": node.accent,
                      transform: `rotateY(${angle}deg) translateZ(var(--orbit-radius)) rotateY(${-(angle + spin)}deg) rotateX(-4deg)`,
                    } as React.CSSProperties
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    if (drag.current.moved) {
                      drag.current.moved = false;
                      return;
                    }
                    openSection(node.id, index);
                  }}
                >
                  <span className="profile-globe__node-title">{node.title}</span>
                </button>
              );
            })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {active &&
        typeof document !== "undefined" &&
        createPortal(
          <ProfileSectionModal
            profile={profile}
            section={active}
            onClose={close}
            title={nodes.find((n) => n.id === active)?.title ?? ""}
          />,
          document.body,
        )}
    </section>
  );
}