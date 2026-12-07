"use client";

import React, { useMemo } from "react";
import type { Building, CameraState, District, DistrictId, Point2D } from "@/types/city";
import { pointsToSvgPolygon, pointsToSvgPolyline, projectPoint } from "@/lib/projection";
import { DISTRICTS, ROAD_NETWORK, STREET_LIGHTS } from "@/data/districts";
import { BUILDINGS } from "@/data/buildings";
import {
  BOULEVARD_TREES,
  CROSSWALK_POINTS,
  URBAN_BLOCKS,
  VEHICLES,
} from "@/data/urbanContext";
import { BuildingMesh } from "./BuildingMesh";
import { UrbanContextMesh } from "./UrbanContextMesh";

interface CityWorldProps {
  camera: CameraState;
  constructionProgress: number;
  selectedDistrictId: DistrictId | null;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  isExploded: boolean;
  onSelectDistrict: (district: District) => void;
  onSelectBuilding: (building: Building) => void;
  onHoverBuilding: (buildingId: string | null) => void;
  onClearSelection: () => void;
}

const VIEWPORT_CENTER: Point2D = { x: 720, y: 500 };
const GRID_EXTENT = 540;
const GRID_STEP = 45;

export const CityWorld: React.FC<CityWorldProps> = ({
  camera,
  constructionProgress,
  selectedDistrictId,
  selectedBuildingId,
  hoveredBuildingId,
  isExploded,
  onSelectDistrict,
  onSelectBuilding,
  onHoverBuilding,
  onClearSelection,
}) => {
  // 1. Blueprint ground grid lines
  const gridLines = useMemo(() => {
    const lines: { id: string; p1: Point2D; p2: Point2D; major: boolean }[] = [];
    for (let v = -GRID_EXTENT; v <= GRID_EXTENT; v += GRID_STEP) {
      const major = v % 120 === 0;
      lines.push({
        id: `gx-${v}`,
        p1: projectPoint({ x: v, y: -GRID_EXTENT, z: 0 }, camera, VIEWPORT_CENTER),
        p2: projectPoint({ x: v, y: GRID_EXTENT, z: 0 }, camera, VIEWPORT_CENTER),
        major,
      });
      lines.push({
        id: `gy-${v}`,
        p1: projectPoint({ x: -GRID_EXTENT, y: v, z: 0 }, camera, VIEWPORT_CENTER),
        p2: projectPoint({ x: GRID_EXTENT, y: v, z: 0 }, camera, VIEWPORT_CENTER),
        major,
      });
    }
    return lines;
  }, [camera]);

  // 2. Unified depth-sort of all interactive buildings + urban context blocks
  const sortedStructures = useMemo(() => {
    const landmarkItems = BUILDINGS.map((b) => ({
      kind: "landmark" as const,
      id: b.id,
      building: b,
      depth: projectPoint({ x: b.x, y: b.y, z: 0 }, camera, VIEWPORT_CENTER).depth,
    }));
    const contextItems = URBAN_BLOCKS.map((u) => ({
      kind: "context" as const,
      id: u.id,
      block: u,
      depth: projectPoint({ x: u.x, y: u.y, z: 0 }, camera, VIEWPORT_CENTER).depth,
    }));
    return [...landmarkItems, ...contextItems].sort((a, b) => a.depth - b.depth);
  }, [camera]);

  // 3. Central Hub concentric rings
  const hubRings = useMemo(() => {
    return [24, 42, 60].map((radius) => {
      const pts: Point2D[] = [];
      const segments = 24;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        pts.push(
          projectPoint(
            { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, z: 0 },
            camera,
            VIEWPORT_CENTER
          )
        );
      }
      return { radius, poly: pointsToSvgPolygon(pts) };
    });
  }, [camera]);

  const hubCenter = projectPoint({ x: 0, y: 0, z: 0 }, camera, VIEWPORT_CENTER);
  const hubBeaconTop = projectPoint(
    { x: 0, y: 0, z: 48 * constructionProgress },
    camera,
    VIEWPORT_CENTER
  );

  return (
    <svg
      viewBox="0 0 1440 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="The Living Blueprint interactive architectural city masterplan"
      onClick={onClearSelection}
    >
      <defs>
        <radialGradient id="city-vignette" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#102B43" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#071426" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle central blueprint illumination */}
      <rect width="1440" height="1000" fill="url(#city-vignette)" />

      {/* Ground Coordinate Grid + Blueprint Registration Marks */}
      <g pointerEvents="none">
        {gridLines.map((line) => (
          <line
            key={line.id}
            x1={line.p1.x}
            y1={line.p1.y}
            x2={line.p2.x}
            y2={line.p2.y}
            stroke={line.major ? "#397F9F" : "#A9DFFF"}
            strokeOpacity={line.major ? 0.28 : 0.09}
            strokeWidth={line.major ? 0.95 : 0.5}
          />
        ))}
        {/* Outer Blueprint Perimeter Frame */}
        {(() => {
          const f0 = projectPoint({ x: -540, y: -540, z: 0 }, camera, VIEWPORT_CENTER);
          const f1 = projectPoint({ x: 540, y: -540, z: 0 }, camera, VIEWPORT_CENTER);
          const f2 = projectPoint({ x: 540, y: 540, z: 0 }, camera, VIEWPORT_CENTER);
          const f3 = projectPoint({ x: -540, y: 540, z: 0 }, camera, VIEWPORT_CENTER);
          return (
            <polygon
              points={pointsToSvgPolygon([f0, f1, f2, f3])}
              fill="none"
              stroke="#397F9F"
              strokeOpacity={0.5}
              strokeWidth={1.3}
            />
          );
        })()}
        {/* Coordinate Axis Labels (A-G / 01-07) */}
        {[-360, -240, -120, 0, 120, 240, 360].map((pos, idx) => {
          const topLbl = projectPoint({ x: pos, y: -414, z: 0 }, camera, VIEWPORT_CENTER);
          const leftLbl = projectPoint({ x: -418, y: pos, z: 0 }, camera, VIEWPORT_CENTER);
          return (
            <g key={`axis-${pos}`}>
              <text
                x={topLbl.x}
                y={topLbl.y}
                textAnchor="middle"
                fill="#A9DFFF"
                fillOpacity={0.45}
                fontSize="8.5"
                fontFamily="var(--font-mono), monospace"
              >
                {String.fromCharCode(65 + idx)}
              </text>
              <text
                x={leftLbl.x}
                y={leftLbl.y + 3}
                textAnchor="middle"
                fill="#A9DFFF"
                fillOpacity={0.45}
                fontSize="8.5"
                fontFamily="var(--font-mono), monospace"
              >
                0{idx + 1}
              </text>
            </g>
          );
        })}
      </g>

      {/* Urban Block Sidewalk Curbs (4 Inner Quadrants) */}
      <g pointerEvents="none">
        {[
          { x0: -112, y0: -112, x1: -18, y1: -18 },
          { x0: 18, y0: -112, x1: 122, y1: -18 },
          { x0: -112, y0: 18, x1: -18, y1: 112 },
          { x0: 18, y0: 18, x1: 122, y1: 112 },
        ].map((q, idx) => {
          const c = 6; // chamfer corner
          const pts = [
            { x: q.x0 + c, y: q.y0 },
            { x: q.x1 - c, y: q.y0 },
            { x: q.x1, y: q.y0 + c },
            { x: q.x1, y: q.y1 - c },
            { x: q.x1 - c, y: q.y1 },
            { x: q.x0 + c, y: q.y1 },
            { x: q.x0, y: q.y1 - c },
            { x: q.x0, y: q.y0 + c },
          ].map((pt) => projectPoint({ ...pt, z: 0 }, camera, VIEWPORT_CENTER));
          return (
            <polygon
              key={`quad-curb-${idx}`}
              points={pointsToSvgPolygon(pts)}
              fill="#0A1B2E"
              fillOpacity={0.35}
              stroke="#397F9F"
              strokeOpacity={0.45}
              strokeWidth={0.9}
            />
          );
        })}
        {/* North Transit Rail Tracks along Hangar Row */}
        {[-298, -292].map((ry) => {
          const p0 = projectPoint({ x: -345, y: ry, z: 0 }, camera, VIEWPORT_CENTER);
          const p1 = projectPoint({ x: 345, y: ry, z: 0 }, camera, VIEWPORT_CENTER);
          return (
            <line
              key={`rail-${ry}`}
              x1={p0.x}
              y1={p0.y}
              x2={p1.x}
              y2={p1.y}
              stroke="#A9DFFF"
              strokeOpacity={0.35}
              strokeWidth={0.8}
              strokeDasharray="8 3"
            />
          );
        })}
      </g>

      {/* District Zone Boundaries (Clickable) */}
      <g>
        {DISTRICTS.map((district) => {
          const hw = district.zoneWidth / 2;
          const hd = district.zoneDepth / 2;
          const c0 = projectPoint(
            { x: district.x - hw, y: district.y - hd, z: 0 },
            camera,
            VIEWPORT_CENTER
          );
          const c1 = projectPoint(
            { x: district.x + hw, y: district.y - hd, z: 0 },
            camera,
            VIEWPORT_CENTER
          );
          const c2 = projectPoint(
            { x: district.x + hw, y: district.y + hd, z: 0 },
            camera,
            VIEWPORT_CENTER
          );
          const c3 = projectPoint(
            { x: district.x - hw, y: district.y + hd, z: 0 },
            camera,
            VIEWPORT_CENTER
          );

          const isSelected = selectedDistrictId === district.id;
          const isDimmed = selectedDistrictId !== null && !isSelected;

          return (
            <g
              key={district.id}
              role="button"
              tabIndex={0}
              aria-label={`Enter ${district.code} ${district.name}`}
              className="cursor-pointer focus:outline-none"
              style={{ opacity: isDimmed ? 0.3 : 1, transition: "opacity 240ms ease" }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDistrict(district);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectDistrict(district);
                }
              }}
            >
              <polygon
                points={pointsToSvgPolygon([c0, c1, c2, c3])}
                fill={isSelected ? "#FFAB69" : "#102B43"}
                fillOpacity={isSelected ? 0.14 : 0.22}
                stroke={isSelected ? "#FFAB69" : "#397F9F"}
                strokeWidth={isSelected ? 1.8 : 1}
                strokeDasharray={isSelected ? undefined : "5 4"}
              />
            </g>
          );
        })}
      </g>

      {/* Roads, Flux-Tube Conduits & Elevated Bridges */}
      <g pointerEvents="none">
        {ROAD_NETWORK.map((road) => {
          const z = (road.z ?? 0) * constructionProgress;
          const projected = road.points.map((pt) =>
            projectPoint({ x: pt.x, y: pt.y, z }, camera, VIEWPORT_CENTER)
          );
          const pathD = pointsToSvgPolyline(projected);
          // Progressive draw-in during Stage 2 (0.04 -> 0.55 maps to 0.25 -> 1.0)
          const drawProgress = Math.min(1, Math.max(0.25, constructionProgress * 1.4));
          const isActiveDistrictConnector =
            selectedDistrictId !== null &&
            ((selectedDistrictId === "education" && road.id === "conn-edu") ||
              (selectedDistrictId === "experience" && road.id === "conn-exp") ||
              (selectedDistrictId === "skills" && road.id === "conn-skills") ||
              (selectedDistrictId === "resume" && road.id === "conn-resume") ||
              ((selectedDistrictId === "intro" ||
                selectedDistrictId === "projects" ||
                selectedDistrictId === "social") &&
                road.id === "arterial-ns-1"));

          if (road.kind === "conduit") {
            return (
              <g key={road.id}>
                {/* Outer Flux-Tube Casing */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#102B43"
                  strokeWidth={8}
                  strokeLinejoin="round"
                  strokeOpacity={0.92}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - drawProgress}
                />
                {/* Dual Pipe Rails */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#397F9F"
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                  strokeOpacity={0.9}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - drawProgress}
                />
                {/* Pipe Flange Rings */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#A9DFFF"
                  strokeWidth={4.6}
                  strokeDasharray="1.5 14"
                  strokeOpacity={0.55}
                />
                {/* Inner Energy Flow */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#E5F4FF"
                  strokeWidth={0.9}
                  strokeDasharray="6 10"
                  strokeOpacity={0.8}
                  className="animate-conduit-flow"
                />
              </g>
            );
          }

          if (road.kind === "bridge") {
            const pStart0 = projectPoint({ ...road.points[0], z: 0 }, camera, VIEWPORT_CENTER);
            const pStart1 = projectPoint({ ...road.points[0], z }, camera, VIEWPORT_CENTER);
            const pEnd0 = projectPoint({ ...road.points[road.points.length - 1], z: 0 }, camera, VIEWPORT_CENTER);
            const pEnd1 = projectPoint({ ...road.points[road.points.length - 1], z }, camera, VIEWPORT_CENTER);
            return (
              <g key={road.id}>
                {camera.tilt > 2 && (
                  <>
                    <line x1={pStart0.x} y1={pStart0.y} x2={pStart1.x} y2={pStart1.y} stroke="#397F9F" strokeWidth={1} strokeOpacity={0.7} />
                    <line x1={pEnd0.x} y1={pEnd0.y} x2={pEnd1.x} y2={pEnd1.y} stroke="#397F9F" strokeWidth={1} strokeOpacity={0.7} />
                  </>
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#FFAB69"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                  strokeOpacity={0.2 + 0.65 * constructionProgress}
                />
              </g>
            );
          }

          return (
            <g key={road.id}>
              {/* Outer roadbed curb */}
              {road.kind === "main" && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#102B43"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={0.75}
                />
              )}
              <path
                d={pathD}
                fill="none"
                stroke={isActiveDistrictConnector ? "#FFAB69" : road.kind === "main" ? "#397F9F" : "#A9DFFF"}
                strokeWidth={isActiveDistrictConnector ? 3.2 : road.kind === "main" ? 2.6 : 1.1}
                strokeOpacity={isActiveDistrictConnector ? 0.92 : road.kind === "main" ? 0.85 : 0.35}
                pathLength={road.kind === "main" ? 1 : undefined}
                strokeDasharray={
                  road.kind === "secondary"
                    ? "4 3"
                    : road.kind === "main"
                      ? "1"
                      : undefined
                }
                strokeDashoffset={road.kind === "main" ? 1 - drawProgress : undefined}
              />
              {road.kind === "main" && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#E5F4FF"
                  strokeWidth={0.75}
                  strokeDasharray="5 7"
                  strokeOpacity={0.45}
                />
              )}
              {isActiveDistrictConnector && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#E5F4FF"
                  strokeWidth={1.4}
                  strokeDasharray="6 18"
                  strokeOpacity={0.85}
                  className="animate-conduit-flow"
                />
              )}
            </g>
          );
        })}
      </g>

      {/* Crosswalks at Main Intersections */}
      <g pointerEvents="none">
        {CROSSWALK_POINTS.map((cw, idx) => {
          const stripes = [-6, -2, 2, 6];
          return stripes.map((offset, sIdx) => {
            const p1 =
              cw.axis === "ns"
                ? projectPoint({ x: cw.x + offset, y: cw.y - 4, z: 0 }, camera, VIEWPORT_CENTER)
                : projectPoint({ x: cw.x - 4, y: cw.y + offset, z: 0 }, camera, VIEWPORT_CENTER);
            const p2 =
              cw.axis === "ns"
                ? projectPoint({ x: cw.x + offset, y: cw.y + 4, z: 0 }, camera, VIEWPORT_CENTER)
                : projectPoint({ x: cw.x + 4, y: cw.y + offset, z: 0 }, camera, VIEWPORT_CENTER);
            return (
              <line
                key={`cw-${idx}-${sIdx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#E5F4FF"
                strokeOpacity={0.38}
                strokeWidth={1}
              />
            );
          });
        })}
      </g>

      {/* 3D Extruded Wireframe Transit Vehicles on Avenues */}
      <g pointerEvents="none">
        {VEHICLES.map((v) => {
          const hw = v.axis === "ew" ? v.length / 2 : 2.6;
          const hd = v.axis === "ns" ? v.length / 2 : 2.6;
          const zTop = 4.5 * constructionProgress;
          const b0 = projectPoint({ x: v.x - hw, y: v.y - hd, z: 0 }, camera, VIEWPORT_CENTER);
          const b1 = projectPoint({ x: v.x + hw, y: v.y - hd, z: 0 }, camera, VIEWPORT_CENTER);
          const b2 = projectPoint({ x: v.x + hw, y: v.y + hd, z: 0 }, camera, VIEWPORT_CENTER);
          const b3 = projectPoint({ x: v.x - hw, y: v.y + hd, z: 0 }, camera, VIEWPORT_CENTER);
          const t0 = projectPoint({ x: v.x - hw, y: v.y - hd, z: zTop }, camera, VIEWPORT_CENTER);
          const t1 = projectPoint({ x: v.x + hw, y: v.y - hd, z: zTop }, camera, VIEWPORT_CENTER);
          const t2 = projectPoint({ x: v.x + hw, y: v.y + hd, z: zTop }, camera, VIEWPORT_CENTER);
          const t3 = projectPoint({ x: v.x - hw, y: v.y + hd, z: zTop }, camera, VIEWPORT_CENTER);
          return (
            <g key={v.id}>
              {camera.tilt > 2 && (
                <>
                  <polygon points={pointsToSvgPolygon([b1, b2, t2, t1])} fill="#102B43" fillOpacity={0.75} stroke="#A9DFFF" strokeOpacity={0.65} strokeWidth={0.65} />
                  <polygon points={pointsToSvgPolygon([b2, b3, t3, t2])} fill="#102B43" fillOpacity={0.75} stroke="#A9DFFF" strokeOpacity={0.65} strokeWidth={0.65} />
                  <polygon points={pointsToSvgPolygon([b3, b0, t0, t3])} fill="#102B43" fillOpacity={0.5} stroke="#A9DFFF" strokeOpacity={0.4} strokeWidth={0.55} />
                </>
              )}
              <polygon
                points={pointsToSvgPolygon([t0, t1, t2, t3])}
                fill="#102B43"
                fillOpacity={0.92}
                stroke="#FFAB69"
                strokeOpacity={0.75}
                strokeWidth={0.75}
              />
            </g>
          );
        })}
      </g>

      {/* Multi-Ring Wireframe Boulevard Trees */}
      <g pointerEvents="none">
        {BOULEVARD_TREES.map((tr, idx) => {
          const base = projectPoint({ x: tr.x, y: tr.y, z: 0 }, camera, VIEWPORT_CENTER);
          const mid = projectPoint(
            { x: tr.x, y: tr.y, z: 7 * constructionProgress },
            camera,
            VIEWPORT_CENTER
          );
          const crown = projectPoint(
            { x: tr.x, y: tr.y, z: 12 * constructionProgress },
            camera,
            VIEWPORT_CENTER
          );
          return (
            <g key={`tree-${idx}`}>
              {camera.tilt > 2 && (
                <line
                  x1={base.x}
                  y1={base.y}
                  x2={crown.x}
                  y2={crown.y}
                  stroke="#397F9F"
                  strokeWidth={0.85}
                />
              )}
              <circle
                cx={mid.x}
                cy={mid.y}
                r={camera.tilt > 2 ? 4 : 3.2}
                fill="#102B43"
                fillOpacity={0.55}
                stroke="#397F9F"
                strokeOpacity={0.7}
                strokeWidth={0.7}
              />
              {camera.tilt > 2 && (
                <circle
                  cx={crown.x}
                  cy={crown.y}
                  r={2.5}
                  fill="#071426"
                  fillOpacity={0.65}
                  stroke="#A9DFFF"
                  strokeOpacity={0.6}
                  strokeWidth={0.65}
                />
              )}
            </g>
          );
        })}
      </g>

      {/* Architectural Compass Rose (NW Corner) */}
      <g pointerEvents="none">
        {(() => {
          const c = projectPoint({ x: -375, y: -365, z: 0 }, camera, VIEWPORT_CENTER);
          const n = projectPoint({ x: -375, y: -385, z: 0 }, camera, VIEWPORT_CENTER);
          const s = projectPoint({ x: -375, y: -345, z: 0 }, camera, VIEWPORT_CENTER);
          const e = projectPoint({ x: -355, y: -365, z: 0 }, camera, VIEWPORT_CENTER);
          const w = projectPoint({ x: -395, y: -365, z: 0 }, camera, VIEWPORT_CENTER);
          return (
            <g>
              <circle cx={c.x} cy={c.y} r={14} fill="none" stroke="#397F9F" strokeOpacity={0.5} strokeWidth={0.8} />
              <line x1={n.x} y1={n.y} x2={s.x} y2={s.y} stroke="#A9DFFF" strokeOpacity={0.6} strokeWidth={0.9} />
              <line x1={w.x} y1={w.y} x2={e.x} y2={e.y} stroke="#397F9F" strokeOpacity={0.5} strokeWidth={0.8} />
              <text x={n.x} y={n.y - 4} textAnchor="middle" fill="#FFAB69" fontSize="8" fontFamily="var(--font-mono), monospace">N</text>
            </g>
          );
        })()}
      </g>

      {/* Streetlights along Main Avenues */}
      <g pointerEvents="none">
        {STREET_LIGHTS.map((pt, idx) => {
          const base = projectPoint({ x: pt.x, y: pt.y, z: 0 }, camera, VIEWPORT_CENTER);
          const top = projectPoint(
            { x: pt.x, y: pt.y, z: 16 * constructionProgress },
            camera,
            VIEWPORT_CENTER
          );
          return (
            <g key={`lamp-${idx}`}>
              {camera.tilt > 2 && (
                <line
                  x1={base.x}
                  y1={base.y}
                  x2={top.x}
                  y2={top.y}
                  stroke="#A9DFFF"
                  strokeOpacity={0.55}
                  strokeWidth={0.8}
                />
              )}
              <circle
                cx={top.x}
                cy={top.y}
                r={camera.tilt > 2 ? 1.8 : 1.3}
                fill="#FFAB69"
                fillOpacity={0.9}
              />
            </g>
          );
        })}
      </g>

      {/* Central Infrastructure Hub */}
      <g pointerEvents="none">
        {hubRings.map((ring) => (
          <polygon
            key={ring.radius}
            points={ring.poly}
            fill="none"
            stroke="#A9DFFF"
            strokeOpacity={0.4}
            strokeWidth={0.9}
          />
        ))}
        {camera.tilt > 2 && (
          <line
            x1={hubCenter.x}
            y1={hubCenter.y}
            x2={hubBeaconTop.x}
            y2={hubBeaconTop.y}
            stroke="#FFAB69"
            strokeWidth={1.4}
            strokeOpacity={0.8}
          />
        )}
        <circle cx={hubCenter.x} cy={hubCenter.y} r={3.5} fill="#FFAB69" />
      </g>

      {/* Unified Depth-Sorted City Skyline (Context Blocks + Interactive Landmarks) */}
      <g>
        {sortedStructures.map((item) => {
          if (item.kind === "context") {
            return (
              <UrbanContextMesh
                key={item.id}
                block={item.block}
                camera={camera}
                viewportCenter={VIEWPORT_CENTER}
                constructionProgress={constructionProgress}
                dimmed={selectedDistrictId !== null || selectedBuildingId !== null}
              />
            );
          }

          const building = item.building;
          const isSelected = selectedBuildingId === building.id;
          const isDimmed =
            (selectedDistrictId !== null && building.districtId !== selectedDistrictId) ||
            (selectedBuildingId !== null && !isSelected);

          return (
            <BuildingMesh
              key={building.id}
              building={building}
              camera={camera}
              viewportCenter={VIEWPORT_CENTER}
              constructionProgress={constructionProgress}
              isSelected={isSelected}
              isHovered={hoveredBuildingId === building.id}
              isDimmed={isDimmed}
              isExploded={isSelected && isExploded}
              onSelect={onSelectBuilding}
              onHover={onHoverBuilding}
            />
          );
        })}
      </g>

      {/* Technical District Callouts with Leader Lines */}
      <g>
        {DISTRICTS.map((district) => {
          const anchor = projectPoint(
            { x: district.x, y: district.y, z: 0 },
            camera,
            VIEWPORT_CENTER
          );
          const labelPt = projectPoint(
            {
              x: district.x + district.calloutOffset.x * 0.55,
              y: district.y + district.calloutOffset.y * 0.55,
              z: 18 * constructionProgress,
            },
            camera,
            VIEWPORT_CENTER
          );
          const isSelected = selectedDistrictId === district.id;
          const isDimmed = selectedDistrictId !== null && !isSelected;

          return (
            <g
              key={`callout-${district.id}`}
              className="cursor-pointer"
              style={{ opacity: isDimmed ? 0.25 : 1, transition: "opacity 240ms ease" }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDistrict(district);
              }}
            >
              <line
                x1={anchor.x}
                y1={anchor.y}
                x2={labelPt.x}
                y2={labelPt.y}
                stroke={isSelected ? "#FFAB69" : "#A9DFFF"}
                strokeOpacity={0.65}
                strokeWidth={0.9}
              />
              <circle
                cx={anchor.x}
                cy={anchor.y}
                r={2.5}
                fill={isSelected ? "#FFAB69" : "#A9DFFF"}
              />
              <rect
                x={labelPt.x - 54}
                y={labelPt.y - 11}
                width={108}
                height={22}
                rx={2}
                fill="#071426"
                fillOpacity={0.9}
                stroke={isSelected ? "#FFAB69" : "#397F9F"}
                strokeWidth={isSelected ? 1.3 : 0.9}
              />
              <text
                x={labelPt.x}
                y={labelPt.y + 3.5}
                textAnchor="middle"
                fill={isSelected ? "#FFAB69" : "#E5F4FF"}
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-mono), monospace"
                letterSpacing="0.06em"
              >
                {district.code} · {district.shortName}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};
