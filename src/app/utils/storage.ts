import { ResumeData, DEFAULT_SECTION_ORDER } from "../types";

export const STORAGE_KEY = "resume-builder-v2";

export const DEMO_DATA: ResumeData = {
  personalInfo: {
    name: "Alex Morgan",
    title: "Senior Software Engineer",
    email: "alex.morgan@email.com",
    phone: "+1 (415) 555-0192",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmorgan",
  },
  summary:
    "<p>Full-stack software engineer with <strong>6+ years of experience</strong> building scalable web applications and distributed systems. Proven track record of leading cross-functional teams, reducing infrastructure costs, and shipping products used by millions. Passionate about developer tooling, clean architecture, and mentoring junior engineers.</p>",
  experience: [
    {
      id: "exp-1",
      jobTitle: "Senior Software Engineer",
      company: "Stripe",
      location: "San Francisco, CA",
      startDate: "Mar 2022",
      endDate: "",
      current: true,
      achievements:
        "<ul><li>Architected a real-time payment reconciliation pipeline processing $2B+ in daily transactions with 99.99% uptime</li><li>Reduced API p99 latency by 38% by migrating critical services from Rails to Go microservices</li><li>Led a team of 6 engineers to deliver Stripe's fraud detection v3, cutting false positives by 22%</li><li>Mentored 4 junior engineers through structured 1:1s, code reviews, and internal tech talks</li></ul>",
    },
    {
      id: "exp-2",
      jobTitle: "Software Engineer II",
      company: "Airbnb",
      location: "San Francisco, CA",
      startDate: "Jun 2019",
      endDate: "Feb 2022",
      current: false,
      achievements:
        "<ul><li>Built the host onboarding flow serving 500K+ new hosts per year using React and GraphQL</li><li>Optimized database query plans across 12 high-traffic endpoints, reducing load by 45%</li><li>Owned the A/B testing framework rollout that enabled 200+ concurrent experiments company-wide</li><li>Collaborated with design and product to ship the redesigned search experience, improving conversion by 17%</li></ul>",
    },
    {
      id: "exp-3",
      jobTitle: "Software Engineer",
      company: "Twilio",
      location: "San Francisco, CA",
      startDate: "Aug 2017",
      endDate: "May 2019",
      current: false,
      achievements:
        "<ul><li>Developed SDKs in Python, Node.js, and Java used by 50K+ developers globally</li><li>Built internal CI/CD tooling that cut release cycle time from 2 weeks to 3 days</li><li>Fixed critical memory leak in the messaging queue, improving throughput by 60%</li></ul>",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Science in Computer Science",
      institution: "University of California, Berkeley",
      location: "Berkeley, CA",
      graduationDate: "May 2017",
      gpa: "3.87 / 4.0",
    },
  ],
  skills: ["Go", "TypeScript", "Python", "React", "Node.js", "GraphQL", "gRPC", "AWS", "Kubernetes", "Docker", "PostgreSQL", "Redis", "Kafka", "Terraform"],
  certifications: [
    { id: "cert-1", name: "AWS Certified Solutions Architect – Professional", issuer: "Amazon Web Services", date: "Jan 2024" },
    { id: "cert-2", name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF", date: "Sep 2022" },
  ],
  projects: [
    {
      id: "proj-1",
      name: "OpenTrace",
      technologies: "Go, React, PostgreSQL, Docker",
      description:
        "<ul><li>Open-source distributed tracing tool with 2.4K GitHub stars and 180+ contributors worldwide</li><li>Supports OpenTelemetry-compatible spans with a real-time flamegraph UI</li><li>Packaged as a single Docker image deployable in under 2 minutes</li></ul>",
    },
    {
      id: "proj-2",
      name: "Budgetly",
      technologies: "Next.js, Supabase, Plaid API, Tailwind CSS",
      description:
        "<ul><li>Personal finance SaaS with 3,200 active monthly users and $0 infrastructure cost at launch</li><li>Integrated Plaid for bank account sync and ML-based spend categorization with 94% accuracy</li></ul>",
    },
  ],
  sectionOrder: [...DEFAULT_SECTION_ORDER],
};

export function loadFromStorage(): ResumeData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // ensure sectionOrder always exists
      if (!parsed.sectionOrder) parsed.sectionOrder = [...DEFAULT_SECTION_ORDER];
      return parsed;
    }
  } catch {}
  return DEMO_DATA;
}

export function saveToStorage(data: ResumeData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function clearStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
