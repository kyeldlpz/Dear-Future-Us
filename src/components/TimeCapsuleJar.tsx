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
    name: "Hotel Pool",
    glassStart: "#CFE8E2",
    glassMid: "#85CED1",
    glassEnd: "#2A7F9E",
    stageBg: "#85CED1",
    lidHex: "#F7EBD8",
    bowHex: "#C8322B",
    knobHex: "#F2D35B",
    accentHex: "#F2D35B",
  },
  {
    id: "meadow-canister",
    name: "Cabana Stripe",
    glassStart: "#85CED1",
    glassMid: "#2A7F9E",
    glassEnd: "#1F2A44",
    stageBg: "#CFE8E2",
    lidHex: "#1F2A44",
    bowHex: "#F2D35B",
    knobHex: "#C8322B",
    accentHex: "#F2D35B",
  },
  {
    id: "ball-mason",
    name: "Pool Noodle",
    glassStart: "#FAF0C6",
    glassMid: "#F2D35B",
    glassEnd: "#C9A126",
    stageBg: "#F2D35B",
    lidHex: "#1F2A44",
    bowHex: "#2A7F9E",
    knobHex: "#C8322B",
    accentHex: "#85CED1",
  },
  {
    id: "amber-keepsake",
    name: "Wet Towel",
    glassStart: "#F9CFCB",
    glassMid: "#F08C83",
    glassEnd: "#C8322B",
    stageBg: "#F08C83",
    lidHex: "#F7EBD8",
    bowHex: "#1F2A44",
    knobHex: "#F2D35B",
    accentHex: "#F2D35B",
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

/**
 * Draws a crisp folded-envelope canvas texture with triangular V-flap creases
 * and subtle shading so each 3D note reads unmistakably as a real sealed letter.
 */
function createEnvelopeTexture(paperHex: string, edgeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 176;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = paperHex;
  ctx.fillRect(0, 0, 256, 176);

  // Subtle folded flap shadow triangle
  ctx.fillStyle = "rgba(31, 42, 68, 0.07)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(128, 102);
  ctx.lineTo(256, 0);
  ctx.closePath();
  ctx.fill();

  // Bottom side creases
  ctx.strokeStyle = "rgba(31, 42, 68, 0.2)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 176);
  ctx.lineTo(128, 86);
  ctx.lineTo(256, 176);
  ctx.stroke();

  // Crisp upper V-flap
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(128, 96);
  ctx.lineTo(256, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = edgeHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(128, 96);
  ctx.lineTo(256, 0);
  ctx.stroke();

  // Outer crisp border
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 256, 176);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    camera.position.set(0, 0.25, 6.9);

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

    // Smooth clean sculpted 3D glass silhouette (no spiky shoulder ribs)
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.42),
      new THREE.Vector2(0.68, -1.42),
      new THREE.Vector2(1.04, -1.28),
      new THREE.Vector2(1.26, -0.94),
      new THREE.Vector2(1.32, -0.45),
      new THREE.Vector2(1.28, 0.12),
      new THREE.Vector2(1.14, 0.56),
      new THREE.Vector2(0.86, 0.82),
      new THREE.Vector2(0.68, 0.92),
      new THREE.Vector2(0.68, 1.16),
      new THREE.Vector2(0.75, 1.22),
      new THREE.Vector2(0.66, 1.24),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 72);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(palette.glassMid),
      roughness: 0.05,
      metalness: 0.04,
      transparent: true,
      opacity: 0.3,
      ior: 1.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 1.6,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(bodyGeo, glassMat);
    glassMesh.renderOrder = 3;
    jarPivot.add(glassMesh);

    const ribMat = new THREE.MeshPhysicalMaterial({ visible: false });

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

    // Wide sculpted 3D ribbon bow & metallic gold knob
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.24;
    lidGroup.add(bowGroup);

    const bowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.bowHex),
      roughness: 0.36,
      metalness: 0.08,
    });
    const leftLoop = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 20, 44), bowMat);
    leftLoop.position.set(-0.48, 0.12, 0);
    leftLoop.scale.set(1.42, 0.68, 0.55);
    leftLoop.rotation.z = 0.18;
    bowGroup.add(leftLoop);

    const rightLoop = leftLoop.clone();
    rightLoop.position.x = 0.48;
    rightLoop.rotation.z = -0.18;
    bowGroup.add(rightLoop);

    const knobMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.knobHex),
      roughness: 0.14,
      metalness: 0.92,
    });
    const knobMesh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 32), knobMat);
    knobMesh.position.y = 0.05;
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
        const envGeo = new THREE.BoxGeometry(0.56, 0.38, 0.045);
        const envTex = createEnvelopeTexture(cat.paperColor, cat.paperAccent);
        const sideMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(cat.paperColor),
          roughness: 0.7,
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: envTex,
          roughness: 0.62,
          metalness: 0.02,
        });
        const envMesh = new THREE.Mesh(envGeo, [
          sideMat,
          sideMat,
          sideMat,
          sideMat,
          faceMat,
          faceMat,
        ]);
        envMesh.renderOrder = 1;
        g.add(envMesh);

        // Raised wax seal dot centered on the flap tip
        const sealGeo = new THREE.CylinderGeometry(0.055, 0.062, 0.068, 20);
        sealGeo.rotateX(Math.PI / 2);
        const sealMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(cat.paperAccent),
          roughness: 0.25,
          metalness: 0.12,
        });
        const sealMesh = new THREE.Mesh(sealGeo, sealMat);
        sealMesh.position.y = -0.02;
        sealMesh.renderOrder = 2;
        g.add(sealMesh);

        const angle = rand() * Math.PI * 2;
        const rad = 0.16 + rand() * 0.42;
        const pos = new THREE.Vector3(
          Math.cos(angle) * rad,
          -0.84 + rand() * 0.75,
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

        // Strict inner containment (accounts for envelope half-diagonal so corners never poke out!)
        const maxR = b.pos.y < -0.65 ? 0.56 : 0.74;
        const r = Math.hypot(b.pos.x, b.pos.z);
        if (r > maxR) {
          const s = maxR / r;
          b.pos.x *= s;
          b.pos.z *= s;
          b.vel.x *= -0.5;
          b.vel.z *= -0.5;
        }
        if (b.pos.y < -0.92) {
          b.pos.y = -0.92;
          b.vel.y *= -0.32;
          b.vel.x *= 0.84;
          b.vel.z *= 0.84;
          b.rotVel.multiplyScalar(0.75);
        }
        if (b.pos.y > 0.36) {
          b.pos.y = 0.36;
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
          <div className="absolute bottom-5 -right-1 sm:-right-4 z-10 rotate-[3deg] bg-[#F7EBD8] border-2 border-[#1F2A44] rounded-[16px] px-3.5 py-2.5 shadow-[4px_4px_0_#1F2A44] max-w-[190px] pointer-events-none">
            <p className="text-xs font-extrabold uppercase tracking-tight text-[#1F2A44] truncate">
              {tagTitle}
            </p>
            {tagSubtitle && (
              <p className="text-[11px] font-medium text-[#1F2A44]/75 truncate mt-0.5">
                {tagSubtitle}
              </p>
            )}
            {tagDate && (
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#1F2A44] mt-1 bg-[#F2D35B] px-1.5 py-0.5 rounded-[4px] inline-block tabular-nums-expressive">
                Opens {tagDate}
              </p>
            )}
          </div>
        )}
      </div>

      {showCountTag && (
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.08em] text-[#0E0E0E]/85 text-center tabular-nums-expressive">
          Drag to spin · {notes.length} {notes.length === 1 ? "note" : "notes"}
        </p>
      )}
    </div>
  );
}
