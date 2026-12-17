import React from 'react';
import { ArrowRight, ExternalLink, Phone } from 'lucide-react';
import {
  AFFILIATES,
  COMPANY_INFO,
  PARTNER_REFERENCES,
  TEAM_MEMBERS,
} from '../data/catalog';

interface RebatesAndAboutSectionProps {
  facebookUrl: string;
  onRequestQuote: () => void;
}

export const RebatesAndAboutSection: React.FC<RebatesAndAboutSectionProps> = ({
  facebookUrl,
  onRequestQuote,
}) => {
  return (
    <>
      {/* Promotions, Rebates & Tax Incentives */}
      <section id="rebates" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 p-8 md:p-10 rounded-2xl bg-[#0F172A] text-white flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#4ADE80] tracking-wide mb-3">
                  Promotions &amp; Utility Incentives
                </p>
                <h2
                  className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white mb-4"
                  style={{ textWrap: 'balance' }}
                >
                  Duke Energy customers may qualify for up to a $700 rebate.
                </h2>
                <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-xl mb-6">
                  Upgrading attic insulation and sealing air leaks lowers monthly heating and
                  cooling loads immediately. Qualifying residential customers served by Duke Energy
                  can pair utility rebates with federal energy-efficiency tax incentives and credits.
                </p>
              </div>

              <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-8">
                  <div>
                    <p className="font-mono text-2xl font-bold text-[#4ADE80] tabular-nums">
                      $700
                    </p>
                    <p className="text-xs text-slate-300">Duke Energy Rebate</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold text-white tabular-nums">
                      Tax Credits
                    </p>
                    <p className="text-xs text-slate-300">Energy Efficiency Incentives</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#0F172A] bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span>Check Eligibility in Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 p-8 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 tracking-wide mb-3">
                  Who We Are
                </p>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] mb-3">
                  Established in {COMPANY_INFO.established} by {COMPANY_INFO.founder}.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {COMPANY_INFO.dbaName} provides expert insulation services that save you money and
                  help you breathe easier in a clean environment. By sealing off escaping emissions
                  from your home or office, we reduce utility waste, improve indoor comfort, and
                  support healthier living spaces.
                </p>
              </div>

              <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`tel:${COMPANY_INFO.officePhone}`}
                  className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#15803D] hover:underline tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{COMPANY_INFO.officePhone}</span>
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:underline"
                >
                  <span>Facebook Job Photos</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {COMPANY_INFO.email}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team, Affiliates & Commercial References */}
      <section id="about" className="py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 space-y-16">
          {/* Leadership & Estimates Team */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-medium text-slate-500 tracking-wide mb-2">Our Team</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A]">
                  Direct access to ownership and estimating.
                </h2>
              </div>
              <a
                href={`tel:${COMPANY_INFO.officePhone}`}
                className="inline-flex items-center gap-2 text-sm font-mono font-semibold text-[#15803D] hover:underline tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>Office: {COMPANY_INFO.officePhone}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.name}
                  className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">{member.name}</h3>
                    <p className="text-sm text-slate-600 mt-1">{member.role}</p>
                  </div>
                  {member.phone && (
                    <a
                      href={`tel:${member.phone}`}
                      className="mt-4 pt-3 border-t border-slate-100 text-xs font-mono font-medium text-[#15803D] hover:underline tabular-nums inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{member.phone}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Affiliates & Builder / Commercial References */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 p-7 rounded-2xl bg-white border border-slate-200">
              <p className="text-xs font-medium text-slate-500 tracking-wide mb-2">
                Industry Affiliates
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-5">
                Certified &amp; Affiliated Partners
              </h3>
              <ul className="divide-y divide-slate-100">
                {AFFILIATES.map((partner) => (
                  <li key={partner} className="py-3 text-sm font-medium text-slate-800">
                    {partner}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 p-7 rounded-2xl bg-white border border-slate-200">
              <p className="text-xs font-medium text-slate-500 tracking-wide mb-2">
                Trusted By Local Homeowners, Builders &amp; Partners
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-5">
                References
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PARTNER_REFERENCES.map((ref) => (
                  <div
                    key={`${ref.name}-${ref.organization}`}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200"
                  >
                    <p className="font-display text-sm font-bold text-[#0F172A]">{ref.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{ref.organization}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
