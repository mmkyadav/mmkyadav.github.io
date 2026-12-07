export type CityView =
  | "masterplan"
  | "construction"
  | "isometric"
  | "district"
  | "building";

export type DistrictId =
  | "intro"
  | "education"
  | "projects"
  | "experience"
  | "skills"
  | "resume"
  | "social";

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface CameraState {
  /** Tilt angle in degrees: 0 = pure top-down blueprint, ~56 = isometric */
  tilt: number;
  /** Yaw rotation in degrees: 0 = aligned north-up, -42 = isometric diamond */
  yaw: number;
  /** Zoom scale factor */
  zoom: number;
  /** Pan offset in logical city units */
  panX: number;
  panY: number;
}

export interface BuildingLayer {
  id: string;
  label: string;
  role: string;
  details: string[];
  /** Relative height proportion (0..1) of the building */
  heightRatio: number;
}

export type BuildingArchetype =
  | "spire"
  | "campus"
  | "tower"
  | "datacenter"
  | "pavilion"
  | "comms"
  | "modular"
  | "archive";

export interface Building {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  districtId: DistrictId;
  /** Center position on the [-500, 500] logical city plane */
  x: number;
  y: number;
  /** Footprint dimensions in logical units */
  width: number;
  depth: number;
  /** Extruded height in logical units */
  height: number;
  archetype: BuildingArchetype;
  isLandmark?: boolean;
  summary: string;
  techStack?: string[];
  highlights?: string[];
  links?: { label: string; href: string }[];
  /** Architectural exploded-view layers for major buildings */
  layers?: BuildingLayer[];
}

export interface District {
  id: DistrictId;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** Center of the district on the [-500, 500] plane */
  x: number;
  y: number;
  /** Bounding zone width & depth on the masterplan */
  zoneWidth: number;
  zoneDepth: number;
  /** Callout anchor offset */
  calloutOffset: Point2D;
}

export interface RoadSegment {
  id: string;
  kind: "main" | "secondary" | "bridge" | "conduit";
  points: Point2D[];
  /** Elevation z (0 for ground roads, >0 for elevated bridges) */
  z?: number;
}
