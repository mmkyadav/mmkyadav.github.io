"use client";

import React from "react";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Layers,
  Maximize2,
  X,
} from "lucide-react";
import type { Building, District } from "@/types/city";
import { BUILDINGS } from "@/data/buildings";

interface InspectorPanelProps {
  district: District | null;
  building: Building | null;
  isExploded: boolean;
  onToggleExploded: () => void;
  onSelectBuilding: (building: Building) => void;
  onBackToDistrict: () => void;
  onClose: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  district,
  building,
  isExploded,
  onToggleExploded,
  onSelectBuilding,
  onBackToDistrict,
  onClose,
}) => {
  if (!district && !building) return null;

  const districtBuildings = district
    ? BUILDINGS.filter((b) => b.districtId === district.id)
    : [];

  return (
    <aside
      aria-label={building ? building.name : district?.name}
      className="fixed bottom-14 inset-x-2 h-[46vh] md:h-auto md:inset-x-auto md:top-28 lg:top-24 xl:top-20 md:right-4 md:bottom-16 z-30 md:w-[440px] lg:w-[540px] xl:w-[620px] flex flex-col border border-[#397F9F]/70 bg-[#071426]/95 backdrop-blur-md rounded-sm overflow-hidden shadow-2xl"
    >
      {/* Header Bar */}
      <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-[#397F9F]/50 bg-[#102B43]/70">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#FFAB69] uppercase">
            <span>{building ? building.code : district?.code}</span>
            <span className="text-[#397F9F]">{"//"}</span>
            <span>{building ? district?.name ?? "Item Details" : "Section Overview"}</span>
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-semibold text-[#E5F4FF] mt-0.5">
            {building ? building.name : district?.name}
          </h2>
          <p className="font-mono text-xs text-[#A9DFFF]/85 mt-0.5">
            {building ? building.subtitle : district?.tagline}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {building && district && (
            <button
              type="button"
              onClick={onBackToDistrict}
              title="Back to section overview"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono text-[11px] text-[#A9DFFF] hover:text-[#FFAB69] hover:bg-[#102B43] border border-[#397F9F]/40 rounded-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All in {district.shortName}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 text-[#A9DFFF] hover:text-[#FFAB69] hover:bg-[#102B43] rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
        {building ? (
          <>
            <p className="text-[#E5F4FF]/95 leading-relaxed text-[15px]">
              {building.summary}
            </p>

            {/* Exploded View Toggle for Landmark Buildings */}
            {building.layers && building.layers.length > 0 && (
              <div className="border border-[#397F9F]/50 bg-[#102B43]/40 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tracking-wider uppercase text-[#A9DFFF]">
                    System Architecture Layers ({building.layers.length})
                  </span>
                  <button
                    type="button"
                    onClick={onToggleExploded}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] tracking-wider uppercase rounded-sm border transition-colors cursor-pointer ${
                      isExploded
                        ? "bg-[#FFAB69]/20 text-[#FFAB69] border-[#FFAB69]"
                        : "bg-[#071426] text-[#E5F4FF] border-[#A9DFFF]/40 hover:border-[#FFAB69]"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {isExploded ? "Collapse Building" : "Explode Building Layers"}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {building.layers.map((layer, idx) => (
                    <div
                      key={layer.id}
                      className="border-l-2 border-[#FFAB69]/80 pl-3 py-1"
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-[#E5F4FF] font-medium">
                          Layer {building.layers!.length - idx}: {layer.label}
                        </span>
                        <span className="text-[#A9DFFF]/80 text-[11px]">{layer.role}</span>
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-[#E5F4FF]/80">
                        {layer.details.map((d, i) => (
                          <li key={i}>• {d}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Highlights */}
            {building.highlights && building.highlights.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono text-xs tracking-wider uppercase text-[#A9DFFF]">
                  Detailed Highlights & Metrics
                </h3>
                <ul className="space-y-1.5 text-[13px] text-[#E5F4FF]/90">
                  {building.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 bg-[#102B43]/40 px-3 py-2 rounded-sm border border-[#397F9F]/30"
                    >
                      <span className="text-[#FFAB69] font-mono mt-0.5">▸</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tech Stack */}
            {building.techStack && building.techStack.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono text-xs tracking-wider uppercase text-[#A9DFFF]">
                  Technologies & Tools
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {building.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 font-mono text-xs bg-[#102B43] text-[#A9DFFF] border border-[#397F9F]/50 rounded-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resume PDF Inline Preview */}
            {building.id === "resume-terminal" && (
              <div className="border border-[#397F9F]/50 rounded-sm overflow-hidden bg-[#071426]">
                <iframe
                  src="/Krishna_Yadav_Resume_.pdf"
                  title="Krishna Yadav Resume Preview"
                  className="w-full h-80 bg-white"
                />
              </div>
            )}

            {/* Links */}
            {building.links && building.links.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-2">
                {building.links.map((link) => {
                  const isDownload = link.href.endsWith(".pdf");
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      target={isDownload ? undefined : "_blank"}
                      rel={isDownload ? undefined : "noopener noreferrer"}
                      download={isDownload ? "Krishna_Yadav_Resume_.pdf" : undefined}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs uppercase tracking-wider bg-[#FFAB69]/15 hover:bg-[#FFAB69]/25 text-[#FFAB69] border border-[#FFAB69]/70 rounded-sm transition-colors"
                    >
                      {isDownload ? (
                        <Download className="w-3.5 h-3.5" />
                      ) : (
                        <ExternalLink className="w-3.5 h-3.5" />
                      )}
                      {link.label}
                    </a>
                  );
                })}
              </div>
            )}
          </>
        ) : district ? (
          <>
            <p className="text-[#E5F4FF]/95 leading-relaxed text-[15px]">
              {district.description}
            </p>

            {/* Full detailed cards for every item in the district */}
            <div className="space-y-4">
              {districtBuildings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-sm border border-[#397F9F]/55 bg-[#102B43]/35 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-[11px] text-[#FFAB69] tracking-wider">
                        {b.code}
                      </div>
                      <h3 className="font-heading text-base font-semibold text-[#E5F4FF] mt-0.5">
                        {b.name}
                      </h3>
                      <p className="font-mono text-xs text-[#A9DFFF]/85">{b.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBuilding(b)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase bg-[#071426] hover:bg-[#102B43] text-[#A9DFFF] hover:text-[#FFAB69] border border-[#397F9F]/60 rounded-sm transition-colors cursor-pointer shrink-0"
                    >
                      <Maximize2 className="w-3 h-3" />
                      {b.layers ? "Focus & Explode" : "Focus"}
                    </button>
                  </div>

                  <p className="text-[13px] text-[#E5F4FF]/90 leading-relaxed">
                    {b.summary}
                  </p>

                  {b.highlights && b.highlights.length > 0 && (
                    <ul className="space-y-1 text-xs text-[#E5F4FF]/85">
                      {b.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#FFAB69] font-mono">▸</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {b.techStack && b.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {b.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 font-mono text-[11px] bg-[#071426]/90 text-[#A9DFFF] border border-[#397F9F]/45 rounded-sm"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {b.id === "resume-terminal" && (
                    <div className="border border-[#397F9F]/50 rounded-sm overflow-hidden bg-[#071426]">
                      <iframe
                        src="/Krishna_Yadav_Resume_.pdf"
                        title="Krishna Yadav Resume Preview"
                        className="w-full h-72 bg-white"
                      />
                    </div>
                  )}

                  {b.links && b.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {b.links.map((link) => {
                        const isDownload = link.href.endsWith(".pdf");
                        return (
                          <a
                            key={link.label}
                            href={link.href}
                            target={isDownload ? undefined : "_blank"}
                            rel={isDownload ? undefined : "noopener noreferrer"}
                            download={isDownload ? "Krishna_Yadav_Resume_.pdf" : undefined}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider bg-[#FFAB69]/15 hover:bg-[#FFAB69]/25 text-[#FFAB69] border border-[#FFAB69]/70 rounded-sm transition-colors"
                          >
                            {isDownload ? (
                              <Download className="w-3 h-3" />
                            ) : (
                              <ExternalLink className="w-3 h-3" />
                            )}
                            {link.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </aside>
  );
};
