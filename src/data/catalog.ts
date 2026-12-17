export type ServiceId =
  | 'attic-insulation'
  | 'attics-radiant'
  | 'radiant-barrier-knee-walls'
  | 'attic-vacuum-airseal-blowin'
  | 'crawl-space-insulation'
  | 'crawl-space-encapsulation'
  | 'airseal-weatherization'
  | 'walls-new-construction'
  | 'removal-mold-prevention'
  | 'junk-removal';

export type GalleryCategory =
  | 'all'
  | 'attics-radiant'
  | 'crawl-space-encapsulation'
  | 'airseal-weatherization'
  | 'walls-new-construction';

export type DiagramType =
  | 'attic-only'
  | 'attic-radiant'
  | 'radiant-knee-walls'
  | 'attic-restore-package'
  | 'crawl-insulation'
  | 'crawl-encapsulation'
  | 'airseal-envelope'
  | 'wall-densepack'
  | 'removal-remediation'
  | 'junk-cleanout';

export type PropertyType =
  | 'single-family'
  | 'townhome-condo'
  | 'new-construction'
  | 'addition-remodel';

export type DukeEnergyStatus = 'yes' | 'no' | 'unsure';

export type TimelineOption = 'urgent' | 'standard' | 'planning';

export type BudgetRange = 'custom-sq-ft' | 'under-2.5k' | '2.5k-6k' | '6k-15k' | '15k-plus';

export type QuoteStatus = 'new' | 'reviewing' | 'scheduled' | 'quoted' | 'archived';

export const COMPANY_INFO = {
  legalName: 'Green Planet Home Insulation LLC',
  dbaName: 'Green Planet Home Insulation LLC',
  established: '2009',
  founder: 'Christopher Boles',
  officePhone: '336-893-8607',
  email: 'gphsllc@gmail.com',
  facebookUrl: 'https://www.facebook.com/search/pages/?q=Green%20Planet%20Insulation%20LLC',
  doeQuote: 'Adding insulation to your attic is the #1 way to save on utilities.',
};

export interface TeamMember {
  name: string;
  role: string;
  phone?: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  { name: 'Christopher Boles', role: 'Owner & Founder (Est. 2009)' },
  { name: 'Lee Estep', role: 'Sales & Estimates' },
  { name: 'Katie Katz', role: 'Office Manager', phone: '336-893-8607' },
];

export const AFFILIATES: string[] = [
  'Duke Energy',
  'Smith-Phillips Lumber Company',
  'Cameron Ashley Building Supply',
  'BPI Professionals',
];

export const PARTNER_REFERENCES: { name: string; organization: string }[] = [
  { name: 'Randy Wooden', organization: 'Goodwill Industry' },
  { name: 'McNair Construction', organization: 'Builder Partner' },
  { name: 'Furniture Emporium', organization: 'Local Reference' },
  { name: 'Smith-Phillips Lumber Company', organization: 'Supply & Trade Partner' },
  { name: 'Toni Phillips', organization: 'LRB Realty' },
  { name: 'Ameris Bank Mortgage', organization: 'Industry Reference' },
  { name: 'College Corners', organization: 'Local Reference' },
  { name: 'Jay Longford', organization: 'Local Reference' },
];

export const CORE_SERVICE_LIST: string[] = [
  'Attic Insulation',
  'Attic Insulation & Radiant Barrier',
  'Radiant Barrier Knee Walls',
  'Attic Vacuum Removal, AirSeal & Blow-In',
  'Crawl Space Insulation',
  'Crawl Space Encapsulation',
  'Walls',
  'AirSeal',
  'New Construction Insulation',
  'Mold Prevention Plans',
  'Weatherization',
  'Debris Removal',
  'Junk Removal Services',
  'Vapor Barrier',
];

export const SPECIALTY_OPTIONS: string[] = [
  'Full Attic Restoration (Vacuum Removal + AirSeal + Blow-In)',
  'Mold Prevention',
  'Radiant Barrier Roof / Knee Walls',
  'Inside Home - Airseal / Weather Seal',
  'Insulation Removal (Any Size)',
  'Residential Junk Removal & Cleanouts',
];

export interface MaterialHighlight {
  id: string;
  name: string;
  brandLabel: string;
  imageSrc: string;
  imageAlt: string;
  summary: string;
  applications: string[];
}

export const MATERIAL_HIGHLIGHTS: MaterialHighlight[] = [
  {
    id: 'knauf',
    name: 'Knauf Insulation',
    brandLabel: 'Knauf EcoBatt® & Blown-In Fiberglass',
    imageSrc: '/src/assets/images/knauf_fiberglass_insulation_1797356716619.jpg',
    imageAlt:
      'Knauf brown natural fiberglass insulation batts installed cleanly between wooden attic rafters and knee walls',
    summary:
      'Formaldehyde-free, natural earth-tone fiberglass insulation engineered for low-dust installation, high thermal performance, and cleaner indoor air.',
    applications: [
      'High-R blown-in attic coverage, rafters, and knee wall batts',
      'Made with ECOSE® natural binder for healthier residential air',
      'Consistent R-15, R-19, R-30, and R-38 code-rated cavity fit',
    ],
  },
  {
    id: 'owens-corning-pink',
    name: 'Owens Corning PINK® ("Pink Panther") Insulation',
    brandLabel: 'Owens Corning PINK Fiberglas™',
    imageSrc: '/src/assets/images/pink_fiberglass_insulation_1797356716664.jpg',
    imageAlt:
      'Signature bright pink Owens Corning fiberglass insulation batts and rolls fitted cleanly between wooden residential wall studs and joists',
    summary:
      'Trusted signature pink fiberglass batts and blown-in insulation known for long-term thickness recovery, sound dampening, and lasting durability.',
    applications: [
      'Exterior residential wall cavities, attics, and subfloor crawl bays',
      'Acoustic sound-attenuating interior partitions and bonus rooms',
      'Resists settling and moisture absorption for steady utility savings',
    ],
  },
];

export const ATTIC_SERVICE_IDS: ServiceId[] = [
  'attic-insulation',
  'attics-radiant',
  'radiant-barrier-knee-walls',
  'attic-vacuum-airseal-blowin',
];

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  shortTitle: string;
  categoryLabel: string;
  summary: string;
  deliverables: string[];
  turnaround: string;
  rebateEligible: boolean;
  featured?: boolean;
  fullWidthPackage?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'attic-insulation',
    index: '01',
    title: 'Attic Insulation',
    shortTitle: 'Attic Insulation',
    categoryLabel: 'Blown-In · Batts · R-38 to R-49',
    summary:
      'High-R blown-in and batt attic insulation installed with Knauf and Owens Corning PINK fiberglass to bring settled or under-insulated attics up to modern energy code.',
    deliverables: [
      'Code-compliant attic depth verification and eave baffle airflow chutes',
      'Choice of Knauf natural fiberglass or Owens Corning PINK insulation',
      'Eligible for up to $700 Duke Energy rebate and federal tax incentives',
    ],
    turnaround: '1 Day',
    rebateEligible: true,
    featured: true,
  },
  {
    id: 'attics-radiant',
    index: '02',
    title: 'Attic Insulation & Radiant Barrier',
    shortTitle: 'Attic Insulation & Radiant Barrier',
    categoryLabel: 'Attics · Foil Roof Deck',
    summary:
      'Complete attic insulation upgrade paired with breathable radiant barrier foil along roof rafters to block radiant summer heat while locking in conditioned indoor air.',
    deliverables: [
      'R-38 to R-49 attic floor insulation combined with roof deck foil barrier',
      'Lowers peak summer attic temperatures and HVAC runtime',
      'Eligible for up to $700 Duke Energy rebate and annual tax credits',
    ],
    turnaround: '1–2 Days',
    rebateEligible: true,
  },
  {
    id: 'radiant-barrier-knee-walls',
    index: '03',
    title: 'Radiant Barrier Knee Walls',
    shortTitle: 'Radiant Barrier Knee Walls',
    categoryLabel: 'Knee Walls · Bonus Rooms',
    summary:
      'Targeted radiant barrier foil and rigid backing installed across unfinished attic knee walls to stop hot and cold air transfer into upstairs bedrooms and bonus rooms.',
    deliverables: [
      'Reflective foil barrier installed over attic-facing knee wall framing',
      'Sealed top and bottom wall plates to block drafts behind drywall',
      'Stabilizes temperatures in upstairs rooms, dormers, and bonus spaces',
    ],
    turnaround: '1 Day',
    rebateEligible: false,
  },
  {
    id: 'crawl-space-insulation',
    index: '04',
    title: 'Crawl Space Insulation Installation',
    shortTitle: 'Crawl Space Insulation',
    categoryLabel: 'Subfloor · Rim Joists · R-19',
    summary:
      'High-R subfloor fiberglass batt and rigid foam crawl space insulation installation between floor joists and rim joists to stop cold floors and cut heating and cooling loss.',
    deliverables: [
      'Precision-fitted subfloor batt installation secured snugly against floorboards',
      'Rim joist & band board thermal and air-sealing around plumbing penetrations',
      'Replacement of sagging, animal-damaged, or moisture-compromised crawl batts',
    ],
    turnaround: '1–2 Days',
    rebateEligible: false,
    featured: true,
  },
  {
    id: 'attic-vacuum-airseal-blowin',
    index: '05',
    title: 'Complete Attic Vacuum Removal, AirSeal & New Blown-In Package',
    shortTitle: 'Attic Vacuum Removal + AirSeal + New Blow-In',
    categoryLabel: 'All-In-One Attic Restoration · HEPA Vac · AirSeal · R-49',
    summary:
      'Our all-in-one residential attic reset: industrial vacuum extraction of old contaminated insulation, full attic floor AirSeal across every bypass and penetration, and brand-new Knauf or Owens Corning PINK blown-in insulation.',
    deliverables: [
      'Step 1 — HEPA Vacuum Removal: Complete extraction of old settled, dusty, or pest-damaged insulation and attic debris',
      'Step 2 — Full Attic AirSeal: Foam and caulk sealing of top plates, light cans, plumbing stacks, and HVAC chases',
      'Step 3 — All-New Blown-In Insulation: Fresh R-38 to R-49 blown-in fiberglass + eave baffles (Duke Energy $700 rebate eligible)',
    ],
    turnaround: '1–2 Days',
    rebateEligible: true,
    fullWidthPackage: true,
  },
  {
    id: 'crawl-space-encapsulation',
    index: '06',
    title: 'Crawl Space Encapsulation & Vapor Barrier',
    shortTitle: 'Crawl Space Encapsulation',
    categoryLabel: 'Vapor Barrier · Moisture Seal',
    summary:
      'Complete under-home moisture sealing using heavy-duty vapor barriers and sealed foundation walls to block ground humidity and protect structural floor framing.',
    deliverables: [
      'Heavy-mil reinforced vapor barrier taped and sealed to piers and walls',
      'Full crawl space encapsulation with perimeter wall and vent sealing',
      'Integrated residential moisture & mold prevention controls',
    ],
    turnaround: '2–4 Days',
    rebateEligible: false,
    featured: true,
  },
  {
    id: 'airseal-weatherization',
    index: '07',
    title: 'AirSeal & Whole-Home Weatherization',
    shortTitle: 'AirSeal & Weatherization',
    categoryLabel: 'AirSeal · Weather Seal',
    summary:
      'Precision sealing of top plates, recessed light canisters, plumbing chases, and rim joists to stop conditioned air from escaping and prevent outdoor pollutants from entering.',
    deliverables: [
      'Inside home AirSeal and weather-sealing around bypasses and penetrations',
      'BPI-informed thermal envelope sealing for cleaner indoor breathing air',
      'Eligible for utility rebates and annual energy tax credits',
    ],
    turnaround: '1 Day',
    rebateEligible: true,
  },
  {
    id: 'walls-new-construction',
    index: '08',
    title: 'Wall & New Construction Insulation',
    shortTitle: 'Walls & New Construction',
    categoryLabel: 'Walls · New Builds',
    summary:
      'Quality coded wall cavity and new construction insulation packages built to builder inspection schedules for custom homes, additions, and remodels.',
    deliverables: [
      'Exterior wall cavity insulation & sound-attenuating interior partition batts',
      'Code-compliant R-value documentation for builder & municipal inspections',
      'Coordinated rough-in scheduling with general contractors and framing crews',
    ],
    turnaround: '1–3 Days',
    rebateEligible: false,
  },
  {
    id: 'removal-mold-prevention',
    index: '09',
    title: 'Insulation Removal, Debris & Mold Prevention',
    shortTitle: 'Removal & Mold Prevention',
    categoryLabel: 'Debris Removal · Mold Plans',
    summary:
      'Safe extraction of old or damaged insulation of any size, complete attic and crawl space debris clearing, and preventative mold plans for a healthy home.',
    deliverables: [
      'Complete insulation removal (any size) with exterior HEPA vacuum containment',
      'Thorough attic & crawl space debris clearing prior to new install',
      'Preventative antimicrobial framing treatment and moisture control plans',
    ],
    turnaround: '1–2 Days',
    rebateEligible: false,
  },
  {
    id: 'junk-removal',
    index: '10',
    title: 'Junk Removal Services',
    shortTitle: 'Junk Removal Services',
    categoryLabel: 'Cleanouts · Haul-Away',
    summary:
      'Fast residential junk removal and cleanout hauling for attics, crawl spaces, garages, basements, and remodel debris—standalone or paired with your insulation project.',
    deliverables: [
      'Full haul-away of old stored items, boxes, scrap lumber, and household junk',
      'Attic, crawl space, and garage cleanouts before thermal upgrades',
      'Clean sweep and responsible disposal leaving spaces ready for service',
    ],
    turnaround: '1 Day',
    rebateEligible: false,
  },
];

export interface GalleryProject {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  serviceId: ServiceId;
  diagramType: DiagramType;
  location: string;
  duration: string;
  areaSqFt: number;
  rValueLabel: string;
  rebateNote: string;
  summary: string;
  specifications: string[];
  featured?: boolean;
}

export const GALLERY_PROJECTS: GalleryProject[] = [
  {
    id: 'triad-attic-restore-package',
    title: 'Attic Vacuum Removal, AirSeal & New R-49 Blown-In Package',
    category: 'attics-radiant',
    categoryLabel: 'Full Attic Restoration',
    serviceId: 'attic-vacuum-airseal-blowin',
    diagramType: 'attic-restore-package',
    location: 'Winston-Salem Two-Story Home',
    duration: '1–2 Days',
    areaSqFt: 2050,
    rValueLabel: 'Vac Out -> AirSeal -> R-49',
    rebateNote: 'Duke Energy $700 Rebate Qualified',
    summary:
      'Vacuumed out 25-year-old matted, dust-laden insulation down to bare drywall, air-sealed every wiring hole and top plate, and blew in brand-new R-49 fiberglass.',
    specifications: [
      'Exterior truck-mounted vacuum removal kept all dust out of living areas',
      'Foam-sealed recessed lights, bath fan boots, chimney chase, and top plates',
      'Installed soffit baffles and fresh R-49 blown-in fiberglass across whole attic',
    ],
    featured: true,
  },
  {
    id: 'triad-attic-insulation',
    title: 'Attic R-49 Blown-In Insulation Upgrade',
    category: 'attics-radiant',
    categoryLabel: 'Attic Insulation',
    serviceId: 'attic-insulation',
    diagramType: 'attic-only',
    location: 'Winston-Salem Residence',
    duration: '1 Day',
    areaSqFt: 1920,
    rValueLabel: 'R-19 -> R-49 Upgrade',
    rebateNote: 'Duke Energy $700 Rebate Qualified',
    summary:
      'Upgraded a 1,920 sq ft attic from settled fiberglass to full R-49 code-depth blown-in insulation with soffit ventilation baffles and depth rulers.',
    specifications: [
      'Installed breathable soffit airflow baffles at every eave bay',
      'Blew uniform R-49 fiberglass insulation depth across attic floor',
      'Documented before-and-after depth markers for Duke Energy rebate',
    ],
  },
  {
    id: 'triad-attic-radiant',
    title: 'Attic Insulation & Radiant Barrier Roof System',
    category: 'attics-radiant',
    categoryLabel: 'Attic + Radiant Barrier',
    serviceId: 'attics-radiant',
    diagramType: 'attic-radiant',
    location: 'Kernersville Home',
    duration: '1–2 Days',
    areaSqFt: 2150,
    rValueLabel: 'R-49 + Foil Roof Deck',
    rebateNote: 'Peak Summer Heat Reduction',
    summary:
      'Paired R-49 attic floor insulation with perforated radiant barrier foil across sun-exposed roof rafters to dramatically reduce upstairs cooling loads.',
    specifications: [
      'Air-sealed attic top plates, bath fan boots, and recessed cans prior to blow-in',
      'Installed breathable perforated radiant barrier foil along roof deck rafters',
      'Upgraded attic hatch cover with rigid foam and weatherstripping',
    ],
  },
  {
    id: 'clemmons-knee-walls',
    title: 'Bonus Room Radiant Barrier Knee Wall Assembly',
    category: 'attics-radiant',
    categoryLabel: 'Radiant Barrier Knee Walls',
    serviceId: 'radiant-barrier-knee-walls',
    diagramType: 'radiant-knee-walls',
    location: 'Clemmons Two-Story Home',
    duration: '1 Day',
    areaSqFt: 680,
    rValueLabel: 'Foil + R-19 Knee Walls',
    rebateNote: 'Upstairs Comfort Stabilized',
    summary:
      'Eliminated hot upstairs bedroom walls by installing reflective radiant barrier foil and air-sealed batt backing across unfinished attic knee walls.',
    specifications: [
      'Replaced fallen batts inside 2x4 bonus-room knee wall framing',
      'Installed continuous radiant barrier foil across attic-facing knee wall studs',
      'Sealed bottom wall plates and subfloor gaps to stop convective drafts',
    ],
  },
  {
    id: 'clemmons-crawlspace-insulation',
    title: 'Crawl Space Subfloor & Rim Joist Insulation Installation',
    category: 'crawl-space-encapsulation',
    categoryLabel: 'Crawl Space Insulation',
    serviceId: 'crawl-space-insulation',
    diagramType: 'crawl-insulation',
    location: 'Winston-Salem Ranch Home',
    duration: '1 Day',
    areaSqFt: 1540,
    rValueLabel: 'R-19 Subfloor + Rim Seal',
    rebateNote: 'Eliminates Cold Floors',
    summary:
      'Installed tight-fitting R-19 fiberglass batts across exposed subfloor joist bays and sealed perimeter rim joists to keep hardwood floors warm and stop drafts.',
    specifications: [
      'Removed fallen legacy batts and swept crawl space floor clear',
      'Installed R-19 subfloor insulation supported with tension wires',
      'Foam-sealed perimeter band joists and utility chase penetrations',
    ],
    featured: true,
  },
  {
    id: 'piedmont-crawl-encapsulation',
    title: 'Full Crawl Space Encapsulation & Vapor Barrier',
    category: 'crawl-space-encapsulation',
    categoryLabel: 'Crawl Space Encapsulation',
    serviceId: 'crawl-space-encapsulation',
    diagramType: 'crawl-encapsulation',
    location: 'Clemmons Single-Family Home',
    duration: '3 Days',
    areaSqFt: 1620,
    rValueLabel: '16-Mil Sealed Liner + R-19',
    rebateNote: 'Mold Prevention Plan Included',
    summary:
      'Removed damp, sagging fiberglass batts, treated floor joists, and installed a sealed ground-to-wall vapor barrier encapsulation system to stabilize under-home humidity.',
    specifications: [
      'Cleared legacy debris and sanitized subfloor framing',
      'Laid overlapped 16-mil reinforced vapor barrier sealed around piers and masonry',
      'Sealed foundation vents and insulated perimeter band joists',
    ],
  },
  {
    id: 'triad-new-build-walls',
    title: 'New Construction Wall & Attic Thermal Package',
    category: 'walls-new-construction',
    categoryLabel: 'Walls & New Construction',
    serviceId: 'walls-new-construction',
    diagramType: 'wall-densepack',
    location: 'Custom Builder Residence',
    duration: '3 Days',
    areaSqFt: 3100,
    rValueLabel: 'R-15 Walls · R-49 Attic',
    rebateNote: 'Builder Code Inspection Passed',
    summary:
      'Turnkey new construction insulation using Knauf & Owens Corning PINK fiberglass across exterior walls, interior acoustic bedrooms, garage separation, and vented attic.',
    specifications: [
      'Split-cut friction-fit batts around wiring boxes and plumbing lines',
      'Acoustic sound batts installed in primary suite and home office partitions',
      'Full air-barrier blocking at dropped soffits and fireplace chases',
    ],
    featured: true,
  },
  {
    id: 'oakridge-junk-removal-cleanout',
    title: 'Attic & Garage Junk Removal + Insulation Prep',
    category: 'airseal-weatherization',
    categoryLabel: 'Junk & Debris Removal',
    serviceId: 'junk-removal',
    diagramType: 'junk-cleanout',
    location: 'Oak Ridge Family Home',
    duration: '1 Day',
    areaSqFt: 1750,
    rValueLabel: 'Full Cleanout + Prep',
    rebateNote: 'Ready for Fresh Insulation',
    summary:
      'Cleared years of stored household junk, damaged boxes, and old matted insulation from an attic and garage so new clean insulation could be installed safely.',
    specifications: [
      'Hauled away old stored clutter, scrap wood, and damaged attic items',
      'Extracted contaminated legacy insulation and vacuumed joist bays clean',
      'Applied preventative mold protection before installing new insulation',
    ],
  },
];

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'single-family', label: 'Single-Family Home' },
  { value: 'townhome-condo', label: 'Townhome / Condo' },
  { value: 'new-construction', label: 'New Construction Home' },
  { value: 'addition-remodel', label: 'Home Addition / Remodel' },
];

export const DUKE_ENERGY_OPTIONS: { value: DukeEnergyStatus; label: string }[] = [
  { value: 'yes', label: 'Yes — Duke Energy Customer' },
  { value: 'no', label: 'No — Other Utility Provider' },
  { value: 'unsure', label: 'Not Sure' },
];

export const TIMELINE_OPTIONS: { value: TimelineOption; label: string }[] = [
  { value: 'urgent', label: 'Urgent (1–2 Weeks)' },
  { value: 'standard', label: 'Standard (2–4 Weeks)' },
  { value: 'planning', label: 'Planning / New Build (1+ Month)' },
];

export const BUDGET_OPTIONS: { value: BudgetRange; label: string }[] = [
  { value: 'custom-sq-ft', label: 'Quoted by Square Footage' },
  { value: 'under-2.5k', label: 'Under $2,500' },
  { value: '2.5k-6k', label: '$2,500 – $6,000' },
  { value: '6k-15k', label: '$6,000 – $15,000' },
  { value: '15k-plus', label: '$15,000+' },
];

export const QUOTE_STATUS_META: Record<
  QuoteStatus,
  { label: string; badgeClass: string; description: string }
> = {
  new: {
    label: 'New Inquiry',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Awaiting initial estimate review',
  },
  reviewing: {
    label: 'Under Review',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    description: 'Reviewing scope & Duke Energy rebate eligibility',
  },
  scheduled: {
    label: 'Inspection Scheduled',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'On-site attic/crawl space evaluation booked',
  },
  quoted: {
    label: 'Estimate Sent',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'Written proposal delivered',
  },
  archived: {
    label: 'Archived',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    description: 'Completed or closed inquiry',
  },
};
