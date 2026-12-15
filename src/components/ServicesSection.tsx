import React, { useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import {
  CORE_SERVICE_LIST,
  MATERIAL_HIGHLIGHTS,
  MaterialHighlight,
  SERVICES,
  ServiceId,
  SPECIALTY_OPTIONS,
} from '../data/catalog';

interface ServicesSectionProps {
  selectedServices: ServiceId[];
  onSelectServiceForQuote: (serviceId: ServiceId) => void;
  onSelectMaterialForQuote: (materialName: string) => void;
}

const MaterialPhotoCard: React.FC<{
  material: MaterialHighlight;
  onSelectMaterialForQuote: (materialName: string) => void;
}> = ({ material, onSelectMaterialForQuote }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        {!imgError ? (
          <img
            src={material.imageSrc}
            alt={material.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-[#15803D]/40 flex flex-col items-center justify-center p-6 text-center text-white">
            <Layers className="w-8 h-8 text-[#4ADE80] mb-3" />
            <p className="font-display text-lg font-bold">{material.name}</p>
            <p className="text-xs text-slate-300 mt-1">{material.brandLabel}</p>
          </div>
        )}
      </div>

      <div className="p-7 flex-1 flex flex-col justify-between gap-5">
        <div>
          <p className="text-xs font-mono font-medium text-[#15803D] mb-2">
            {material.brandLabel}
          </p>
          <h4 className="font-display text-xl font-bold tracking-tight text-[#0F172A] mb-2.5">
            {material.name}
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{material.summary}</p>
          <ul className="space-y-2 border-t border-slate-100 pt-4">
            {material.applications.map((item) => (
              <li key={item} className="text-sm text-slate-700 flex gap-2.5">
                <span aria-hidden="true" className="text-[#15803D] font-semibold">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => onSelectMaterialForQuote(material.name)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-medium text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-lg hover:border-[#0F172A] transition-colors whitespace-nowrap self-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
        >
          <span>Request Quote with {material.id === 'knauf' ? 'Knauf' : 'PINK®'}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  selectedServices,
  onSelectServiceForQuote,
  onSelectMaterialForQuote,
}) => {
  return (
    <section id="services" className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 tracking-wide mb-3">
              Insulation, Weatherization &amp; Cleanout Services
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#0F172A]"
              style={{ textWrap: 'balance' }}
            >
              Coded insulation solutions tailored for residential homes and new builds.
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
            Every option is tailored to your home&apos;s square footage and energy goals using
            today&apos;s standard of quality coded insulation products.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {SERVICES.map((service) => {
            const isSelected = selectedServices.includes(service.id);
            const spanClass = service.fullWidthPackage
              ? 'md:col-span-2 lg:col-span-3'
              : service.featured
                ? 'lg:col-span-2'
                : 'lg:col-span-1';

            return (
              <article
                key={service.id}
                className={`${spanClass} flex flex-col justify-between p-7 rounded-2xl border transition-colors duration-150 ${
                  service.fullWidthPackage
                    ? isSelected
                      ? 'bg-emerald-50/60 border-[#15803D]'
                      : 'bg-[#0F172A] text-white border-slate-800'
                    : isSelected
                      ? 'bg-emerald-50/40 border-[#15803D]'
                      : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span
                      className={`text-xs font-mono font-medium tabular-nums ${
                        service.fullWidthPackage && !isSelected
                          ? 'text-[#4ADE80]'
                          : 'text-slate-500'
                      }`}
                    >
                      {service.categoryLabel}
                      <span
                        aria-hidden="true"
                        className={`mx-2 ${
                          service.fullWidthPackage && !isSelected
                            ? 'text-slate-600'
                            : 'text-slate-300'
                        }`}
                      >
                        /
                      </span>
                      {service.turnaround}
                    </span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        service.fullWidthPackage && !isSelected
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      Quoted by Sq. Ft.
                    </span>
                  </div>

                  <h3
                    className={`font-display text-xl ${
                      service.fullWidthPackage ? 'md:text-2xl' : ''
                    } font-bold tracking-tight mb-3 ${
                      service.fullWidthPackage && !isSelected ? 'text-white' : 'text-[#0F172A]'
                    }`}
                  >
                    {service.index}. {service.title}
                  </h3>

                  <p
                    className={`text-sm leading-relaxed mb-5 ${
                      service.fullWidthPackage ? 'max-w-3xl' : ''
                    } ${
                      service.fullWidthPackage && !isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {service.summary}
                  </p>

                  <ul
                    className={`mb-6 pt-4 border-t ${
                      service.fullWidthPackage
                        ? 'grid grid-cols-1 md:grid-cols-3 gap-5'
                        : 'space-y-2'
                    } ${
                      service.fullWidthPackage && !isSelected
                        ? 'border-slate-800'
                        : 'border-slate-200/80'
                    }`}
                  >
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className={`text-sm leading-snug flex gap-2.5 ${
                          service.fullWidthPackage && !isSelected
                            ? 'text-slate-200'
                            : 'text-slate-700'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`font-semibold ${
                            service.fullWidthPackage && !isSelected
                              ? 'text-[#4ADE80]'
                              : 'text-[#15803D]'
                          }`}
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectServiceForQuote(service.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                      isSelected
                        ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                        : service.fullWidthPackage
                          ? 'bg-white text-[#0F172A] hover:bg-slate-100'
                          : 'bg-white text-[#0F172A] border border-slate-200 hover:border-[#0F172A]'
                    }`}
                  >
                    <span>
                      {isSelected
                        ? 'Added to Quote'
                        : service.fullWidthPackage
                          ? 'Quote Full Attic Restoration Package'
                          : 'Quote This Service'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  {service.rebateEligible && (
                    <span
                      className={`text-xs font-medium ${
                        service.fullWidthPackage && !isSelected
                          ? 'text-[#4ADE80]'
                          : 'text-[#15803D]'
                      }`}
                    >
                      Rebate &amp; Tax Credit Eligible
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Complete Core Services & Specialty Options Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] mb-14">
          <div className="lg:col-span-7">
            <h3 className="font-display text-base font-bold text-[#0F172A] mb-3">
              Full Service Capabilities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm text-slate-700">
              {CORE_SERVICE_LIST.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-[#15803D] font-semibold">
                    ·
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-7">
            <h3 className="font-display text-base font-bold text-[#0F172A] mb-3">
              Specialty Service Options
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {SPECIALTY_OPTIONS.map((opt) => (
                <li key={opt} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-[#0369A1] font-semibold">
                    —
                  </span>
                  <span>{opt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Materials We Use & Install Showcase */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-slate-500 tracking-wide mb-2">
                Materials We Use
              </p>
              <h3
                className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#0F172A]"
                style={{ textWrap: 'balance' }}
              >
                Installed exclusively with Knauf and Owens Corning PINK® insulation.
              </h3>
            </div>
            <p className="text-sm text-slate-600 max-w-sm">
              Trusted residential fiberglass materials stocked through our local supply partners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MATERIAL_HIGHLIGHTS.map((material) => (
              <MaterialPhotoCard
                key={material.id}
                material={material}
                onSelectMaterialForQuote={onSelectMaterialForQuote}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
