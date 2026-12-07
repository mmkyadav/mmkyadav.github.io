import * as THREE from "three";

export interface CadPalette {
  solidBody: THREE.MeshBasicMaterial;
  solidCore: THREE.MeshBasicMaterial;
  solidSelected: THREE.MeshBasicMaterial;
  solidDimmed: THREE.MeshBasicMaterial;
  edgePrimary: THREE.LineBasicMaterial;
  edgeSecondary: THREE.LineBasicMaterial;
  edgeInternal: THREE.LineBasicMaterial;
  edgeHighlight: THREE.LineBasicMaterial;
  edgeSelected: THREE.LineBasicMaterial;
  edgeDimmed: THREE.LineBasicMaterial;
  roadLine: THREE.LineBasicMaterial;
  conduitLine: THREE.LineBasicMaterial;
}

export function createCadPalette(): CadPalette {
  return {
    // Version 1 solid-occluded CAD bodies for crisp, clean blueprint legibility
    solidBody: new THREE.MeshBasicMaterial({
      color: 0x051428,
      transparent: true,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    solidCore: new THREE.MeshBasicMaterial({
      color: 0x0d2b49,
      transparent: true,
      opacity: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    solidSelected: new THREE.MeshBasicMaterial({
      color: 0x133454,
      transparent: true,
      opacity: 0.95,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    solidDimmed: new THREE.MeshBasicMaterial({
      color: 0x040e1c,
      transparent: true,
      opacity: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    edgePrimary: new THREE.LineBasicMaterial({
      color: 0x4cc9ff,
      transparent: true,
      opacity: 0.92,
    }),
    edgeSecondary: new THREE.LineBasicMaterial({
      color: 0x1c8adb,
      transparent: true,
      opacity: 0.68,
    }),
    edgeInternal: new THREE.LineBasicMaterial({
      color: 0x2a7ab5,
      transparent: true,
      opacity: 0.42,
    }),
    edgeHighlight: new THREE.LineBasicMaterial({
      color: 0xe5f4ff,
      transparent: true,
      opacity: 0.98,
    }),
    edgeSelected: new THREE.LineBasicMaterial({
      color: 0xffab69,
      transparent: true,
      opacity: 1,
    }),
    edgeDimmed: new THREE.LineBasicMaterial({
      color: 0x16446b,
      transparent: true,
      opacity: 0.28,
    }),
    roadLine: new THREE.LineBasicMaterial({
      color: 0x2a7ab5,
      transparent: true,
      opacity: 0.72,
    }),
    conduitLine: new THREE.LineBasicMaterial({
      color: 0x70d6ff,
      transparent: true,
      opacity: 0.85,
    }),
  };
}

export function disposeCadPalette(palette: CadPalette): void {
  Object.values(palette).forEach((mat) => mat.dispose());
}

/**
 * Creates a solid occluded CAD box with crisp EdgesGeometry wireframe lines.
 */
export function addCadBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  yBottom: number,
  z: number,
  fillMat: THREE.Material,
  edgeMat: THREE.Material,
  thresholdAngle = 1
): THREE.Mesh {
  const geom = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geom, fillMat);
  mesh.position.set(x, yBottom + h / 2, z);

  const edges = new THREE.EdgesGeometry(geom, thresholdAngle);
  const line = new THREE.LineSegments(edges, edgeMat);
  line.userData.isCadEdge = true;
  mesh.add(line);

  parent.add(mesh);
  return mesh;
}

export function addCadCylinder(
  parent: THREE.Object3D,
  radiusTop: number,
  radiusBottom: number,
  h: number,
  radialSegments: number,
  x: number,
  yBottom: number,
  z: number,
  fillMat: THREE.Material,
  edgeMat: THREE.Material
): THREE.Mesh {
  const geom = new THREE.CylinderGeometry(radiusTop, radiusBottom, h, radialSegments);
  const mesh = new THREE.Mesh(geom, fillMat);
  mesh.position.set(x, yBottom + h / 2, z);

  const edges = new THREE.EdgesGeometry(geom, 12);
  const line = new THREE.LineSegments(edges, edgeMat);
  line.userData.isCadEdge = true;
  mesh.add(line);

  parent.add(mesh);
  return mesh;
}

export function addCadLine(
  parent: THREE.Object3D,
  points: [number, number, number][],
  mat: THREE.Material
): THREE.Line {
  const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const geom = new THREE.BufferGeometry().setFromPoints(vecs);
  const line = new THREE.Line(geom, mat);
  parent.add(line);
  return line;
}

export function addCadSegments(
  parent: THREE.Object3D,
  segments: [[number, number, number], [number, number, number]][],
  mat: THREE.Material
): THREE.LineSegments {
  const vecs: THREE.Vector3[] = [];
  for (const [a, b] of segments) {
    vecs.push(new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(b[0], b[1], b[2]));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(vecs);
  const segs = new THREE.LineSegments(geom, mat);
  parent.add(segs);
  return segs;
}

export function addFluxTubePipe(
  parent: THREE.Object3D,
  points: [number, number, number][],
  radius: number,
  tubularSegments: number,
  fillMat: THREE.Material,
  edgeMat: THREE.Material,
  addFlanges = true
): THREE.Group {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    "catmullrom",
    0.25
  );
  const tubeGeom = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
  const tubeMesh = new THREE.Mesh(tubeGeom, fillMat);
  const edges = new THREE.EdgesGeometry(tubeGeom, 16);
  const line = new THREE.LineSegments(edges, edgeMat);
  tubeMesh.add(line);
  group.add(tubeMesh);

  if (addFlanges) {
    const flangeCount = Math.max(3, Math.floor(tubularSegments / 10));
    for (let i = 1; i < flangeCount; i++) {
      const t = i / flangeCount;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const ringGeom = new THREE.TorusGeometry(radius * 1.24, radius * 0.16, 6, 10);
      const ringEdges = new THREE.EdgesGeometry(ringGeom, 20);
      const ring = new THREE.LineSegments(ringEdges, edgeMat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      group.add(ring);
      ringGeom.dispose();
    }
  }

  parent.add(group);
  return group;
}
