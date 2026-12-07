import * as THREE from "three";

export interface CadPalette {
  solidBody: THREE.MeshBasicMaterial;
  solidSelected: THREE.MeshBasicMaterial;
  solidDimmed: THREE.MeshBasicMaterial;
  edgePrimary: THREE.LineBasicMaterial;
  edgeSecondary: THREE.LineBasicMaterial;
  edgeHighlight: THREE.LineBasicMaterial;
  edgeSelected: THREE.LineBasicMaterial;
  edgeDimmed: THREE.LineBasicMaterial;
  roadLine: THREE.LineBasicMaterial;
  conduitLine: THREE.LineBasicMaterial;
}

export function createCadPalette(): CadPalette {
  return {
    solidBody: new THREE.MeshBasicMaterial({
      color: 0x051428,
      transparent: true,
      opacity: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    solidSelected: new THREE.MeshBasicMaterial({
      color: 0x102b43,
      transparent: true,
      opacity: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    solidDimmed: new THREE.MeshBasicMaterial({
      color: 0x05101f,
      transparent: true,
      opacity: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    edgePrimary: new THREE.LineBasicMaterial({
      color: 0x4cc9ff,
      transparent: true,
      opacity: 0.9,
    }),
    edgeSecondary: new THREE.LineBasicMaterial({
      color: 0x1c8adb,
      transparent: true,
      opacity: 0.65,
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
      color: 0x194e78,
      transparent: true,
      opacity: 0.3,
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
 * Coordinate system in Three.js: X = East/West, Y = Height (Up), Z = North/South.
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
