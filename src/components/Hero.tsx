import React, { useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { COMPANY_INFO, ServiceId } from '../data/catalog';

interface HeroProps {
  onRequestQuote: () => void;
  onSelectZoneForQuote: (serviceId: ServiceId) => void;
}

type EnvelopeZone = 'attic' | 'walls' | 'crawl';

const ENVELOPE_ZONES: Record<
  EnvelopeZone,
  {
    label: string;
    serviceId: ServiceId;
    spec: string;
    description: string;
    rebate: string;
  }
> = {
  attic: {
    label: 'Attic Insulation, Radiant Barrier & Knee Walls',
    serviceId: 'attic-insulation',
    spec: 'R-38 to R-49 · Foil Roof / Knee Walls',
    description:
      'Department of Energy #1 way to save on utilities. Choose attic insulation alone, attic + radiant barrier, or radiant barrier knee walls.',
    rebate: 'Up to $700 Duke Energy rebate eligible',
  },
  walls: {
    label: 'Walls & Inside AirSeal',
    serviceId: 'airseal-weatherization',
    spec: 'AirSeal · Weatherization · Coded Cavities',
    description:
      'Seals off escaping emissions, bypass drafts, and wall thermal bridges for cleaner indoor air.',
    rebate: 'Federal tax incentives & credits eligible',
  },
  crawl: {
    label: 'Crawl Space Insulation & Encapsulation',
    serviceId: 'crawl-space-insulation',
    spec: 'Subfloor R-19 · Vapor Barrier · Mold Prevention',
    description:
      'Installs subfloor & rim joist crawl space insulation and seals damp earth moisture to protect floors and indoor air.',
    rebate: 'Includes custom mold prevention plans',
  },
};

const PROOF_METRICS = [
  { value: 'Est. 2009', label: 'Founded by Christopher Boles' },
  { value: 'Up to $700', label: 'Duke Energy Customer Rebate' },
  { value: 'BPI', label: 'Certified Building Performance' },
  { value: '12+ Trades', label: 'Full-Envelope Residential Care' },
];

export const Hero: React.FC<HeroProps> = ({ onRequestQuote, onSelectZoneForQuote }) => {
  const [activeZone, setActiveZone] = useState<EnvelopeZone>('attic');
  const zoneInfo = ENVELOPE_ZONES[activeZone];

  return (
    <section id="top" className="pt-10 pb-16 md:pt-14 md:pb-20 border-b border-slate-200 bg-[#F8FAFC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Brand Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-medium text-slate-600 tracking-wide mb-4">
                {COMPANY_INFO.legalName}
                <span aria-hidden="true" className="mx-2 text-slate-400">
                  ·
                </span>
                Established {COMPANY_INFO.established}
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#0F172A] leading-[1.08] mb-5"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Seal your home envelope. Lower utility bills and breathe easier.
              </h1>

              <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-[56ch] mb-6">
                Welcome to {COMPANY_INFO.legalName}. We insulate attics, crawl spaces, walls, and
                new residential construction using today&apos;s coded insulation products—helping
                seal off escaping emissions and lower high utility costs.
              </p>

              <div className="p-4 rounded-xl bg-white border border-slate-200 mb-7">
                <p className="text-xs font-semibold text-[#15803D] mb-1">
                  U.S. Department of Energy Guidance
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  &ldquo;{COMPANY_INFO.doeQuote}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]"
              >
                <span>Request Free Estimate</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={`tel:${COMPANY_INFO.officePhone}`}
                className="inline-flex items-center gap-2 min-h-[44px] px-3 text-sm font-semibold text-[#0F172A] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#15803D]" />
                <span>{COMPANY_INFO.officePhone}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Thermal Envelope Cutaway */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl border border-slate-200 bg-[#0F172A] text-white p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="text-xs font-mono text-slate-300 tracking-wide">
                  Interactive Envelope Cutaway
                </span>
                <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg">
                  {(Object.keys(ENVELOPE_ZONES) as EnvelopeZone[]).map((key) => {
                    const active = activeZone === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveZone(key)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#15803D] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {key === 'attic' ? 'Attic' : key === 'walls' ? 'Walls & Seal' : 'Crawl Space'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Architectural House Thermal Diagram */}
              <div className="relative flex-1 min-h-[210px] flex items-center justify-center my-2">
                <svg viewBox="0 0 460 270" className="w-full h-full max-h-[260px]" aria-hidden="true">
                  {/* Subtle Grid */}
                  <defs>
                    <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#334155" strokeWidth="0.6" />
                    </pattern>
                  </defs>
                  <rect width="460" height="270" rx="10" fill="#0B1220" />
                  <rect width="460" height="270" rx="10" fill="url(#hero-grid)" opacity="0.6" />

                  {/* Attic Zone */}
                  <g
                    onClick={() => setActiveZone('attic')}
                    className="cursor-pointer"
                  >
                    <polygon
                      points="70,112 230,28 390,112"
                      fill={activeZone === 'attic' ? '#15803D' : '#1E293B'}
                      fillOpacity={activeZone === 'attic' ? 0.55 : 0.9}
                      stroke={activeZone === 'attic' ? '#4ADE80' : '#64748B'}
                      strokeWidth="2.5"
                    />
                    <polyline
                      points="82,108 230,34 378,108"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3"
                      strokeDasharray="6 3"
                    />
                    <rect
                      x="78"
                      y="98"
                      width="304"
                      height="16"
                      rx="2"
                      fill={activeZone === 'attic' ? '#22C55E' : '#334155'}
                      fillOpacity="0.85"
                    />
                    <text
                      x="230"
                      y="78"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      ATTIC + RADIANT BARRIER
                    </text>
                  </g>

                  {/* Main Living & Wall AirSeal Zone */}
                  <g
                    onClick={() => setActiveZone('walls')}
                    className="cursor-pointer"
                  >
                    <rect
                      x="78"
                      y="114"
                      width="304"
                      height="82"
                      fill={activeZone === 'walls' ? '#0369A1' : '#1E293B'}
                      fillOpacity={activeZone === 'walls' ? 0.45 : 0.85}
                      stroke={activeZone === 'walls' ? '#38BDF8' : '#64748B'}
                      strokeWidth="2.5"
                    />
                    <rect
                      x="78"
                      y="114"
                      width="14"
                      height="82"
                      fill={activeZone === 'walls' ? '#22C55E' : '#475569'}
                    />
                    <rect
                      x="368"
                      y="114"
                      width="14"
                      height="82"
                      fill={activeZone === 'walls' ? '#22C55E' : '#475569'}
                    />
                    <rect x="198" y="138" width="64" height="36" rx="2" fill="#0F172A" stroke="#64748B" />
                    <text
                      x="230"
                      y="160"
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      AIRSEAL + WALLS
                    </text>
                  </g>

                  {/* Crawl Space Encapsulation Zone */}
                  <g
                    onClick={() => setActiveZone('crawl')}
                    className="cursor-pointer"
                  >
                    <rect
                      x="78"
                      y="196"
                      width="304"
                      height="46"
                      fill={activeZone === 'crawl' ? '#15803D' : '#0F172A'}
                      fillOpacity={activeZone === 'crawl' ? 0.4 : 0.95}
                      stroke={activeZone === 'crawl' ? '#4ADE80' : '#64748B'}
                      strokeWidth="2.5"
                    />
                    <polyline
                      points="86,204 86,236 374,236 374,204"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3.5"
                    />
                    <text
                      x="230"
                      y="223"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      CRAWL SPACE ENCAPSULATION + VAPOR BARRIER
                    </text>
                  </g>
                </svg>
              </div>

              {/* Active Zone Telemetry Strip */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#4ADE80] mb-1">{zoneInfo.spec}</p>
                  <p className="text-sm font-semibold text-white">{zoneInfo.label}</p>
                  <p className="text-xs text-slate-300 mt-0.5 max-w-md">{zoneInfo.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectZoneForQuote(zoneInfo.serviceId)}
                  className="px-4 py-2 min-h-[40px] text-xs font-semibold text-[#0F172A] bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Quote This Zone
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {PROOF_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {metric.value}
              </p>
              <p className="text-sm text-slate-600 mt-1">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
