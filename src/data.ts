import { Project, ServiceCategory, TeamMember, CareerPosition, ProcessStep, BlogPost, Testimonial } from "./types";

// Import generated premium images carefully
import aanandiImg from "./assets/images/about-us/aanandi.jpeg";
import harshImg from "./assets/images/about-us/harsh.jpeg";
import sonalImg from "./assets/images/about-us/sonal.jpeg";
import mohamadImg from "./assets/images/about-us/mohamad.jpeg";
import mayurImg from "./assets/images/about-us/mayur.jpeg";
import pnakajImg from "./assets/images/about-us/pnakaj.jpeg";
export const PROJECTS_DATA: Project[] = [
  {
    id: "aether-carbon",
    title: "LOGO",
    category: "Branding",
    tagline: "An identity to own.",
    description: "The first word in every conversation a brand will ever have. We make each symbol speak and every mark meaningful.",
    challenge: "A brand's identity is its very first handshake with the world. Designing the LOGO identity required us to distill complex corporate visions, dynamic infrastructure networks, and sensory hydration science into singular, timeless visual marks that retain mathematical precision and look luxurious across digital, physical, and print mediums.",
    approach: "We centered on creating geometric harmony paired with custom lettering structures. Rather than chasing temporary, fleeting stylistic trends, we crafted distinct corporate systems across three major sub-brands, validating visual presence across beautiful physical cards.",
    result: "Unified visual posture across three core high-end market verticals, resulting in outstanding user recall values and corporate reverence.",
    visualUrl: "branding", // we will map this to the exact generated branding mockup
    metrics: ["Impeccable Visual Integrity", "Harmonious Styling", "Curated Archival Quality"]
  },
  {
    id: "krypton-webos",
    title: "KRYPTON WEBOS",
    category: "UI/UX",
    tagline: "A dark cyberpunk digital workspace layout for premium creative setups.",
    description: "Conceptualization, interface styling, and user experience mapping for Krypton’s new creative interface layouts.",
    challenge: "Busy layouts and dense panels often clutter workspace screens. Krypton wanted a glassmorphism dashboard layout that balances sleek data presentation with clean visual harmony.",
    approach: "Utilizing deep charcoal tones and a neon-crimson micro-theme system, we custom-designed a floating modular workspace layout. Interactive elements provide immediate tactile visual responses with subtle sound-reactive styles.",
    result: "Collaboration flow became incredibly seamless, establishing Krypton's position as a design-forward model for digital workspace software.",
    visualUrl: "uiux", // we will map this to the generated UI/UX mockup
    metrics: ["9.2s Average session engagement", "Seamless interactive flow", "120k Active workspaces"]
  },
  {
    id: "synapse-cinematic",
    title: "SYNAPSE CINEMATIC",
    category: "Motion",
    tagline: "Dynamic fluid-silk cinematic animations for an award-winning tech brand keynote.",
    description: "Designing the opening titles and custom ambient liquid silk transitions representing data flows through neural nodes.",
    challenge: "Normal particle animations lack weight and luxury feel. Synapse demanded a cinematic sequence that feels physically heavy, elite, and organically beautiful to launch their annual hardware showcase.",
    approach: "We simulated rich obsidian and glowing crimson liquid silk ribbons flowing through empty space, combining physical-material characteristics with cybernetic wireframe underlays.",
    result: "The sequence set a high-end luxury tone, generating global awe and becoming a shared design-inspiration reference across major digital design catalogs.",
    visualUrl: "motion", // we will map this to the generated motion mockup
    metrics: ["42M+ Youtube impressions", "99% Audience visual awe ranking", "3 Design-of-the-Year features"]
  },
  {
    id: "veloce-motors",
    title: "VELOCE LAUNCH",
    category: "Campaigns",
    tagline: "Futuristic high-end launch production for the premium electric hypercar category.",
    description: "Multi-channel high-concept campaign bridging physical events in Mumbai and digital experiences across global markets.",
    challenge: "Introduce India's first boutique electric hypercar into a market dominated by traditional heritage luxury auto-makers, using zero conventional marketing templates.",
    approach: "We formulated a high-intensity teaser campaign under the theme: 'Power Is Silent.' We launched with physical invitations containing obsidian-coated key-fobs and custom digital portals.",
    result: "The entire premium allocation sold out in hours, and the campaign earned critical praise for its strategic minimalism and cinema-level storytelling.",
    visualUrl: "https://picsum.photos/seed/veloce/1200/800",
    metrics: ["25k+ Priority pre-orders", "100% Limited edition sold out", "12M+ High-net-worth reach"]
  },
  {
    id: "genesis-keynote",
    title: "GENESIS EVENT",
    category: "Events",
    tagline: "Curating a cyber-minimalist VR activation for decentral-computing tech leaders.",
    description: "Interactive workspace experience setup, hybrid set design, and real-time volumetric projection displays.",
    challenge: "Create a technical gathering that doesn't feel like a standard technology trade show. The environment needed to act as an immersive, museum-grade art exhibition.",
    approach: "Built on high-contrast black backdrops, we used physical laser light sculptures, real-time spatial sensors, and glassmorphic viewing structures to form a fully immersive, tactile tech installation.",
    result: "Over 12,000 global participants attended virtually and physically, setting a new paradigm for premium technology event aesthetics.",
    visualUrl: "https://picsum.photos/seed/genesis/1200/800",
    metrics: ["12k+ Dedicated attendances", "4.9/5 Spatial experience rating", "+120% Partner conversions secured"]
  },
  {
    id: "zenith-experience",
    title: "ZENITH DESIGN",
    category: "Web Design",
    tagline: "An editorial-grade responsive portal for ultra-luxury residential properties in Mumbai.",
    description: "Interactive 3D real estate mapping, cinematic transitions, and fluid editorial scrolling typography.",
    challenge: "Classic real estate platforms overwhelm buyers with technical spreadsheets and repetitive templates. Zenith needed an artistic, digital tour experience that treats homes as priceless artworks.",
    approach: "We used large fluid typography, dynamic asymmetrical layouts, and slide-to-reveal imagery that responds smoothly to scroll-state movements, making exploration extremely pleasant.",
    result: "The average time spent on the page jumped to 6.4 minutes, driving direct investment consultations by ultra-high-net-worth real estate buyers.",
    visualUrl: "https://picsum.photos/seed/zenith/1200/800",
    metrics: ["6.4m Average site scroll-time", "+310% Online luxury inquiry growth", "99.9% Desktop fluid loading speed"]
  }
];

export const SERVICE_CATEGORIES_DATA: ServiceCategory[] = [
  {
    id: "brand-graphics",
    name: "Brand & Visuals",
    description: "A brand is a collection of impressions. We shape those impressions through thoughtful branding, striking visuals, and design that carries a clear point of view across every format and touchpoint.",
    icon: "Layers",
    services: [
      {
        id: "branding",
        title: "Branding",
        description: "Meticulous brand strategy, visual architectures, comprehensive style templates, typography guidelines, and holistic corporate identity coordinates.",
        deliverables: ["Visual Identity Frameworks", "Design Philosophy Blueprints", "Logomark & Typography Specs", "Corporate Brand Manifests"]
      },
      {
        id: "graphic-design",
        title: "Graphic Design",
        description: "Exceptional print layouts, bespoke corporate visual assets, tailored iconographies, high-end pitch decks, and luxury brand assets of ultimate detail.",
        deliverables: ["Premium Brand Stationery", "Custom Illustration Bundles", "Ultra-Modern Deck Collaterals", "Sartorial Editorial Systems"]
      }
    ]
  },
  {
    id: "interactive-motion",
    name: "Strategic Content",
    description: "Every brand story has something worth saying. We help shape the message through strategic content, positioning, UI/UX, and storytelling that gives ideas meaning, and a voice people remember.",
    icon: "Monitor",
    services: [
      {
        id: "uiux",
        title: "UI/UX",
        description: "Drafting user journeys, modular wireframes, sleek high-fidelity application screens, and custom component sets designed for responsiveness.",
        deliverables: ["Deep User Journey Mapping", "Interactive UX Workspace Prototyping", "Design System UI Kits", "Developer Hand-off Specifications"]
      },
      {
        id: "content-writing",
        title: "Content Writing",
        description: "Crafting editorial-grade copywriting, brand statements, technical analyses, targeted newsletter content, and pristine copy guidelines.",
        deliverables: ["Luxury Brand Copy Guides", "Editorial Strategic Articles", "Structured Email Copy Suites", "High-Converting Landers Copy"]
      }
    ]
  },
  {
    id: "creative-development",
    name: "Web Development",
    description: "The best digital experiences feel effortless. We design and develop websites that balance clarity, functionality, and aesthetics to create journeys where every click shapes perception.",
    icon: "Cpu",
    services: [
      {
        id: "web-development",
        title: "Web Development",
        description: "Building fluid, responsive web portals using modern React and clean, human-readable layout structures.",
        deliverables: ["Production-Ready React Codebases", "Optimized Web Integration", "Client-Side App Architecture", "Speed & Responsive Layout Auditing"]
      },
      {
        id: "app-development",
        title: "App Development",
        description: "Designing responsive layouts, native platform utilities, fast data-sync, and offline-first functionalities.",
        deliverables: ["Native Mobile Application Ports", "Secure API Connection Pipelines", "Responsive Store Page Configurations", "Offline Data Persistence Layers"]
      }
    ]
  },
  {
    id: "motion-graphics",
    name: "Motion Graphics",
    description: "Movement has a way of capturing attention and holding onto it. Through animation, videos, and motion-led storytelling, we create impactful visuals that communicate with rhythm and purpose.",
    icon: "TrendingUp",
    services: [
      {
        id: "motion-graphic-design",
        title: "Motion Graphic Design",
        description: "Exquisite high-definition video assets, cinematic ribbons, liquid-physics transitions, and kinetic typeface animations for keynotes.",
        deliverables: ["Creative Keynote Sequences", "Typographical Motion Toolkits", "Procedural 3D Simulating Assets", "Interactive Screen Defocus Kinetics"]
      }
    ]
  },
  {
    id: "spatial-experiences",
    name: "Events",
    description: "Experiences leave a lasting impression when every detail works together. Through thoughtful planning, creative experiences, and seamless execution, we bring brands closer to their audience.",
    icon: "Sparkles",
    services: [
      {
        id: "events",
        title: "Events",
        description: "Designing corporate launch settings, immersive volumetric displays, physical-virtual hybrid meets, and custom exhibit displays.",
        deliverables: ["Interactive Venue Blueprints", "Volumetric Experience Projections", "Material & Lighting Guidelines", "Event Flow Orchestration Plans"]
      }
    ]
  }
];

export const STUDIO_STATS = [
  { value: "15+ years", label: "in business", suffix: "" },
  { value: "25+ Clients", label: "Served Globally", suffix: "" },
  { value: "9+ Campaigns", label: "Delivered end-to-end", suffix: "" },
  { value: "5+ industries", label: "Worked across.", suffix: "" }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    name: "DISCOVER & AUDIT",
    tagline: "Excavating the truth behind your current position.",
    description: "We begin not with moodboards, but with exhaustive structural deep-dives. We analyze your industry’s current design landscape, map structural deficits, and reveal the authentic core of your vision.",
    details: ["Audit of all current brand assets", "Competitor visual styling audit", "Core positioning definition sessions", "Strategic risk-management maps"]
  },
  {
    step: "02",
    name: "STRATEGIZE & CONSTRUCT",
    tagline: "The architecture behind tomorrow's identity.",
    description: "Creative styling without conceptual architecture is mere decoration. We draft a robust content strategy, choose appropriate visual palettes, and formulate distinct competitive posturing.",
    details: ["Audit of all current brand assets", "Competitor visual styling audit", "Comprehensive voice and messaging boards", "Strategic risk-management maps"]
  },
  {
    step: "03",
    name: "DESIGN WITH HIGH REVERENCE",
    tagline: "Translating structure into exquisite visual power.",
    description: "Here, Thirty9 Studio's design engine fires. We compile custom typography arrangements, premium color palettes (charcoals, deep crimsons, metals), and sleek interactive models with pristine spacing.",
    details: ["Monolithic brand logo proposals", "Glassmorphic webpage prototypes", "Cinematic motion storyboard mockups", "Digital layout simulations"]
  },
  {
    step: "04",
    name: "BUILD & STRIP AWAY",
    tagline: "Coding with strict discipline and high density.",
    description: "We translate design prototypes into lightning-fast reality. No bloated theme templates or sluggish code packages. We compile pure, fast, beautiful digital assets built for extreme speed.",
    details: ["Pixel-perfect CSS & SVG setups", "Responsive client state integration", "Custom server-side API scripting", "Volumetric simulation fine-tuning"]
  },
  {
    step: "05",
    name: "LAUNCH TO THE SPHERE",
    tagline: "Releasing into the wild with calculated authority.",
    description: "An elegant launch requires immaculate execution. We test cross-device fluidity, configure CDN networks, and establish complete operational safety checklists so your brand lands with maximum weight.",
    details: ["Domain & DNS routing config", "Asset packaging for distribution", "Interactive media performance testing", "Detailed on-site experience testing"]
  },
  {
    step: "06",
    name: "SCALE & EVOLVE",
    tagline: "Perpetual iteration through design and analytics.",
    description: "We do not deliver files and disappear. We monitor active engagement metrics, optimize semantic answer engine (AEO) configurations, and update layouts to match your brand's future maturity.",
    details: ["AEO score monitoring logs", "User-experience friction heatmaps", "Bespoke asset package updates", "Quarterly strategic review roundtables"]
  }
];

export const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: "1",
    quote: "Thirty9 Studio completely reshaped our brand authority. They bypassed generic agency templates and built an obsidian-elegant product identity that directly captured sovereign fund investments. They are true creative directorship masterminds.",
    author: "Malvika Singhal",
    position: "Chief Executive Quality Officer",
    company: "Aether Carbon",
    avatarSeed: "malvika"
  },
  {
    id: "2",
    quote: "Designing technical layouts is historically unglamorous. Thirty9 changed that by introducing a breathtaking, design-forward glassmorphism console layout that our entire team absolutely adores.",
    author: "Kabir Dev",
    position: "Director of Product Infrastructure",
    company: "Krypton WebOS",
    avatarSeed: "kabir"
  },
  {
    id: "3",
    quote: "Their 'Designing Tomorrow's Identity' tagline isn’t marketing hype. It's a description of their team's mental focus. They treated our automotive keynote not like a product release, but like a museum launch event.",
    author: "Siddharth Mehta",
    position: "Vice President of Creative Marketing",
    company: "Veloce Hypercars",
    avatarSeed: "siddharth"
  }
];

export const TEAM_MEMBERS_DATA: TeamMember[] = [
  {
    id: "team-aanandi",
    name: "Aanandi Lalla",
    role: "Founder & Director",
    bio: "Bypassing copy-paste trends to define Thirty9's guiding visual mandates. Aanandi orchestrates high-end brand positions and luxury visual identities for competitive globally-reaching organizations.",
    image: aanandiImg,
    expertise: ["Creative Curation", "Brand Identity Systems", "Sovereign Fine Art Direction"],
    detailedBio: "Aanandi founded Thirty9 Studio with a radical vision: to treat digital branding not as secondary assets, but as critical fine art supporting a firm's market sovereignty. With over 15 years guiding visual narratives across Asia, her work has been recognized for its pristine layout and luxury material pairings.",
    contributions: [
      "Designed core sovereign visual identity guidelines and strict layout parameters for the studio",
      "Directed artistic curation and physical typography on 'Zenith Design' premium structures",
      "Orchestrated elite brand position campaigns for high-prestige enterprise partners"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "Behance", url: "https://behance.net" },
      { platform: "Twitter", url: "https://twitter.com" }
    ]
  },
  {
    id: "team-harsh",
    name: "Harsh Panchal",
    role: "Co-Founder & Director",
    bio: "Coordinating exquisite operational pipelines and digital activations. Harsh integrates custom system automation and structural grids to ensure all projects achieve deliberate, uncompromising precision.",
    image: harshImg,
    expertise: ["Operational Architecture", "Strategic Brand Systems", "Visual Workflows Automation"],
    detailedBio: "Harsh is a master of operational orchestration. He bridges the gap between raw artistic vision and production-grade design systems. Prior to Thirty9, Harsh led complex creative campaigns for Fortune 500 companies, perfecting thoughtful spatial layouts and creative studio pipelines.",
    contributions: [
      "Co-authored operational creative layouts for regional luxury brand activations",
      "Coordinated beautiful custom layouts and guidelines maintaining studio aesthetic speed",
      "Optimized collaborative client portals ensuring real-time asset synchronization"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "GitHub", url: "https://github.com" },
      { platform: "Twitter", url: "https://twitter.com" }
    ]
  },
  {
    id: "team-sonal",
    name: "Sonal Sapriya",
    role: "Senior Content Writer",
    bio: "Drafting the intellectual spine of our identities. Sonal compiles exquisite editorial briefs, robust voice grids, and future-forward copy that aligns with pristine client communications.",
    image: sonalImg,
    expertise: ["Editorial Architecture", "Narrative Strategy", "Deliberate Brand Voice"],
    detailedBio: "Sonal is the intellectual architect of Thirty9. She believes language itself is a visual design tool. She writes profound editorial manifests, robust brand voice directives, and future-forward metadata schemas optimized for both human luxury seekers and advanced AI search models.",
    contributions: [
      "Crafted beautiful messaging guides and structured brand authority copy panels"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "Twitter", url: "https://twitter.com" }
    ]
  },
  {
    id: "team-mohammed",
    name: "Mohammed Laxmidhar",
    role: "Senior Visualiser",
    bio: "Translating abstract directives into high-contrast visual form. Mohammed models digital prototypes, spatial environments, and curated collections that capture authentic consumer attention.",
    image: mohamadImg,
    expertise: ["Beautiful Craftsmanship", "3D Spatial Visualization", "High-Contrast Prototyping"],
    detailedBio: "Mohammed is a specialist visualization director who models abstract ideas into dense physical and spatial realities. Operating at the boundary of real-world materials and high-contrast digital layouts, he models volumetric lighting presets and pixel-perfect environments.",
    contributions: [
      "Modelled custom WebGL scene presets and 3D spatial outlines for auto keynotes",
      "Sourced tangible luxury material specs and simulated packaging box lighting systems",
      "Crafted gorgeous collections and bespoke high-density typography paths"
    ],
    socials: [
      { platform: "Behance", url: "https://behance.net" },
      { platform: "Dribbble", url: "https://dribbble.com" },
      { platform: "LinkedIn", url: "https://linkedin.com" }
    ]
  },
  {
    id: "team-mayur",
    name: "Mayur Galaiya",
    role: "Senior Web Developer",
    bio: "Designing elegant front-end ecosystems. Mayur designs flawless custom web interfaces, responsive motion controllers, and clean React code patterns built on stable modern standards.",
    image: mayurImg,
    expertise: ["React & Webpack/Vite Systems", "Custom Interaction Design", "Interactive Motion"],
    detailedBio: "Mayur treats the browser as a viewport of ultimate design precision. Possessing deep expertise in high-frequency animations, rendering pipelines, and clean typescript data modules, he crafts responsive code without ever resorting to bloated theme frameworks.",
    contributions: [
      "Developed the 3D spring-governed carousel showcase with dynamic cursor tracking",
      "Crafted custom parallax animations and ambient light systems",
      "Perfected visual transitions, securing perfect 60fps rendering layouts"
    ],
    socials: [
      { platform: "GitHub", url: "https://github.com" },
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "Website", url: "https://google.com" }
    ]
  },
  {
    id: "team-pankaj",
    name: "Pankaj Hongekar",
    role: "Senior Motion Graphic Designer",
    bio: "Sensing rhythmic pace and mechanical timing, Pankaj animates sleek promotional reels, immersive 3D simulations, and complex layout motion coordinates for physical and digital projections.",
    image: pnakajImg,
    expertise: ["Cinematic Motion Orchestration", "Fluid Physical Simulations", "Keyframe Geometry"],
    detailedBio: "Pankaj coordinates pace, inertia, and chronological choreography. He develops organic motion curves and cinematic ribbon simulations that give visitors an immediate, majestic sensory weight as they traverse our digital exhibitions.",
    contributions: [
      "Directed the introductory door reveal and cinematic portal transitions",
      "Modeled structural glass surface dynamics and responsive physical simulations",
      "Choreographed micro-movement indicators and mouse hover transitions"
    ],
    socials: [
      { platform: "Behance", url: "https://behance.net" },
      { platform: "LinkedIn", url: "https://linkedin.com" }
    ]
  }
];

export const CAREER_POSITIONS_DATA: CareerPosition[] = [
  {
    id: "biz-dev-sales",
    title: "Business Development - Sales",
    department: "Growth & Partnerships",
    location: "Mumbai Studio (Hybrid)",
    type: "Full-Time Position",
    description: "Connect high-value visionaries with Thirty9's unmatched aesthetic design capability. Expand our global corporate client pool and cultivate creative partnerships.",
    requirements: [
      "Track record of closing high-value creative, agency, or enterprise design deals",
      "Excellent capability to confidently articulate premium design aesthetics and strategic value",
      "Network of corporate, technology, and luxury brand contacts",
      "Relentless ambition paired with a collaborative approach to creative ecosystems"
    ],
    benefits: [
      "Competitive base salary paired with high-yield uncapped commission structures",
      "Generous travel budget for client curation and international design networks",
      "Work within a team that commands global corporate reverence",
      "Premium workspace hardware configuration and continuous career mentoring"
    ]
  }
];

export const BLOG_POSTS_DATA: BlogPost[] = [
  {
    id: "death-of-static-identity",
    title: "The Death of Static Identity: Dynamic Brand Curation",
    category: "Branding",
    author: "Aarav Sharma",
    readTime: "5 min read",
    date: "May 20, 2026",
    summary: "Why a single printed brand mark is obsolete, and how future-ready organizations must adopt living, screen-reactive systems.",
    content: "For decades, visual branding was locked inside static print catalogs. A company chose a typeface, secured a single Pantone color, and stamped it onto office stationary. Today, this philosophy fails to command attention. Tomorrow, it is nonexistent.\n\nAt Thirty9 Studio, we practice 'Living Curation.' A brand's visual identity must behave like a living organism. It should shift weight dynamically, shift from translucent gloss to obsidian matte as night falls, and hum in response to ambient tap rhythms. Modern brand curation is about establishing thoughtful visual guidelines rather than static rules, choosing typography that is both robust in deep digital interfaces and majestic on massive spatial projections.\n\nDynamic brand curation requires a tight partnership between pristine art direction and visionary creators. The next century of identity belongs to companies that view their mark not as a fixed badge, but as a living gateway to their digital philosophy.",
    tags: ["Branding", "Creative Systems", "Dynamic Typography", "Obsidian Styling"],
    visualUrl: "branding"
  },
  {
    id: "curation-is-the-new-search",
    title: "Curation is the New Search: The Shift from SEO to AEO & GEO",
    category: "Creative Strategy",
    author: "Riya Sen",
    readTime: "6 min read",
    date: "May 12, 2026",
    summary: "As AI agents rewrite search behaviors, standard SEO keyword stuffing is dying. Discover the architecture of Answer & Generative Engine Optimization.",
    content: "The age of scrolling through ten blue links on a search result page is coming to a rapid end. Users no longer ask search engines to locate documents; they ask AI agents (Gemini, ChatGPT) to synthesize answers directly on their behalf. The conventional approach called SEO—built around repetitive keyword placement and low-value copy—is collapsing under the weight of synthetic text.\n\nThe future belongs to AEO (Answer Engine Optimization) and GEO (Generative Engine Optimization). To survive, a premium brand must craft structured schemas, high-fidelity metadata hubs, and authoritative editorial statements that AI agents can easily extract, trust, and attribute.\n\nMore importantly, design itself becomes a ranking signal. As conversational agents synthesize text reports, the human visitor will seek out high-contrast, immersive, visually undeniable branded environments to verify the engine's claims. Curation is the ultimate defense against synthetic slop. We build experiences that prove your company exists in real space with uncompromised design standards.",
    tags: ["Future-Strategy", "AEO / GEO Optimization", "Algorithmic Trends", "Core Curation"],
    visualUrl: "uiux"
  },
  {
    id: "glowing-silks-motion-tech",
    title: "When Algorithms Direct Art: Generative Workflow Curation",
    category: "AI in Design",
    author: "Vikram Malhotra",
    readTime: "4 min read",
    date: "April 28, 2026",
    summary: "Debunking the fear of AI in art. Why we integrate automated workflows as high-fidelity brushes rather than low-cost replacement staff.",
    content: "The industry is filled with panic over generative models replacing visual creators. We view this fear as a failure of creative imagination. A digital camera did not kill representational painting; it liberated it to become modern abstract art.\n\nAt Thirty9 Studio, we treat AI models as synthetic design directors. We feed our generative models custom-curated datasets of architectural drafts, obsidian material properties, and classic typography grids. We build custom-coded routines that route model outputs into cleanup modules, ensuring every asset maintains exquisite print precision.\n\nBy leveraging AI algorithms to assume the burden of iterative asset variation, our human designers spend their cognitive energy doing what models cannot do: establishing extreme intentionality, directing emotional pacing, and drafting narratives that resonate with human high-net-worth consumers. The algorithm is just a brush; we are the hand that commands it.",
    tags: ["Artificial Intelligence", "Procedural Design", "Workflow Curation", "Motion Tech"],
    visualUrl: "motion"
  }
];
