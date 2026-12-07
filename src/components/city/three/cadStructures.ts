import * as THREE from "three";
import type { Building } from "@/types/city";
import { ROAD_NETWORK } from "@/data/districts";
import { CROSSWALK_POINTS } from "@/data/urbanContext";
import {
  addCadBox,
  addCadCylinder,
  addCadSegments,
  addFluxTubePipe,
  type CadPalette,
} from "./cadMaterials";

/**
 * Adds horizontal floor plates and vertical curtain-wall mullions around a box section.
 */
function addFacadeGrid(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  yBottom: number,
  z: number,
  edgeMat: THREE.Material,
  floorStep = 10,
  baysX = 4,
  baysZ = 4
) {
  const segs: [[number, number, number], [number, number, number]][] = [];
  const hw = w / 2;
  const hd = d / 2;

  for (let y = yBottom + floorStep; y < yBottom + h - 2; y += floorStep) {
    segs.push(
      [[x - hw - 0.3, y, z - hd - 0.3], [x + hw + 0.3, y, z - hd - 0.3]],
      [[x + hw + 0.3, y, z - hd - 0.3], [x + hw + 0.3, y, z + hd + 0.3]],
      [[x + hw + 0.3, y, z + hd + 0.3], [x - hw - 0.3, y, z + hd + 0.3]],
      [[x - hw - 0.3, y, z + hd + 0.3], [x - hw - 0.3, y, z - hd - 0.3]]
    );
  }

  for (let i = 1; i < baysX; i++) {
    const mx = x - hw + (w * i) / baysX;
    segs.push(
      [[mx, yBottom, z - hd], [mx, yBottom + h, z - hd]],
      [[mx, yBottom, z + hd], [mx, yBottom + h, z + hd]]
    );
  }
  for (let j = 1; j < baysZ; j++) {
    const mz = z - hd + (d * j) / baysZ;
    segs.push(
      [[x - hw, yBottom, mz], [x - hw, yBottom + h, mz]],
      [[x + hw, yBottom, mz], [x + hw, yBottom + h, mz]]
    );
  }

  if (segs.length > 0) {
    addCadSegments(parent, segs, edgeMat);
  }
}

/**
 * Adds a subtle inner structural core visible mainly during exploded views or open frames.
 */
function addInternalSkeleton(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  yBottom: number,
  z: number,
  palette: CadPalette
) {
  addCadCylinder(
    parent,
    Math.min(w, d) * 0.14,
    Math.min(w, d) * 0.14,
    h * 0.94,
    8,
    x,
    yBottom,
    z,
    palette.solidCore,
    palette.edgeInternal
  );
}

/**
 * Adds a helipad ("H" inside octagon/circle) on top of a building.
 */
function addHelipad(
  parent: THREE.Object3D,
  x: number,
  yTop: number,
  z: number,
  radius: number,
  edgeMat: THREE.Material
) {
  const segs: [[number, number, number], [number, number, number]][] = [];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const a1 = ((i + 1) / count) * Math.PI * 2;
    segs.push([
      [x + Math.cos(a0) * radius, yTop + 0.4, z + Math.sin(a0) * radius],
      [x + Math.cos(a1) * radius, yTop + 0.4, z + Math.sin(a1) * radius],
    ]);
  }
  const hr = radius * 0.52;
  segs.push(
    [[x - hr * 0.6, yTop + 0.45, z - hr], [x - hr * 0.6, yTop + 0.45, z + hr]],
    [[x + hr * 0.6, yTop + 0.45, z - hr], [x + hr * 0.6, yTop + 0.45, z + hr]],
    [[x - hr * 0.6, yTop + 0.45, z], [x + hr * 0.6, yTop + 0.45, z]]
  );
  addCadSegments(parent, segs, edgeMat);
}

/**
 * Adds a 2x2 array of circular rooftop cooling turbines.
 */
function addQuadTurbineRoof(
  parent: THREE.Object3D,
  w: number,
  yTop: number,
  d: number,
  fillMat: THREE.Material,
  edgeMat: THREE.Material
) {
  const ox = w * 0.22;
  const oz = d * 0.22;
  const r = Math.min(w, d) * 0.14;
  [
    [-ox, -oz],
    [ox, -oz],
    [-ox, oz],
    [ox, oz],
  ].forEach(([px, pz]) => {
    addCadCylinder(parent, r, r * 1.08, 2.8, 12, px, yTop, pz, fillMat, edgeMat);
    addCadSegments(
      parent,
      [
        [[px - r * 0.8, yTop + 2.9, pz], [px + r * 0.8, yTop + 2.9, pz]],
        [[px, yTop + 2.9, pz - r * 0.8], [px, yTop + 2.9, pz + r * 0.8]],
      ],
      edgeMat
    );
  });
}

/**
 * Adds a subdivided 4x4 solar grid array on top of a modular building.
 */
function addSolarPanelRoof(
  parent: THREE.Object3D,
  w: number,
  yTop: number,
  d: number,
  edgeMat: THREE.Material
) {
  const pw = w * 0.78;
  const pd = d * 0.78;
  const y = yTop + 1.2;
  const segs: [[number, number, number], [number, number, number]][] = [];
  for (let i = 0; i <= 4; i++) {
    const x = -pw / 2 + (pw * i) / 4;
    segs.push([[x, y, -pd / 2], [x, y, pd / 2]]);
  }
  for (let j = 0; j <= 4; j++) {
    const z = -pd / 2 + (pd * j) / 4;
    segs.push([[-pw / 2, y, z], [pw / 2, y, z]]);
  }
  addCadSegments(parent, segs, edgeMat);
}

function addCornerAntennas(
  parent: THREE.Object3D,
  w: number,
  yTop: number,
  d: number,
  edgeMat: THREE.Material
) {
  const hw = w * 0.42;
  const hd = d * 0.42;
  addCadSegments(
    parent,
    [
      [[-hw, yTop, -hd], [-hw, yTop + 10, -hd]],
      [[hw, yTop, -hd], [hw, yTop + 10, -hd]],
      [[hw, yTop, hd], [hw, yTop + 7, hd]],
    ],
    edgeMat
  );
}

function addRiserPipeLoop(
  parent: THREE.Object3D,
  x: number,
  z: number,
  h: number,
  dirX: number,
  palette: CadPalette
) {
  addFluxTubePipe(
    parent,
    [
      [x + dirX * 14, 0, z],
      [x + dirX * 14, h * 0.52, z],
      [x + dirX * 8, h * 0.62, z],
      [x, h * 0.62, z],
    ],
    1.8,
    18,
    palette.solidCore,
    palette.edgeSecondary,
    true
  );
}

/**
 * Builds detailed multi-lane 3D architectural roads connecting every district:
 * roadbed decks, outer curb lines, dashed lane centerlines, and zebra crosswalks.
 */
export function buildDetailedRoadNetwork(palette: CadPalette): THREE.Group {
  const group = new THREE.Group();
  const curbSegs: [[number, number, number], [number, number, number]][] = [];
  const laneSegs: [[number, number, number], [number, number, number]][] = [];

  ROAD_NETWORK.forEach((road) => {
    if (road.kind === "conduit") return;

    if (road.kind === "bridge") {
      const y = road.z ?? 30;
      for (let i = 0; i < road.points.length - 1; i++) {
        const a = road.points[i];
        const b = road.points[i + 1];
        const dx = b.x - a.x;
        const dz = b.y - a.y;
        const len = Math.hypot(dx, dz);
        if (len < 1) continue;
        const nx = (-dz / len) * 4;
        const nz = (dx / len) * 4;
        curbSegs.push(
          [[a.x + nx, y, a.y + nz], [b.x + nx, y, b.y + nz]],
          [[a.x - nx, y, a.y - nz], [b.x - nx, y, b.y - nz]],
          [[a.x + nx, 0, a.y + nz], [a.x + nx, y, a.y + nz]],
          [[b.x - nx, 0, b.y - nz], [b.x - nx, y, b.y - nz]]
        );
      }
      return;
    }

    const halfWidth = road.kind === "main" ? 9 : 5.5;
    for (let i = 0; i < road.points.length - 1; i++) {
      const a = road.points[i];
      const b = road.points[i + 1];
      const dx = b.x - a.x;
      const dz = b.y - a.y;
      const len = Math.hypot(dx, dz);
      if (len < 1) continue;

      const ux = dx / len;
      const uz = dz / len;
      const nx = -uz * halfWidth;
      const nz = ux * halfWidth;

      // Translucent asphalt/blueprint road deck
      const deckGeom = new THREE.PlaneGeometry(len, halfWidth * 2);
      const deck = new THREE.Mesh(deckGeom, palette.solidBody);
      deck.rotation.x = -Math.PI / 2;
      deck.rotation.z = -Math.atan2(dz, dx);
      deck.position.set((a.x + b.x) / 2, 0.25, (a.y + b.y) / 2);
      group.add(deck);

      // Left & right raised curb edges
      curbSegs.push(
        [[a.x + nx, 0.35, a.y + nz], [b.x + nx, 0.35, b.y + nz]],
        [[a.x - nx, 0.35, a.y - nz], [b.x - nx, 0.35, b.y - nz]]
      );

      // Dashed centerline stripes
      const dashLen = 8;
      const gapLen = 8;
      for (let dist = 4; dist < len - 4; dist += dashLen + gapLen) {
        const dEnd = Math.min(len - 2, dist + dashLen);
        laneSegs.push([
          [a.x + ux * dist, 0.38, a.y + uz * dist],
          [a.x + ux * dEnd, 0.38, a.y + uz * dEnd],
        ]);
      }
    }
  });

  // Zebra crosswalk bars at main intersections
  CROSSWALK_POINTS.forEach((cw) => {
    [-6, -3, 0, 3, 6].forEach((offset) => {
      if (cw.axis === "ns") {
        laneSegs.push([
          [cw.x + offset, 0.4, cw.y - 4],
          [cw.x + offset, 0.4, cw.y + 4],
        ]);
      } else {
        laneSegs.push([
          [cw.x - 4, 0.4, cw.y + offset],
          [cw.x + 4, 0.4, cw.y + offset],
        ]);
      }
    });
  });

  addCadSegments(group, curbSegs, palette.edgeSecondary);
  addCadSegments(group, laneSegs, palette.edgePrimary);
  return group;
}

/**
 * Builds an interactive portfolio landmark building blending Version 1 CAD structures + Version 2 X-ray style.
 */
export function buildLandmarkBuilding(
  building: Building,
  palette: CadPalette
): THREE.Group {
  const root = new THREE.Group();
  root.position.set(building.x, 0, building.y);
  root.userData.buildingId = building.id;
  root.userData.districtId = building.districtId;

  const w = building.width;
  const d = building.depth;
  const h = building.height;
  const fill = palette.solidBody;
  const edge = palette.edgePrimary;
  const subEdge = palette.edgeSecondary;

  if (building.layers && building.layers.length > 0) {
    const ordered = [...building.layers].reverse();
    const layerGroups: THREE.Group[] = [];
    let currentY = 0;

    ordered.forEach((layer, idx) => {
      const layerGroup = new THREE.Group();
      const layerH = Math.max(16, h * layer.heightRatio);
      const shrink = 1 - idx * 0.12;
      const lw = w * shrink;
      const ld = d * shrink;

      if (building.archetype === "spire") {
        addCadCylinder(layerGroup, lw * 0.44, lw * 0.48, layerH, 12, 0, currentY, 0, fill, edge);
        addCadCylinder(layerGroup, lw * 0.22, lw * 0.22, layerH, 8, 0, currentY, 0, palette.solidCore, palette.edgeInternal);
        addCadBox(layerGroup, lw * 0.96, layerH * 0.88, ld * 0.32, 0, currentY, 0, fill, subEdge);
        addCadBox(layerGroup, lw * 0.32, layerH * 0.88, ld * 0.96, 0, currentY, 0, fill, subEdge);
      } else {
        addCadBox(layerGroup, lw, layerH, ld, 0, currentY, 0, fill, edge);
        addFacadeGrid(layerGroup, lw, layerH, ld, 0, currentY, 0, subEdge, 8, 4, 4);
        addInternalSkeleton(layerGroup, lw, layerH, ld, 0, currentY, 0, palette);
      }

      if (idx === ordered.length - 1) {
        if (building.archetype === "spire") {
          addCadCylinder(layerGroup, 0.8, 3.2, 34, 8, 0, currentY + layerH, 0, palette.solidCore, edge);
        } else if (building.archetype === "tower") {
          addHelipad(layerGroup, 0, currentY + layerH, 0, Math.min(lw, ld) * 0.3, palette.edgeSelected);
          addCornerAntennas(layerGroup, lw, currentY + layerH, ld, subEdge);
        } else {
          addQuadTurbineRoof(layerGroup, lw, currentY + layerH, ld, fill, subEdge);
          addCornerAntennas(layerGroup, lw, currentY + layerH, ld, subEdge);
        }
      }

      layerGroup.userData.layerIndex = idx;
      layerGroups.push(layerGroup);
      root.add(layerGroup);
      currentY += layerH;
    });

    root.userData.layerGroups = layerGroups;
    return root;
  }

  if (building.archetype === "spire") {
    const h1 = h * 0.44;
    const h2 = h * 0.34;
    const h3 = h * 0.22;
    addCadCylinder(root, w * 0.44, w * 0.48, h1, 12, 0, 0, 0, fill, edge);
    addCadBox(root, w * 0.95, h1 * 0.9, d * 0.3, 0, 0, 0, fill, subEdge);
    addCadCylinder(root, w * 0.32, w * 0.35, h2, 12, 0, h1, 0, fill, edge);
    addCadCylinder(root, w * 0.18, w * 0.2, h3, 10, 0, h1 + h2, 0, fill, edge);
    addInternalSkeleton(root, w, h * 0.8, d, 0, 0, 0, palette);
    addCadCylinder(root, 0.6, 2.2, 32, 8, 0, h, 0, palette.solidCore, edge);
    return root;
  }

  if (building.archetype === "tower" || building.archetype === "datacenter") {
    const h1 = h * 0.66;
    addCadBox(root, w, h1, d, 0, 0, 0, fill, edge);
    addFacadeGrid(root, w, h1, d, 0, 0, 0, subEdge, 8, 4, 4);
    addInternalSkeleton(root, w, h, d, 0, 0, 0, palette);
    addCadBox(root, w * 0.7, h - h1, d * 0.7, 0, h1, 0, fill, edge);
    if (building.archetype === "tower") {
      addHelipad(root, 0, h, 0, Math.min(w, d) * 0.22, palette.edgeSelected);
    } else {
      addQuadTurbineRoof(root, w * 0.7, h, d * 0.7, fill, subEdge);
    }
    addCornerAntennas(root, w * 0.7, h, d * 0.7, subEdge);
    addRiserPipeLoop(root, w * 0.45, 0, h1, 1, palette);
    return root;
  }

  if (building.archetype === "campus") {
    addCadBox(root, w, h * 0.85, d * 0.36, 0, 0, -d * 0.32, fill, edge);
    addCadBox(root, w * 0.34, h, d * 0.64, -w * 0.33, 0, d * 0.16, fill, edge);
    addCadBox(root, w * 0.34, h * 0.72, d * 0.64, w * 0.33, 0, d * 0.16, fill, edge);
    addInternalSkeleton(root, w * 0.34, h, d * 0.64, -w * 0.33, 0, d * 0.16, palette);
    addSolarPanelRoof(root, w, h * 0.85, d * 0.36, subEdge);
    return root;
  }

  if (building.archetype === "comms") {
    addCadBox(root, w, h * 0.55, d, 0, 0, 0, fill, edge);
    addInternalSkeleton(root, w, h * 0.55, d, 0, 0, 0, palette);
    addQuadTurbineRoof(root, w, h * 0.55, d, fill, subEdge);
    addCadCylinder(root, 0.8, 4.5, h * 0.45 + 22, 6, 0, h * 0.55, 0, palette.solidCore, edge);
    return root;
  }

  addCadBox(root, w, h, d, 0, 0, 0, fill, edge);
  addFacadeGrid(root, w, h, d, 0, 0, 0, subEdge, 8, 4, 3);
  addInternalSkeleton(root, w, h, d, 0, 0, 0, palette);
  addSolarPanelRoof(root, w, h, d, subEdge);
  addCornerAntennas(root, w, h, d, subEdge);
  return root;
}

/**
 * Elevated 3D cylindrical Flux-Tube Transport Network + cross-city umbilical pipes.
 */
export function buildFluxTubeNetwork(palette: CadPalette): THREE.Group {
  const g = new THREE.Group();

  const outerPts = (y: number, inset: number): [number, number, number][] => [
    [-455 + inset, y, -320 + inset],
    [0, y, -320 + inset],
    [455 - inset, y, -320 + inset],
    [455 - inset, y, 0],
    [455 - inset, y, 320 - inset],
    [250 - inset, y, 320 - inset],
    [235 - inset, y, 470 - inset],
    [0, y, 470 - inset],
    [-235 + inset, y, 470 - inset],
    [-250 + inset, y, 320 - inset],
    [-455 + inset, y, 320 - inset],
    [-455 + inset, y, 0],
    [-455 + inset, y, -320 + inset],
  ];

  addFluxTubePipe(g, outerPts(9, 0), 2.5, 96, palette.solidBody, palette.conduitLine, true);
  addFluxTubePipe(g, outerPts(15, 7), 1.9, 96, palette.solidBody, palette.edgeSecondary, true);

  const legSegs: [[number, number, number], [number, number, number]][] = [];
  for (let x = -420; x <= 420; x += 70) {
    legSegs.push([[x, 0, -320], [x, 15, -320]]);
  }
  for (let z = -260; z <= 280; z += 70) {
    legSegs.push([[-455, 0, z], [-455, 15, z]], [[455, 0, z], [455, 15, z]]);
  }
  addCadSegments(g, legSegs, palette.edgeSecondary);

  const hubFeeders: [number, number, number][][] = [
    [[0, 12, 0], [0, 26, 75], [0, 26, 125], [0, 14, 165]],
    [[0, 12, 0], [0, 28, -125], [0, 28, -215], [0, 14, -285]],
    [[0, 12, 0], [-155, 18, 0], [-255, 24, -100], [-330, 18, -195]],
    [[0, 12, 0], [165, 18, 0], [250, 28, -80], [335, 22, -150]],
    [[0, 12, 0], [-165, 18, 0], [-255, 22, 95], [-330, 18, 175]],
    [[0, 12, 0], [175, 18, 0], [245, 22, 105], [315, 18, 190]],
  ];
  hubFeeders.forEach((pts) => {
    addFluxTubePipe(g, pts, 1.8, 28, palette.solidCore, palette.conduitLine, true);
  });

  return g;
}

/**
 * Cruciform H-Helipad Skyscraper (Version 1 silhouette + Version 2 X-ray core).
 */
export function buildCruciformHelipadTower(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCadBox(g, w * 0.46, h, d, 0, 0, 0, palette.solidBody, palette.edgeSecondary);
  addCadBox(g, w, h * 0.94, d * 0.46, 0, 0, 0, palette.solidBody, palette.edgeSecondary);
  addFacadeGrid(g, w * 0.46, h, d, 0, 0, 0, palette.edgeInternal, 7, 3, 5);
  addInternalSkeleton(g, w * 0.46, h, d * 0.46, 0, 0, 0, palette);
  addHelipad(g, 0, h, 0, Math.min(w, d) * 0.2, palette.edgePrimary);
  return g;
}

/**
 * Cantilevered Rail/Metro Terminal with canopies, support columns, solar panels & sleepers.
 */
export function buildCantileveredRailTerminal(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCadBox(g, w, 4, d * 0.55, 0, 0, -d * 0.15, palette.solidBody, palette.edgeSecondary);
  addCadBox(g, w * 0.96, 3.5, d * 0.38, 0, h * 0.72, -d * 0.25, palette.solidBody, palette.edgePrimary);
  addCadBox(g, w * 0.96, 3.5, d * 0.38, 0, h * 0.72, d * 0.22, palette.solidBody, palette.edgePrimary);
  addSolarPanelRoof(g, w * 0.96, h * 0.72 + 3.5, d * 0.38, palette.edgeSecondary);

  [-w * 0.38, -w * 0.13, w * 0.13, w * 0.38].forEach((cx) => {
    addCadBox(g, 2.5, h * 0.72, 2.5, cx, 0, -d * 0.25, palette.solidBody, palette.edgeSecondary);
    addCadBox(g, 2.5, h * 0.72, 2.5, cx, 0, d * 0.22, palette.solidBody, palette.edgeSecondary);
  });

  const trackSegs: [[number, number, number], [number, number, number]][] = [];
  for (const tz of [-d * 0.32, -d * 0.18, d * 0.15, d * 0.29]) {
    trackSegs.push([[-w * 0.9, 0.5, tz], [w * 0.9, 0.5, tz]]);
  }
  for (let sx = -w * 0.85; sx <= w * 0.85; sx += 6) {
    trackSegs.push(
      [[sx, 0.4, -d * 0.34], [sx, 0.4, -d * 0.16]],
      [[sx, 0.4, d * 0.13], [sx, 0.4, d * 0.31]]
    );
  }
  addCadSegments(g, trackSegs, palette.edgePrimary);
  return g;
}

/**
 * Construction Tower with 3D exterior steel scaffolding, lattice boom crane & internal X-ray core.
 */
export function buildScaffoldedConstructionSite(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCadBox(g, w * 0.76, h, d * 0.76, 0, 0, 0, palette.solidBody, palette.edgePrimary);
  addFacadeGrid(g, w * 0.76, h, d * 0.76, 0, 0, 0, palette.edgeSecondary, 8, 3, 3);
  addInternalSkeleton(g, w * 0.76, h, d * 0.76, 0, 0, 0, palette);

  // Exterior 3D steel scaffolding cage
  const sw = w * 0.94;
  const sd = d * 0.94;
  const sh = h * 0.88;
  const hsw = sw / 2;
  const hsd = sd / 2;
  const scafSegs: [[number, number, number], [number, number, number]][] = [];
  for (let i = 0; i <= 3; i++) {
    const px = -hsw + (sw * i) / 3;
    scafSegs.push([[px, 0, -hsd], [px, sh, -hsd]], [[px, 0, hsd], [px, sh, hsd]]);
  }
  for (let j = 0; j <= 3; j++) {
    const pz = -hsd + (sd * j) / 3;
    scafSegs.push([[-hsw, 0, pz], [-hsw, sh, pz]], [[hsw, 0, pz], [hsw, sh, pz]]);
  }
  for (let sy = 8; sy <= sh; sy += 8) {
    scafSegs.push(
      [[-hsw, sy, -hsd], [hsw, sy, -hsd]],
      [[hsw, sy, -hsd], [hsw, sy, hsd]],
      [[hsw, sy, hsd], [-hsw, sy, hsd]],
      [[-hsw, sy, hsd], [-hsw, sy, -hsd]]
    );
  }
  addCadSegments(g, scafSegs, palette.edgeSecondary);

  // Lattice Tower Crane
  const cx = w * 0.65;
  const cz = -d * 0.25;
  const craneH = h + 24;
  addCadBox(g, 3.2, craneH, 3.2, cx, 0, cz, palette.solidCore, palette.edgeSelected);
  addCadBox(g, 32, 2.4, 2.4, cx + 6, craneH - 2, cz, palette.solidCore, palette.edgeSelected);
  addCadSegments(
    g,
    [
      [[cx, craneH + 8, cz], [cx + 21, craneH, cz]],
      [[cx, craneH + 8, cz], [cx - 9, craneH, cz]],
      [[cx + 16, craneH - 2, cz], [cx + 16, h * 0.65, cz]],
    ],
    palette.edgeSelected
  );
  return g;
}

/**
 * Fenced Transit Bus Depot with painted parking bays & 3D CAD buses + truck.
 */
export function buildTransitBusDepot(
  x: number,
  z: number,
  w: number,
  d: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const hw = w / 2;
  const hd = d / 2;
  const fenceSegs: [[number, number, number], [number, number, number]][] = [
    [[-hw, 4, -hd], [hw, 4, -hd]],
    [[hw, 4, -hd], [hw, 4, hd]],
    [[hw, 4, hd], [-hw, 4, hd]],
    [[-hw, 4, hd], [-hw, 4, -hd]],
  ];
  for (let px = -hw; px <= hw; px += 8) {
    fenceSegs.push([[px, 0, -hd], [px, 4, -hd]], [[px, 0, hd], [px, 4, hd]]);
  }
  for (let bx = -hw + 8; bx <= hw - 8; bx += 10) {
    fenceSegs.push([[bx, 0.2, -hd + 4], [bx, 0.2, -hd + 14]]);
  }
  addCadSegments(g, fenceSegs, palette.edgeSecondary);

  const addBus = (bx: number, bz: number) => {
    addCadBox(g, 14, 5.2, 5.2, bx, 0.6, bz, palette.solidBody, palette.edgePrimary);
    addCadBox(g, 6, 1.2, 3.2, bx - 1, 5.8, bz, palette.solidBody, palette.edgeSecondary);
  };
  addBus(-w * 0.2, 0);
  addBus(w * 0.18, -d * 0.14);
  addCadBox(g, 9, 4.2, 4.4, w * 0.2, 0.5, d * 0.2, palette.solidBody, palette.edgeSelected);
  return g;
}

/**
 * Gabled Rowhouse Cluster (Version 1 pitched roofs + Version 2 X-ray interior).
 */
export function buildGabledRowhouseCluster(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const unitW = w * 0.44;
  [-w * 0.26, w * 0.26].forEach((ox) => {
    const wallH = h * 0.68;
    addCadBox(g, unitW, wallH, d * 0.85, ox, 0, 0, palette.solidBody, palette.edgeSecondary);
    addInternalSkeleton(g, unitW, wallH, d * 0.85, ox, 0, 0, palette);
    const hw = unitW / 2;
    const hd = (d * 0.85) / 2;
    addCadSegments(
      g,
      [
        [[ox - hw, wallH, -hd], [ox, h, -hd]],
        [[ox + hw, wallH, -hd], [ox, h, -hd]],
        [[ox - hw, wallH, hd], [ox, h, hd]],
        [[ox + hw, wallH, hd], [ox, h, hd]],
        [[ox, h, -hd], [ox, h, hd]],
      ],
      palette.edgePrimary
    );
  });
  return g;
}

/**
 * CAD Wind Turbine.
 */
export function buildWindTurbine(
  x: number,
  z: number,
  h: number,
  palette: CadPalette
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addCadCylinder(g, 0.7, 1.8, h, 8, 0, 0, 0, palette.solidBody, palette.edgeSecondary);
  addCadBox(g, 2.2, 2.2, 4.5, 0, h - 1, 0, palette.solidBody, palette.edgePrimary);
  const rotor = new THREE.Group();
  rotor.position.set(0, h, 2.8);
  const bladeLen = 11;
  const bladeSegs: [[number, number, number], [number, number, number]][] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    bladeSegs.push([[0, 0, 0], [Math.cos(a) * bladeLen, Math.sin(a) * bladeLen, 0]]);
  }
  addCadSegments(rotor, bladeSegs, palette.edgePrimary);
  g.add(rotor);
  g.userData.rotorGroup = rotor;
  return g;
}
