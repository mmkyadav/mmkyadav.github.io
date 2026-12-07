import type { CameraState, Point2D, Point3D } from "@/types/city";

const DEG_TO_RAD = Math.PI / 180;

export interface ProjectedPoint extends Point2D {
  depth: number;
}

/**
 * Projects a 3D logical city coordinate (x, y, z) onto 2D SVG viewport space.
 *
 * Coordinate convention:
 * - x: West (-) to East (+)
 * - y: North (-) to South (+)
 * - z: Ground (0) to Sky (+)
 *
 * When tilt = 0 and yaw = 0, this produces an exact top-down 2D blueprint.
 * As tilt increases toward ~56deg and yaw rotates toward -42deg, the city
 * smoothly rises into an isometric architectural projection.
 */
export function projectPoint(
  point: Point3D,
  camera: CameraState,
  viewportCenter: Point2D = { x: 600, y: 420 }
): ProjectedPoint {
  const yawRad = camera.yaw * DEG_TO_RAD;
  const tiltRad = camera.tilt * DEG_TO_RAD;

  // Translate relative to camera pan target
  const dx = point.x - camera.panX;
  const dy = point.y - camera.panY;
  const dz = point.z;

  // Rotate around Z axis (yaw)
  const cosYaw = Math.cos(yawRad);
  const sinYaw = Math.sin(yawRad);
  const rx = dx * cosYaw - dy * sinYaw;
  const ry = dx * sinYaw + dy * cosYaw;

  // Tilt around X axis (0 = top-down, 90 = side-on)
  const cosTilt = Math.cos(tiltRad);
  const sinTilt = Math.sin(tiltRad);

  const screenX = rx * camera.zoom + viewportCenter.x;
  const screenY = (ry * cosTilt - dz * sinTilt) * camera.zoom + viewportCenter.y;

  // Depth for painter's algorithm sorting (higher = closer to viewer)
  const depth = ry * sinTilt + dz * cosTilt;

  return {
    x: Math.round(screenX * 100) / 100,
    y: Math.round(screenY * 100) / 100,
    depth,
  };
}

export function pointsToSvgPolygon(points: Point2D[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}

export function pointsToSvgPolyline(points: Point2D[]): string {
  return points.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}
