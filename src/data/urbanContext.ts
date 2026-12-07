import type { Point2D } from "@/types/city";

export type UrbanBlockKind =
  | "midrise"
  | "podium-tower"
  | "stepped"
  | "hangar"
  | "twin"
  | "courtyard";

export interface UrbanBlock {
  id: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  kind: UrbanBlockKind;
  helipad?: boolean;
}

export interface VehicleSpec {
  id: string;
  x: number;
  y: number;
  axis: "ns" | "ew";
  length: number;
}

export const URBAN_BLOCKS: UrbanBlock[] = [
  // === INNER NW QUADRANT ===
  { id: "ub-nw-1", x: -55, y: -55, w: 36, d: 34, h: 86, kind: "podium-tower", helipad: true },
  { id: "ub-nw-2", x: -115, y: -55, w: 38, d: 32, h: 52, kind: "courtyard" },
  { id: "ub-nw-3", x: -55, y: -115, w: 34, d: 34, h: 64, kind: "stepped" },
  { id: "ub-nw-4", x: -115, y: -115, w: 36, d: 34, h: 48, kind: "midrise" },
  { id: "ub-nw-5", x: -220, y: -55, w: 40, d: 34, h: 72, kind: "twin" },
  { id: "ub-nw-6", x: -285, y: -55, w: 36, d: 32, h: 44, kind: "midrise" },

  // === INNER NE QUADRANT ===
  { id: "ub-ne-1", x: 58, y: -55, w: 38, d: 34, h: 92, kind: "podium-tower" },
  { id: "ub-ne-2", x: 122, y: -55, w: 40, d: 34, h: 62, kind: "twin" },
  { id: "ub-ne-3", x: 58, y: -118, w: 36, d: 34, h: 50, kind: "courtyard" },
  { id: "ub-ne-4", x: 122, y: -118, w: 34, d: 34, h: 68, kind: "stepped" },
  { id: "ub-ne-5", x: 225, y: -45, w: 36, d: 32, h: 52, kind: "midrise" },

  // === INNER SW QUADRANT ===
  { id: "ub-sw-1", x: -55, y: 55, w: 36, d: 34, h: 76, kind: "podium-tower" },
  { id: "ub-sw-2", x: -115, y: 55, w: 38, d: 32, h: 48, kind: "midrise" },
  { id: "ub-sw-3", x: -58, y: 112, w: 34, d: 30, h: 44, kind: "stepped" },
  { id: "ub-sw-4", x: -115, y: 112, w: 36, d: 30, h: 56, kind: "courtyard" },
  { id: "ub-sw-5", x: -225, y: 55, w: 40, d: 32, h: 58, kind: "hangar" },
  { id: "ub-sw-6", x: -290, y: 55, w: 36, d: 32, h: 42, kind: "midrise" },

  // === INNER SE QUADRANT ===
  { id: "ub-se-1", x: 58, y: 55, w: 38, d: 34, h: 84, kind: "podium-tower", helipad: true },
  { id: "ub-se-2", x: 122, y: 55, w: 38, d: 32, h: 50, kind: "courtyard" },
  { id: "ub-se-3", x: 58, y: 112, w: 36, d: 30, h: 58, kind: "twin" },
  { id: "ub-se-4", x: 122, y: 112, w: 34, d: 30, h: 42, kind: "midrise" },
  { id: "ub-se-5", x: 230, y: 55, w: 40, d: 32, h: 54, kind: "hangar" },
  { id: "ub-se-6", x: 295, y: 55, w: 34, d: 32, h: 46, kind: "stepped" },

  // === OUTER NORTH SKYLINE & RAIL CORRIDOR ===
  { id: "ub-n-3", x: -215, y: -390, w: 40, d: 36, h: 78, kind: "podium-tower" },
  { id: "ub-n-4", x: 225, y: -390, w: 42, d: 36, h: 84, kind: "twin" },
  { id: "ub-n-6", x: 425, y: -375, w: 42, d: 36, h: 66, kind: "stepped" },

  // === OUTER WEST & EAST PERIMETER ===
  { id: "ub-w-1", x: -450, y: -55, w: 34, d: 38, h: 60, kind: "midrise" },
  { id: "ub-w-2", x: -450, y: 55, w: 34, d: 38, h: 72, kind: "podium-tower" },
  { id: "ub-w-3", x: -435, y: 295, w: 40, d: 34, h: 46, kind: "courtyard" },
  { id: "ub-e-1", x: 455, y: -265, w: 32, d: 36, h: 54, kind: "midrise" },
  { id: "ub-e-2", x: 455, y: 55, w: 32, d: 38, h: 66, kind: "stepped" },
  { id: "ub-e-3", x: 455, y: 190, w: 32, d: 40, h: 52, kind: "midrise" },
  { id: "ub-e-4", x: 430, y: 295, w: 44, d: 34, h: 44, kind: "hangar" },

  // === SOUTH PLAZA FLANKS ===
  { id: "ub-s-2", x: -85, y: 295, w: 38, d: 32, h: 44, kind: "courtyard" },
  { id: "ub-s-3", x: 85, y: 295, w: 38, d: 32, h: 46, kind: "midrise" },
];

export const BOULEVARD_TREES: Point2D[] = [
  { x: -20, y: -155 },
  { x: 20, y: -155 },
  { x: -20, y: -85 },
  { x: 20, y: -85 },
  { x: -20, y: 85 },
  { x: 20, y: 85 },
  { x: -20, y: 285 },
  { x: 20, y: 285 },
  { x: -85, y: -20 },
  { x: -85, y: 20 },
  { x: 85, y: -20 },
  { x: 85, y: 20 },
  { x: -205, y: -20 },
  { x: -205, y: 20 },
  { x: 215, y: -20 },
  { x: 215, y: 20 },
];

export const CROSSWALK_POINTS: { x: number; y: number; axis: "ns" | "ew" }[] = [
  { x: 0, y: -285, axis: "ns" },
  { x: 0, y: 190, axis: "ns" },
  { x: -165, y: 0, axis: "ew" },
  { x: 175, y: 0, axis: "ew" },
  { x: 0, y: -85, axis: "ns" },
  { x: 0, y: 85, axis: "ns" },
  { x: 0, y: 340, axis: "ns" },
];

export const VEHICLES: VehicleSpec[] = [
  { id: "v1", x: -4, y: -115, axis: "ns", length: 10 },
  { id: "v2", x: 4, y: 105, axis: "ns", length: 12 },
  { id: "v3", x: -4, y: 325, axis: "ns", length: 10 },
  { id: "v4", x: -125, y: -4, axis: "ew", length: 12 },
  { id: "v5", x: 125, y: 4, axis: "ew", length: 10 },
  { id: "v6", x: -290, y: 4, axis: "ew", length: 12 },
  { id: "v7", x: 290, y: -4, axis: "ew", length: 11 },
];
