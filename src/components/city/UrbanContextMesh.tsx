"use client";

import React from "react";
import type { CameraState, Point2D } from "@/types/city";
import type { UrbanBlock } from "@/data/urbanContext";
import { pointsToSvgPolygon, projectPoint } from "@/lib/projection";

interface UrbanContextMeshProps {
  block: UrbanBlock;
  camera: CameraState;
  viewportCenter: Point2D;
  constructionProgress: number;
  dimmed: boolean;
}

function drawSubBox(
  cx: number,
  cy: number,
  w: number,
  d: number,
  z0: number,
  z1: number,
  camera: CameraState,
  viewportCenter: Point2D,
  isFlat: boolean,
  key: string,
  floors = 2,
  helipad = false
) {
  const hw = w / 2;
  const hd = d / 2;
  const c0 = { x: cx - hw, y: cy - hd };
  const c1 = { x: cx + hw, y: cy - hd };
  const c2 = { x: cx + hw, y: cy + hd };
  const c3 = { x: cx - hw, y: cy + hd };

  const b0 = projectPoint({ ...c0, z: z0 }, camera, viewportCenter);
  const b1 = projectPoint({ ...c1, z: z0 }, camera, viewportCenter);
  const b2 = projectPoint({ ...c2, z: z0 }, camera, viewportCenter);
  const b3 = projectPoint({ ...c3, z: z0 }, camera, viewportCenter);

  const stroke = "#397F9F";
  const fill = "#0B1E32";

  if (isFlat || z1 - z0 < 1.5) {
    const in0 = projectPoint({ x: cx - hw * 0.65, y: cy - hd * 0.65, z: 0 }, camera, viewportCenter);
    const in1 = projectPoint({ x: cx + hw * 0.65, y: cy - hd * 0.65, z: 0 }, camera, viewportCenter);
    const in2 = projectPoint({ x: cx + hw * 0.65, y: cy + hd * 0.65, z: 0 }, camera, viewportCenter);
    const in3 = projectPoint({ x: cx - hw * 0.65, y: cy + hd * 0.65, z: 0 }, camera, viewportCenter);
    return (
      <g key={key}>
        <polygon
          points={pointsToSvgPolygon([b0, b1, b2, b3])}
          fill={fill}
          fillOpacity={0.55}
          stroke={stroke}
          strokeOpacity={0.7}
          strokeWidth={0.8}
        />
        <polygon
          points={pointsToSvgPolygon([in0, in1, in2, in3])}
          fill="none"
          stroke="#A9DFFF"
          strokeOpacity={0.22}
          strokeWidth={0.55}
        />
      </g>
    );
  }

  const t0 = projectPoint({ ...c0, z: z1 }, camera, viewportCenter);
  const t1 = projectPoint({ ...c1, z: z1 }, camera, viewportCenter);
  const t2 = projectPoint({ ...c2, z: z1 }, camera, viewportCenter);
  const t3 = projectPoint({ ...c3, z: z1 }, camera, viewportCenter);

  const faces = [
    { id: "n", pts: [b0, b1, t1, t0], depth: (b0.depth + b1.depth + t1.depth + t0.depth) / 4 },
    { id: "e", pts: [b1, b2, t2, t1], depth: (b1.depth + b2.depth + t2.depth + t1.depth) / 4 },
    { id: "s", pts: [b2, b3, t3, t2], depth: (b2.depth + b3.depth + t3.depth + t2.depth) / 4 },
    { id: "w", pts: [b3, b0, t0, t3], depth: (b3.depth + b0.depth + t0.depth + t3.depth) / 4 },
  ].sort((a, b) => a.depth - b.depth);

  const ribs: React.ReactNode[] = [];
  for (let i = 1; i < floors; i++) {
    const zr = z0 + ((z1 - z0) * i) / floors;
    const r0 = projectPoint({ ...c0, z: zr }, camera, viewportCenter);
    const r1 = projectPoint({ ...c1, z: zr }, camera, viewportCenter);
    const r2 = projectPoint({ ...c2, z: zr }, camera, viewportCenter);
    const r3 = projectPoint({ ...c3, z: zr }, camera, viewportCenter);
    ribs.push(
      <polygon
        key={`${key}-r-${i}`}
        points={pointsToSvgPolygon([r0, r1, r2, r3])}
        fill="none"
        stroke="#A9DFFF"
        strokeOpacity={0.16}
        strokeWidth={0.45}
      />
    );
  }

  const roofCx = (t0.x + t1.x + t2.x + t3.x) / 4;
  const roofCy = (t0.y + t1.y + t2.y + t3.y) / 4;

  return (
    <g key={key}>
      {faces.map((f, idx) => (
        <polygon
          key={`${key}-f-${f.id}`}
          points={pointsToSvgPolygon(f.pts)}
          fill={fill}
          fillOpacity={idx >= 2 ? 0.72 : 0.25}
          stroke={idx >= 2 ? "#A9DFFF" : stroke}
          strokeOpacity={idx >= 2 ? 0.42 : 0.2}
          strokeWidth={idx >= 2 ? 0.75 : 0.5}
        />
      ))}
      {ribs}
      <polygon
        points={pointsToSvgPolygon([t0, t1, t2, t3])}
        fill={fill}
        fillOpacity={0.82}
        stroke="#A9DFFF"
        strokeOpacity={0.5}
        strokeWidth={0.8}
      />
      {helipad ? (
        <g>
          <circle
            cx={roofCx}
            cy={roofCy}
            r={5}
            fill="none"
            stroke="#FFAB69"
            strokeOpacity={0.6}
            strokeWidth={0.7}
          />
          <text
            x={roofCx}
            y={roofCy + 2.5}
            textAnchor="middle"
            fill="#FFAB69"
            fillOpacity={0.7}
            fontSize="6.5"
            fontFamily="var(--font-mono), monospace"
          >
            H
          </text>
        </g>
      ) : (
        <g>
          <circle cx={roofCx - 3} cy={roofCy} r={2} fill="none" stroke="#A9DFFF" strokeOpacity={0.4} strokeWidth={0.55} />
          <circle cx={roofCx + 3} cy={roofCy} r={2} fill="none" stroke="#A9DFFF" strokeOpacity={0.4} strokeWidth={0.55} />
        </g>
      )}
    </g>
  );
}

export const UrbanContextMesh: React.FC<UrbanContextMeshProps> = ({
  block,
  camera,
  viewportCenter,
  constructionProgress,
  dimmed,
}) => {
  const h = block.h * constructionProgress;
  const isFlat = camera.tilt < 2 || h < 2;

  return (
    <g
      pointerEvents="none"
      style={{ opacity: dimmed ? 0.2 : 0.85, transition: "opacity 240ms ease" }}
    >
      {block.kind === "podium-tower" && (
        <>
          {drawSubBox(block.x, block.y, block.w, block.d, 0, h * 0.28, camera, viewportCenter, isFlat, `${block.id}-pod`, 2)}
          {!isFlat &&
            drawSubBox(
              block.x,
              block.y,
              block.w * 0.64,
              block.d * 0.64,
              h * 0.28,
              h,
              camera,
              viewportCenter,
              false,
              `${block.id}-twr`,
              5,
              block.helipad
            )}
          {!isFlat && !block.helipad && (() => {
            const mast0 = projectPoint({ x: block.x, y: block.y, z: h }, camera, viewportCenter);
            const mast1 = projectPoint({ x: block.x, y: block.y, z: h + 16 }, camera, viewportCenter);
            const jibEnd = projectPoint({ x: block.x + 18, y: block.y - 6, z: h + 14 }, camera, viewportCenter);
            const jibBack = projectPoint({ x: block.x - 8, y: block.y + 3, z: h + 14 }, camera, viewportCenter);
            return (
              <g>
                <line x1={mast0.x} y1={mast0.y} x2={mast1.x} y2={mast1.y} stroke="#FFAB69" strokeOpacity={0.65} strokeWidth={0.9} />
                <line x1={jibBack.x} y1={jibBack.y} x2={jibEnd.x} y2={jibEnd.y} stroke="#FFAB69" strokeOpacity={0.65} strokeWidth={0.85} />
                <line x1={mast1.x} y1={mast1.y} x2={jibEnd.x} y2={jibEnd.y} stroke="#A9DFFF" strokeOpacity={0.45} strokeWidth={0.55} />
              </g>
            );
          })()}
        </>
      )}

      {block.kind === "twin" && (
        <>
          {drawSubBox(block.x - block.w * 0.24, block.y, block.w * 0.42, block.d * 0.85, 0, h, camera, viewportCenter, isFlat, `${block.id}-tw1`, 4)}
          {drawSubBox(block.x + block.w * 0.24, block.y, block.w * 0.42, block.d * 0.85, 0, h * 0.92, camera, viewportCenter, isFlat, `${block.id}-tw2`, 4)}
          {!isFlat &&
            drawSubBox(block.x, block.y, block.w * 0.48, block.d * 0.35, h * 0.55, h * 0.68, camera, viewportCenter, false, `${block.id}-br`, 1)}
        </>
      )}

      {block.kind === "stepped" && (
        <>
          {drawSubBox(block.x, block.y, block.w, block.d, 0, h * 0.4, camera, viewportCenter, isFlat, `${block.id}-s1`, 2)}
          {!isFlat &&
            drawSubBox(block.x, block.y, block.w * 0.74, block.d * 0.74, h * 0.4, h * 0.75, camera, viewportCenter, false, `${block.id}-s2`, 2)}
          {!isFlat &&
            drawSubBox(block.x, block.y, block.w * 0.46, block.d * 0.46, h * 0.75, h, camera, viewportCenter, false, `${block.id}-s3`, 1)}
        </>
      )}

      {block.kind === "hangar" && (
        <>
          {drawSubBox(block.x, block.y, block.w, block.d, 0, h * 0.72, camera, viewportCenter, isFlat, `${block.id}-hg1`, 2)}
          {!isFlat &&
            drawSubBox(block.x, block.y, block.w * 0.86, block.d * 0.55, h * 0.72, h, camera, viewportCenter, false, `${block.id}-hg2`, 1)}
        </>
      )}

      {block.kind === "courtyard" && (
        <>
          {drawSubBox(block.x, block.y - block.d * 0.3, block.w, block.d * 0.34, 0, h, camera, viewportCenter, isFlat, `${block.id}-cn`, 3)}
          {drawSubBox(block.x, block.y + block.d * 0.3, block.w, block.d * 0.34, 0, h, camera, viewportCenter, isFlat, `${block.id}-cs`, 3)}
          {drawSubBox(block.x - block.w * 0.33, block.y, block.w * 0.32, block.d * 0.4, 0, h * 0.85, camera, viewportCenter, isFlat, `${block.id}-cw`, 2)}
          {drawSubBox(block.x + block.w * 0.33, block.y, block.w * 0.32, block.d * 0.4, 0, h * 0.85, camera, viewportCenter, isFlat, `${block.id}-ce`, 2)}
        </>
      )}

      {block.kind === "midrise" &&
        drawSubBox(block.x, block.y, block.w, block.d, 0, h, camera, viewportCenter, isFlat, `${block.id}-mr`, Math.max(2, Math.round(h / 15)))}
    </g>
  );
};
