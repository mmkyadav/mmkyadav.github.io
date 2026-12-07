"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Building, CameraState, CityView, District, DistrictId } from "@/types/city";
import { DISTRICTS, sampleRoadTour } from "@/data/districts";
import { BUILDINGS } from "@/data/buildings";
import { clamp, easeOutCubic, lerp } from "@/lib/projection";
import { CityWorld } from "./CityWorld";
import { CityCanvas3D } from "./CityCanvas3D";
import { CityHUD } from "@/components/navigation/CityHUD";
import { InspectorPanel } from "@/components/overlays/InspectorPanel";
import { MobileCityView } from "@/components/navigation/MobileCityView";

const ISOMETRIC_TILT = 56;
const ISOMETRIC_YAW = -42;
const BUILD_END = 0.25;
const TOUR_START = 0.32;

export const LivingBlueprintApp: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedDistrictId, setSelectedDistrictId] = useState<DistrictId | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);
  const [isExploded, setIsExploded] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 768px)").matches
      : true
  );
  const [idleYawOffset, setIdleYawOffset] = useState(0);

  // Smoothly interpolated camera state
  const [camera, setCamera] = useState<CameraState>({
    tilt: 0,
    yaw: 0,
    zoom: 1.02,
    panX: 0,
    panY: 10,
  });

  const targetCameraRef = useRef<CameraState>(camera);
  const cameraRef = useRef<CameraState>(camera);

  // Mobile state
  const [mobileDistrictId, setMobileDistrictId] = useState<DistrictId>("intro");
  const [mobileBuilding, setMobileBuilding] = useState<Building | null>(null);

  // Scroll-driven road tour after the city is built (0.32 -> 1.00)
  const roadTourSample = useMemo(() => {
    if (scrollProgress < TOUR_START) return null;
    const tourRatio = clamp((scrollProgress - TOUR_START) / (1 - TOUR_START), 0, 0.9999);
    return sampleRoadTour(tourRatio);
  }, [scrollProgress]);

  const activeDistrictId = manualOverride
    ? selectedDistrictId
    : selectedDistrictId ?? roadTourSample?.districtId ?? null;

  const selectedDistrict = useMemo(
    () => DISTRICTS.find((d) => d.id === activeDistrictId) ?? null,
    [activeDistrictId]
  );

  const selectedBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === selectedBuildingId) ?? null,
    [selectedBuildingId]
  );

  const view: CityView = useMemo(() => {
    if (selectedBuilding) return "building";
    if (activeDistrictId) return "district";
    if (scrollProgress >= BUILD_END) return "isometric";
    if (scrollProgress > 0.03) return "construction";
    return "masterplan";
  }, [selectedBuilding, activeDistrictId, scrollProgress]);

  const constructionProgress = useMemo(() => {
    if (activeDistrictId || selectedBuilding) return 1;
    if (prefersReducedMotion) return scrollProgress > 0.08 ? 1 : 0;
    return easeOutCubic(clamp(scrollProgress / BUILD_END, 0, 1));
  }, [scrollProgress, activeDistrictId, selectedBuilding, prefersReducedMotion]);

  // Detect reduced motion preference and desktop viewport
  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const onMotion = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const onDesktop = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mqMotion.addEventListener("change", onMotion);
    mqDesktop.addEventListener("change", onDesktop);
    return () => {
      mqMotion.removeEventListener("change", onMotion);
      mqDesktop.removeEventListener("change", onDesktop);
    };
  }, []);

  // Scroll listener for Stage 1 -> Stage 2 -> Stage 3 -> District Tour
  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      const p = clamp(window.scrollY / maxScroll, 0, 1);
      setScrollProgress(p);
      setManualOverride(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglAvailable(false);
  }, []);

  // Compute target camera declaratively
  const targetCamera: CameraState = useMemo(() => {
    if (selectedBuilding) {
      return {
        tilt: ISOMETRIC_TILT,
        yaw: ISOMETRIC_YAW,
        zoom: 1.85,
        panX: selectedBuilding.x + 100,
        panY: selectedBuilding.y - 88,
      };
    }

    if (!manualOverride && roadTourSample) {
      return {
        tilt: ISOMETRIC_TILT,
        yaw: ISOMETRIC_YAW,
        zoom: 1.5,
        panX: roadTourSample.x + 115,
        panY: roadTourSample.y - 100,
      };
    }

    if (selectedDistrict) {
      return {
        tilt: ISOMETRIC_TILT,
        yaw: ISOMETRIC_YAW,
        zoom: 1.45,
        panX: selectedDistrict.x + 115,
        panY: selectedDistrict.y - 100,
      };
    }

    const t = easeOutCubic(clamp(scrollProgress / BUILD_END, 0, 1));
    return {
      tilt: lerp(0, ISOMETRIC_TILT, t),
      yaw: lerp(0, ISOMETRIC_YAW, t) + (scrollProgress >= BUILD_END ? idleYawOffset : 0),
      zoom: lerp(1.02, 1.08, t),
      panX: 0,
      panY: lerp(10, 0, t),
    };
  }, [selectedBuilding, selectedDistrict, manualOverride, roadTourSample, scrollProgress, idleYawOffset]);

  useEffect(() => {
    targetCameraRef.current = targetCamera;
  }, [targetCamera]);

  // Smooth interruptible camera interpolation loop (desktop only, skipped when reduced motion is enabled)
  useEffect(() => {
    if (!isDesktop || prefersReducedMotion) return;
    let rafId = 0;

    const tick = () => {
      const curr = cameraRef.current;
      const tgt = targetCameraRef.current;

      const factor = 0.12;
      const next: CameraState = {
        tilt: lerp(curr.tilt, tgt.tilt, factor),
        yaw: lerp(curr.yaw, tgt.yaw, factor),
        zoom: lerp(curr.zoom, tgt.zoom, factor),
        panX: lerp(curr.panX, tgt.panX, factor),
        panY: lerp(curr.panY, tgt.panY, factor),
      };

      const delta =
        Math.abs(next.tilt - curr.tilt) +
        Math.abs(next.yaw - curr.yaw) +
        Math.abs(next.zoom - curr.zoom) +
        Math.abs(next.panX - curr.panX) +
        Math.abs(next.panY - curr.panY);

      if (delta > 0.002) {
        cameraRef.current = next;
        setCamera(next);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, isDesktop]);

  // Subtle idle city rotation (~105s per revolution) only when idle in isometric view on desktop
  useEffect(() => {
    if (
      !isDesktop ||
      prefersReducedMotion ||
      view !== "isometric" ||
      activeDistrictId !== null ||
      selectedBuildingId !== null
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    // 360 deg / 105s = ~3.42 deg/sec
    const degPerMs = 360 / 105000;

    const rotate = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      if (document.visibilityState === "visible") {
        setIdleYawOffset((prev) => (prev + dt * degPerMs) % 360);
      }
      rafId = requestAnimationFrame(rotate);
    };

    rafId = requestAnimationFrame(rotate);
    return () => cancelAnimationFrame(rafId);
  }, [isDesktop, prefersReducedMotion, view, activeDistrictId, selectedBuildingId]);

  const handleSelectDistrict = useCallback((district: District | DistrictId) => {
    const id = typeof district === "string" ? district : district.id;
    setManualOverride(true);
    setSelectedDistrictId(id);
    setSelectedBuildingId(null);
    setIsExploded(false);
  }, []);

  const handleSelectBuilding = useCallback((building: Building) => {
    setManualOverride(true);
    setSelectedDistrictId(building.districtId);
    setSelectedBuildingId(building.id);
    setIsExploded(false);
  }, []);

  const handleReturnToCity = useCallback(() => {
    setManualOverride(true);
    setSelectedDistrictId(null);
    setSelectedBuildingId(null);
    setIsExploded(false);
    // Scroll to the Isometric City Overview plateau (0.28)
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.round(maxScroll * 0.28),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [prefersReducedMotion]);

  const handleSkipToIsometric = useCallback(() => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.round(maxScroll * 0.28),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [prefersReducedMotion]);

  const handleOpenResume = useCallback(() => {
    const resumeBldg = BUILDINGS.find((b) => b.id === "resume-terminal");
    if (resumeBldg) {
      handleSelectBuilding(resumeBldg);
    }
  }, [handleSelectBuilding]);

  // Escape key closes inspector / returns to city
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedBuildingId) {
          setSelectedBuildingId(null);
          setIsExploded(false);
        } else if (activeDistrictId) {
          handleReturnToCity();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBuildingId, activeDistrictId, handleReturnToCity]);

  const mobileDistrict =
    DISTRICTS.find((d) => d.id === mobileDistrictId) ?? DISTRICTS[0];

  return (
    <>
      {/* DESKTOP & TABLET INTERACTIVE CITY (md+) */}
      <div className="hidden md:block relative blueprint-grid-bg">
        {/* Scroll runway driving Stage 1 -> Stage 2 -> Stage 3 -> 7-District Tour */}
        <div className="h-[850vh]" aria-hidden="true" />

        {/* Fixed Full-Viewport City Canvas (Three.js CAD Blueprint with SVG fallback) */}
        <main className="fixed inset-0 z-10 flex items-center justify-center overflow-hidden">
          {isDesktop && webglAvailable ? (
            <CityCanvas3D
              cameraState={prefersReducedMotion ? targetCamera : camera}
              constructionProgress={constructionProgress}
              selectedDistrictId={activeDistrictId}
              selectedBuildingId={selectedBuildingId}
              hoveredBuildingId={hoveredBuildingId}
              isExploded={isExploded}
              prefersReducedMotion={prefersReducedMotion}
              roadTourPoint={!manualOverride && roadTourSample ? { x: roadTourSample.x, y: roadTourSample.y } : null}
              onSelectDistrict={handleSelectDistrict}
              onSelectBuilding={handleSelectBuilding}
              onHoverBuilding={setHoveredBuildingId}
              onClearSelection={() => {
                if (selectedBuildingId) {
                  setSelectedBuildingId(null);
                  setIsExploded(false);
                } else if (activeDistrictId) {
                  handleReturnToCity();
                }
              }}
              onWebGLUnavailable={handleWebGLUnavailable}
            />
          ) : (
            <CityWorld
              camera={prefersReducedMotion ? targetCamera : camera}
              constructionProgress={constructionProgress}
              selectedDistrictId={activeDistrictId}
              selectedBuildingId={selectedBuildingId}
              hoveredBuildingId={hoveredBuildingId}
              isExploded={isExploded}
              onSelectDistrict={handleSelectDistrict}
              onSelectBuilding={handleSelectBuilding}
              onHoverBuilding={setHoveredBuildingId}
              onClearSelection={() => {
                if (selectedBuildingId) {
                  setSelectedBuildingId(null);
                  setIsExploded(false);
                } else if (activeDistrictId) {
                  handleReturnToCity();
                }
              }}
            />
          )}
        </main>

        {/* Persistent Blueprint HUD */}
        <CityHUD
          view={view}
          scrollProgress={scrollProgress}
          selectedDistrict={selectedDistrict}
          selectedBuilding={selectedBuilding}
          onSelectDistrict={handleSelectDistrict}
          onReturnToCity={handleReturnToCity}
          onSkipToIsometric={handleSkipToIsometric}
          onOpenResume={handleOpenResume}
        />

        {/* District / Building Inspector Dossier */}
        <InspectorPanel
          district={selectedDistrict}
          building={selectedBuilding}
          isExploded={isExploded}
          onToggleExploded={() => setIsExploded((prev) => !prev)}
          onSelectBuilding={handleSelectBuilding}
          onBackToDistrict={() => {
            setSelectedBuildingId(null);
            setIsExploded(false);
          }}
          onClose={handleReturnToCity}
        />
      </div>

      {/* MOBILE DEDICATED EXPERIENCE (< lg) */}
      <MobileCityView
        selectedDistrict={mobileDistrict}
        selectedBuilding={mobileBuilding}
        onSelectDistrict={setMobileDistrictId}
        onSelectBuilding={setMobileBuilding}
      />
    </>
  );
};
