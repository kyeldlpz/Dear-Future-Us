"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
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
    stageBg: "#F7EBD8", // Sunscreen cream — makes Aqua jar pop
    lidHex: "#1F2A44",
    bowHex: "#3A4969",
    knobHex: "#F2C44B",
    accentHex: "#F2D35B",
  },
  {
    id: "meadow-canister",
    name: "Cabana Stripe",
    glassStart: "#85CED1",
    glassMid: "#2A7F9E",
    glassEnd: "#1F2A44",
    stageBg: "#F7EBD8", // Sunscreen cream — makes Deep Teal jar pop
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
    glassEnd: "#C99824",
    stageBg: "#CFE8E2", // Chlorine seafoam — makes Yellow jar pop
    lidHex: "#1F2A44",
    bowHex: "#2A7F9E",
    knobHex: "#F2C44B",
    accentHex: "#85CED1",
  },
  {
    id: "amber-keepsake",
    name: "Wet Towel",
    glassStart: "#FBD4CF",
    glassMid: "#F08C83",
    glassEnd: "#C8322B",
    stageBg: "#CFE8E2", // Chlorine seafoam — makes Coral jar pop
    lidHex: "#1F2A44",
    bowHex: "#3A4969",
    knobHex: "#F2C44B",
    accentHex: "#F2D35B",
  },
];

export function getJarPalette(id?: string): JarPalette {
  return JAR_PALETTES.find((p) => p.id === id) ?? JAR_PALETTES[0]!;
}

const CATEGORY_TICKET_STYLES: Record<string, { bg: string; ink: string; stripe: string }> = {
  resolutions:     { bg: "#F7EBD8", ink: "#1F2A44", stripe: "#C8322B" }, // 31 Calendar: cream + red top bar
  future_self:     { bg: "#F08C83", ink: "#1F2A44", stripe: "#C8322B" }, // Heart Envelope: coral + crimson
  career:          { bg: "#2A7F9E", ink: "#F7EBD8", stripe: "#F2D35B" }, // Rocket: deep teal + gold
  financial:       { bg: "#F2D35B", ink: "#1F2A44", stripe: "#1F2A44" }, // ₱ Coin: sunny gold + navy
  delulu:          { bg: "#EBA7C0", ink: "#1F2A44", stripe: "#F2D35B" }, // Ringed Planet: pink + gold
  predictions:     { bg: "#85CED1", ink: "#1F2A44", stripe: "#1F2A44" }, // Crystal Ball: aqua + navy
  barkada_message: { bg: "#C8322B", ink: "#F7EBD8", stripe: "#F2D35B" }, // Speech Bubble: bold red + gold
  personal_growth: { bg: "#4F9D8B", ink: "#FFFDF8", stripe: "#F08C83" }, // Sprout: sea-green + coral pot
  photos_memories: { bg: "#FFFFFF", ink: "#1F2A44", stripe: "#2A7F9E" }, // Polaroid: crisp white + teal
  custom:          { bg: "#CFE8E2", ink: "#1F2A44", stripe: "#2A7F9E" }, // Lined Note: seafoam + teal
};

function getTicketStyle(category: string) {
  return CATEGORY_TICKET_STYLES[category] ?? CATEGORY_TICKET_STYLES.custom!;
}

function createTicketTexture(
  label: string,
  category: string
): THREE.CanvasTexture {
  const style = getTicketStyle(category);
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 176;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 320, 176);

  // Vintage ticket shape with fallback for older mobile Safari (< iOS 16) lacking ctx.roundRect
  ctx.fillStyle = style.bg;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(6, 6, 308, 164, 12);
  } else {
    const x = 6, y = 6, w = 308, h = 164, r = 12;
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  ctx.fill();

  // Outer ink border
  ctx.strokeStyle = style.ink;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 18, 280, 140);
  ctx.globalAlpha = 1;

  // Vertical perforated stub lines on left & right
  ctx.strokeStyle = style.ink;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(42, 14);
  ctx.lineTo(42, 162);
  ctx.moveTo(278, 14);
  ctx.lineTo(278, 162);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Small accent top bar stripe
  ctx.fillStyle = style.stripe;
  ctx.fillRect(54, 26, 212, 8);

  // Punch-out side semicircles
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(6, 88, 20, 0, Math.PI * 2);
  ctx.arc(314, 88, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  // Bold legible printed title / name
  ctx.fillStyle = style.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const cleanText = label.trim().slice(0, 22) || "2027 NOTE";
  ctx.font = "800 30px system-ui, -apple-system, sans-serif";
  ctx.fillText(cleanText, 160, 86, 214);

  // Small bottom ticket stamp
  ctx.globalAlpha = 0.72;
  ctx.font = "700 16px system-ui, -apple-system, sans-serif";
  ctx.fillText("ADMIT 2027 ★", 160, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TimeCapsuleJarProps {
  notes: JarNoteItem[];
  jarTheme?: string;
  lidOpen?: boolean;
  introSequence?: boolean;
  sealSequence?: boolean;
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
  targetPos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  entryDelay: number;
  entered: boolean;
  settled: boolean;
}

const MAX_3D_NOTES = 36;

export function TimeCapsuleJar({
  notes,
  jarTheme = "heirloom-apothecary",
  lidOpen = false,
  introSequence = false,
  sealSequence = false,
  onNoteClick,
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
  const palette = useMemo(() => getJarPalette(jarTheme), [jarTheme]);
  const [webglFailed, setWebglFailed] = useState(false);

  const notesRef = useRef(notes);
  notesRef.current = notes;
  const lidOpenRef = useRef(lidOpen);
  lidOpenRef.current = lidOpen;
  const showBowRef = useRef(showBow);
  showBowRef.current = showBow;
  const onNoteClickRef = useRef(onNoteClick);
  onNoteClickRef.current = onNoteClick;

  const sceneRefs = useRef<{
    fresnelUniforms?: {
      uColorCenter: { value: THREE.Color };
      uColorRim: { value: THREE.Color };
    };
    innerBackMat?: THREE.MeshBasicMaterial;
    neckMat?: THREE.MeshPhysicalMaterial;
    lidMat?: THREE.MeshStandardMaterial;
    bowMat?: THREE.MeshStandardMaterial;
    knobMat?: THREE.MeshStandardMaterial;
    bowGroup?: THREE.Group;
    noteGroup?: THREE.Group;
    bodies: NoteBody3D[];
    syncNotes?: () => void;
    dropPulseUntil?: number;
    elapsed?: number;
  }>({ bodies: [] });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "default",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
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
      32,
      (el.clientWidth || 380) / (el.clientHeight || 420),
      0.1,
      50
    );
    camera.position.set(0, 0.12, 6.8);

    // Clean studio lights
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(4, 6, 6);
    scene.add(key);

    const fill = new THREE.HemisphereLight(0xffffff, 0x263248, 0.85);
    scene.add(fill);

    const jarPivot = new THREE.Group();
    jarPivot.rotation.set(0.06, 0, 0);
    scene.add(jarPivot);

    // Classic tall mason / keepsake glass jar silhouette (straight vertical walls + rounded shoulders!)
    const controlPoints = [
      new THREE.Vector2(0.0, -1.42),
      new THREE.Vector2(0.76, -1.42),
      new THREE.Vector2(1.06, -1.32),
      new THREE.Vector2(1.16, -0.96),
      new THREE.Vector2(1.18, -0.35),
      new THREE.Vector2(1.18, 0.34),
      new THREE.Vector2(1.08, 0.72),
      new THREE.Vector2(0.84, 0.96),
      new THREE.Vector2(0.78, 1.12),
      new THREE.Vector2(0.82, 1.18),
    ];
    const curve = new THREE.SplineCurve(controlPoints);
    const smoothPoints = curve.getPoints(72);
    const bodyGeo = new THREE.LatheGeometry(smoothPoints, 80);

    // Thick-glass Fresnel rim shader (gives that unmistakable rounded glass jar depth!)
    const fresnelUniforms = {
      uColorCenter: { value: new THREE.Color(palette.glassMid) },
      uColorRim: { value: new THREE.Color(palette.glassEnd) },
    };
    const fresnelMat = new THREE.ShaderMaterial({
      uniforms: fresnelUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorCenter;
        uniform vec3 uColorRim;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.35);
          vec3 col = mix(uColorCenter, uColorRim, fresnel * 0.95);
          // Crisp glossy studio specular streaks
          vec3 lightDir1 = normalize(vec3(-0.55, 0.65, 0.72));
          float spec1 = pow(max(dot(reflect(-lightDir1, vNormal), vViewDir), 0.0), 34.0);
          vec3 lightDir2 = normalize(vec3(0.68, 0.35, 0.62));
          float spec2 = pow(max(dot(reflect(-lightDir2, vNormal), vViewDir), 0.0), 48.0);
          col += vec3(1.0) * (spec1 * 0.85 + spec2 * 0.45);
          float alpha = mix(0.24, 0.88, fresnel) + spec1 * 0.55 + spec2 * 0.35;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        }
      `,
    });
    const glassMesh = new THREE.Mesh(bodyGeo, fresnelMat);
    glassMesh.renderOrder = 200;
    jarPivot.add(glassMesh);

    // 3D inverted-hull vinyl sticker outlines (white halo → ink border → BRIGHT inner glass wall!)
    const whiteHaloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFFFFF"),
      side: THREE.BackSide,
      depthWrite: false,
    });
    const whiteHalo = new THREE.Mesh(bodyGeo, whiteHaloMat);
    whiteHalo.scale.set(1.078, 1.055, 1.078);
    whiteHalo.renderOrder = -3;
    jarPivot.add(whiteHalo);

    const inkOutlineMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1F2A44"),
      side: THREE.BackSide,
      depthWrite: false,
    });
    const inkOutline = new THREE.Mesh(bodyGeo, inkOutlineMat);
    inkOutline.scale.set(1.032, 1.018, 1.032);
    inkOutline.renderOrder = -2;
    jarPivot.add(inkOutline);

    // Bright luminous inner back wall so tickets sit inside crystal-clear tinted glass (never dark navy!)
    const innerBackMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette.glassStart),
      side: THREE.BackSide,
      depthWrite: false,
    });
    const innerBack = new THREE.Mesh(bodyGeo, innerBackMat);
    innerBack.scale.set(0.992, 0.992, 0.992);
    innerBack.renderOrder = -1;
    jarPivot.add(innerBack);

    // Subtle thick inner glass neck collar
    const neckMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(palette.glassEnd),
      roughness: 0.14,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const neckCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.67, 0.055, 20, 48),
      neckMat
    );
    neckCollar.rotation.x = Math.PI / 2;
    neckCollar.position.y = 0.94;
    neckCollar.renderOrder = 3;
    jarPivot.add(neckCollar);

    // Sleek wide brushed metallic/ribbed lid sitting flush on jar shoulder
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 1.24;
    jarPivot.add(lidGroup);

    const lidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.knobHex),
      roughness: 0.24,
      metalness: 0.78,
    });
    const capMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.34, 64),
      lidMat
    );
    lidGroup.add(capMesh);

    // Matching vinyl sticker outline around the 3D lid
    const capInk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 0.4, 48),
      inkOutlineMat
    );
    capInk.renderOrder = 0;
    lidGroup.add(capInk);

    const capHalo = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.02, 0.48, 48),
      whiteHaloMat
    );
    capHalo.renderOrder = -1;
    lidGroup.add(capHalo);

    const capRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.032, 16, 64),
      lidMat
    );
    capRim.rotation.x = Math.PI / 2;
    capRim.position.y = 0.16;
    lidGroup.add(capRim);

    const capRibGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = new THREE.Mesh(capRibGeo, lidMat);
      r.position.set(Math.cos(a) * 0.925, 0, Math.sin(a) * 0.925);
      lidGroup.add(r);
    }

    // Wide sculpted ribbon bow sitting cleanly above lid
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.22;
    lidGroup.add(bowGroup);

    const bowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.bowHex),
      roughness: 0.38,
      metalness: 0.06,
    });

    const makeBowLoop = (sign: number) => {
      const curvePts = [
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(sign * 0.36, 0.34, -0.02),
        new THREE.Vector3(sign * 0.72, 0.28, 0.02),
        new THREE.Vector3(sign * 0.64, 0.02, 0.0),
        new THREE.Vector3(0, 0.02, 0),
      ];
      const bowCurve = new THREE.CatmullRomCurve3(curvePts, false);
      const geo = new THREE.TubeGeometry(bowCurve, 40, 0.095, 16, false);
      geo.scale(1, 1, 0.52);
      return new THREE.Mesh(geo, bowMat);
    };
    bowGroup.add(makeBowLoop(-1));
    bowGroup.add(makeBowLoop(1));

    const knobMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.knobHex),
      roughness: 0.14,
      metalness: 0.9,
    });
    const knobMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 36, 36), knobMat);
    knobMesh.position.set(0, 0.08, 0.02);
    bowGroup.add(knobMesh);

    // Soft cream 3D heart charm centered inside the jar
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.26);
    heartShape.bezierCurveTo(-0.42, 0.0, -0.44, 0.36, -0.18, 0.36);
    heartShape.bezierCurveTo(-0.04, 0.36, 0, 0.22, 0, 0.2);
    heartShape.bezierCurveTo(0, 0.22, 0.04, 0.36, 0.18, 0.36);
    heartShape.bezierCurveTo(0.44, 0.36, 0.42, 0.0, 0, -0.26);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    heartGeo.center();
    const heartMesh = new THREE.Mesh(
      heartGeo,
      new THREE.MeshStandardMaterial({
        color: 0xfff8f0,
        roughness: 0.45,
        metalness: 0.02,
      })
    );
    heartMesh.visible = false; // Hidden so vibrant labeled tickets shine clearly!
    jarPivot.add(heartMesh);

    // 3D folded envelopes container inside the jar cavity
    const noteGroup = new THREE.Group();
    jarPivot.add(noteGroup);

    const syncNotes = () => {
      const targetSlice = notesRef.current.slice(-MAX_3D_NOTES);
      const existingIds = new Set(sceneRefs.current.bodies.map((b) => b.id));
      const targetIds = new Set(targetSlice.map((n) => n.id));

      sceneRefs.current.bodies = sceneRefs.current.bodies.filter((b) => {
        if (!targetIds.has(b.id)) {
          noteGroup.remove(b.mesh);
          return false;
        }
        return true;
      });

      targetSlice.forEach((n, idx) => {
        if (existingIds.has(n.id)) return;
        const rand = seededRandom(n.placement_seed || idx * 7919 + 42);
        const cat =
          CATEGORY_MAP[n.category as ContributionCategoryId] ?? CATEGORY_MAP.custom;

        const g = new THREE.Group();
        const ticketStyle = getTicketStyle(n.category);
        const ticketText = n.label || cat.shortLabel;
        const envGeo = new THREE.BoxGeometry(0.76, 0.42, 0.014);
        const ticketTex = createTicketTexture(ticketText, n.category);
        const sideMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(ticketStyle.bg),
          roughness: 0.65,
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: ticketTex,
          alphaTest: 0.45,
          roughness: 0.52,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -idx,
          polygonOffsetUnits: -idx,
        });
        const ticketMesh = new THREE.Mesh(envGeo, [
          sideMat,
          sideMat,
          sideMat,
          sideMat,
          faceMat,
          faceMat,
        ]);
        ticketMesh.userData.noteItem = {
          id: n.id,
          category: n.category,
          placement_seed: n.placement_seed,
          is_mine: n.is_mine,
          label: n.label,
        } satisfies JarNoteItem;
        // Integer renderOrder guarantees zero fractional-sort flicker across WebGL passes
        ticketMesh.renderOrder = 10 + idx;
        g.add(ticketMesh);

        const col = idx % 2;
        const row = Math.floor(idx / 2);
        // Strictly UNIQUE Z-depth per ticket (no modulo reuse!) eliminates 100% of Z-fighting flicker
        const zLayer = -0.48 + ((idx % 36) / 36) * 0.96;
        const targetPos = new THREE.Vector3(
          (col === 0 ? -0.34 : 0.34) + (rand() - 0.5) * 0.16,
          -0.78 + (row % 3) * 0.42 + (rand() - 0.5) * 0.08,
          zLayer
        );
        const isInitialIntro = introSequence && !prefersReducedMotion && existingIds.size === 0;
        const isSealDrop = sealSequence && !prefersReducedMotion;
        const isLiveAdd = !isSealDrop && existingIds.size > 0;
        if (isLiveAdd && !prefersReducedMotion) {
          // Briefly pop the lid open so the user clearly sees their newly dropped ticket enter!
          sceneRefs.current.dropPulseUntil = (sceneRefs.current.elapsed ?? 0) + 0.9;
        }
        const pos = isSealDrop
          ? new THREE.Vector3(0, 3.05, 0)
          : isLiveAdd
            ? new THREE.Vector3(0, 2.55, 0.48)
            : isInitialIntro
              ? new THREE.Vector3(targetPos.x * 0.5, 3.0, zLayer)
              : new THREE.Vector3(targetPos.x * 0.5, targetPos.y, zLayer);

        g.position.copy(pos);
        g.visible = !isInitialIntro && !isSealDrop;
        // Flat shadowbox-style tilt facing forward so every ticket reads crisply
        g.rotation.set(0, 0, isSealDrop ? -0.18 : (rand() - 0.5) * 0.38);
        noteGroup.add(g);

        sceneRefs.current.bodies.push({
          id: n.id,
          mesh: g,
          pos,
          targetPos: isSealDrop ? new THREE.Vector3(0, -0.35, 0) : targetPos,
          vel: new THREE.Vector3(0, isLiveAdd ? -0.055 : 0, 0),
          rotVel: new THREE.Vector3(0, 0, isSealDrop ? 0.012 : (rand() - 0.5) * 0.015),
          entryDelay: isSealDrop ? 0.58 + idx * 0.14 : isInitialIntro ? 0.45 + idx * 0.045 : 0,
          entered: !isInitialIntro && !isSealDrop,
          settled: !isInitialIntro && !isSealDrop && !isLiveAdd,
        });
      });
    };

    sceneRefs.current = {
      fresnelUniforms,
      innerBackMat,
      neckMat,
      lidMat,
      bowMat,
      knobMat,
      bowGroup,
      noteGroup,
      bodies: [],
      syncNotes,
    };
    syncNotes();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const motion = {
      dragging: false,
      downX: 0,
      downY: 0,
      lastX: 0,
      lastY: 0,
      vRotY: 0,
      vRotX: 0,
      rotX: 0.06,
      rotY: 0,
    };

    const onDown = (e: PointerEvent) => {
      if (!interactive3D && !onNoteClickRef.current) return;
      motion.dragging = true;
      motion.downX = e.clientX;
      motion.downY = e.clientY;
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
      motion.rotX = Math.max(-0.45, Math.min(0.5, motion.rotX + motion.vRotX));

      const shakePower = Math.min(0.08, Math.hypot(dx, dy) * 0.004);
      for (const b of sceneRefs.current.bodies) {
        b.vel.x += dx * 0.002 + (Math.random() - 0.5) * shakePower * 0.35;
        b.vel.y += Math.abs(dy) * 0.0015 + shakePower * 0.25;
        b.rotVel.z += (dx * 0.0015) + (Math.random() - 0.5) * 0.02;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (motion.dragging && onNoteClickRef.current) {
        const moved = Math.hypot(e.clientX - motion.downX, e.clientY - motion.downY);
        // Trigger note open only on a clean tap/click (< 6px drag), never mid-spin!
        if (moved < 6) {
          const rect = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(noteGroup.children, true);
          const hitNote = hits[0]?.object?.userData?.noteItem as JarNoteItem | undefined;
          if (hitNote) {
            onNoteClickRef.current(hitNote);
          }
        }
      }
      motion.dragging = false;
    };

    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth || 380;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(el);

    let rafId = 0;
    const playIntro = introSequence && !prefersReducedMotion;
    const playSeal = sealSequence && !prefersReducedMotion;
    let lidLift = playIntro ? 1.55 : 0;
    // Start intro clock on the FIRST actually rendered frame (after mobile shader/PMREM compile!)
    let startTime: number | null = null;
    let lastFrameTime: number | null = null;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (startTime === null) startTime = now;
      if (lastFrameTime === null) lastFrameTime = now;
      const elapsed = (now - startTime) / 1000;
      sceneRefs.current.elapsed = elapsed;
      // Frame-rate normalization so 60Hz, 90Hz, and 120Hz ProMotion iPhones run at identical speed
      const dt = Math.min(2.0, Math.max(0.5, (now - lastFrameTime) / 16.667));
      lastFrameTime = now;

      // Beat 1: Smooth jar drop-in from above with ease-out cubic settling (introSequence only)
      if (playIntro && elapsed < 0.75) {
        const t = Math.min(1, elapsed / 0.75);
        const easeOut = 1 - Math.pow(1 - t, 3);
        jarPivot.position.y = (1 - easeOut) * 2.2;
      } else {
        jarPivot.position.y += (0 - jarPivot.position.y) * Math.min(1, 0.14 * dt);
      }

      if (!motion.dragging) {
        motion.rotY += motion.vRotY * dt;
        motion.rotX += motion.vRotX * dt;
        const damp = Math.pow(0.92, dt);
        motion.vRotY *= damp;
        motion.vRotX *= damp;
        motion.rotX += (0.06 - motion.rotX) * Math.min(1, 0.04 * dt);
      }

      jarPivot.rotation.y = motion.rotY;
      jarPivot.rotation.x = motion.rotX;

      // Lid choreography:
      // - sealSequence: starts closed → opens (0.12s–1.65s) while ticket drops in → closes tight!
      // - introSequence: starts open → closes after tickets finish cascading in
      const ticketsDoneTime = 0.45 + Math.min(notesRef.current.length, 36) * 0.045 + 0.65;
      const introLidOpen = playIntro && elapsed < ticketsDoneTime;
      const sealLidOpen = playSeal && elapsed >= 0.1 && elapsed < 1.65;
      const dropPulseOpen = elapsed < (sceneRefs.current.dropPulseUntil ?? -1);
      const targetLid = lidOpenRef.current || introLidOpen || sealLidOpen || dropPulseOpen ? 1.48 : 0;
      lidLift += (targetLid - lidLift) * Math.min(1, (playSeal || dropPulseOpen ? 0.12 : 0.075) * dt);
      lidGroup.position.y = 1.24 + lidLift;
      lidGroup.rotation.z =
        lidOpenRef.current || sealLidOpen || dropPulseOpen ? -lidLift * 0.28 : -lidLift * 0.06;
      bowGroup.visible = showBowRef.current;

      const clampInsideJar = (b: NoteBody3D) => {
        // Clamp only X within the jar's horizontal chord at this ticket's unique Z-plane
        // so two tickets NEVER shift onto the same Z coordinate and flicker!
        const maxR = b.pos.y < -0.55 ? 0.62 : 0.72;
        const maxX = Math.sqrt(Math.max(0.04, maxR * maxR - Math.min(b.pos.z * b.pos.z, maxR * maxR - 0.04)));
        if (b.pos.x > maxX) {
          b.pos.x = maxX;
          b.vel.x *= -0.45;
        } else if (b.pos.x < -maxX) {
          b.pos.x = -maxX;
          b.vel.x *= -0.45;
        }
        if (b.pos.y < -0.84) {
          b.pos.y = -0.84;
          b.vel.y *= -0.28;
          b.vel.x *= 0.82;
          b.rotVel.multiplyScalar(0.75);
        }
        if (b.pos.y > 0.42) {
          b.pos.y = 0.42;
          b.vel.y *= -0.35;
        }
      };

      const bodies = sceneRefs.current.bodies;
      for (const b of bodies) {
        if (!b.entered) {
          if (elapsed < b.entryDelay) continue;
          b.entered = true;
          b.mesh.visible = true;
          b.vel.set((b.targetPos.x - b.pos.x) * 0.06, -0.06, (b.targetPos.z - b.pos.z) * 0.05);
        }

        b.vel.y -= 0.0046 * dt;
        const velDamp = Math.pow(0.95, dt);
        b.vel.multiplyScalar(velDamp);
        // Cap max shake speed so wild dragging never tunnels tickets through walls
        if (b.vel.lengthSq() > 0.14 * 0.14) {
          b.vel.setLength(0.14);
        }
        b.rotVel.multiplyScalar(Math.pow(0.94, dt));
        b.pos.addScaledVector(b.vel, dt);

        if (!b.settled && b.pos.y <= 0.42) {
          b.settled = true;
        }

        if (b.settled) {
          clampInsideJar(b);
        }

        b.mesh.position.copy(b.pos);
        // Keep tickets strictly planar in their Z-layer (never clipping or edge-on!)
        b.mesh.rotation.x = 0;
        b.mesh.rotation.y = 0;
        b.mesh.rotation.z = Math.max(-0.52, Math.min(0.52, b.mesh.rotation.z + b.rotVel.z * dt));
      }

      // 2D XY separation inside each layer band so tickets fan out cleanly
      const minDist = 0.5;
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i]!;
        if (!a.settled) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j]!;
          if (!b.settled) continue;
          const dx = b.pos.x - a.pos.x;
          const dy = b.pos.y - a.pos.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.0001 && d < minDist) {
            const push = (minDist - d) * 0.12;
            const ux = dx / d;
            const uy = dy / d;
            a.pos.x -= ux * push;
            a.pos.y -= uy * push;
            b.pos.x += ux * push;
            b.pos.y += uy * push;
            clampInsideJar(a);
            clampInsideJar(b);
            a.mesh.position.copy(a.pos);
            b.mesh.position.copy(b.pos);
          }
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      pmrem.dispose();
      renderer.dispose();
    };
  }, [interactive3D]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = sceneRefs.current;
    if (s.fresnelUniforms) {
      s.fresnelUniforms.uColorCenter.value.set(palette.glassMid);
      s.fresnelUniforms.uColorRim.value.set(palette.glassEnd);
    }
    if (s.innerBackMat) s.innerBackMat.color.set(palette.glassStart);
    if (s.neckMat) s.neckMat.color.set(palette.glassEnd);
    if (s.lidMat) s.lidMat.color.set(palette.knobHex);
    if (s.bowMat) s.bowMat.color.set(palette.bowHex);
    if (s.knobMat) s.knobMat.color.set(palette.knobHex);
  }, [palette]);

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
          <div className="w-full h-full flex items-center justify-center rounded-full border-2 border-[#1F2A44] bg-white/60 text-sm font-bold text-[#1F2A44]">
            {label} Time Jar
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full"
            aria-label={`3D time capsule jar with ${notes.length} notes`}
          />
        )}
      </div>

      {/* Placed cleanly beneath the jar so 100% of the glass & tickets stay unobstructed with zero ellipses */}
      {tagTitle && (
        <div className="mt-3 z-10 bg-[#F7EBD8] border-2 border-[#1F2A44] rounded-[18px] px-4 py-3 shadow-[4px_4px_0_#1F2A44] max-w-[360px] w-full text-center pointer-events-none">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-tight text-[#1F2A44] leading-snug break-words">
            {tagTitle}
          </p>
          {tagSubtitle && (
            <p className="text-[11px] sm:text-xs font-medium text-[#1F2A44]/75 leading-snug mt-0.5 break-words">
              {tagSubtitle}
            </p>
          )}
          {tagDate && (
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#1F2A44] mt-1.5 bg-[#F2D35B] px-2.5 py-0.5 rounded-full inline-block tabular-nums-expressive whitespace-nowrap">
              Opens {tagDate}
            </p>
          )}
        </div>
      )}

      {showCountTag && (
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.08em] text-[#1F2A44]/85 text-center tabular-nums-expressive">
          Drag to spin · {notes.length} {notes.length === 1 ? "note" : "notes"}
        </p>
      )}
    </div>
  );
}
