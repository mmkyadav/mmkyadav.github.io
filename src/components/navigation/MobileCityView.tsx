"use client";

import React from "react";
import { Download, ExternalLink, Layers } from "lucide-react";
import type { Building, District, DistrictId } from "@/types/city";
import { DISTRICTS } from "@/data/districts";
import { BUILDINGS } from "@/data/buildings";

interface MobileCityViewProps {
  selectedDistrict: District;
  selectedBuilding: Building | null;
  onSelectDistrict: (districtId: DistrictId) => void;
  onSelectBuilding: (building: Building | null) => void;
}

export const MobileCityView: React.FC<MobileCityViewProps> = ({
  selectedDistrict,
  selectedBuilding,
  onSelectDistrict,
  onSelectBuilding,
}) => {
  const districtBuildings = BUILDINGS.filter(
    (b) => b.districtId === selectedDistrict.id
  );

  return (
    <div className="md:hidden min-h-screen blueprint-grid-bg text-[#E5F4FF] pb-16">
      {/* Compact Header */}
      <header className="sticky top-0 z-20 border-b border-[#397F9F]/50 bg-[#071426]/95 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] tracking-[0.16em] text-[#A9DFFF] uppercase">
              MK-001 // The Living Blueprint
            </div>
            <h1 className="font-heading text-base font-semibold text-[#E5F4FF]">
              Mungara Muddu Krishna Yadav
            </h1>
          </div>
          <a
            href="/Krishna_Yadav_Resume_.pdf"
            download="Krishna_Yadav_Resume_.pdf"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase bg-[#102B43] text-[#FFAB69] border border-[#FFAB69]/60 rounded-sm shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Resume
          </a>
        </div>
      </header>

      {/* Simplified Interactive Blueprint Mini-Map (Zero continuous rotation) */}
      <section className="px-4 pt-4">
        <div className="border border-[#397F9F]/50 bg-[#071426]/90 rounded-sm p-3">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#A9DFFF] uppercase mb-2">
            <span>City Masterplan Sector Map</span>
            <span className="text-[#FFAB69]">Tap a District</span>
          </div>
          <svg
            viewBox="-540 -460 1080 980"
            className="w-full h-56"
            role="img"
            aria-label="Simplified mobile city masterplan"
          >
            {/* Crosshair axes */}
            <line x1="-480" y1="0" x2="480" y2="0" stroke="#397F9F" strokeOpacity={0.35} />
            <line x1="0" y1="-420" x2="0" y2="470" stroke="#397F9F" strokeOpacity={0.35} />
            <circle cx="0" cy="0" r="24" fill="none" stroke="#FFAB69" strokeWidth={2.5} />

            {DISTRICTS.map((d) => {
              const active = d.id === selectedDistrict.id;
              return (
                <g
                  key={d.id}
                  onClick={() => {
                    onSelectDistrict(d.id);
                    onSelectBuilding(null);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={d.x - d.zoneWidth / 2}
                    y={d.y - d.zoneDepth / 2}
                    width={d.zoneWidth}
                    height={d.zoneDepth}
                    rx={8}
                    fill={active ? "#FFAB69" : "#102B43"}
                    fillOpacity={active ? 0.22 : 0.45}
                    stroke={active ? "#FFAB69" : "#A9DFFF"}
                    strokeWidth={active ? 3.5 : 1.8}
                  />
                  <text
                    x={d.x}
                    y={d.y - 6}
                    textAnchor="middle"
                    fill={active ? "#FFAB69" : "#E5F4FF"}
                    fontSize="26"
                    fontWeight="700"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {d.code}
                  </text>
                  <text
                    x={d.x}
                    y={d.y + 26}
                    textAnchor="middle"
                    fill="#A9DFFF"
                    fontSize="20"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {d.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-center font-mono text-[10px] tracking-widest uppercase text-[#A9DFFF]/80 mt-2">
            Scroll to navigate city
          </p>
        </div>
      </section>

      {/* Touch-friendly District Pills */}
      <nav aria-label="Mobile district selector" className="px-4 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {DISTRICTS.map((d) => {
            const active = d.id === selectedDistrict.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onSelectDistrict(d.id);
                  onSelectBuilding(null);
                }}
                className={`px-2.5 py-1.5 font-mono text-[11px] uppercase rounded-sm border transition-colors ${
                  active
                    ? "bg-[#FFAB69]/20 text-[#FFAB69] border-[#FFAB69]"
                    : "bg-[#102B43]/60 text-[#E5F4FF]/85 border-[#397F9F]/40"
                }`}
              >
                {d.code} {d.shortName}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active District & Building Content */}
      <main className="px-4 pt-4 space-y-3">
        <div className="border border-[#397F9F]/50 bg-[#102B43]/35 p-3.5 rounded-sm">
          <div className="font-mono text-[10px] text-[#FFAB69] uppercase tracking-wider">
            {selectedDistrict.code} {"//"} {selectedDistrict.tagline}
          </div>
          <h2 className="font-heading text-lg font-semibold text-[#E5F4FF] mt-0.5">
            {selectedDistrict.name}
          </h2>
          <p className="text-xs text-[#E5F4FF]/85 mt-1 leading-relaxed">
            {selectedDistrict.description}
          </p>
        </div>

        {districtBuildings.map((b) => {
          const isOpen = selectedBuilding?.id === b.id;
          return (
            <div
              key={b.id}
              className="border border-[#397F9F]/50 bg-[#071426]/90 rounded-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onSelectBuilding(isOpen ? null : b)}
                className="w-full text-left p-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-mono text-[10px] text-[#FFAB69]">{b.code}</div>
                  <div className="font-heading text-sm font-semibold text-[#E5F4FF]">
                    {b.name}
                  </div>
                  <div className="text-xs text-[#A9DFFF]/80">{b.subtitle}</div>
                </div>
                <span className="font-mono text-xs text-[#A9DFFF] shrink-0">
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-1 border-t border-[#397F9F]/30 space-y-2.5 text-xs">
                  <p className="text-[#E5F4FF]/90 leading-relaxed">{b.summary}</p>
                  {b.layers && (
                    <div className="space-y-1.5 bg-[#102B43]/40 p-2.5 rounded-sm">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#FFAB69] uppercase">
                        <Layers className="w-3 h-3" />
                        Architectural Layers
                      </div>
                      {b.layers.map((l) => (
                        <div key={l.id} className="border-l border-[#A9DFFF]/50 pl-2">
                          <div className="font-mono text-[11px] text-[#E5F4FF]">
                            {l.label} — <span className="text-[#A9DFFF]/75">{l.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {b.highlights && (
                    <ul className="space-y-1 text-[#E5F4FF]/85">
                      {b.highlights.map((h, i) => (
                        <li key={i}>▸ {h}</li>
                      ))}
                    </ul>
                  )}
                  {b.techStack && (
                    <div className="flex flex-wrap gap-1">
                      {b.techStack.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 font-mono text-[10px] bg-[#102B43] text-[#A9DFFF] border border-[#397F9F]/40 rounded-sm"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {b.links && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {b.links.map((l) => (
                        <a
                          key={l.label}
                          href={l.href}
                          target={l.href.endsWith(".pdf") ? undefined : "_blank"}
                          rel={l.href.endsWith(".pdf") ? undefined : "noopener noreferrer"}
                          download={
                            l.href.endsWith(".pdf")
                              ? "Krishna_Yadav_Resume_.pdf"
                              : undefined
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[11px] uppercase bg-[#FFAB69]/15 text-[#FFAB69] border border-[#FFAB69]/60 rounded-sm"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
};
