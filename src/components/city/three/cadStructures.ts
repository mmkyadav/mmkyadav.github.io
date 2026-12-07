import * as THREE from "three";
import type { Building } from "@/types/city";
import {
  addCadBox,
  addCadCylinder,
  addCadLine,
  addCadSegments,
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

  // Floor slab rings / balconies
  for (let y = yBottom + floorStep; y < yBottom + h - 2; y += floorStep) {
    segs.push(
      [[x - hw - 0.5, y, z - hd - 0.5], [x + hw + 0.5, y, z - hd - 0.5]],
      [[x + hw + 0.5, y, z - hd - 0.5], [x + hw + 0.5, y, z + hd + 0.5]],
      [[x + hw + 0.5, y, z + hd + 0.5], [x - hw - 0.5, y, z + hd + 0.5]],
      [[x - hw - 0.5, y, z + hd + 0.5], [x - hw - 0.5, y, z - hd - 0.5]]
    );
  }

  // Vertical mullions on all 4 facades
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
  const pts: [number, number, number][] = [];
  const segs = 12;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push([x + Math.cos(a) * radius, yTop + 0.4, z + Math.sin(a) * radius]);
  }
  addCadLine(parent, pts, edgeMat);
  const hr = radius * 0.52;
  addCadSegments(
    parent,
    [
      [[x - hr * 0.6, yTop + 0.45, z - hr], [x - hr * 0.6, yTop + 0.45, z + hr]],
      [[x + hr * 0.6, yTop + 0.45, z - hr], [x + hr * 0.6, yTop + 0.45, z + hr]],
      [[x - hr * 0.6, yTop + 0.45, z], [x + hr * 0.6, yTop + 0.45, z]],
    ],
    edgeMat
  );
}

/**
 * Adds dual rooftop HVAC chillers + mechanical penthouse.
 */
function addRooftopMechanicals(
  parent: THREE.Object3D,
  w: number,
  yTop: number,
  d: number,
  fillMat: THREE.Material,
  edgeMat: THREE.Material
) {
  addCadBox(parent, w * 0.36, 6, d * 0.36, -w * 0.14, yTop, -d * 0.12, fillMat, edgeMat);
  addCadCylinder(parent, w * 0.09, w * 0.09, 3.5, 8, w * 0.18, yTop, d * 0.16, fillMat, edgeMat);
  addCadCylinder(parent, w * 0.09, w * 0.09, 3.5, 8, w * 0.18, yTop, -d * 0.14, fillMat, edgeMat);
}

/**
 * Builds an interactive portfolio landmark building with optional multi-layer exploded groups.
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

  // If the building has exploded-view layers, group geometry per layer
  if (building.layers && building.layers.length > 0) {
    const ordered = [...building.layers].reverse();
    const layerGroups: THREE.Group[] = [];
    let currentY = 0;

    ordered.forEach((layer, idx) => {
      const layerGroup = new THREE.Group();
      const layerH = Math.max(14, h * layer.heightRatio);
      const shrink = 1 - idx * 0.1;
      const lw = w * shrink;
      const ld = d * shrink;

      addCadBox(layerGroup, lw, layerH, ld, 0, currentY, 0, fill, edge);
      addFacadeGrid(layerGroup, lw, layerH, ld, 0, currentY, 0, subEdge, 8, 4, 4);

      if (idx === ordered.length - 1) {
        if (building.archetype === "spire") {
          addCadCylinder(layerGroup, 2, 4, 24, 8, 0, currentY + layerH, 0, fill, edge);
        } else if (building.archetype === "tower") {
          addHelipad(layerGroup, 0, currentY + layerH, 0, Math.min(lw, ld) * 0.32, palette.edgeSelected);
        } else {
          addRooftopMechanicals(layerGroup, lw, currentY + layerH, ld, fill, subEdge);
        }
      }

      layerGroup.userData.baseY = 0;
      layerGroup.userData.layerIndex = idx;
      layerGroups.push(layerGroup);
      root.add(layerGroup);
      currentY += layerH;
    });

    root.userData.layerGroups = layerGroups;
    return root;
  }

  // Standard detailed portfolio archetypes
  if (building.archetype === "spire") {
    const h1 = h * 0.44;
    const h2 = h * 0.34;
    const h3 = h * 0.22;
    addCadBox(root, w, h1, d, 0, 0, 0, fill, edge);
    addFacadeGrid(root, w, h1, d, 0, 0, 0, subEdge, 9, 4, 4);
    addCadBox(root, w * 0.72, h2, d * 0.72, 0, h1, 0, fill, edge);
    addFacadeGrid(root, w * 0.72, h2, d * 0.72, 0, h1, 0, subEdge, 8, 3, 3);
    addCadBox(root, w * 0.42, h3, d * 0.42, 0, h1 + h2, 0, fill, edge);
    addCadCylinder(root, 0.8, 2.5, 28, 8, 0, h, 0, fill, palette.edgeSelected);
    return root;
  }

  if (building.archetype === "tower") {
    const h1 = h * 0.68;
    addCadBox(root, w, h1, d, 0, 0, 0, fill, edge);
    addFacadeGrid(root, w, h1, d, 0, 0, 0, subEdge, 9, 4, 4);
    addCadBox(root, w * 0.68, h - h1, d * 0.68, 0, h1, 0, fill, edge);
    addHelipad(root, 0, h, 0, Math.min(w, d) * 0.24, palette.edgeSelected);
    return root;
  }

  if (building.archetype === "datacenter") {
    addCadBox(root, w, h, d, 0, 0, 0, fill, edge);
    addFacadeGrid(root, w, h, d, 0, 0, 0, subEdge, 9, 5, 5);
    // Exterior X-bracing on front/side faces
    const hw = w / 2 + 0.3;
    const hd = d / 2 + 0.3;
    addCadSegments(
      root,
      [
        [[-hw, 0, hd], [hw, h, hd]],
        [[hw, 0, hd], [-hw, h, hd]],
        [[hw, 0, -hd], [hw, h, hd]],
        [[hw, 0, hd], [hw, h, -hd]],
      ],
      edge
    );
    addRooftopMechanicals(root, w, h, d, fill, subEdge);
    return root;
  }

  if (building.archetype === "campus") {
    // U-shaped campus courtyard
    addCadBox(root, w, h * 0.85, d * 0.34, 0, 0, -d * 0.33, fill, edge);
    addCadBox(root, w * 0.32, h, d * 0.66, -w * 0.34, 0, d * 0.16, fill, edge);
    addCadBox(root, w * 0.32, h * 0.72, d * 0.66, w * 0.34, 0, d * 0.16, fill, edge);
    addFacadeGrid(root, w, h * 0.85, d * 0.34, 0, 0, -d * 0.33, subEdge, 9, 5, 2);
    return root;
  }

  if (building.archetype === "comms") {
    addCadBox(root, w, h * 0.52, d, 0, 0, 0, fill, edge);
    addFacadeGrid(root, w, h * 0.52, d, 0, 0, 0, subEdge, 10, 3, 3);
    // Tapered lattice mast + dish ring
    const mastH = h * 0.48 + 20;
    addCadCylinder(root, 1, 5, mastH, 4, 0, h * 0.52, 0, fill, edge);
    addCadCylinder(root, 7, 2, 4, 10, 4, h * 0.82, 0, fill, palette.edgeSelected);
    return root;
  }

  // Archive / Modular / Pavilion
  addCadBox(root, w, h, d, 0, 0, 0, fill, edge);
  addFacadeGrid(root, w, h, d, 0, 0, 0, subEdge, 9, 4, 3);
  addRooftopMechanicals(root, w, h, d, fill, subEdge);
  return root;
}

/**
 * Cruciform 4-wing skyscraper with dense floor balconies + H helipad (Reference Image 1 top-right).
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
  const fill = palette.solidBody;
  const edge = palette.edgeSecondary;

  // Main N-S and E-W intersecting wings
  addCadBox(g, w * 0.46, h, d, 0, 0, 0, fill, edge);
  addCadBox(g, w, h * 0.94, d * 0.46, 0, 0, 0, fill, edge);
  addFacadeGrid(g, w * 0.46, h, d, 0, 0, 0, edge, 7, 3, 5);
  addFacadeGrid(g, w, h * 0.94, d * 0.46, 0, 0, 0, edge, 7, 5, 3);

  addHelipad(g, 0, h, 0, Math.min(w, d) * 0.2, palette.edgePrimary);
  return g;
}

/**
 * Cantilevered Rail/Metro Terminal with canopy bays, support pillars & twin tracks (Image 1 top-left).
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
  const fill = palette.solidBody;
  const edge = palette.edgeSecondary;

  // Raised station concourse platform
  addCadBox(g, w, 4, d * 0.55, 0, 0, -d * 0.15, fill, edge);
  // Twin cantilevered canopy roofs
  addCadBox(g, w * 0.96, 3.5, d * 0.38, 0, h * 0.72, -d * 0.25, fill, palette.edgePrimary);
  addCadBox(g, w * 0.96, 3.5, d * 0.38, 0, h * 0.72, d * 0.22, fill, palette.edgePrimary);

  // Support columns under canopies
  const colPositions = [-w * 0.38, -w * 0.13, w * 0.13, w * 0.38];
  for (const cx of colPositions) {
    addCadBox(g, 2.5, h * 0.72, 2.5, cx, 0, -d * 0.25, fill, edge);
    addCadBox(g, 2.5, h * 0.72, 2.5, cx, 0, d * 0.22, fill, edge);
  }

  // Parallel railway tracks extending beyond the canopies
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
 * Construction Tower with exterior 3D steel scaffolding cage & lattice boom crane (Image 1 middle-left).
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
  const fill = palette.solidBody;
  const edge = palette.edgePrimary;

  // Inner building core
  addCadBox(g, w * 0.76, h, d * 0.76, 0, 0, 0, fill, edge);
  addFacadeGrid(g, w * 0.76, h, d * 0.76, 0, 0, 0, palette.edgeSecondary, 8, 3, 3);

  // Exterior 3D steel scaffolding frame
  const sw = w * 0.94;
  const sd = d * 0.94;
  const sh = h * 0.88;
  const hsw = sw / 2;
  const hsd = sd / 2;
  const scafSegs: [[number, number, number], [number, number, number]][] = [];

  for (let i = 0; i <= 3; i++) {
    const px = -hsw + (sw * i) / 3;
    scafSegs.push(
      [[px, 0, -hsd], [px, sh, -hsd]],
      [[px, 0, hsd], [px, sh, hsd]]
    );
  }
  for (let j = 0; j <= 3; j++) {
    const pz = -hsd + (sd * j) / 3;
    scafSegs.push(
      [[-hsw, 0, pz], [-hsw, sh, pz]],
      [[hsw, 0, pz], [hsw, sh, pz]]
    );
  }
  for (let sy = 8; sy <= sh; sy += 8) {
    scafSegs.push(
      [[-hsw, sy, -hsd], [hsw, sy, -hsd]],
      [[hsw, sy, -hsd], [hsw, sy, hsd]],
      [[hsw, sy, hsd], [-hsw, sy, hsd]],
      [[-hsw, sy, hsd], [-hsw, sy, -hsd]]
    );
  }
  addCadSegments(g, scafSegs, edge);

  // Lattice Tower Crane beside the building
  const cx = w * 0.65;
  const cz = -d * 0.25;
  const craneH = h + 26;
  addCadBox(g, 3.2, craneH, 3.2, cx, 0, cz, fill, palette.edgeSelected);
  addCadBox(g, 32, 2.4, 2.4, cx + 6, craneH - 2, cz, fill, palette.edgeSelected);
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
 * Fenced Transit Bus/Truck Depot with painted parking bays & 3D CAD buses (Image 1 bottom-center).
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

  // Perimeter fence posts + rails
  const fenceSegs: [[number, number, number], [number, number, number]][] = [
    [[-hw, 4, -hd], [hw, 4, -hd]],
    [[hw, 4, -hd], [hw, 4, hd]],
    [[hw, 4, hd], [-hw, 4, hd]],
    [[-hw, 4, hd], [-hw, 4, -hd]],
  ];
  for (let px = -hw; px <= hw; px += 8) {
    fenceSegs.push([[px, 0, -hd], [px, 4, -hd]], [[px, 0, hd], [px, 4, hd]]);
  }
  for (let pz = -hd; pz <= hd; pz += 8) {
    fenceSegs.push([[-hw, 0, pz], [-hw, 4, pz]], [[hw, 0, pz], [hw, 4, pz]]);
  }
  // Parking bay markings
  for (let bx = -hw + 8; bx <= hw - 8; bx += 10) {
    fenceSegs.push([[bx, 0.2, -hd + 4], [bx, 0.2, -hd + 14]]);
  }
  addCadSegments(g, fenceSegs, palette.edgeSecondary);

  // Two detailed 3D buses & one service truck parked inside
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
 * Row of gabled residential/lab units with pitched roofs (Image 1 bottom-right).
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
  const offsets = [-w * 0.26, w * 0.26];

  for (const ox of offsets) {
    const wallH = h * 0.68;
    addCadBox(g, unitW, wallH, d * 0.85, ox, 0, 0, palette.solidBody, palette.edgeSecondary);
    addFacadeGrid(g, unitW, wallH, d * 0.85, ox, 0, 0, palette.edgeSecondary, 7, 2, 2);

    // Pitched gable roof ridge lines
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
  }
  return g;
}

/**
 * CAD Wind Turbine with rotating 3-blade rotor (Image 1 right avenue).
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
    const bx = Math.cos(a) * bladeLen;
    const by = Math.sin(a) * bladeLen;
    bladeSegs.push([[0, 0, 0], [bx, by, 0]]);
  }
  addCadSegments(rotor, bladeSegs, palette.edgePrimary);
  g.add(rotor);
  g.userData.rotorGroup = rotor;
  return g;
}
