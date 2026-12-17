import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Maximize2, X } from 'lucide-react';
import { GALLERY_PROJECTS, GalleryCategory, GalleryProject, ServiceId } from '../data/catalog';
import { ThermalDiagram } from './ThermalDiagram';

interface GallerySectionProps {
  facebookUrl: string;
  onRequestSimilarQuote: (serviceId: ServiceId, projectTitle: string) => void;
}

const FILTER_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'attics-radiant', label: 'Attics & Radiant' },
  { id: 'crawl-space-encapsulation', label: 'Crawl Spaces' },
  { id: 'airseal-weatherization', label: 'AirSeal & Cleanouts' },
  { id: 'walls-new-construction', label: 'Walls & New Builds' },
];

export const GallerySection: React.FC<GallerySectionProps> = ({
  facebookUrl,
  onRequestSimilarQuote,
}) => {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [selectedProject, setSelectedProject] = useState<GalleryProject | null>(null);

  const visibleProjects =
    activeCategory === 'all'
      ? GALLERY_PROJECTS
      : GALLERY_PROJECTS.filter((project) => project.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <section id="gallery" className="py-20 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-slate-500 tracking-wide mb-3">
              Project Gallery &amp; Technical Assemblies
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#0F172A]"
              style={{ textWrap: 'balance' }}
            >
              Field-proven thermal upgrades across residential homes.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by insulation discipline"
            className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-200/75 rounded-xl"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Technical Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project) => {
            const isFeatured = activeCategory === 'all' && project.featured;
            return (
              <article
                key={project.id}
                className={`${
                  isFeatured ? 'lg:col-span-2' : 'lg:col-span-1'
                } group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Inspect ${project.title} specifications`}
                  className="relative w-full h-[240px] md:h-[260px] overflow-hidden bg-[#0F172A] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#15803D]"
                >
                  <ThermalDiagram type={project.diagramType} />
                  <div className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/90 text-slate-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                  <div className="absolute top-4 left-4">
                    <span className="text-xs font-mono text-slate-300">
                      {project.rValueLabel}
                    </span>
                  </div>
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5">
                      {project.categoryLabel}
                      <span aria-hidden="true" className="mx-2 text-slate-300">
                        ·
                      </span>
                      {project.location}
                    </p>
                    <h3 className="font-display text-lg font-bold tracking-tight text-[#0F172A] mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {project.areaSqFt.toLocaleString()} sq ft
                      <span aria-hidden="true" className="mx-2 text-slate-300">
                        ·
                      </span>
                      {project.duration}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold text-[#15803D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View Scope &amp; Specs
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Actual Completed Job Photos on Facebook */}
        <div className="mt-10 p-6 md:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-xl bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-[#15803D] tracking-wide mb-1">
                Real Field Photos &amp; Job Updates
              </p>
              <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
                See photos of our actual completed jobs on Facebook.
              </h3>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Follow Green Planet Home Insulation LLC for before-and-after attic blow-ins, vacuum
                removals, radiant barrier knee walls, crawl space encapsulations, and cleanouts from
                local homes.
              </p>
            </div>
          </div>

          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#1877F2] rounded-lg hover:bg-[#166FE5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1877F2]"
          >
            <span>View Actual Jobs on Facebook</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Inspection Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 grid grid-cols-1 lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-6 bg-[#0F172A] min-h-[260px] lg:min-h-[440px]">
              <ThermalDiagram type={selectedProject.diagramType} />
            </div>

            <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <p className="text-xs font-medium text-slate-500">
                    {selectedProject.categoryLabel}
                    <span aria-hidden="true" className="mx-2 text-slate-300">
                      ·
                    </span>
                    {selectedProject.rebateNote}
                  </p>
                  <button
                    type="button"
                    aria-label="Close project details"
                    onClick={() => setSelectedProject(null)}
                    className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3
                  id="lightbox-title"
                  className="font-display text-2xl font-bold tracking-tight text-[#0F172A] mb-2"
                >
                  {selectedProject.title}
                </h3>

                <p className="text-xs font-mono text-slate-500 tabular-nums mb-5">
                  {selectedProject.location}
                  <span aria-hidden="true" className="mx-2 text-slate-300">
                    ·
                  </span>
                  {selectedProject.areaSqFt.toLocaleString()} sq ft
                  <span aria-hidden="true" className="mx-2 text-slate-300">
                    ·
                  </span>
                  {selectedProject.duration}
                  <span aria-hidden="true" className="mx-2 text-slate-300">
                    ·
                  </span>
                  {selectedProject.rValueLabel}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {selectedProject.summary}
                </p>

                <div className="border-t border-slate-200 pt-5 mb-6">
                  <p className="text-xs font-semibold text-slate-900 mb-3">
                    Installed Scope Specifications
                  </p>
                  <ul className="space-y-2">
                    {selectedProject.specifications.map((spec) => (
                      <li key={spec} className="text-sm text-slate-700 flex gap-2.5">
                        <span aria-hidden="true" className="text-[#15803D] font-semibold">
                          —
                        </span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const target = selectedProject;
                  setSelectedProject(null);
                  onRequestSimilarQuote(target.serviceId, target.title);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                <span>Request Quote for Similar Project</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
