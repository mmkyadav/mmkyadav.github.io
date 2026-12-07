"use client";

import React from "react";
import type { Building, CameraState, Point2D } from "@/types/city";
import { pointsToSvgPolygon, projectPoint } from "@/lib/projection";

interface BuildingMeshProps {
  building: Building;
  camera: CameraState;
  viewportCenter: Point2D;
  /** 0 = flat blueprint footprint, 1 = full extruded height */
  constructionProgress: number;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  isExploded: boolean;
  onSelect: (building: Building) => void;
  onHover: (buildingId: string | null) => void;
}

interface BoxSpec {
  cx: number;
  cy: number;
  z0: number;
  z1: number;
  w: number;
  d: number;
}

function interpolate3D(
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  t: number
) {
  return {
    x: x0 + (x1 - x0) * t,
    y: y0 + (y1 - y0) * t,
    z: z0 + (z1 - z0) * t,
  };
}

function renderWireframeBox(
  box: BoxSpec,
  camera: CameraState,
  viewportCenter: Point2D,
  strokeColor: string,
  fillColor: string,
  isFlat: boolean,
  keyPrefix: string,
  options?: {
    showRoofDetail?: boolean;
    floorCount?: number;
    windowsPerFloor?: number;
    hasEntrance?: boolean;
    hasBracing?: boolean;
    hasPenthouse?: boolean;
  }
) {
  const hw = box.w / 2;
  const hd = box.d / 2;
  const showRoofDetail = options?.showRoofDetail ?? true;
  const floorCount = options?.floorCount ?? 0;
  const windowsPerFloor = options?.windowsPerFloor ?? 3;
  const hasEntrance = options?.hasEntrance ?? false;
  const hasBracing = options?.hasBracing ?? false;
  const hasPenthouse = options?.hasPenthouse ?? false;

  // Bottom 4 corners (NW, NE, SE, SW)
  const c0 = { x: box.cx - hw, y: box.cy - hd };
  const c1 = { x: box.cx + hw, y: box.cy - hd };
  const c2 = { x: box.cx + hw, y: box.cy + hd };
  const c3 = { x: box.cx - hw, y: box.cy + hd };

  const b0 = projectPoint({ ...c0, z: box.z0 }, camera, viewportCenter);
  const b1 = projectPoint({ ...c1, z: box.z0 }, camera, viewportCenter);
  const b2 = projectPoint({ ...c2, z: box.z0 }, camera, viewportCenter);
  const b3 = projectPoint({ ...c3, z: box.z0 }, camera, viewportCenter);

  if (isFlat || box.z1 - box.z0 < 1.5) {
    const inner0 = projectPoint({ x: box.cx - hw * 0.72, y: box.cy - hd * 0.72, z: 0 }, camera, viewportCenter);
    const inner1 = projectPoint({ x: box.cx + hw * 0.72, y: box.cy - hd * 0.72, z: 0 }, camera, viewportCenter);
    const inner2 = projectPoint({ x: box.cx + hw * 0.72, y: box.cy + hd * 0.72, z: 0 }, camera, viewportCenter);
    const inner3 = projectPoint({ x: box.cx - hw * 0.72, y: box.cy + hd * 0.72, z: 0 }, camera, viewportCenter);
    return (
      <g key={keyPrefix}>
        <polygon
          points={pointsToSvgPolygon([b0, b1, b2, b3])}
          fill={fillColor}
          fillOpacity={0.75}
          stroke={strokeColor}
          strokeWidth={1.15}
        />
        <polygon
          points={pointsToSvgPolygon([inner0, inner1, inner2, inner3])}
          fill="none"
          stroke={strokeColor}
          strokeOpacity={0.35}
          strokeWidth={0.7}
        />
        <line x1={b0.x} y1={b0.y} x2={b2.x} y2={b2.y} stroke={strokeColor} strokeOpacity={0.2} strokeWidth={0.6} />
        <line x1={b1.x} y1={b1.y} x2={b3.x} y2={b3.y} stroke={strokeColor} strokeOpacity={0.2} strokeWidth={0.6} />
      </g>
    );
  }

  // Top 4 corners
  const t0 = projectPoint({ ...c0, z: box.z1 }, camera, viewportCenter);
  const t1 = projectPoint({ ...c1, z: box.z1 }, camera, viewportCenter);
  const t2 = projectPoint({ ...c2, z: box.z1 }, camera, viewportCenter);
  const t3 = projectPoint({ ...c3, z: box.z1 }, camera, viewportCenter);

  const faces = [
    { id: "n", a: c0, b: c1, pts: [b0, b1, t1, t0], depth: (b0.depth + b1.depth + t1.depth + t0.depth) / 4 },
    { id: "e", a: c1, b: c2, pts: [b1, b2, t2, t1], depth: (b1.depth + b2.depth + t2.depth + t1.depth) / 4 },
    { id: "s", a: c2, b: c3, pts: [b2, b3, t3, t2], depth: (b2.depth + b3.depth + t3.depth + t2.depth) / 4 },
    { id: "w", a: c3, b: c0, pts: [b3, b0, t0, t3], depth: (b3.depth + b0.depth + t0.depth + t3.depth) / 4 },
  ].sort((a, b) => a.depth - b.depth);

  // Horizontal floor ribs
  const ribs: React.ReactNode[] = [];
  if (floorCount > 1) {
    for (let i = 1; i < floorCount; i++) {
      const zr = box.z0 + ((box.z1 - box.z0) * i) / floorCount;
      const r0 = projectPoint({ ...c0, z: zr }, camera, viewportCenter);
      const r1 = projectPoint({ ...c1, z: zr }, camera, viewportCenter);
      const r2 = projectPoint({ ...c2, z: zr }, camera, viewportCenter);
      const r3 = projectPoint({ ...c3, z: zr }, camera, viewportCenter);
      ribs.push(
        <polygon
          key={`${keyPrefix}-rib-${i}`}
          points={pointsToSvgPolygon([r0, r1, r2, r3])}
          fill="none"
          stroke={strokeColor}
          strokeOpacity={0.25}
          strokeWidth={0.55}
        />
      );
    }
  }

  // Facade windows, vertical mullions, diagonal bracing & entrance on the two front-most faces
  const facadeDetails: React.ReactNode[] = [];
  const frontFaces = faces.slice(2);
  const boxHeight = box.z1 - box.z0;
  const rows = Math.min(8, Math.max(1, floorCount));

  frontFaces.forEach((face, fIdx) => {
    // Vertical structural mullions
    for (let m = 1; m < windowsPerFloor; m++) {
      const u = m / windowsPerFloor;
      const mBot = projectPoint(interpolate3D(face.a.x, face.a.y, box.z0, face.b.x, face.b.y, box.z0, u), camera, viewportCenter);
      const mTop = projectPoint(interpolate3D(face.a.x, face.a.y, box.z1, face.b.x, face.b.y, box.z1, u), camera, viewportCenter);
      facadeDetails.push(
        <line
          key={`${keyPrefix}-mul-${face.id}-${m}`}
          x1={mBot.x}
          y1={mBot.y}
          x2={mTop.x}
          y2={mTop.y}
          stroke={strokeColor}
          strokeOpacity={0.28}
          strokeWidth={0.55}
        />
      );
    }

    // Optional architectural X-bracing
    if (hasBracing && boxHeight > 22) {
      const xBL = projectPoint({ ...face.a, z: box.z0 }, camera, viewportCenter);
      const xBR = projectPoint({ ...face.b, z: box.z0 }, camera, viewportCenter);
      const xTR = projectPoint({ ...face.b, z: box.z1 }, camera, viewportCenter);
      const xTL = projectPoint({ ...face.a, z: box.z1 }, camera, viewportCenter);
      facadeDetails.push(
        <g key={`${keyPrefix}-brace-${face.id}`}>
          <line x1={xBL.x} y1={xBL.y} x2={xTR.x} y2={xTR.y} stroke={strokeColor} strokeOpacity={0.26} strokeWidth={0.65} />
          <line x1={xBR.x} y1={xBR.y} x2={xTL.x} y2={xTL.y} stroke={strokeColor} strokeOpacity={0.26} strokeWidth={0.65} />
        </g>
      );
    }

    for (let r = 0; r < rows; r++) {
      const zBot = box.z0 + (boxHeight * (r + 0.25)) / rows;
      const zTop = box.z0 + (boxHeight * (r + 0.72)) / rows;
      if (zTop - zBot < 2) continue;

      for (let col = 0; col < windowsPerFloor; col++) {
        // Leave center ground-floor slot for entrance
        if (hasEntrance && fIdx === 1 && r === 0 && col === Math.floor(windowsPerFloor / 2)) {
          continue;
        }
        const u0 = (col + 0.22) / windowsPerFloor;
        const u1 = (col + 0.78) / windowsPerFloor;
        const pBL = projectPoint(interpolate3D(face.a.x, face.a.y, zBot, face.b.x, face.b.y, zBot, u0), camera, viewportCenter);
        const pBR = projectPoint(interpolate3D(face.a.x, face.a.y, zBot, face.b.x, face.b.y, zBot, u1), camera, viewportCenter);
        const pTR = projectPoint(interpolate3D(face.a.x, face.a.y, zTop, face.b.x, face.b.y, zTop, u1), camera, viewportCenter);
        const pTL = projectPoint(interpolate3D(face.a.x, face.a.y, zTop, face.b.x, face.b.y, zTop, u0), camera, viewportCenter);

        facadeDetails.push(
          <polygon
            key={`${keyPrefix}-win-${face.id}-${r}-${col}`}
            points={pointsToSvgPolygon([pBL, pBR, pTR, pTL])}
            fill="#A9DFFF"
            fillOpacity={0.14}
            stroke={strokeColor}
            strokeOpacity={0.45}
            strokeWidth={0.45}
          />
        );
      }
    }

    // Ground entrance portal on the front-most face
    if (hasEntrance && fIdx === 1 && boxHeight > 18) {
      const zDoorTop = box.z0 + Math.min(14, boxHeight * 0.3);
      const dBL = projectPoint(interpolate3D(face.a.x, face.a.y, box.z0, face.b.x, face.b.y, box.z0, 0.38), camera, viewportCenter);
      const dBR = projectPoint(interpolate3D(face.a.x, face.a.y, box.z0, face.b.x, face.b.y, box.z0, 0.62), camera, viewportCenter);
      const dTR = projectPoint(interpolate3D(face.a.x, face.a.y, zDoorTop, face.b.x, face.b.y, zDoorTop, 0.62), camera, viewportCenter);
      const dTL = projectPoint(interpolate3D(face.a.x, face.a.y, zDoorTop, face.b.x, face.b.y, zDoorTop, 0.38), camera, viewportCenter);
      facadeDetails.push(
        <polygon
          key={`${keyPrefix}-door-${face.id}`}
          points={pointsToSvgPolygon([dBL, dBR, dTR, dTL])}
          fill="#FFAB69"
          fillOpacity={0.22}
          stroke="#FFAB69"
          strokeOpacity={0.75}
          strokeWidth={0.75}
        />
      );
    }
  });

  // Rooftop HVAC / solar grid details
  const roofMidX = (t0.x + t1.x + t2.x + t3.x) / 4;
  const roofMidY = (t0.y + t1.y + t2.y + t3.y) / 4;

  return (
    <g key={keyPrefix}>
      {/* Base footprint */}
      <polygon
        points={pointsToSvgPolygon([b0, b1, b2, b3])}
        fill="none"
        stroke={strokeColor}
        strokeOpacity={0.35}
        strokeWidth={0.8}
        strokeDasharray="2 2"
      />
      {/* Side faces sorted back-to-front */}
      {faces.map((f, idx) => (
        <polygon
          key={`${keyPrefix}-f-${f.id}`}
          points={pointsToSvgPolygon(f.pts)}
          fill={fillColor}
          fillOpacity={idx >= 2 ? 0.85 : 0.32}
          stroke={strokeColor}
          strokeOpacity={idx >= 2 ? 0.92 : 0.28}
          strokeWidth={idx >= 2 ? 1.05 : 0.65}
        />
      ))}
      {ribs}
      {/* Internal vertical MEP / data riser conduit on taller buildings */}
      {boxHeight > 32 && (() => {
        const riserBot = projectPoint({ x: box.cx + hw * 0.18, y: box.cy + hd * 0.18, z: box.z0 }, camera, viewportCenter);
        const riserTop = projectPoint({ x: box.cx + hw * 0.18, y: box.cy + hd * 0.18, z: box.z1 }, camera, viewportCenter);
        return (
          <line
            x1={riserBot.x}
            y1={riserBot.y}
            x2={riserTop.x}
            y2={riserTop.y}
            stroke="#FFAB69"
            strokeOpacity={0.38}
            strokeWidth={0.8}
            strokeDasharray="3 2"
          />
        );
      })()}
      {facadeDetails}
      {/* Roof */}
      <polygon
        points={pointsToSvgPolygon([t0, t1, t2, t3])}
        fill={fillColor}
        fillOpacity={0.92}
        stroke={strokeColor}
        strokeWidth={1.15}
      />
      {/* Architectural rooftop grid + dual HVAC / mechanical penthouse */}
      {showRoofDetail && (
        <>
          <line
            x1={(t0.x + t1.x) / 2}
            y1={(t0.y + t1.y) / 2}
            x2={(t3.x + t2.x) / 2}
            y2={(t3.y + t2.y) / 2}
            stroke={strokeColor}
            strokeOpacity={0.38}
            strokeWidth={0.65}
          />
          <line
            x1={(t0.x + t3.x) / 2}
            y1={(t0.y + t3.y) / 2}
            x2={(t1.x + t2.x) / 2}
            y2={(t1.y + t2.y) / 2}
            stroke={strokeColor}
            strokeOpacity={0.38}
            strokeWidth={0.65}
          />
          <circle
            cx={roofMidX - 4}
            cy={roofMidY}
            r={Math.min(3.5, Math.max(1.6, box.w * 0.05))}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={0.6}
            strokeWidth={0.7}
          />
          <circle
            cx={roofMidX + 4}
            cy={roofMidY}
            r={Math.min(3.5, Math.max(1.6, box.w * 0.05))}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={0.6}
            strokeWidth={0.7}
          />
        </>
      )}
      {hasPenthouse &&
        boxHeight > 24 &&
        renderWireframeBox(
          {
            cx: box.cx,
            cy: box.cy,
            z0: box.z1,
            z1: box.z1 + 8,
            w: box.w * 0.36,
            d: box.d * 0.36,
          },
          camera,
          viewportCenter,
          strokeColor,
          fillColor,
          false,
          `${keyPrefix}-ph`,
          { showRoofDetail: false, floorCount: 1, windowsPerFloor: 2 }
        )}
    </g>
  );
}

export const BuildingMesh: React.FC<BuildingMeshProps> = ({
  building,
  camera,
  viewportCenter,
  constructionProgress,
  isSelected,
  isHovered,
  isDimmed,
  isExploded,
  onSelect,
  onHover,
}) => {
  const effectiveHeight = building.height * constructionProgress;
  const isFlat = camera.tilt < 2 || effectiveHeight < 2;

  const strokeColor = isSelected
    ? "#FFAB69"
    : isHovered
      ? "#E5F4FF"
      : "#A9DFFF";
  const fillColor = isSelected ? "#1B3B5A" : "#102B43";
  const groupOpacity = isDimmed ? 0.25 : 1;

  const renderExplodedLayers = () => {
    if (!building.layers || building.layers.length === 0) return null;
    const gap = 18 * constructionProgress;
    const ordered = [...building.layers].reverse();
    let currentZ = 0;

    return (
      <g>
        {ordered.map((layer, idx) => {
          const layerH = Math.max(12, effectiveHeight * layer.heightRatio * 0.72);
          const z0 = currentZ;
          const z1 = z0 + layerH;
          currentZ = z1 + gap;
          const shrink = 1 - idx * 0.06;
          return renderWireframeBox(
            {
              cx: building.x,
              cy: building.y,
              z0,
              z1,
              w: building.width * shrink,
              d: building.depth * shrink,
            },
            camera,
            viewportCenter,
            idx === ordered.length - 1 ? "#FFAB69" : "#A9DFFF",
            "#102B43",
            isFlat,
            `${building.id}-exp-${layer.id}`,
            { showRoofDetail: true, floorCount: 2, windowsPerFloor: 3 }
          );
        })}
      </g>
    );
  };

  const renderStandardArchitecture = () => {
    const h = effectiveHeight;
    const w = building.width;
    const d = building.depth;

    if (building.archetype === "spire") {
      const h1 = h * 0.45;
      const h2 = h * 0.33;
      const spireTop = projectPoint(
        { x: building.x, y: building.y, z: h + 30 * constructionProgress },
        camera,
        viewportCenter
      );
      const spireBase = projectPoint(
        { x: building.x, y: building.y, z: h },
        camera,
        viewportCenter
      );
      return (
        <>
          {renderWireframeBox(
            { cx: building.x, cy: building.y, z0: 0, z1: h1, w, d },
            camera,
            viewportCenter,
            strokeColor,
            fillColor,
            isFlat,
            `${building.id}-t1`,
            { showRoofDetail: true, floorCount: 4, windowsPerFloor: 4, hasEntrance: true }
          )}
          {!isFlat &&
            renderWireframeBox(
              { cx: building.x, cy: building.y, z0: h1, z1: h1 + h2, w: w * 0.7, d: d * 0.7 },
              camera,
              viewportCenter,
              strokeColor,
              fillColor,
              false,
              `${building.id}-t2`,
              { showRoofDetail: true, floorCount: 3, windowsPerFloor: 3 }
            )}
          {!isFlat &&
            renderWireframeBox(
              {
                cx: building.x,
                cy: building.y,
                z0: h1 + h2,
                z1: h,
                w: w * 0.42,
                d: d * 0.42,
              },
              camera,
              viewportCenter,
              strokeColor,
              fillColor,
              false,
              `${building.id}-t3`,
              { showRoofDetail: false, floorCount: 2, windowsPerFloor: 2 }
            )}
          {!isFlat && (
            <>
              <line
                x1={spireBase.x}
                y1={spireBase.y}
                x2={spireTop.x}
                y2={spireTop.y}
                stroke={isSelected ? "#FFAB69" : "#E5F4FF"}
                strokeWidth={1.6}
              />
              <circle
                cx={spireTop.x}
                cy={spireTop.y}
                r={2.5}
                fill={isSelected ? "#FFAB69" : "#A9DFFF"}
              />
            </>
          )}
        </>
      );
    }

    if (building.archetype === "tower" || building.archetype === "datacenter") {
      const h1 = h * 0.7;
      return (
        <>
          {renderWireframeBox(
            { cx: building.x, cy: building.y, z0: 0, z1: h1, w, d },
            camera,
            viewportCenter,
            strokeColor,
            fillColor,
            isFlat,
            `${building.id}-main`,
            {
              showRoofDetail: true,
              floorCount: 5,
              windowsPerFloor: 4,
              hasEntrance: true,
              hasBracing: building.archetype === "datacenter",
            }
          )}
          {!isFlat &&
            renderWireframeBox(
              {
                cx: building.x,
                cy: building.y,
                z0: h1,
                z1: h,
                w: w * 0.64,
                d: d * 0.64,
              },
              camera,
              viewportCenter,
              strokeColor,
              fillColor,
              false,
              `${building.id}-crown`,
              { showRoofDetail: true, floorCount: 2, windowsPerFloor: 3, hasPenthouse: true }
            )}
        </>
      );
    }

    if (building.archetype === "comms") {
      const mastBase = projectPoint(
        { x: building.x, y: building.y, z: h * 0.65 },
        camera,
        viewportCenter
      );
      const mastTip = projectPoint(
        { x: building.x, y: building.y, z: h + 18 * constructionProgress },
        camera,
        viewportCenter
      );
      return (
        <>
          {renderWireframeBox(
            { cx: building.x, cy: building.y, z0: 0, z1: h * 0.65, w, d },
            camera,
            viewportCenter,
            strokeColor,
            fillColor,
            isFlat,
            `${building.id}-base`,
            { showRoofDetail: true, floorCount: 2, windowsPerFloor: 2, hasEntrance: true }
          )}
          {!isFlat && (
            <>
              <line
                x1={mastBase.x}
                y1={mastBase.y}
                x2={mastTip.x}
                y2={mastTip.y}
                stroke={strokeColor}
                strokeWidth={1.3}
              />
              <circle
                cx={mastTip.x}
                cy={mastTip.y}
                r={2.8}
                fill={isSelected ? "#FFAB69" : "#A9DFFF"}
              />
            </>
          )}
        </>
      );
    }

    return renderWireframeBox(
      { cx: building.x, cy: building.y, z0: 0, z1: h, w, d },
      camera,
      viewportCenter,
      strokeColor,
      fillColor,
      isFlat,
      `${building.id}-box`,
      {
        showRoofDetail: true,
        floorCount: Math.max(2, Math.round(h / 24)),
        windowsPerFloor: w >= 50 ? 4 : 3,
        hasEntrance: true,
      }
    );
  };

  const labelAnchor = projectPoint(
    {
      x: building.x,
      y: building.y,
      z: isFlat ? 0 : effectiveHeight + (building.archetype === "spire" ? 34 : 12),
    },
    camera,
    viewportCenter
  );

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${building.name}: ${building.subtitle}`}
      className="cursor-pointer focus:outline-none"
      style={{ opacity: groupOpacity, transition: "opacity 200ms ease" }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(building);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelect(building);
        }
      }}
      onMouseEnter={() => onHover(building.id)}
      onMouseLeave={() => onHover(null)}
    >
      {isExploded && building.layers ? renderExplodedLayers() : renderStandardArchitecture()}

      {(isSelected || isHovered) && (
        <g pointerEvents="none">
          <line
            x1={labelAnchor.x}
            y1={labelAnchor.y}
            x2={labelAnchor.x + 16}
            y2={labelAnchor.y - 18}
            stroke={isSelected ? "#FFAB69" : "#E5F4FF"}
            strokeWidth={1}
          />
          <rect
            x={labelAnchor.x + 16}
            y={labelAnchor.y - 31}
            width={Math.max(84, building.code.length * 8 + 16)}
            height={18}
            rx={2}
            fill="#071426"
            fillOpacity={0.92}
            stroke={isSelected ? "#FFAB69" : "#A9DFFF"}
            strokeWidth={0.9}
          />
          <text
            x={labelAnchor.x + 22}
            y={labelAnchor.y - 19}
            fill={isSelected ? "#FFAB69" : "#E5F4FF"}
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            {building.code}
          </text>
        </g>
      )}
    </g>
  );
};
