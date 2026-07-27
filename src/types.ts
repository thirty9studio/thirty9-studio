export interface Project {
  id: string;
  title: string;
  category: "Branding" | "UI/UX" | "Motion" | "Campaigns" | "Events" | "Web Design";
  tagline: string;
  description: string;
  challenge: string;
  approach: string;
  result: string;
  visualUrl: string;
  metrics: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  author: string;
  readTime: string;
  date: string;
  summary: string;
  content: string;
  tags: string[];
  visualUrl: string;
  visualAlt?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ServiceDetail {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  services: ServiceDetail[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  expertise: string[];
  detailedBio?: string;
  contributions?: string[];
  socials?: { platform: string; url: string }[];
}

export interface CareerPosition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string; // e.g. "Full-Time", "Contract"
  description: string;
  requirements: string[];
  benefits: string[];
}

export interface ProcessStep {
  step: string; // e.g. "01"
  name: string;
  tagline: string;
  description: string;
  details: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  position: string;
  company: string;
  avatarSeed: string;
}

export interface WebsiteProject {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  techStack: string[];
  screenshotUrl: string;
  challengeTitle?: string;
  challengeDesc?: string;
  approachTitle?: string;
  approachDesc?: string;
  resultTitle?: string;
  resultDesc?: string;
}
