"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useReducedMotion } from "motion/react";
import { CATEGORY_MAP, type ContributionCategoryId } from "@/lib/constants";
import { seededRandom, cn } from "@/lib/utils";

export interface JarNoteItem {
  id: string;
  category: ContributionCategoryId | string;
  placement_seed: number;
  is_mine?: boolean;
  label?: string;
}

export interface JarPalette {
  id: string;
  name: string;
  glassStart: string;
  glassMid: string;
  glassEnd: string;
  stageBg: string;
  lidHex: string;
  bowHex: string;
  knobHex: string;
  accentHex: string;
}

export const JAR_PALETTES: JarPalette[] = [
  {
    id: "heirloom-apothecary",
    name: "Bubblegum Rose",
    glassStart: "#F6A8C4",
    glassMid: "#E682A8",
    glassEnd: "#C95D88",
    stageBg: "#F199B8",
    lidHex: "#F4D4E1",
    bowHex: "#1E1E24",
    knobHex: "#E8B84B",
    accentHex: "#D4F56B",
  },
  {
    id: "meadow-canister",
    name: "Matcha Sage",
    glassStart: "#C0DEB0",
    glassMid: "#8AB876",
    glassEnd: "#5A854A",
    stageBg: "#B6CFA8",
    lidHex: "#243022",
    bowHex: "#E682A8",
    knobHex: "#E8B84B",
    accentHex: "#D4F56B",
  },
  {
    id: "ball-mason",
    name: "Honey Gold",
    glassStart: "#FCE29F",
    glassMid: "#E8BE5E",
    glassEnd: "#C4912F",
    stageBg: "#F0D388",
    lidHex: "#2D241C",
    bowHex: "#64785A",
    knobHex: "#FFF0B3",
    accentHex: "#D4F56B",
  },
  {
    id: "amber-keepsake",
    name: "Lavender Mist",
    glassStart: "#DFC8F6",
    glassMid: "#B694DC",
    glassEnd: "#8B68B4",
    stageBg: "#CCB4E6",
    lidHex: "#ECE0F8",
    bowHex: "#1E1E24",
    knobHex: "#E8B84B",
    accentHex: "#D4F56B",
  },
];

export function getJarPalette(id?: string): JarPalette {
  return JAR_PALETTES.find((p) => p.id === id) ?? JAR_PALETTES[0]!;
}

interface TimeCapsuleJarProps {
  notes: JarNoteItem[];
  jarTheme?: string;
  lidOpen?: boolean;
  droppingNoteCategory?: ContributionCategoryId | string | null;
  onNoteClick?: (note: JarNoteItem) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  showCountTag?: boolean;
  interactive3D?: boolean;
  showBow?: boolean;
  label?: string;
  tagTitle?: string;
  tagSubtitle?: string;
  tagDate?: string;
}

interface NoteBody3D {
  id: string;
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
}

const MAX_3D_NOTES = 36;

export function TimeCapsuleJar({
  notes,
  jarTheme = "heirloom-apothecary",
  lidOpen = false,
  size = "lg",
  className,
  showCountTag = false,
  interactive3D = true,
  showBow = true,
  label = "2027",
  tagTitle,
  tagSubtitle,
  tagDate,
}: TimeCapsuleJarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const palette = useMemo(() => getJarPalette(jarTheme), [jarTheme]);
  const [webglFailed, setWebglFailed] = useState(false);

  // Refs synced into the live WebGL loop without rebuilding the scene
  const notesRef = useRef(notes);
  notesRef.current = notes;
  const lidOpenRef = useRef(lidOpen);
  lidOpenRef.current = lidOpen;
  const showBowRef = useRef(showBow);
  showBowRef.current = showBow;

  const sceneRefs = useRef<{
    glassMat?: THREE.MeshPhysicalMaterial;
    lidMat?: THREE.MeshStandardMaterial;
    bowMat?: THREE.MeshStandardMaterial;
    knobMat?: THREE.MeshStandardMaterial;
    ribMat?: THREE.MeshStandardMaterial;
    bowGroup?: THREE.Group;
    noteGroup?: THREE.Group;
    bodies: NoteBody3D[];
    syncNotes?: () => void;
  }>({ bodies: [] });

  // Build Three.js scene once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setSize(el.clientWidth || 380, el.clientHeight || 420);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(
      34,
      (el.clientWidth || 380) / (el.clientHeight || 420),
      0.1,
      50
    );
    camera.position.set(0, 0.35, 6.2);

    // Crisp studio 3-point lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffe6f2, 1.4);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.HemisphereLight(0xffffff, 0x302838, 0.7);
    scene.add(fillLight);

    // Root jar pivot rotated smoothly by drag
    const jarPivot = new THREE.Group();
    jarPivot.rotation.set(0.08, -0.22, -0.05);
    scene.add(jarPivot);

    // Sculpted 3D LatheGeometry glass jar silhouette (thick rounded apothecary/candy jar)
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.48),
      new THREE.Vector2(0.72, -1.48),
      new THREE.Vector2(1.06, -1.36),
      new THREE.Vector2(1.24, -1.04),
      new THREE.Vector2(1.3, -0.58),
      new THREE.Vector2(1.28, -0.05),
      new THREE.Vector2(1.18, 0.42),
      new THREE.Vector2(0.95, 0.74),
      new THREE.Vector2(0.72, 0.88),
      new THREE.Vector2(0.68, 1.12),
      new THREE.Vector2(0.74, 1.18),
      new THREE.Vector2(0.66, 1.2),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 64);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(palette.glassMid),
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.78,
      transparent: true,
      opacity: 0.72,
      ior: 1.52,
      thickness: 1.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(bodyGeo, glassMat);
    glassMesh.renderOrder = 3;
    jarPivot.add(glassMesh);

    // Fluted glass ribs ring around the shoulder (tactile Lemme bottle detail!)
    const ribMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(palette.glassStart),
      roughness: 0.14,
      metalness: 0.06,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
      depthWrite: false,
    });
    const shoulderRibGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.34, 8);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const rib = new THREE.Mesh(shoulderRibGeo, ribMat);
      rib.position.set(Math.cos(a) * 1.06, 0.56, Math.sin(a) * 1.06);
      rib.rotation.y = -a;
      rib.rotation.z = Math.cos(a) * 0.42;
      rib.rotation.x = Math.sin(a) * 0.42;
      rib.renderOrder = 4;
      jarPivot.add(rib);
    }

    // Thick inner base cushion glow
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.72, 0.12, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.25,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    baseDisc.position.y = -1.36;
    jarPivot.add(baseDisc);

    // Lid Assembly (fluted cap + optional sculpted bow + metallic gold finial)
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 1.24;
    jarPivot.add(lidGroup);

    const lidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.lidHex),
      roughness: 0.28,
      metalness: 0.12,
    });
    const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.44, 48), lidMat);
    lidGroup.add(capMesh);

    const capRibGeo = new THREE.BoxGeometry(0.04, 0.38, 0.05);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r = new THREE.Mesh(capRibGeo, lidMat);
      r.position.set(Math.cos(a) * 0.83, 0, Math.sin(a) * 0.83);
      r.rotation.y = -a + Math.PI / 2;
      lidGroup.add(r);
    }

    // Sculpted 3D ribbon bow & metallic gold knob
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.28;
    lidGroup.add(bowGroup);

    const bowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.bowHex),
      roughness: 0.38,
      metalness: 0.08,
    });
    const leftLoop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.12, 20, 40), bowMat);
    leftLoop.position.set(-0.34, 0.14, 0);
    leftLoop.scale.set(1.25, 0.72, 0.75);
    leftLoop.rotation.z = 0.35;
    bowGroup.add(leftLoop);

    const rightLoop = leftLoop.clone();
    rightLoop.position.x = 0.34;
    rightLoop.rotation.z = -0.35;
    bowGroup.add(rightLoop);

    const knobMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.knobHex),
      roughness: 0.14,
      metalness: 0.92,
    });
    const knobMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 32, 32), knobMat);
    knobMesh.position.y = 0.06;
    bowGroup.add(knobMesh);

    // 3D floating notes container inside the jar cavity
    const noteGroup = new THREE.Group();
    jarPivot.add(noteGroup);

    const syncNotes = () => {
      const targetSlice = notesRef.current.slice(-MAX_3D_NOTES);
      const existingIds = new Set(sceneRefs.current.bodies.map((b) => b.id));
      const targetIds = new Set(targetSlice.map((n) => n.id));

      // Remove old
      sceneRefs.current.bodies = sceneRefs.current.bodies.filter((b) => {
        if (!targetIds.has(b.id)) {
          noteGroup.remove(b.mesh);
          return false;
        }
        return true;
      });

      // Add new 3D folded envelopes
      targetSlice.forEach((n, idx) => {
        if (existingIds.has(n.id)) return;
        const rand = seededRandom(n.placement_seed || idx * 7919 + 42);
        const cat =
          CATEGORY_MAP[n.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;

        const g = new THREE.Group();
        const envGeo = new THREE.BoxGeometry(0.56, 0.36, 0.045);
        const envMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(cat.paperColor),
          roughness: 0.65,
          metalness: 0.02,
        });
        g.add(new THREE.Mesh(envGeo, envMat));

        // Wax seal bead on front & back
        const sealGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.065, 16);
        sealGeo.rotateX(Math.PI / 2);
        const sealMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(cat.paperAccent),
          roughness: 0.28,
          metalness: 0.15,
        });
        g.add(new THREE.Mesh(sealGeo, sealMat));

        const angle = rand() * Math.PI * 2;
        const rad = 0.22 + rand() * 0.56;
        const pos = new THREE.Vector3(
          Math.cos(angle) * rad,
          -1.08 + rand() * 0.9,
          Math.sin(angle) * rad
        );
        g.position.copy(pos);
        g.rotation.set(rand() * 1.4, rand() * 3, rand() * 1.4);
        noteGroup.add(g);

        sceneRefs.current.bodies.push({
          id: n.id,
          mesh: g,
          pos,
          vel: new THREE.Vector3((rand() - 0.5) * 0.03, 0.02, (rand() - 0.5) * 0.03),
          rotVel: new THREE.Vector3((rand() - 0.5) * 0.04, (rand() - 0.5) * 0.04, (rand() - 0.5) * 0.04),
        });
      });
    };

    sceneRefs.current = {
      glassMat,
      lidMat,
      bowMat,
      knobMat,
      ribMat,
      bowGroup,
      noteGroup,
      bodies: [],
      syncNotes,
    };
    syncNotes();

    // Pointer drag → real 360° 3D spin + tumble shake impulse to interior notes
    const motion = {
      dragging: false,
      lastX: 0,
      lastY: 0,
      vRotY: 0.004,
      vRotX: 0,
      rotX: 0.08,
      rotY: -0.22,
    };

    const onDown = (e: PointerEvent) => {
      if (!interactive3D) return;
      motion.dragging = true;
      motion.lastX = e.clientX;
      motion.lastY = e.clientY;
    };

    const onMove = (e: PointerEvent) => {
      if (!motion.dragging) return;
      const dx = e.clientX - motion.lastX;
      const dy = e.clientY - motion.lastY;
      motion.lastX = e.clientX;
      motion.lastY = e.clientY;

      motion.vRotY = dx * 0.012;
      motion.vRotX = dy * 0.008;
      motion.rotY += motion.vRotY;
      motion.rotX = Math.max(-0.55, Math.min(0.65, motion.rotX + motion.vRotX));

      // Shake impulse transfers into every 3D note inside!
      const shakePower = Math.min(0.14, Math.hypot(dx, dy) * 0.006);
      for (const b of sceneRefs.current.bodies) {
        b.vel.x += (dx * 0.0028) + (Math.random() - 0.5) * shakePower * 0.5;
        b.vel.y += Math.abs(dy) * 0.002 + shakePower * 0.35;
        b.vel.z += (Math.random() - 0.5) * shakePower * 0.7;
        b.rotVel.x += (Math.random() - 0.5) * 0.14;
        b.rotVel.y += dx * 0.008;
        b.rotVel.z += (Math.random() - 0.5) * 0.14;
      }
    };

    const onUp = () => {
      motion.dragging = false;
    };

    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // Responsive resizing
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth || 380;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(el);

    // Animation & 3D note physics loop
    let rafId = 0;
    let lidLift = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (!motion.dragging) {
        motion.rotY += motion.vRotY;
        motion.rotX += motion.vRotX;
        motion.vRotY *= 0.94;
        motion.vRotX *= 0.92;
        if (!prefersReducedMotion) {
          motion.rotY += 0.0025;
        }
        motion.rotX += (0.08 - motion.rotX) * 0.03;
      }

      jarPivot.rotation.y = motion.rotY;
      jarPivot.rotation.x = motion.rotX;

      // Animate lid open/close & bow toggle
      const targetLid = lidOpenRef.current ? 1.15 : 0;
      lidLift += (targetLid - lidLift) * 0.08;
      lidGroup.position.y = 1.24 + lidLift;
      lidGroup.rotation.z = -lidLift * 0.35;
      bowGroup.visible = showBowRef.current;

      // 3D gravity + spherical-cylinder bounce for every note inside
      for (const b of sceneRefs.current.bodies) {
        b.vel.y -= 0.0048; // gravity
        b.vel.multiplyScalar(0.96);
        b.rotVel.multiplyScalar(0.95);
        b.pos.add(b.vel);

        // Constrain inside jar cavity
        const maxR = b.pos.y < -0.95 ? 0.78 : 0.92;
        const r = Math.hypot(b.pos.x, b.pos.z);
        if (r > maxR) {
          const s = maxR / r;
          b.pos.x *= s;
          b.pos.z *= s;
          b.vel.x *= -0.5;
          b.vel.z *= -0.5;
        }
        if (b.pos.y < -1.14) {
          b.pos.y = -1.14;
          b.vel.y *= -0.35;
          b.vel.x *= 0.85;
          b.vel.z *= 0.85;
          b.rotVel.multiplyScalar(0.8);
        }
        if (b.pos.y > 0.52) {
          b.pos.y = 0.52;
          b.vel.y *= -0.4;
        }

        b.mesh.position.copy(b.pos);
        b.mesh.rotation.x += b.rotVel.x;
        b.mesh.rotation.y += b.rotVel.y;
        b.mesh.rotation.z += b.rotVel.z;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      pmrem.dispose();
      renderer.dispose();
    };
  }, [interactive3D, prefersReducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smooth live material color updates when palette changes
  useEffect(() => {
    const s = sceneRefs.current;
    if (s.glassMat) s.glassMat.color.set(palette.glassMid);
    if (s.ribMat) s.ribMat.color.set(palette.glassStart);
    if (s.lidMat) s.lidMat.color.set(palette.lidHex);
    if (s.bowMat) s.bowMat.color.set(palette.bowHex);
    if (s.knobMat) s.knobMat.color.set(palette.knobHex);
  }, [palette]);

  // Sync notes dynamically when new notes drop in
  useEffect(() => {
    sceneRefs.current.syncNotes?.();
  }, [notes]);

  const sizeClass =
    size === "sm"
      ? "w-[240px] h-[270px]"
      : size === "md"
        ? "w-[300px] h-[340px] sm:w-[360px] sm:h-[390px]"
        : "w-[320px] h-[360px] sm:w-[420px] sm:h-[460px] md:w-[460px] md:h-[500px]";

  return (
    <div className={cn("relative mx-auto flex flex-col items-center select-none", className)}>
      <div className={cn("relative max-w-full cursor-grab active:cursor-grabbing", sizeClass)}>
        {webglFailed ? (
          <div className="w-full h-full flex items-center justify-center rounded-full border-2 border-[#0E0E0E] bg-white/60 text-sm font-bold text-[#0E0E0E]">
            {label} Time Jar
          </div>
        ) : (
          <div ref={containerRef} className="w-full h-full" aria-label={`3D time capsule jar with ${notes.length} notes`} />
        )}

        {/* Crisp high-contrast physical gift tag */}
        {tagTitle && (
          <div className="absolute bottom-5 -right-1 sm:-right-4 z-10 rotate-[3deg] bg-white border-2 border-[#0E0E0E] rounded-[16px] px-3.5 py-2.5 shadow-[4px_4px_0_#0E0E0E] max-w-[190px] pointer-events-none">
            <p className="text-xs font-extrabold uppercase tracking-tight text-[#0E0E0E] truncate">
              {tagTitle}
            </p>
            {tagSubtitle && (
              <p className="text-[11px] font-medium text-[#0E0E0E]/70 truncate mt-0.5">
                {tagSubtitle}
              </p>
            )}
            {tagDate && (
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#0E0E0E] mt-1 bg-[#D4F56B] px-1.5 py-0.5 rounded-[4px] inline-block tabular-nums-expressive">
                Opens {tagDate}
              </p>
            )}
          </div>
        )}
      </div>

      {showCountTag && (
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.08em] text-[#0E0E0E]/80 text-center tabular-nums-expressive">
          Drag 360° &amp; shake · {notes.length} {notes.length === 1 ? "note" : "notes"} · {label}
        </p>
      )}
    </div>
  );
}
