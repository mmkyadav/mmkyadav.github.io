"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Building, CameraState, District, DistrictId, Point2D } from "@/types/city";
import { DISTRICTS, STREET_LIGHTS } from "@/data/districts";
import { BUILDINGS } from "@/data/buildings";
import { BOULEVARD_TREES, URBAN_BLOCKS, VEHICLES } from "@/data/urbanContext";
import {
  addCadBox,
  addCadCylinder,
  addCadLine,
  addCadSegments,
  createCadPalette,
  disposeCadPalette,
  type CadPalette,
} from "./three/cadMaterials";
import {
  buildCantileveredRailTerminal,
  buildCruciformHelipadTower,
  buildDetailedRoadNetwork,
  buildFluxTubeNetwork,
  buildGabledRowhouseCluster,
  buildLandmarkBuilding,
  buildScaffoldedConstructionSite,
  buildTransitBusDepot,
  buildWindTurbine,
} from "./three/cadStructures";

interface CityCanvas3DProps {
  cameraState: CameraState;
  constructionProgress: number;
  selectedDistrictId: DistrictId | null;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  isExploded: boolean;
  prefersReducedMotion: boolean;
  roadTourPoint: Point2D | null;
  onSelectDistrict: (district: District) => void;
  onSelectBuilding: (building: Building) => void;
  onHoverBuilding: (buildingId: string | null) => void;
  onClearSelection: () => void;
  onWebGLUnavailable: () => void;
}

interface ProjectedCallout {
  id: DistrictId;
  code: string;
  shortName: string;
  x: number;
  y: number;
}

const DEG_TO_RAD = Math.PI / 180;

export const CityCanvas3D: React.FC<CityCanvas3DProps> = ({
  cameraState,
  constructionProgress,
  selectedDistrictId,
  selectedBuildingId,
  hoveredBuildingId,
  isExploded,
  prefersReducedMotion,
  roadTourPoint,
  onSelectDistrict,
  onSelectBuilding,
  onHoverBuilding,
  onClearSelection,
  onWebGLUnavailable,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [callouts, setCallouts] = useState<ProjectedCallout[]>([]);

  // Live refs so the Three.js render loop always reads current React props without recreating the scene
  const propsRef = useRef({
    cameraState,
    constructionProgress,
    selectedDistrictId,
    selectedBuildingId,
    hoveredBuildingId,
    isExploded,
    prefersReducedMotion,
    roadTourPoint,
    onSelectDistrict,
    onSelectBuilding,
    onHoverBuilding,
    onClearSelection,
    onWebGLUnavailable,
  });

  useEffect(() => {
    propsRef.current = {
      cameraState,
      constructionProgress,
      selectedDistrictId,
      selectedBuildingId,
      hoveredBuildingId,
      isExploded,
      prefersReducedMotion,
      roadTourPoint,
      onSelectDistrict,
      onSelectBuilding,
      onHoverBuilding,
      onClearSelection,
      onWebGLUnavailable,
    };
  }, [
    cameraState,
    constructionProgress,
    selectedDistrictId,
    selectedBuildingId,
    hoveredBuildingId,
    isExploded,
    prefersReducedMotion,
    roadTourPoint,
    onSelectDistrict,
    onSelectBuilding,
    onHoverBuilding,
    onClearSelection,
    onWebGLUnavailable,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      propsRef.current.onWebGLUnavailable();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x040e1c, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const palette: CadPalette = createCadPalette();

    const getFrustumHalfH = (w: number, h: number) => {
      const asp = w / Math.max(1, h);
      const minHalfW = w < 768 ? 580 : 620;
      const byWidth = minHalfW / Math.max(0.35, asp);
      return Math.max(580, Math.min(1500, byWidth));
    };
    const aspect = width / height;
    let frustumHalfH = getFrustumHalfH(width, height);
    const camera = new THREE.OrthographicCamera(
      -frustumHalfH * aspect,
      frustumHalfH * aspect,
      frustumHalfH,
      -frustumHalfH,
      1,
      3000
    );

    // === 1. BLUEPRINT GROUND GRID & OUTER CAD FRAME ===
    const gridGroup = new THREE.Group();
    const gridSegs: [[number, number, number], [number, number, number]][] = [];
    for (let v = -540; v <= 540; v += 45) {
      gridSegs.push([[v, 0, -540], [v, 0, 540]], [[-540, 0, v], [540, 0, v]]);
    }
    addCadSegments(gridGroup, gridSegs, palette.edgeDimmed);
    addCadLine(
      gridGroup,
      [
        [-540, 0.2, -540],
        [540, 0.2, -540],
        [540, 0.2, 540],
        [-540, 0.2, 540],
        [-540, 0.2, -540],
      ],
      palette.edgeSecondary
    );
    scene.add(gridGroup);

    // === 2. QUADRANT SIDEWALK CURBS, ROADS, FLUX-TUBE RING & TRACKS ===
    const infraGroup = new THREE.Group();
    [
      { x0: -152, z0: -152, x1: -22, z1: -22 },
      { x0: 22, z0: -152, x1: 162, z1: -22 },
      { x0: -152, z0: 22, x1: -22, z1: 152 },
      { x0: 22, z0: 22, x1: 162, z1: 152 },
    ].forEach((q) => {
      const c = 6;
      addCadLine(
        infraGroup,
        [
          [q.x0 + c, 0.3, q.z0],
          [q.x1 - c, 0.3, q.z0],
          [q.x1, 0.3, q.z0 + c],
          [q.x1, 0.3, q.z1 - c],
          [q.x1 - c, 0.3, q.z1],
          [q.x0 + c, 0.3, q.z1],
          [q.x0, 0.3, q.z1 - c],
          [q.x0, 0.3, q.z0 + c],
          [q.x0 + c, 0.3, q.z0],
        ],
        palette.roadLine
      );
    });

    // Detailed multi-lane 3D roads connecting every district
    infraGroup.add(buildDetailedRoadNetwork(palette));

    // Glowing Road Tour Beacon (follows the road during scroll tour)
    const roadTracerGroup = new THREE.Group();
    addCadBox(roadTracerGroup, 10, 4.5, 6, 0, 1, 0, palette.solidSelected, palette.edgeSelected);
    addCadCylinder(roadTracerGroup, 0.6, 0.6, 22, 6, 0, 5.5, 0, palette.solidSelected, palette.edgeSelected);
    roadTracerGroup.visible = false;
    scene.add(roadTracerGroup);

    // Central Infrastructure Hub rings + beacon
    [24, 42, 60].forEach((r) => {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        pts.push([Math.cos(a) * r, 0.4, Math.sin(a) * r]);
      }
      addCadLine(infraGroup, pts, palette.edgePrimary);
    });
    scene.add(infraGroup);

    // === 3. DISTRICT FLOOR ZONES (CLICKABLE) ===
    const districtZones: Map<DistrictId, THREE.Line> = new Map();
    const districtHitMeshes: THREE.Mesh[] = [];
    DISTRICTS.forEach((d) => {
      const hw = d.zoneWidth / 2;
      const hd = d.zoneDepth / 2;
      const line = addCadLine(
        scene,
        [
          [d.x - hw, 0.5, d.y - hd],
          [d.x + hw, 0.5, d.y - hd],
          [d.x + hw, 0.5, d.y + hd],
          [d.x - hw, 0.5, d.y + hd],
          [d.x - hw, 0.5, d.y - hd],
        ],
        palette.edgeSecondary
      );
      districtZones.set(d.id, line);

      // Invisible hit pad for district floor selection
      const padGeom = new THREE.PlaneGeometry(d.zoneWidth, d.zoneDepth);
      const padMat = new THREE.MeshBasicMaterial({ visible: false });
      const pad = new THREE.Mesh(padGeom, padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(d.x, 0.6, d.y);
      pad.userData.districtId = d.id;
      scene.add(pad);
      districtHitMeshes.push(pad);
    });

    // === 4. RISING CITY WORLD GROUP (SCALED BY constructionProgress) ===
    const cityStructuresGroup = new THREE.Group();
    cityStructuresGroup.position.y = 0.6;
    scene.add(cityStructuresGroup);

    // 4a. Elevated 3D Cylindrical Flux-Tube Transport Network & Umbilical Pipes
    cityStructuresGroup.add(buildFluxTubeNetwork(palette));

    // 4a. Interactive Portfolio Buildings (27)
    const landmarkGroups: Map<string, THREE.Group> = new Map();
    const buildingHitTargets: THREE.Object3D[] = [];
    BUILDINGS.forEach((b) => {
      const bGroup = buildLandmarkBuilding(b, palette);
      cityStructuresGroup.add(bGroup);
      landmarkGroups.set(b.id, bGroup);
      buildingHitTargets.push(bGroup);
    });

    // 4b. High-Detail CAD Context Structures (Cruciform H-Towers, Rail Terminals, Scaffold Cranes, Depot, Rowhouses, Wind Turbines)
    const windRotors: THREE.Group[] = [];

    // Specialized showcase CAD structures matching Version 1 + expanded spacing
    cityStructuresGroup.add(buildCantileveredRailTerminal(-340, -395, 130, 32, 56, palette));
    cityStructuresGroup.add(buildCantileveredRailTerminal(335, -395, 125, 32, 56, palette));
    cityStructuresGroup.add(buildCruciformHelipadTower(-55, -55, 38, 92, 36, palette));
    cityStructuresGroup.add(buildCruciformHelipadTower(58, 55, 38, 96, 36, palette));
    cityStructuresGroup.add(buildScaffoldedConstructionSite(-220, -55, 36, 72, 32, palette));
    cityStructuresGroup.add(buildScaffoldedConstructionSite(225, -385, 38, 76, 34, palette));
    cityStructuresGroup.add(buildTransitBusDepot(-335, 305, 86, 48, palette));
    cityStructuresGroup.add(buildTransitBusDepot(325, 305, 84, 48, palette));
    cityStructuresGroup.add(buildGabledRowhouseCluster(-155, 295, 48, 28, 28, palette));
    cityStructuresGroup.add(buildGabledRowhouseCluster(155, 295, 48, 28, 28, palette));

    // Wind turbines along the eastern/northern avenues
    [
      [465, -295],
      [465, -205],
      [465, -115],
      [465, -25],
      [465, 115],
      [465, 245],
    ].forEach(([tx, tz]) => {
      const wt = buildWindTurbine(tx, tz, 48, palette);
      cityStructuresGroup.add(wt);
      if (wt.userData.rotorGroup) {
        windRotors.push(wt.userData.rotorGroup as THREE.Group);
      }
    });

    // Remaining Urban Context Blocks
    const replacedIds = new Set([
      "ub-n-4",
      "ub-nw-1",
      "ub-se-1",
      "ub-nw-5",
    ]);
    URBAN_BLOCKS.filter((u) => !replacedIds.has(u.id)).forEach((u) => {
      if (u.kind === "podium-tower") {
        addCadBox(cityStructuresGroup, u.w, u.h * 0.3, u.d, u.x, 0, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.65, u.h * 0.7, u.d * 0.65, u.x, u.h * 0.3, u.y, palette.solidBody, palette.edgeSecondary);
      } else if (u.kind === "twin") {
        addCadBox(cityStructuresGroup, u.w * 0.42, u.h, u.d * 0.85, u.x - u.w * 0.25, 0, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.42, u.h * 0.9, u.d * 0.85, u.x + u.w * 0.25, 0, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.45, 7, u.d * 0.3, u.x, u.h * 0.55, u.y, palette.solidBody, palette.edgePrimary);
      } else if (u.kind === "stepped") {
        addCadBox(cityStructuresGroup, u.w, u.h * 0.4, u.d, u.x, 0, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.7, u.h * 0.35, u.d * 0.7, u.x, u.h * 0.4, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.42, u.h * 0.25, u.d * 0.42, u.x, u.h * 0.75, u.y, palette.solidBody, palette.edgePrimary);
      } else if (u.kind === "courtyard") {
        addCadBox(cityStructuresGroup, u.w, u.h, u.d * 0.32, u.x, 0, u.y - u.d * 0.34, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w, u.h, u.d * 0.32, u.x, 0, u.y + u.d * 0.34, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.32, u.h * 0.85, u.d * 0.4, u.x - u.w * 0.34, 0, u.y, palette.solidBody, palette.edgeSecondary);
        addCadBox(cityStructuresGroup, u.w * 0.32, u.h * 0.85, u.d * 0.4, u.x + u.w * 0.34, 0, u.y, palette.solidBody, palette.edgeSecondary);
      } else {
        addCadBox(cityStructuresGroup, u.w, u.h, u.d, u.x, 0, u.y, palette.solidBody, palette.edgeSecondary);
      }
    });

    // Streetlights, Trees & 3D Vehicles
    STREET_LIGHTS.forEach((pt) => {
      addCadLine(
        cityStructuresGroup,
        [
          [pt.x, 0, pt.y],
          [pt.x, 16, pt.y],
          [pt.x + (pt.x > 0 ? -3 : 3), 16, pt.y],
        ],
        palette.edgeSelected
      );
    });
    BOULEVARD_TREES.forEach((tr) => {
      addCadCylinder(cityStructuresGroup, 0.5, 0.7, 6, 5, tr.x, 0, tr.y, palette.solidBody, palette.roadLine);
      addCadCylinder(cityStructuresGroup, 1.5, 4.2, 8, 7, tr.x, 6, tr.y, palette.solidBody, palette.edgeSecondary);
    });
    VEHICLES.forEach((v) => {
      const vw = v.axis === "ew" ? v.length : 4.5;
      const vd = v.axis === "ns" ? v.length : 4.5;
      addCadBox(cityStructuresGroup, vw, 4.6, vd, v.x, 0.4, v.y, palette.solidBody, palette.edgePrimary);
    });

    // === 5. RAYCASTING CLICK & HOVER ===
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const findBuildingId = (obj: THREE.Object3D | null): string | null => {
      let curr: THREE.Object3D | null = obj;
      while (curr) {
        if (typeof curr.userData.buildingId === "string") return curr.userData.buildingId;
        curr = curr.parent;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(buildingHitTargets, true);
      const hitId = hits.length > 0 ? findBuildingId(hits[0].object) : null;
      renderer.domElement.style.cursor = hitId ? "pointer" : "default";
      if (hitId !== propsRef.current.hoveredBuildingId) {
        propsRef.current.onHoverBuilding(hitId);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);

      const bHits = raycaster.intersectObjects(buildingHitTargets, true);
      if (bHits.length > 0) {
        const bId = findBuildingId(bHits[0].object);
        const found = BUILDINGS.find((b) => b.id === bId);
        if (found) {
          propsRef.current.onSelectBuilding(found);
          return;
        }
      }

      const dHits = raycaster.intersectObjects(districtHitMeshes, false);
      if (dHits.length > 0) {
        const dId = dHits[0].object.userData.districtId as DistrictId;
        const foundDistrict = DISTRICTS.find((d) => d.id === dId);
        if (foundDistrict) {
          propsRef.current.onSelectDistrict(foundDistrict);
          return;
        }
      }

      propsRef.current.onClearSelection();
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // === 6. RESIZE HANDLER ===
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const asp = w / h;
      frustumHalfH = getFrustumHalfH(w, h);
      camera.left = -frustumHalfH * asp;
      camera.right = frustumHalfH * asp;
      camera.top = frustumHalfH;
      camera.bottom = -frustumHalfH;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // === 7. RENDER & ANIMATION LOOP ===
    let rafId = 0;
    let frameCounter = 0;
    const projVec = new THREE.Vector3();

    const animate = () => {
      const {
        cameraState: cam,
        constructionProgress: buildP,
        selectedDistrictId: selDist,
        selectedBuildingId: selBldg,
        hoveredBuildingId: hovBldg,
        isExploded: exploded,
        prefersReducedMotion: reduced,
        roadTourPoint: tourPt,
      } = propsRef.current;

      // Position glowing road-tour tracer beacon on the active road
      if (tourPt && buildP > 0.7) {
        roadTracerGroup.visible = true;
        roadTracerGroup.position.set(tourPt.x, 0, tourPt.y);
      } else {
        roadTracerGroup.visible = false;
      }

      // Scale buildings vertically during Stage 1 -> Stage 2 -> Stage 3
      cityStructuresGroup.scale.y = Math.max(0.01, buildP);

      // Update camera position from tilt / yaw / pan / zoom
      const tiltRad = cam.tilt * DEG_TO_RAD;
      const yawRad = cam.yaw * DEG_TO_RAD;
      const orbitR = 780;
      const cx = cam.panX + orbitR * Math.sin(tiltRad) * Math.sin(-yawRad);
      const cy = Math.max(80, orbitR * Math.cos(tiltRad));
      const cz = cam.panY + orbitR * Math.sin(tiltRad) * Math.cos(-yawRad);

      camera.position.set(cx, cy, cam.tilt < 1 ? cz + 0.01 : cz);
      camera.lookAt(cam.panX, 0, cam.panY);
      camera.zoom = cam.zoom;
      camera.updateProjectionMatrix();

      // Update building selection highlights & exploded layer separation
      BUILDINGS.forEach((b) => {
        const grp = landmarkGroups.get(b.id);
        if (!grp) return;

        const isSel = selBldg === b.id;
        const isHov = hovBldg === b.id;
        const isDimmed =
          (selDist !== null && b.districtId !== selDist) || (selBldg !== null && !isSel);

        const targetEdge = isSel
          ? palette.edgeSelected
          : isHov
            ? palette.edgeHighlight
            : isDimmed
              ? palette.edgeDimmed
              : palette.edgePrimary;
        const targetFill = isSel
          ? palette.solidSelected
          : isDimmed
            ? palette.solidDimmed
            : palette.solidBody;

        grp.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = child.material === palette.solidCore ? palette.solidCore : targetFill;
          } else if (child instanceof THREE.LineSegments && child.userData.isCadEdge) {
            child.material = targetEdge;
          }
        });

        // Exploded layer vertical offset
        const layerGroups = grp.userData.layerGroups as THREE.Group[] | undefined;
        if (layerGroups) {
          const targetGap = isSel && exploded ? 20 : 0;
          layerGroups.forEach((lg, idx) => {
            const targetY = idx * targetGap;
            lg.position.y += (targetY - lg.position.y) * (reduced ? 1 : 0.16);
          });
        }
      });

      // Highlight active district zone border
      districtZones.forEach((line, dId) => {
        line.material = selDist === dId ? palette.edgeSelected : palette.edgeSecondary;
      });

      // Spin wind turbines gently when active & motion allowed
      if (!reduced && document.visibilityState === "visible" && buildP > 0.7) {
        windRotors.forEach((rotor) => {
          rotor.rotation.z += 0.025;
        });
      }

      renderer.render(scene, camera);

      // Update projected 2D district callout coordinates every 2 frames for smooth UI sync
      frameCounter++;
      if (frameCounter % 2 === 0) {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const nextCallouts: ProjectedCallout[] = DISTRICTS.map((d) => {
          projVec.set(d.x, 18 * buildP, d.y);
          projVec.project(camera);
          return {
            id: d.id,
            code: d.code,
            shortName: d.shortName,
            x: (projVec.x * 0.5 + 0.5) * w,
            y: (-projVec.y * 0.5 + 0.5) * h,
          };
        });
        setCallouts(nextCallouts);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
        }
      });
      districtHitMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      disposeCadPalette(palette);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Angled Architectural Leader-Line Callouts (md+ screens) */}
      <svg className="pointer-events-none fixed inset-0 z-20 hidden md:block w-full h-full overflow-hidden">
        {callouts.map((c) => {
          const isSelected = selectedDistrictId === c.id;
          const isDimmed = selectedDistrictId !== null && !isSelected;
          const dirX = c.id === "education" || c.id === "experience" ? 1 : -1;
          const elbowX = Math.round(c.x + dirX * 36);
          const elbowY = Math.round(c.y - 34);
          const endX = Math.round(elbowX + dirX * 92);
          return (
            <g
              key={`leader-${c.id}`}
              style={{ opacity: isDimmed ? 0.25 : 0.9, transition: "opacity 200ms ease" }}
            >
              <circle
                cx={Math.round(c.x)}
                cy={Math.round(c.y)}
                r={2.5}
                fill={isSelected ? "#FFAB69" : "#A9DFFF"}
              />
              <polyline
                points={`${Math.round(c.x)},${Math.round(c.y)} ${elbowX},${elbowY} ${endX},${elbowY}`}
                fill="none"
                stroke={isSelected ? "#FFAB69" : "#A9DFFF"}
                strokeOpacity={0.7}
                strokeWidth={0.9}
              />
            </g>
          );
        })}
      </svg>

      {/* Desktop/Tablet Angled Labels (md+) */}
      <div className="pointer-events-none fixed inset-0 z-20 hidden md:block overflow-hidden">
        {callouts.map((c) => {
          const isSelected = selectedDistrictId === c.id;
          const isDimmed = selectedDistrictId !== null && !isSelected;
          const dirX = c.id === "education" || c.id === "experience" ? 1 : -1;
          const elbowX = Math.round(c.x + dirX * 36);
          const elbowY = Math.round(c.y - 34);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                const found = DISTRICTS.find((d) => d.id === c.id);
                if (found) onSelectDistrict(found);
              }}
              style={{
                transform: `translate(${dirX < 0 ? elbowX - 110 : elbowX + 4}px, ${elbowY - 19}px)`,
                opacity: isDimmed ? 0.3 : 1,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 font-mono text-[10px] tracking-wider uppercase transition-colors cursor-pointer ${
                isSelected
                  ? "text-[#FFAB69]"
                  : "text-[#E5F4FF]/90 hover:text-[#FFAB69]"
              }`}
            >
              <span className="text-[#A9DFFF] mr-1">{c.code}</span>
              {c.shortName}
            </button>
          );
        })}
      </div>

      {/* Compact Mobile District Pins (< md) */}
      <div className="pointer-events-none fixed inset-0 z-20 md:hidden overflow-hidden">
        {callouts.map((c) => {
          const isSelected = selectedDistrictId === c.id;
          const isDimmed = selectedDistrictId !== null && !isSelected;
          return (
            <button
              key={`mob-${c.id}`}
              type="button"
              onClick={() => {
                const found = DISTRICTS.find((d) => d.id === c.id);
                if (found) onSelectDistrict(found);
              }}
              style={{
                transform: `translate(${Math.round(c.x)}px, ${Math.round(c.y)}px) translate(-50%, -50%)`,
                opacity: isDimmed ? 0.25 : 1,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 font-mono text-[9px] tracking-wider uppercase rounded-sm border backdrop-blur-sm ${
                isSelected
                  ? "bg-[#071426]/95 text-[#FFAB69] border-[#FFAB69]"
                  : "bg-[#071426]/80 text-[#E5F4FF] border-[#397F9F]/70"
              }`}
            >
              {c.code}
            </button>
          );
        })}
      </div>
    </div>
  );
};
