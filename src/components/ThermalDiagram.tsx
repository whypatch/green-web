import React from 'react';
import { DiagramType } from '../data/catalog';

interface ThermalDiagramProps {
  type: DiagramType;
  className?: string;
}

export const ThermalDiagram: React.FC<ThermalDiagramProps> = ({ type, className = '' }) => {
  return (
    <div
      className={`relative w-full h-full bg-[#0F172A] overflow-hidden flex items-center justify-center ${className}`}
    >
      {/* Subtle Architectural Blueprint Grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${type}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#64748B" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${type})`} />
      </svg>

      {type === 'attic-only' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Roof Truss */}
          <polygon
            points="40,150 210,42 380,150"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          {/* Eave Soffit Baffles */}
          <path d="M56 146 L108 112" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M364 146 L312 112" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
          {/* Attic Floor / Deep R-49 Blown-In Layer */}
          <rect x="46" y="142" width="328" height="40" rx="4" fill="#15803D" fillOpacity="0.88" />
          <path
            d="M46 146 Q 70 134, 94 146 T 142 146 T 190 146 T 238 146 T 286 146 T 334 146 T 374 146"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2"
          />
          {/* Depth Gauge Marker */}
          <line x1="210" y1="112" x2="210" y2="182" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="135" y="194" width="150" height="24" rx="4" fill="#1E293B" stroke="#334155" />
          <text
            x="210"
            y="210"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            R-49 BLOWN-IN ATTIC
          </text>
        </svg>
      )}

      {type === 'attic-radiant' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Roof Truss */}
          <polygon
            points="40,150 210,42 380,150"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          {/* Radiant Foil Under Roof Deck */}
          <polyline
            points="54,146 210,48 366,146"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeDasharray="6 3"
          />
          {/* Attic Floor / Blown-in Insulation Layer */}
          <rect x="46" y="150" width="328" height="32" rx="4" fill="#15803D" fillOpacity="0.85" />
          <path
            d="M46 156 Q 70 144, 94 156 T 142 156 T 190 156 T 238 156 T 286 156 T 334 156 T 374 156"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2"
          />
          {/* Baffle Airflow Arrows */}
          <path d="M68 140 L108 114" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M352 140 L312 114" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
          {/* Dimension / R-Value Callouts */}
          <rect x="135" y="194" width="150" height="24" rx="4" fill="#1E293B" stroke="#334155" />
          <text
            x="210"
            y="210"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            R-49 ATTIC + FOIL
          </text>
        </svg>
      )}

      {type === 'attic-restore-package' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Roof Truss */}
          <polygon
            points="40,152 210,40 380,152"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          {/* Continuous AirSeal Layer along Attic Deck */}
          <line x1="48" y1="152" x2="372" y2="152" stroke="#38BDF8" strokeWidth="4" />
          {/* Fresh Blown-In R-49 Layer */}
          <rect x="48" y="118" width="324" height="32" rx="3" fill="#15803D" fillOpacity="0.88" />
          <path
            d="M48 122 Q 72 110, 96 122 T 144 122 T 192 122 T 240 122 T 288 122 T 336 122 T 372 122"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2"
          />
          {/* Eave Soffit Baffles */}
          <path d="M58 144 L106 112" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M362 144 L314 112" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
          {/* 3-Step Label */}
          <rect x="78" y="182" width="264" height="26" rx="4" fill="#1E293B" stroke="#334155" />
          <text
            x="210"
            y="199"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
          >
            VAC OUT + AIRSEAL + NEW R-49
          </text>
        </svg>
      )}

      {type === 'radiant-knee-walls' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Roof Slope & Bonus Room Outline */}
          <polygon
            points="44,174 210,44 376,174"
            fill="#1E293B"
            fillOpacity="0.45"
            stroke="#64748B"
            strokeWidth="2"
          />
          {/* Bonus Room Drywall Ceiling & Knee Walls */}
          <polyline
            points="116,174 116,118 154,88 266,88 304,118 304,174"
            fill="#0F172A"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          {/* Vertical Knee Wall Framing + Batts */}
          <rect x="100" y="118" width="16" height="56" rx="2" fill="#15803D" fillOpacity="0.9" />
          <rect x="304" y="118" width="16" height="56" rx="2" fill="#15803D" fillOpacity="0.9" />
          {/* Radiant Barrier Foil Facing Unconditioned Attic Cavities */}
          <line x1="97" y1="116" x2="97" y2="174" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="6 3" />
          <line x1="323" y1="116" x2="323" y2="174" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="6 3" />
          {/* Attic Floor Strip */}
          <line x1="44" y1="174" x2="376" y2="174" stroke="#4ADE80" strokeWidth="2.5" />
          <rect x="115" y="192" width="190" height="24" rx="4" fill="#1E293B" stroke="#334155" />
          <text
            x="210"
            y="208"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            FOIL KNEE WALL SEAL
          </text>
        </svg>
      )}

      {type === 'crawl-insulation' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Subfloor Deck */}
          <rect x="48" y="60" width="324" height="16" fill="#334155" stroke="#64748B" />
          {/* Rim Joist Foam Seals */}
          <rect x="52" y="76" width="14" height="24" rx="2" fill="#38BDF8" fillOpacity="0.85" />
          <rect x="354" y="76" width="14" height="24" rx="2" fill="#38BDF8" fillOpacity="0.85" />
          {/* Joist Bays + R-19 Subfloor Batts */}
          {[72, 128, 184, 240, 296].map((x) => (
            <g key={x}>
              <rect x={x} y="76" width="46" height="24" rx="2" fill="#15803D" fillOpacity="0.88" />
              <line x1={x + 4} y1="100" x2={x + 42} y2="100" stroke="#4ADE80" strokeWidth="2" />
            </g>
          ))}
          {/* Foundation Walls */}
          <rect x="48" y="100" width="16" height="92" fill="#475569" />
          <rect x="356" y="100" width="16" height="92" fill="#475569" />
          <rect x="198" y="100" width="24" height="92" fill="#475569" />
          {/* Label */}
          <rect x="108" y="138" width="204" height="24" rx="4" fill="#0F172A" stroke="#334155" />
          <text
            x="210"
            y="154"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            R-19 SUBFLOOR + RIM SEAL
          </text>
        </svg>
      )}

      {type === 'crawl-encapsulation' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Subfloor Joist Deck */}
          <rect x="48" y="64" width="324" height="16" fill="#334155" stroke="#64748B" />
          {/* Joist Insulation Batts */}
          {[72, 128, 184, 240, 296].map((x) => (
            <rect key={x} x={x} y="80" width="46" height="18" rx="2" fill="#15803D" fillOpacity="0.8" />
          ))}
          {/* Foundation Masonry Walls */}
          <rect x="48" y="80" width="18" height="114" fill="#475569" />
          <rect x="354" y="80" width="18" height="114" fill="#475569" />
          {/* Center Support Pier */}
          <rect x="198" y="80" width="24" height="108" fill="#475569" />
          {/* Heavy-Mil Vapor Barrier Liner Wrapping Walls, Pier & Floor */}
          <polyline
            points="66,94 66,188 194,188 194,104 226,104 226,188 354,188 354,94"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="66" y="188" width="288" height="10" fill="#0284C7" fillOpacity="0.35" />
          <rect x="122" y="128" width="176" height="24" rx="4" fill="#1E293B" stroke="#334155" />
          <text
            x="210"
            y="144"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            16-MIL VAPOR SEAL
          </text>
        </svg>
      )}

      {type === 'airseal-envelope' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* House Cross-Section */}
          <polygon
            points="70,104 210,36 350,104 350,192 70,192"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="2"
          />
          {/* Continuous AirSeal Perimeter */}
          <polygon
            points="76,108 210,44 344,108 344,186 76,186"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3"
            strokeDasharray="8 4"
          />
          {/* Rim Joist & Top Plate Seal Nodes */}
          {[
            [92, 108],
            [210, 108],
            [328, 108],
            [92, 182],
            [328, 182],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="7" fill="#15803D" stroke="#4ADE80" strokeWidth="2" />
            </g>
          ))}
          <line x1="76" y1="108" x2="344" y2="108" stroke="#38BDF8" strokeWidth="2" />
          <rect x="130" y="136" width="160" height="24" rx="4" fill="#0F172A" stroke="#334155" />
          <text
            x="210"
            y="152"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            AIRSEAL BYPASS LOCK
          </text>
        </svg>
      )}

      {type === 'wall-densepack' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Wall Stud Bays */}
          <rect x="64" y="44" width="292" height="152" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          {[116, 176, 236, 296].map((x) => (
            <rect key={x} x={x} y="44" width="12" height="152" fill="#475569" />
          ))}
          {/* Dense Cavity Fill */}
          {[70, 132, 192, 252, 312].map((x) => (
            <rect key={x} x={x} y="52" width="40" height="136" rx="2" fill="#15803D" fillOpacity="0.82" />
          ))}
          {/* Junction Box Cutout Fit */}
          <rect x="198" y="114" width="28" height="22" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="130" y="164" width="160" height="22" rx="4" fill="#0F172A" stroke="#334155" />
          <text
            x="210"
            y="179"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            R-15 CODED CAVITIES
          </text>
        </svg>
      )}

      {type === 'removal-remediation' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Before / After Split */}
          <rect x="44" y="48" width="154" height="144" rx="6" fill="#1E293B" stroke="#475569" />
          <rect x="222" y="48" width="154" height="144" rx="6" fill="#1E293B" stroke="#4ADE80" />
          {/* Left: Legacy Matted Debris */}
          <path
            d="M54 150 C 80 132, 108 164, 138 142 C 160 128, 178 158, 188 148 L 188 180 L 54 180 Z"
            fill="#64748B"
            fillOpacity="0.7"
          />
          <text
            x="121"
            y="84"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            OLD DEBRIS OUT
          </text>
          {/* Right: Clean Antimicrobial + Fresh R-49 */}
          <rect x="232" y="138" width="134" height="42" rx="3" fill="#15803D" fillOpacity="0.88" />
          <line x1="232" y1="138" x2="366" y2="138" stroke="#38BDF8" strokeWidth="2.5" />
          <text
            x="299"
            y="84"
            textAnchor="middle"
            fill="#4ADE80"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            CLEAN + MOLD PLAN
          </text>
          <path d="M202 120 L218 120" stroke="#38BDF8" strokeWidth="2.5" />
        </svg>
      )}

      {type === 'junk-cleanout' && (
        <svg viewBox="0 0 420 240" className="relative w-full h-full p-5" aria-hidden="true">
          {/* Before / After Cleanout Bays */}
          <rect x="44" y="48" width="154" height="144" rx="6" fill="#1E293B" stroke="#475569" />
          <rect x="222" y="48" width="154" height="144" rx="6" fill="#1E293B" stroke="#4ADE80" />
          {/* Left: Stacked Junk / Clutter Shapes */}
          <rect x="64" y="136" width="44" height="40" rx="3" fill="#64748B" fillOpacity="0.75" />
          <rect x="114" y="122" width="52" height="54" rx="3" fill="#475569" fillOpacity="0.85" />
          <rect x="82" y="106" width="38" height="30" rx="3" fill="#94A3B8" fillOpacity="0.6" />
          <text
            x="121"
            y="80"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            JUNK &amp; CLUTTER
          </text>
          {/* Right: Cleared Framing + Swept Floor */}
          <line x1="238" y1="176" x2="360" y2="176" stroke="#4ADE80" strokeWidth="3" />
          {[254, 286, 318, 348].map((x) => (
            <line key={x} x1={x} y1="108" x2={x} y2="176" stroke="#334155" strokeWidth="4" />
          ))}
          <text
            x="299"
            y="80"
            textAnchor="middle"
            fill="#4ADE80"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            CLEARED &amp; SWEPT
          </text>
          <path d="M202 120 L218 120" stroke="#38BDF8" strokeWidth="2.5" />
        </svg>
      )}
    </div>
  );
};
