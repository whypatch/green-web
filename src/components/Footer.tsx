import React from 'react';
import { ExternalLink } from 'lucide-react';
import { COMPANY_INFO } from '../data/catalog';

interface FooterProps {
  facebookUrl: string;
  onOpenOwnerPortal: () => void;
  isTeamSignedIn: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  facebookUrl,
  onOpenOwnerPortal,
  isTeamSignedIn,
}) => {
  return (
    <footer className="bg-[#0F172A] text-slate-300 py-14">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-bold tracking-tight text-white mb-3">
              {COMPANY_INFO.legalName}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Established in {COMPANY_INFO.established} by {COMPANY_INFO.founder}. Serving
              residential homes, new construction, and home remodels with quality coded insulation
              products.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <p className="font-display text-xs font-semibold text-white tracking-wide mb-3">
              Navigation
            </p>
            <div>
              <a href="#services" className="hover:text-white transition-colors">
                Services
              </a>
            </div>
            <div>
              <a href="#gallery" className="hover:text-white transition-colors">
                Project Gallery
              </a>
            </div>
            <div>
              <a href="#rebates" className="hover:text-white transition-colors">
                Rebates &amp; Tax Credits
              </a>
            </div>
            <div>
              <a href="#about" className="hover:text-white transition-colors">
                Team &amp; References
              </a>
            </div>
            <div>
              <a href="#quote" className="hover:text-white transition-colors">
                Request Quote
              </a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="font-display text-xs font-semibold text-white tracking-wide mb-3">
              Contact &amp; Office
            </p>
            <p className="font-mono text-xs text-slate-300 tabular-nums">
              Office (Katie Katz):{' '}
              <a href={`tel:${COMPANY_INFO.officePhone}`} className="hover:text-white underline">
                {COMPANY_INFO.officePhone}
              </a>
            </p>
            <p className="font-mono text-xs text-[#4ADE80]">
              <a href={`mailto:${COMPANY_INFO.email}`} className="hover:underline">
                {COMPANY_INFO.email}
              </a>
            </p>
            <div className="pt-2">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#4ADE80] transition-colors"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current text-[#60A5FA]" viewBox="0 0 24 24">
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                </svg>
                <span>See Our Actual Jobs on Facebook</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={onOpenOwnerPortal}
            className="inline-flex items-center justify-center px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:border-slate-500 transition-colors self-start sm:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
          >
            {isTeamSignedIn ? 'Owner Quote Console' : 'Owner Login'}
          </button>
        </div>
      </div>
    </footer>
  );
};
