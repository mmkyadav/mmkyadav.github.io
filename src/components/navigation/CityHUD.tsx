"use client";

import React from "react";
import { Compass, FileText, Layers, RotateCcw, SkipForward } from "lucide-react";
import type { Building, CityView, District, DistrictId } from "@/types/city";
import { DISTRICTS } from "@/data/districts";

interface CityHUDProps {
  view: CityView;
  scrollProgress: number;
  selectedDistrict: District | null;
  selectedBuilding: Building | null;
  onSelectDistrict: (districtId: DistrictId) => void;
  onReturnToCity: () => void;
  onSkipToIsometric: () => void;
  onOpenResume: () => void;
}

export const CityHUD: React.FC<CityHUDProps> = ({
  view,
  scrollProgress,
  selectedDistrict,
  selectedBuilding,
  onSelectDistrict,
  onReturnToCity,
  onSkipToIsometric,
  onOpenResume,
}) => {
  const stageLabel =
    view === "masterplan"
      ? "STAGE 01 // TOP-DOWN BLUEPRINT"
      : view === "construction"
        ? "STAGE 02 // CITY CONSTRUCTION"
        : view === "isometric"
          ? "STAGE 03 // ISOMETRIC METROPOLIS"
          : view === "district"
            ? `STAGE 04 // ${selectedDistrict?.code ?? ""} ${selectedDistrict?.name.toUpperCase() ?? ""}`
            : `BUILDING // ${selectedBuilding?.code ?? ""} ${selectedBuilding?.name.toUpperCase() ?? ""}`;

  return (
    <>
      {/* TOP-LEFT: Project Identity */}
      <header className="fixed top-4 left-4 z-30 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-md">
        <div className="pointer-events-auto inline-flex flex-col gap-1 border border-[#397F9F]/50 bg-[#071426]/85 backdrop-blur-sm px-3.5 py-2.5 rounded-sm">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#FFAB69] shrink-0" />
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#A9DFFF] uppercase">
              MK-001 // The Living Blueprint
            </span>
          </div>
          <h1 className="font-heading text-sm sm:text-base font-semibold text-[#E5F4FF] tracking-tight">
            Mungara Muddu Krishna Yadav
          </h1>
          <p className="font-mono text-[10px] text-[#A9DFFF]/80 tracking-wider uppercase">
            AI Engineer · Agentic Systems · RAG · FastAPI
          </p>
        </div>
      </header>

      {/* TOP-RIGHT: Direct District Navigation & Resume Shortcut */}
      <nav
        aria-label="District navigation"
        className="fixed top-4 right-4 z-30 hidden lg:flex items-center gap-1.5 border border-[#397F9F]/50 bg-[#071426]/85 backdrop-blur-sm p-1.5 rounded-sm"
      >
        {DISTRICTS.map((d) => {
          const isActive = selectedDistrict?.id === d.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDistrict(d.id)}
              className={`px-2.5 py-1.5 font-mono text-[11px] tracking-wider uppercase rounded-sm transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#FFAB69]/20 text-[#FFAB69] border border-[#FFAB69]/70"
                  : "text-[#E5F4FF]/85 hover:text-[#A9DFFF] hover:bg-[#102B43]/80 border border-transparent"
              }`}
            >
              <span className="text-[#A9DFFF]/70 mr-1">{d.code}</span>
              {d.shortName}
            </button>
          );
        })}
        <div className="w-px h-5 bg-[#397F9F]/40 mx-1" />
        <button
          type="button"
          onClick={onOpenResume}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] tracking-wider uppercase bg-[#102B43] hover:bg-[#397F9F]/40 text-[#E5F4FF] border border-[#A9DFFF]/40 rounded-sm transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 text-[#FFAB69]" />
          Resume
        </button>
      </nav>

      {/* BOTTOM-LEFT: Scene & Location Telemetry */}
      <div className="fixed bottom-4 left-4 z-30 pointer-events-none hidden sm:block">
        <div className="border border-[#397F9F]/40 bg-[#071426]/85 backdrop-blur-sm px-3 py-2 rounded-sm">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#A9DFFF]">
            <Layers className="w-3.5 h-3.5 text-[#FFAB69]" />
            <span>{stageLabel}</span>
          </div>
          {selectedDistrict && (
            <p className="font-mono text-[10px] text-[#E5F4FF]/70 mt-0.5">
              {selectedDistrict.tagline}
            </p>
          )}
        </div>
      </div>

      {/* BOTTOM-RIGHT: Scroll Progress / Skip / Return to City Map */}
      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2">
        {selectedDistrict || selectedBuilding ? (
          <button
            type="button"
            onClick={onReturnToCity}
            className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs tracking-wider uppercase bg-[#071426]/95 hover:bg-[#102B43] text-[#FFAB69] border border-[#FFAB69]/70 rounded-sm transition-colors cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            RETURN TO CITY MAP
          </button>
        ) : (
          <>
            {scrollProgress < 0.25 && (
              <button
                type="button"
                onClick={onSkipToIsometric}
                className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] tracking-wider uppercase bg-[#102B43]/90 hover:bg-[#397F9F]/40 text-[#E5F4FF] border border-[#A9DFFF]/40 rounded-sm transition-colors cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5 text-[#FFAB69]" />
                Skip to 3D City
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 border border-[#397F9F]/40 bg-[#071426]/85 px-3 py-2 rounded-sm font-mono text-[11px] text-[#A9DFFF]">
              <span>TOUR</span>
              <div className="w-20 h-1.5 bg-[#102B43] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFAB69] transition-all duration-150"
                  style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                />
              </div>
              <span className="w-8 text-right">{Math.round(scrollProgress * 100)}%</span>
            </div>
          </>
        )}
      </div>
    </>
  );
};
