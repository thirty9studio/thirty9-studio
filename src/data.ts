import { Project, ServiceCategory, TeamMember, CareerPosition, ProcessStep, BlogPost, Testimonial, WebsiteProject } from "./types";

// Import generated premium images carefully
import aanandiImg from "./assets/images/about-us/aanandi.jpeg";
import harshImg from "./assets/images/about-us/harsh.jpeg";
import sonalImg from "./assets/images/about-us/sonal.jpeg";
import mohamadImg from "./assets/images/about-us/mohamad.jpeg";
import mayurImg from "./assets/images/about-us/mayur.jpeg";
import pnakajImg from "./assets/images/about-us/pnakaj.jpeg";
import blog30DaysImg from "./assets/images/blogs/30_Blog_30DaysChallenge.jpeg";
import blogLogoDefImg from "./assets/images/blogs/blog_logo_definition.jpeg";
import blogSocialMediaImg from "./assets/images/blogs/social_media_blog.png";
import blogFestivePostImg from "./assets/images/blogs/the-festive-post-nobody-asked-for.jpg";
export const PROJECTS_DATA: Project[] = [
  {
    id: "aether-carbon",
    title: "Logo",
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
    tagline: "Dynamic fluid–silk cinematic animations for an award–winning tech brand keynote.",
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
    tagline: "Futuristic high–end launch production for the premium electric hypercar category.",
    description: "Multi–channel high–concept campaign bridging physical events in Mumbai and digital experiences across global markets.",
    challenge: "Introduce India's first boutique electric hypercar into a market dominated by traditional heritage luxury auto–makers, using zero conventional marketing templates.",
    approach: "We formulated a high-intensity teaser campaign under the theme: 'Power Is Silent.' We launched with physical invitations containing obsidian-coated key–fobs and custom digital portals.",
    result: "The entire premium allocation sold out in hours, and the campaign earned critical praise for its strategic minimalism and cinema–level storytelling.",
    visualUrl: "https://picsum.photos/seed/veloce/1200/800",
    metrics: ["25k+ Priority pre-orders", "100% Limited edition sold out", "12M+ High-net-worth reach"]
  },
  {
    id: "genesis-keynote",
    title: "GENESIS EVENT",
    category: "Events",
    tagline: "Curating a cyber–minimalist VR activation for decentral–computing tech leaders.",
    description: "Interactive workspace experience setup, hybrid set design, and real–time volumetric projection displays.",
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
    tagline: "An editorial–grade responsive portal for ultra–luxury residential properties in Mumbai.",
    description: "Interactive 3D real estate mapping, cinematic transitions, and fluid editorial scrolling typography.",
    challenge: "Classic real estate platforms overwhelm buyers with technical spreadsheets and repetitive templates. Zenith needed an artistic, digital tour experience that treats homes as priceless artworks.",
    approach: "We used large fluid typography, dynamic asymmetrical layouts, and slide-to-reveal imagery that responds smoothly to scroll-state movements, making exploration extremely pleasant.",
    result: "The average time spent on the page jumped to 6.4 minutes, driving direct investment consultations by ultra-high-net-worth real estate buyers.",
    visualUrl: "https://picsum.photos/seed/zenith/1200/800",
    metrics: ["6.4m Average site scroll-time", "+310% Online luxury inquiry growth", "99.9% Desktop fluid loading speed"]
  },
  {
    id: "website-project",
    title: "WEBSITE",
    category: "UI/UX",
    tagline: "A clean custom–coded responsive experience.",
    description: "The best digital experiences feel effortless. We design and develop websites that balance clarity, functionality, and aesthetics to create journeys where every click shapes perception.",
    challenge: "Most websites fail because they treat design and development as separate disciplines. Clients come to us after experiencing template fatigue — cookie-cutter layouts that look like everything else, slow load times that frustrate users, and interfaces that don't translate the brand's true identity into a digital experience worth remembering.",
    approach: "We build every website from the ground up — no templates, no page builders, no shortcuts. Our process starts with deep brand immersion, mapping user journeys, and architecting information hierarchies. Then we hand-code every interaction, every animation, every responsive breakpoint. The result is a website that feels like a natural extension of the brand itself.",
    result: "Websites that consistently achieve sub-second load times, 90+ Lighthouse scores, and average session durations that far exceed industry benchmarks. More importantly, sites that make visitors feel something — and convert that feeling into action.",
    visualUrl: "uiux",
    metrics: ["Fluid 60fps Scrolling", "Optimized Core Web Vitals", "Editorial Styling"]
  },
  {
    id: "social-media-project",
    title: "SOCIAL MEDIA",
    category: "Campaigns",
    tagline: "Your Brain Has a Better Memory Than Your Feed.",
    description: "So we make creatives that have a fighting chance of sticking around.",
    challenge: "The single-post challenge: our writers and designers have one blink to make it love at first sight.",
    approach: "The art of the swipe: breaking down complex information through one swipe, turning brand stories into visual journeys, and building curiosity from the first slide to the last.",
    result: "If we could stop your scroll and make you check out our creatives, you’ve found the right team.",
    visualUrl: "social-media",
    metrics: ["Scroll-Stopping Impact", "High Engagement Swipes", "Dynamic Motion Creatives"]
  }
];

export const SERVICE_CATEGORIES_DATA: ServiceCategory[] = [
  {
    id: "brand-graphics",
    name: "Brands & Visuals",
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
        description: "Exceptional print layouts, bespoke corporate visual assets, tailored iconographies, high–end pitch decks, and luxury brand assets of ultimate detail.",
        deliverables: ["Premium Brand Stationery", "Custom Illustration Bundles", "Ultra–Modern Deck Collaterals", "Sartorial Editorial Systems"]
      }
    ]
  },
  {
    id: "interactive-motion",
    name: "Strategic Content",
    description: "Every brand story has something worth saying. We help shape the message through strategic content, positioning, and storytelling that gives ideas meaning, and a voice people remember.",
    icon: "Monitor",
    services: [
      {
        id: "content-strategy",
        title: "Content Strategy",
        description: "Meticulous content planning, platform voice guidelines, narrative structures, and search audience alignment strategy.",
        deliverables: ["Content Mapping Frameworks", "Brand Tone Guidelines", "Message Auditing", "AEO / SEO Mapping"]
      },
      {
        id: "content-creation",
        title: "Content Creation",
        description: "High–end copywriting, narrative storytelling, editorial–grade articles, and copy platforms for sovereign brand authority.",
        deliverables: ["Luxury Brand Copy Guides", "Editorial Strategic Articles", "Newsletter Suites", "High–Converting Landers Copy"]
      }
    ]
  },
  {
    id: "creative-development",
    name: "Website Development",
    description: "The best digital experiences feel effortless. We design and develop websites that balance clarity, functionality, and aesthetics to create journeys where every click shapes perception.",
    icon: "Cpu",
    services: [
      {
        id: "uiux-design",
        title: "UI/UX Design",
        description: "The best digital experiences rarely announce themselves. They simply make everything feel effortless. We design intuitive interfaces and user journeys that help people move, explore, and act without friction.",
        deliverables: ["Deep User Journey Mapping", "Interactive UX Workspace Prototyping", "Design System UI Kits", "Developer Hand-off Specifications"]
      },
      {
        id: "web-development-sub",
        title: "Website Development",
        description: "Building fluid, responsive web portals using modern React, clean Tailwind/CSS layouts, and custom code architecture.",
        deliverables: ["Production–Ready React Codebases", "Optimized Web Integration", "Client–Side App Architecture", "Speed & Performance Audits"]
      }
    ]
  },
  {
    id: "motion-graphics",
    name: "Motion Graphics",
    description: "Movement has a way of capturing attention and holding onto it. Through animation, videos, and motion–led storytelling, we create impactful visuals that communicate with rhythm and purpose.",
    icon: "TrendingUp",
    services: [
      {
        id: "motion-graphics-sub",
        title: "Motion Graphics",
        description: "Exquisite high–definition video assets, cinematic ribbons, liquid–physics transitions, and kinetic typeface animations for keynotes.",
        deliverables: ["Creative Keynote Sequences", "Typographical Motion Toolkits", "Procedural 3D Simulating Assets", "Interactive Screen Defocus Kinetics"]
      },
      {
        id: "video-creation",
        title: "Video Creation",
        description: "High–concept video production, visual editing, color grading, and dynamic reels showing brand philosophy.",
        deliverables: ["Promotional Showreel Cuts", "Social Media Videography", "Pristine Audio Integration", "High–End Corporate Overviews"]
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
        id: "event-design",
        title: "Event Design",
        description: "Designing corporate launch settings, immersive volumetric displays, physical–virtual hybrid meets, and custom exhibit displays.",
        deliverables: ["Interactive Venue Blueprints", "Volumetric Experience Projections", "Material & Lighting Guidelines", "Event Flow Orchestration Plans"]
      },
      {
        id: "on-ground-activations",
        title: "On–Ground Activations",
        description: "Tactile experiential setups, laser light installations, spatial interactive sensors, and physical brand experiences.",
        deliverables: ["Laser Installation Scaffolding", "Sensor Integration Scripts", "Exhibition Floor Management", "Premium VIP Activation Collateral"]
      }
    ]
  }
];

export const STUDIO_STATS = [
  { value: "15+ years", label: "in business", suffix: "" },
  { value: "25+ Clients", label: "Served Globally", suffix: "" },
  { value: "9+ Campaigns", label: "Delivered end–to–end", suffix: "" },
  { value: "5+ industries", label: "Worked across.", suffix: "" }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    name: "DISCOVER & AUDIT",
    tagline: "Excavating the truth behind your current position.",
    description: "We begin not with moodboards, but with exhaustive structural deep–dives. We analyze your industry’s current design landscape, map structural deficits, and reveal the authentic core of your vision.",
    details: ["Audit of all current brand assets", "Competitor visual styling audit", "Core positioning definition sessions", "Strategic risk-management maps"]
  },
  {
    step: "02",
    name: "STRATEGIZE & CONSTRUCT",
    tagline: "The architecture behind tomorrow's identity.",
    description: "Creative styling without conceptual architecture is mere decoration. We draft a robust content strategy, choose appropriate visual palettes, and formulate distinct competitive posturing.",
    details: ["Audit of all current brand assets", "Competitor visual styling audit", "Comprehensive voice and messaging boards", "Strategic risk–management maps"]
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
    description: "We translate design prototypes into lightning–fast reality. No bloated theme templates or sluggish code packages. We compile pure, fast, beautiful digital assets built for extreme speed.",
    details: ["Pixel-perfect CSS & SVG setups", "Responsive client state integration", "Custom server-side API scripting", "Volumetric simulation fine-tuning"]
  },
  {
    step: "05",
    name: "LAUNCH TO THE SPHERE",
    tagline: "Releasing into the wild with calculated authority.",
    description: "An elegant launch requires immaculate execution. We test cross–device fluidity, configure CDN networks, and establish complete operational safety checklists so your brand lands with maximum weight.",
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
    bio: "A marketing strategist with 8+ years of experience helping brands grow through thoughtful communication, business insight, and consumer-focused marketing. Armed with an MBA and a strategic mindset, she bridges business objectives with impactful brand experiences.",
    image: aanandiImg,
    expertise: ["Marketing Strategy", "Brand Growth", "Business Leadership"],
    detailedBio: "A marketing strategist with 8+ years of experience helping brands grow through thoughtful communication, business insight, and consumer-focused marketing. Armed with an MBA and a strategic mindset, she bridges business objectives with impactful brand experiences.",
    contributions: [
      "Designed core sovereign visual identity guidelines and strict layout parameters for the studio",
      "Directed artistic curation and physical typography on 'Zenith Design' premium structures",
      "Orchestrated elite brand position campaigns for high-prestige enterprise partners"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://www.linkedin.com/in/aanandi-lalla-712198261/" }
    ]
  },
  {
    id: "team-harsh",
    name: "Harsh Panchal",
    role: "Co-Founder & Director",
    bio: "With 13+ years in the creative industry, Harsh leads brand storytelling through design, strategy, and innovation, transforming bold ideas into impactful visual experiences.",
    image: harshImg,
    expertise: ["Creative Direction", "Brand Design", "Visual Storytelling"],
    detailedBio: "With 13+ years in the creative industry, Harsh leads brand storytelling through design, strategy, and innovation, transforming bold ideas into impactful visual experiences.",
    contributions: [
      "Co-authored operational creative layouts for regional luxury brand activations",
      "Coordinated beautiful custom layouts and guidelines maintaining studio aesthetic speed",
      "Optimized collaborative client portals ensuring real-time asset synchronization"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://www.linkedin.com/in/harsh-panchal-5196b9b5/" }
    ]
  },
  {
    id: "team-sonal",
    name: "Sonal Sapriya",
    role: "Senior Content Writer",
    bio: "A storyteller at heart, Sonal crafts compelling content that connects brands with audiences through clear messaging, engaging narratives, and purposeful communication.",
    image: sonalImg,
    expertise: ["Content Strategy", "Copywriting", "Brand Voice"],
    detailedBio: "A storyteller at heart, Sonal crafts compelling content that connects brands with audiences through clear messaging, engaging narratives, and purposeful communication.",
    contributions: [
      "Crafted beautiful messaging guides and structured brand authority copy panels"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://www.linkedin.com/in/sonal-sapriya/" }
    ]
  },
  {
    id: "team-mohammed",
    name: "Mohammed Laxmidhar",
    role: "Senior Visualizer",
    bio: "An experienced visual thinker who brings concepts to life through striking designs, creative problem-solving, and a keen eye for aesthetics.",
    image: mohamadImg,
    expertise: ["Visual Design", "Creative Thinking", "Brand Visuals"],
    detailedBio: "An experienced visual thinker who brings concepts to life through striking designs, creative problem-solving, and a keen eye for aesthetics.",
    contributions: [
      "Modelled custom WebGL scene presets and 3D spatial outlines for auto keynotes",
      "Sourced tangible luxury material specs and simulated packaging box lighting systems",
      "Crafted gorgeous collections and bespoke high-density typography paths"
    ],
    socials: []
  },
  {
    id: "team-mayur",
    name: "Mayur Galaiya",
    role: "Senior Web Developer",
    bio: "A technology-driven developer specializing in building fast, responsive, and seamless digital experiences that blend performance with exceptional user experience.",
    image: mayurImg,
    expertise: ["Web Development", "Digital Experience", "Tech Innovation"],
    detailedBio: "A technology-driven developer specializing in building fast, responsive, and seamless digital experiences that blend performance with exceptional user experience.",
    contributions: [
      "Developed the 3D spring-governed carousel showcase with dynamic cursor tracking",
      "Crafted custom parallax animations and ambient light systems",
      "Perfected visual transitions, securing perfect 60fps rendering layouts"
    ],
    socials: [
      { platform: "LinkedIn", url: "https://www.linkedin.com/in/mayur-galaiya11/" }
    ]
  },
  {
    id: "team-pankaj",
    name: "Pankaj Hongekar",
    role: "Senior Motion Graphic Designer",
    bio: "A motion design specialist who transforms ideas into dynamic visual stories through engaging animations, cinematic transitions, and impactful digital content.",
    image: pnakajImg,
    expertise: ["Motion Design", "Animation", "Visual Storytelling"],
    detailedBio: "A motion design specialist who transforms ideas into dynamic visual stories through engaging animations, cinematic transitions, and impactful digital content.",
    contributions: [
      "Directed the introductory door reveal and cinematic portal transitions",
      "Modeled structural glass surface dynamics and responsive physical simulations",
      "Choreographed micro-movement indicators and mouse hover transitions"
    ],
    socials: []
  }
];

export const CAREER_POSITIONS_DATA: CareerPosition[] = [
  {
    id: "biz-dev-sales",
    title: "Business Development - Sales",
    department: "Growth & Partnerships",
    location: "Mumbai Studio",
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
  },
  {
    id: "sr-motion-graphic-designer",
    title: "Sr. Motion Graphic Designer",
    department: "Design & Motion",
    location: "Mumbai Studio",
    type: "Full-Time Position",
    description: "Lead motion design direction for brand identities, campaigns, and digital experiences. Craft kinetic typography, 2D/3D visual narratives, and high-impact studio reels.",
    requirements: [
      "Proven portfolio demonstrating senior-level motion graphics, kinetic typography, and visual storytelling",
      "Expert proficiency in After Effects, Cinema 4D or Blender, and Premiere Pro",
      "Strong grasp of timing, pacing, composition, and brand identity systems",
      "Ability to collaborate with creative directors and mentor junior designers"
    ],
    benefits: [
      "Competitive salary package aligned with senior creative leadership",
      "High-performance workstation and licensed creative software suite",
      "Creative ownership across flagship brand and campaign launches",
      "Collaborative studio environment with continuous skill growth"
    ]
  }
];

export const BLOG_POSTS_DATA: BlogPost[] = [
  {
    id: "if-we-remove-your-brand-name-will-the-logo-define-you",
    title: "If We Remove Your Brand Name, Will the Logo Define You?",
    subtitle: "Every memorable identity begins with a thought.",
    category: "Brand Identity",
    author: "Thirty9 Studio",
    readTime: "3 min read",
    date: "July 26, 2026",
    summary: "A thought on logos, identity, and the stories that make brands memorable. Discover what goes into building a logo people remember.",
    content: `Did you know? The Apple logo is just as the name goes. Of course, you know that. Everyone does. Even if the name is removed, we can recognise or guess that it belongs to Apple because an apple, as a fruit, is identifiable by everyone. But does the symbol tell you what they do? Not really.

That's because a logo isn't meant to explain your business. It's meant to represent it. The meaning behind it is built over time, through the stories people associate with your brand. Even the small tea stall near your house can have a logo because every identity deserves to be remembered.

We at Thirty9 Studio have built multiple logos. And by multiple, I also mean reworking the same logo multiple times. But that happens with everyone. Every founder starts a business with an emotional attachment to it and naturally wants the best of everything. Sometimes, the options we create may not be our favourite ones, but the client might close the deal with that very same option. That's the beauty of creativity.
There are <a href="https://www.thirty9studio.com/blog/30-days-30-creatives-challenge" target="_blank" rel="noopener noreferrer" class="text-[#e9262a] hover:underline hover:text-white transition-colors">challenges</a>  too, and we're happy sharing the tenth draft if that's what it takes to bring a founder's vision to life.

Founders come to us with a story they've carried for years. Sometimes they only come with an idea. And sometimes, all they know is the name of their company. And that's enough for us to begin asking questions. The journey begins differently every single time.

We spend more time choosing between two shades of blue than designing the symbol itself. That's because even the smallest decisions eventually become a part of a brand's identity. A logo also needs to be versatile enough to fit every creative you build and every platform you design for.

While working on our recent <a href="https://www.thirty9studio.com/projects/logo" target="_blank" rel="noopener noreferrer" class="text-[#e9262a] hover:underline hover:text-white transition-colors">logo case study</a> study, we realised that no two logos are ever built the same way. A logo doesn't become memorable when it's launched. It becomes memorable when people begin associating memories with it.

We'd love to know yours. What's the story behind your logo?`,
    tags: ["Branding", "Logo Design", "Brand Identity", "Design Strategy"],
    visualUrl: blogLogoDefImg,
    visualAlt: 'An artboard showcasing the creation of the Thirty9 Studio logo, with 39 at the center and a surrounding ecosystem of ideas, branding, design, and creative thinking.',
    metaTitle: "Will Your Logo Define Your Brand? | Thirty9 Journal",
    metaDescription: "A thought on logos, identity, and the stories that make brands memorable. Discover what goes into building a logo people remember."
  },
  {
    id: "30-days-30-creatives-challenge",
    title: "A Challenge for Today, Tomorrow & Thereafter.",
    subtitle: "Find out what's happening over the next 30 days.",
    category: "Creative Strategy",
    author: "Thirty9 Studio",
    readTime: "2 min read",
    date: "July 13, 2026",
    summary: "Find out what's happening over the next 30 days.",
    content: `The Brief: Write a blog under 1000 words.

Wait, what?

I'm not going to write 1000 words. If I can say it in under 200, why would I write 1000? Logical, right?

So yes, today is Day 1 of our blog that talks about... shhh. Can't reveal it this soon. Otherwise, how will you continue reading? Haha.

We at Thirty9 Studio call ourselves creative. Well... we don't just call ourselves that. We actually are. Really, I'm being honest.

Creative in concept cracking, content creation, design, website development, and pretty much anything our clients bring to the table.

If you hand us a piece of paper and expect something creative without even using a pen, we'd probably fold it into an origami crane. Someone would immediately crumple it. Another person would throw it across the room. While all of this is secretly being recorded by one of us crazy heads...boom! Our next social media post is ready.

Now add some words that keep you thinking, graphics that catch your attention, and transitions that make you watch till the end. Congratulations, we've successfully stolen a few minutes of your time.

But beyond all this creativity, we're just a bunch of people who enjoy sharing laughs, talking about things beyond work, and occasionally getting some actual work done too.

And while planning our social media content strategy for this month, we landed on a bang-on idea.

Why not challenge ourselves?

Not with deadlines. We already have plenty of those.

30 Days 30 Creatives Challenge, for the creativity in us. But if we keep telling everyone we're creative without showing it, then that's not fair.

Another thought crossed our minds. Why should we have all the fun?

Finally, the challenge.
Post one creative every day for the next 30 days. It could be a design, a video, a piece of writing or absolutely anything you create. It isn't about perfection. The idea is to keep creating.

Use #30DaysChallenge, tag <a href="https://www.instagram.com/thirty9_studio/" target="_blank" rel="noopener noreferrer" class="text-[#e9262a] hover:underline hover:text-white transition-colors">@thirty9_studio</a>, and let's see our creativity over the next 30 days.

Challenge accepted?

See you tomorrow. We'll have another creative waiting.`,
    tags: ["Challenge", "Creativity", "30DaysChallenge", "Social Media"],
    visualUrl: blog30DaysImg,
    visualAlt: 'An announcement banner reading "We are taking up the 30 Days Challenge of 30 Creatives."',
    metaTitle: "Creativity with Thirty9 Studio, Join the #30DaysChallenge",
    metaDescription: "Create a design, a reel, or a piece of content every day for 30 days and challenge yourself to see what creativity you can bring to life with us."
  },
  {
    id: "like-follow-share-subscribe",
    title: "Like, Follow, Share, Subscribe",
    subtitle: "Everyone can post. But what makes people stop and notice?",
    category: "Social Media",
    author: "Thirty9 Studio",
    readTime: "3 min read",
    date: "August 14, 2026",
    summary: "What makes people stop scrolling? From social media trends and creative ideas to brand identity and audience response, there's more behind every post than meets the eye.",
    content: `The golden era of the internet is alive, and at the core of it is social media. It is not just limited to communication across the world but has evolved in terms of our social lives. People talk over calls, video calls, chat, post pictures, share their lifestyles and whatnot.

Interestingly, the usage of social media has gone beyond communication. It has become a space for learning, sharing knowledge and keeping ourselves up to date. Social media is free for everyone to post and share their thoughts.

Social platforms like WhatsApp, Instagram, Facebook, YouTube, Twitter and many more all have different systems and scopes. Today, social media has also become more about trends. If a person or a brand starts a trend and people find it interesting to copy, the chain follows. Hence, you find everyone doing the same thing.

But in this trending time, there are brands using their creative juices and working for the best. Whether it is a static post, a reel, a meme, a carousel, a video or even a story, all of them have their own thought behind them. What goes in and what doesn't.

Because following a trend may get you noticed, but creativity is what makes people remember you.

The social algorithm also matters equally to the quality of creatives posted. Based on one's preference and what they choose to watch, the algorithm changes. But ultimately, it is the audience that decides how the content is perceived.

Thirty9, being a creative agency, also looks after brands' social media. It is challenging and fun to work on multiple brands at the same time, with completely different genres. Every creative has a thought behind it, and everything aligns with our and our client's goals before we post.

But once it goes live, it is finally in the hands of the audience. That's when we look at the insights and understand the performance of the posts.

And that's how social media runs. One's idea, creativity, implementation, execution and finally, how our audience perceives it.

It's a full circle.

Because social media is much more than just Like, Follow, Share and Subscribe.`,
    tags: ["Social Media", "Creative Strategy", "Brand Identity", "Trends"],
    visualUrl: blogSocialMediaImg,
    visualAlt: 'Thirty9 Studio transforms trends and noise through creative alchemy into Reels, Carousels, Memes, Stories and Insights.',
    metaTitle: "Social Media & Brand Creativity | Thirty9 Studio",
    metaDescription: "What makes people stop scrolling? From social media trends and creative ideas to brand identity and audience response, there’s more behind every post than meets the eye."
  },
  {
    id: "the-festive-post-nobody-asked-for",
    title: "The Festive Post Nobody Asked For",
    subtitle: "Why brands keep showing up for every festival and what makes a festive post worth noticing.",
    category: "Social Media",
    author: "Thirty9 Studio",
    readTime: "3 min read",
    date: "September 1, 2026",
    summary: "Why brands keep showing up for every festival and what makes a festive post worth noticing.",
    content: `What do you think about this:

Myth: Every festival is a marketing opportunity.<br />Reality: Every festival is an opportunity only if your brand has something relevant to say.

Well, every brand's social media calendar says, “Wishes for Onam”, “Happy Raksha Bandhan”, “Blessings of Lord Ganesha” and so on. But are these really festive posts or just a trend because everybody is doing it?

Brands have deals and offers during the festive season, and hence there is a need to put a word out there in the market. So instead of your simple Raksha Bandhan wish, it can say 50% off on the gifting category.

And there are brands who don't have anything to offer but a simple wish. Now, such brands are doing so to simply wish everyone, be present in the digital world, and maybe create some relevance too for the brand.

According to this <a href="https://economictimes.indiatimes.com/news/company/corporate-trends/fmcg-auto-and-consumer-companies-step-up-festive-marketing-spends-by-up-to-20/articleshow/133329241.cms?utm_source=chatgpt.com&amp;from=mdr" target="_blank" rel="noopener noreferrer" class="text-[#e9262a] hover:underline hover:text-white transition-colors">article</a> published in Economic Times, brands are setting up budgets for purely festive marketing. But does more festive marketing necessarily mean better returns?

This festive season, all our social people have filled up their calendars and are all set for the grand season, and we at Thirty9 are ready too.

And obviously, not every brand gets engagement during the festive season. When everyone is doing the same thing, not everyone gains traction. When everyone is saying it, the thought behind it matters. And that comes down to many factors: your creativity, ideas, reach, and how you promote your content.

Here's to all the brands out there. Don't rush in the race to create festive posts because everyone is doing so. Think about whether your brand really needs one, whether it is relevant to your audience, and what type of post makes sense for your customers.

This is what we at <a href="https://www.instagram.com/thirty9_studio/" target="_blank" rel="noopener noreferrer" class="text-[#e9262a] hover:underline hover:text-white transition-colors">Thirty9</a> do. We enjoy creating for festivities instead of creating under the pressure of a social media festive calendar.

Hence, breaking the myth, say it out loud if you want some brand relevance. Or even if it is a simple wish, nobody minds. Wishing someone is never a bad thing, especially when it brings a smile to their face and makes them happy.

Here's to all the festive posts this season. Let's enjoy the festivals as much as we enjoy the creatives.`,
    tags: ["Festive Marketing", "Social Media", "Brand Strategy", "Creativity"],
    visualUrl: blogFestivePostImg,
    visualAlt: "A desk with a laptop displaying three festive social media posts, a calendar marked with festive dates, and planning materials including a notepad and book.",
    metaTitle: "The Festive Post Nobody Asked For | Thirty9 Studio",
    metaDescription: "Why do brands post for every festival? Explore what makes a festive social media post relevant, creative and worth noticing."
  }
];

export interface ServiceGridItem {
  num: string;
  name: string;
  tagline: string;
}

export const SERVICES_GRID_DATA: ServiceGridItem[] = [
  { num: "01", name: "Branding", tagline: "Crafting identities that are distinct, memorable and consistent" },
  { num: "02", name: "Social Media", tagline: "Building and growing brand presence across platforms" },
  { num: "03", name: "Graphic Design", tagline: "Designing visuals that communicate and captivate" },
  { num: "04", name: "Motion Graphics", tagline: "Creating cinematic motion designs, keynotes and typography animations" },
  { num: "05", name: "Video Editing", tagline: "Crafting high-impact video edits, visual effects and promotional cuts" },
  { num: "06", name: "UI/UX Design", tagline: "Designing aesthetic interfaces and intuitive user journeys with seamless transitions" },
  { num: "07", name: "Web Development", tagline: "Building high-performance custom responsive websites and web applications" },
  { num: "08", name: "Content Creation", tagline: "Creating strategic, high-quality content across formats – podcasts, webinars & AV’s designed to engage & perform." },
  { num: "09", name: "SEO/GEO", tagline: "Driving organic visibility and long-term search performance" },
  { num: "10", name: "Paid Media", tagline: "Running high-performance campaigns on Google, Meta, and beyond" },
  { num: "11", name: "Events", tagline: "Conceptualising and executing brand events that leave lasting impressions" }
];

export const WEBSITE_PROJECTS_DATA: WebsiteProject[] = [
  {
    id: "aluslim-india",
    name: "Aluslim India",
    url: "aluslimindia.com",
    description: "Premium aluminium systems, built for modern architecture.\nThe website mirrors that craftsmanship with structured product journeys and a clean, specification-first experience.",
    category: "Architectural Systems (B2C)",
    techStack: ["HTML", "CSS", "JS", "Bootstrap 5", "PHP"],
    screenshotUrl: "https://picsum.photos/seed/aluslim/1200/800",
    challengeTitle: "Industrial Complexity",
    challengeDesc: "Manufacturing platforms often rely on cluttered spec sheets and outdated gallery systems that overwhelm architects and buyers. Aluslim needed a digital presence that reflected the sophistication and craftsmanship of its premium aluminium systems.",
    approachTitle: "Architectural Interface",
    approachDesc: "We designed a high-contrast structural layout with bespoke galleries and cinematic reveals. Every interaction was crafted to reflect the fluidity, elegance, and refined detailing of Aluslim's architectural systems.",
    resultTitle: "High-End Engagement",
    resultDesc: "The new platform significantly increased time-on-site among architectural firms. Its immersive galleries and intuitive product journeys led to a 40% increase in high-ticket project inquiries within the first quarter."
  },
  {
    id: "istreet-network",
    name: "iStreet Network Pvt Ltd",
    url: "istreetnetwork.com",
    description: "A technology ecosystem enabling intelligent, AI-native enterprises.\nDesigned to simplify complexity with intuitive navigation and a purposeful information flow.",
    category: "IT & SaaS (B2B)",
    techStack: ["HTML", "CSS", "JS", "Bootstrap 5", "PHP", "Wordpress"],
    screenshotUrl: "https://picsum.photos/seed/istreet-net/1200/800",
    challengeTitle: "Template Fatigue",
    challengeDesc: "Most websites fail because they treat design and development as separate disciplines. Clients come to us after experiencing template fatigue — cookie-cutter layouts that look like everything else, slow load times that frustrate users, and interfaces that don't translate the brand's true identity.",
    approachTitle: "Raw Code Architecture",
    approachDesc: "We build every website from the ground up — no templates, no page builders, no shortcuts. Our process starts with deep brand immersion, mapping user journeys, and architecting information hierarchies. Then we hand-code every interaction, every animation, every responsive breakpoint.",
    resultTitle: "Sub-Second Hydration",
    resultDesc: "Websites that consistently achieve sub-second load times, 90+ Lighthouse scores, and average session durations that far exceed industry benchmarks. More importantly, sites that make visitors feel something — and convert that feeling into action."
  },
  {
    id: "byvtymudeti",
    name: "BYVTY Mudeti",
    url: "byvtymudeti.com",
    description: "A centuries-old Sanskrit institution preserving knowledge for generations to come.\nThe website blends heritage with modern design, making every journey feel timeless yet intuitive.",
    category: "Education (CSR)",
    techStack: ["HTML", "CSS", "JS", "Bootstrap 5", "PHP"],
    screenshotUrl: "https://picsum.photos/seed/byvty/1200/800",
    challengeTitle: "Static Storytelling",
    challengeDesc: "Retail directories typically suffer from grid lock—endless, static lists of products that fail to communicate a lifestyle or ethos. The client needed an interactive directory that felt more like an editorial magazine than a standard catalog.",
    approachTitle: "Fluid Kinetics",
    approachDesc: "By integrating Lenis smooth scroll and GSAP, we transformed the directory into a kinetic experience. Products and lifestyle imagery drift into view seamlessly, bound by a clean, responsive grid that respects typographic hierarchy and negative space.",
    resultTitle: "Immersive Exploration",
    resultDesc: "User interaction metrics surged. By turning a directory into an explorative journey, the bounce rate dropped by 35% and users viewed an average of 4.5 more pages per session compared to the previous static platform."
  },
  {
    id: "kliq-store",
    name: "Kliq International",
    url: "kliqstore.com",
    description: "Premium architectural hardware curated for contemporary spaces.\nWe built an e-commerce experience where every collection is effortless to discover and explore.",
    category: "Premium Hardware (B2B/B2C)",
    techStack: ["Shopify"],
    screenshotUrl: "https://picsum.photos/seed/kliq/1200/800",
    challengeTitle: "Commoditized Commerce",
    challengeDesc: "Standard e-commerce platforms often strip away the luxury feel in favor of generic, rigid shopping flows. Kliq needed a digital storefront that felt as premium and exclusive as the lifestyle products they sell.",
    approachTitle: "Bespoke Cart Mechanics",
    approachDesc: "We discarded standard storefront themes to engineer a custom portal from scratch. We focused on a dark, elegant aesthetic with micro-interactions, utilizing custom cart triggers and framer-motion to make the purchasing process feel like a high-end service.",
    resultTitle: "Elevated Conversion",
    resultDesc: "The premium feel directly impacted sales performance. The streamlined, aesthetic shopping flow resulted in a 22% increase in checkout completions and elevated the brand's perceived value in the digital space."
  },
  {
    id: "medinovation",
    name: "Medinovation",
    url: "medinovation.in",
    description: "Delivering healthcare solutions backed by innovation and expertise.\nThe website builds confidence through clear hierarchy, refined layouts, and meaningful content flow.",
    category: "Healthcare (B2B)",
    techStack: ["WIX"],
    screenshotUrl: "https://picsum.photos/seed/medi/1200/800",
    challengeTitle: "Complex Diagnostics",
    challengeDesc: "Medical hardware companies often struggle to explain intricate, highly technical diagnostics without overwhelming the user. Medinovation's online presence was dense, inaccessible, and visually outdated for a cutting-edge tech firm.",
    approachTitle: "Accessible Typography",
    approachDesc: "We stripped away the noise and implemented a highly legible, clean typographic grid system. The interface was engineered with a strict focus on accessibility, using motion sparingly to guide the user's eye toward critical diagnostic explanations and data.",
    resultTitle: "Clarity at Scale",
    resultDesc: "The simplified, secure layout successfully bridged the gap between complex medical tech and user comprehension. Institutional partners praised the new site's clarity, leading to a faster sales cycle for enterprise medical hardware."
  }
];

