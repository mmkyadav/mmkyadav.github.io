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
  /** "ns" = aligned North-South, "ew" = aligned East-West */
  axis: "ns" | "ew";
  length: number;
}

export const URBAN_BLOCKS: UrbanBlock[] = [
  // === INNER NW QUADRANT (around Hub & South of Projects) ===
  { id: "ub-nw-1", x: -45, y: -42, w: 30, d: 28, h: 68, kind: "podium-tower", helipad: true },
  { id: "ub-nw-2", x: -88, y: -42, w: 32, d: 26, h: 46, kind: "courtyard" },
  { id: "ub-nw-3", x: -45, y: -86, w: 28, d: 30, h: 54, kind: "stepped" },
  { id: "ub-nw-4", x: -88, y: -86, w: 32, d: 28, h: 40, kind: "midrise" },
  { id: "ub-nw-5", x: -165, y: -42, w: 34, d: 28, h: 58, kind: "twin" },
  { id: "ub-nw-6", x: -165, y: -82, w: 30, d: 24, h: 36, kind: "midrise" },

  // === INNER NE QUADRANT (between Hub, Projects & Skills) ===
  { id: "ub-ne-1", x: 48, y: -42, w: 32, d: 28, h: 74, kind: "podium-tower" },
  { id: "ub-ne-2", x: 96, y: -42, w: 34, d: 28, h: 52, kind: "twin" },
  { id: "ub-ne-3", x: 50, y: -88, w: 30, d: 28, h: 44, kind: "courtyard" },
  { id: "ub-ne-4", x: 98, y: -88, w: 28, d: 28, h: 60, kind: "stepped" },
  { id: "ub-ne-5", x: 168, y: -42, w: 30, d: 26, h: 42, kind: "midrise" },

  // === INNER SW QUADRANT (between Hub, Experience & Intro) ===
  { id: "ub-sw-1", x: -45, y: 42, w: 30, d: 28, h: 64, kind: "podium-tower" },
  { id: "ub-sw-2", x: -88, y: 42, w: 32, d: 28, h: 42, kind: "midrise" },
  { id: "ub-sw-3", x: -48, y: 86, w: 28, d: 26, h: 38, kind: "stepped" },
  { id: "ub-sw-4", x: -90, y: 86, w: 30, d: 26, h: 48, kind: "courtyard" },
  { id: "ub-sw-5", x: -165, y: 42, w: 34, d: 28, h: 52, kind: "hangar" },
  { id: "ub-sw-6", x: -165, y: 86, w: 30, d: 26, h: 36, kind: "midrise" },

  // === INNER SE QUADRANT (between Hub, Resume & Intro) ===
  { id: "ub-se-1", x: 48, y: 42, w: 32, d: 28, h: 70, kind: "podium-tower", helipad: true },
  { id: "ub-se-2", x: 96, y: 42, w: 32, d: 28, h: 44, kind: "courtyard" },
  { id: "ub-se-3", x: 50, y: 86, w: 30, d: 26, h: 50, kind: "twin" },
  { id: "ub-se-4", x: 98, y: 86, w: 28, d: 26, h: 36, kind: "midrise" },
  { id: "ub-se-5", x: 168, y: 42, w: 34, d: 28, h: 48, kind: "hangar" },
  { id: "ub-se-6", x: 168, y: 88, w: 28, d: 26, h: 40, kind: "stepped" },

  // === OUTER NORTH SKYLINE & TRANSIT HANGARS ===
  { id: "ub-n-1", x: -315, y: -275, w: 48, d: 34, h: 42, kind: "hangar" },
  { id: "ub-n-2", x: -245, y: -275, w: 48, d: 34, h: 44, kind: "hangar" },
  { id: "ub-n-3", x: -175, y: -275, w: 36, d: 32, h: 66, kind: "podium-tower" },
  { id: "ub-n-4", x: 175, y: -275, w: 38, d: 32, h: 72, kind: "twin" },
  { id: "ub-n-5", x: 245, y: -275, w: 44, d: 34, h: 46, kind: "hangar" },
  { id: "ub-n-6", x: 315, y: -275, w: 36, d: 32, h: 58, kind: "stepped" },

  // === OUTER WEST & EAST PERIMETER ===
  { id: "ub-w-1", x: -328, y: -42, w: 30, d: 34, h: 54, kind: "midrise" },
  { id: "ub-w-2", x: -328, y: 42, w: 30, d: 34, h: 62, kind: "podium-tower" },
  { id: "ub-w-3", x: -328, y: 215, w: 34, d: 30, h: 40, kind: "courtyard" },
  { id: "ub-e-1", x: 332, y: -185, w: 28, d: 32, h: 48, kind: "midrise" },
  { id: "ub-e-2", x: 332, y: 42, w: 28, d: 34, h: 58, kind: "stepped" },
  { id: "ub-e-3", x: 332, y: 145, w: 28, d: 36, h: 46, kind: "midrise" },
  { id: "ub-e-4", x: 315, y: 215, w: 40, d: 30, h: 38, kind: "hangar" },

  // === SOUTH PLAZA FLANKS (around Intro & Social) ===
  { id: "ub-s-1", x: -115, y: 205, w: 34, d: 28, h: 44, kind: "midrise" },
  { id: "ub-s-2", x: -55, y: 215, w: 32, d: 26, h: 36, kind: "courtyard" },
  { id: "ub-s-3", x: 55, y: 215, w: 32, d: 26, h: 38, kind: "midrise" },
  { id: "ub-s-4", x: 115, y: 205, w: 34, d: 28, h: 50, kind: "stepped" },
  { id: "ub-s-5", x: -245, y: 230, w: 46, d: 30, h: 34, kind: "hangar" },
  { id: "ub-s-6", x: 235, y: 230, w: 44, d: 30, h: 40, kind: "podium-tower" },
];

export const BOULEVARD_TREES: Point2D[] = [
  { x: -18, y: -125 },
  { x: 18, y: -125 },
  { x: -18, y: -65 },
  { x: 18, y: -65 },
  { x: -18, y: 68 },
  { x: 18, y: 68 },
  { x: -18, y: 205 },
  { x: 18, y: 205 },
  { x: -65, y: -18 },
  { x: -65, y: 18 },
  { x: 65, y: -18 },
  { x: 65, y: 18 },
  { x: -145, y: -18 },
  { x: -145, y: 18 },
  { x: 155, y: -18 },
  { x: 155, y: 18 },
];

export const CROSSWALK_POINTS: { x: number; y: number; axis: "ns" | "ew" }[] = [
  { x: 0, y: -215, axis: "ns" },
  { x: 0, y: 145, axis: "ns" },
  { x: -120, y: 0, axis: "ew" },
  { x: 130, y: 0, axis: "ew" },
  { x: 0, y: -64, axis: "ns" },
  { x: 0, y: 64, axis: "ns" },
];

export const VEHICLES: VehicleSpec[] = [
  { id: "v1", x: -4, y: -82, axis: "ns", length: 10 },
  { id: "v2", x: 4, y: 78, axis: "ns", length: 12 },
  { id: "v3", x: -4, y: 248, axis: "ns", length: 10 },
  { id: "v4", x: -95, y: -4, axis: "ew", length: 12 },
  { id: "v5", x: 92, y: 4, axis: "ew", length: 10 },
  { id: "v6", x: -210, y: 4, axis: "ew", length: 12 },
  { id: "v7", x: 210, y: -4, axis: "ew", length: 11 },
];
