import fs from "fs";
import path from "path";

for (const file of [".env.local", ".env"]) {
  const fullPath = path.join(process.cwd(), file);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!(key in process.env)) process.env[key] = val;
    }
  }
}
import bcrypt from "bcryptjs";
import { connectDB } from "./connect";
import {
  AdminUser,
  Author,
  Banner,
  BlogCategory,
  BlogPost,
  BlogTag,
  EmailSettings,
  FAQ,
  Form,
  GlobalSettings,
  Industry,
  Integrations,
  NavigationMenu,
  Page,
  PageSection,
  PaymentSettings,
  Portfolio,
  Product,
  Role,
  Service,
  Testimonial,
} from "./models";
import { ROLE_PERMISSIONS } from "../auth/permissions";

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectDB();
  console.log("Connected! Seeding Trackolab platform data...");

  // 1. Roles
  const roleDefs = [
    { name: "super_admin", label: "Super Admin", description: "Full system access." },
    { name: "admin", label: "Admin", description: "Manage website content, leads, and permitted settings." },
    { name: "editor", label: "Editor", description: "Manage pages, blogs, and media." },
    { name: "sales_manager", label: "Sales Manager", description: "Manage leads, enquiries, and follow-ups." },
    { name: "viewer", label: "Viewer", description: "Read-only dashboard access." },
  ] as const;

  for (const r of roleDefs) {
    await Role.findOneAndUpdate(
      { name: r.name },
      { ...r, permissions: ROLE_PERMISSIONS[r.name] },
      { upsert: true, new: true }
    );
  }

  // 2. Super Admin User
  const adminEmail = process.env.SEED_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "admin@trackolab.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "ChangeMe@12345";
  const adminName = process.env.SEED_ADMIN_NAME || "Trackolab Super Admin";
  const existingAdmin = await AdminUser.findOne({ email: adminEmail.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await AdminUser.create({
      name: adminName,
      email: adminEmail.toLowerCase(),
      passwordHash,
      role: "super_admin",
      isActive: true,
    });
    console.log(`Created Super Admin: ${adminEmail}`);
  } else {
    console.log(`Super Admin already exists: ${adminEmail}`);
  }

  // 3. Global Settings
  await GlobalSettings.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: { key: "default" } },
    { upsert: true, new: true }
  );

  // 4. Integrations
  await Integrations.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: { key: "default" } },
    { upsert: true, new: true }
  );

  // 5. Email Settings + Default Templates
  await EmailSettings.findOneAndUpdate(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        enabled: false,
        templates: [
          {
            key: "contact_confirmation",
            name: "Contact Form Confirmation",
            subject: "We received your enquiry — Trackolab",
            body: "<p>Hi {{name}},</p><p>Thank you for reaching out to Trackolab regarding <strong>{{enquiryType}}</strong>. Our team will contact you within 1 business day.</p><p>Regards,<br/>Team Trackolab</p>",
            enabled: true,
          },
          {
            key: "new_lead_notification",
            name: "New Lead Notification (Admin)",
            subject: "New Lead: {{name}} ({{source}})",
            body: "<p>A new lead has arrived on Trackolab:</p><ul><li><strong>Name:</strong> {{name}}</li><li><strong>Email:</strong> {{email}}</li><li><strong>Phone:</strong> {{phone}}</li><li><strong>Source:</strong> {{source}}</li><li><strong>Message:</strong> {{message}}</li></ul>",
            enabled: true,
          },
          {
            key: "demo_booking_confirmation",
            name: "Demo Booking Confirmation",
            subject: "Your Trackolab Demo Request is Confirmed",
            body: "<p>Hi {{name}},</p><p>We have received your demo request for <strong>{{productInterest}}</strong>. Preferred slot: {{preferredDate}} {{preferredTime}}.</p><p>Our product specialist will share the meeting link shortly.</p>",
            enabled: true,
          },
          {
            key: "quote_request_confirmation",
            name: "Quote Request Confirmation",
            subject: "Quote Request Received — Trackolab",
            body: "<p>Hi {{name}},</p><p>Thank you for requesting a quote for <strong>{{serviceInterest}}</strong>. Our solution architect is reviewing your requirements.</p>",
            enabled: true,
          },
          {
            key: "payment_confirmation",
            name: "Payment Confirmation",
            subject: "Payment Receipt — {{transactionId}}",
            body: "<p>Hi {{customerName}},</p><p>Your payment of <strong>{{currency}} {{amount}}</strong> was confirmed (Ref: {{transactionId}}).</p>",
            enabled: true,
          },
          {
            key: "newsletter_subscription",
            name: "Newsletter Subscription",
            subject: "Welcome to Trackolab Insights",
            body: "<p>Hi {{name}},</p><p>You are now subscribed to Trackolab updates on software, engineering, and digital growth.</p>",
            enabled: true,
          },
          {
            key: "password_reset",
            name: "Password Reset",
            subject: "Reset your Trackolab Admin password",
            body: "<p>Use the link below to reset your password:</p><p><a href=\"{{resetUrl}}\">Reset Password</a></p>",
            enabled: true,
          },
        ],
      },
    },
    { upsert: true }
  );

  // 6. Payment Settings
  await PaymentSettings.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: { key: "default", currency: "INR" } },
    { upsert: true }
  );

  // 7. Navigation Menus
  await NavigationMenu.findOneAndUpdate(
    { location: "header" },
    {
      location: "header",
      title: "Main Header",
      items: [
        { label: "Home", href: "/", order: 1 },
        { label: "About Us", href: "/about", order: 2 },
        {
          label: "Products",
          href: "/products",
          order: 3,
          children: [
            { label: "CRM Software", href: "/products/crm-software", description: "Manage leads, pipelines, and sales automation." },
            { label: "HRMS Software", href: "/products/hrms-software", description: "Attendance, payroll, leave, and workforce ops." },
          ],
        },
        {
          label: "Services",
          href: "/services",
          order: 4,
          children: [
            { label: "Website Development", href: "/services/business-website-development" },
            { label: "Custom Software Development", href: "/services/custom-software-development" },
            { label: "Digital Marketing", href: "/services/social-media-marketing" },
            { label: "Google Ads", href: "/services/google-ads" },
            { label: "Meta Ads", href: "/services/meta-ads" },
            { label: "SEO", href: "/services/seo-services" },
          ],
        },
        { label: "Industries", href: "/industries", order: 5 },
        { label: "Portfolio", href: "/portfolio", order: 6 },
        { label: "Blog", href: "/blog", order: 7 },
        { label: "Contact Us", href: "/contact", order: 8 },
      ],
    },
    { upsert: true }
  );

  await NavigationMenu.findOneAndUpdate(
    { location: "footer_products" },
    {
      location: "footer_products",
      title: "Products",
      items: [
        { label: "CRM Software", href: "/products/crm-software", order: 1 },
        { label: "HRMS Software", href: "/products/hrms-software", order: 2 },
        { label: "All Products", href: "/products", order: 3 },
      ],
    },
    { upsert: true }
  );

  await NavigationMenu.findOneAndUpdate(
    { location: "footer_services" },
    {
      location: "footer_services",
      title: "Services",
      items: [
        { label: "Website Development", href: "/services/business-website-development", order: 1 },
        { label: "Custom Software", href: "/services/custom-software-development", order: 2 },
        { label: "SEO Services", href: "/services/seo-services", order: 3 },
        { label: "Google Ads", href: "/services/google-ads", order: 4 },
        { label: "Meta Ads", href: "/services/meta-ads", order: 5 },
      ],
    },
    { upsert: true }
  );

  await NavigationMenu.findOneAndUpdate(
    { location: "footer_company" },
    {
      location: "footer_company",
      title: "Company",
      items: [
        { label: "About Us", href: "/about", order: 1 },
        { label: "Industries", href: "/industries", order: 2 },
        { label: "Portfolio", href: "/portfolio", order: 3 },
        { label: "Blog", href: "/blog", order: 4 },
        { label: "Contact Us", href: "/contact", order: 5 },
      ],
    },
    { upsert: true }
  );

  // 8. Hero Banner
  const existingBanners = await Banner.countDocuments();
  if (existingBanners === 0) {
    await Banner.create({
      title: "Scale Operations, Build Software & Grow Revenue with Trackolab",
      subtitle: "Technology & Digital Growth Partner",
      description:
        "From CRM & HRMS platforms to custom web engineering and ROI-driven Google & Meta Ads — Trackolab powers every stage of your digital business.",
      backgroundColor: "#FFFFFF",
      gradientFrom: "#FFF7ED",
      gradientTo: "#FFFFFF",
      textColor: "#0F172A",
      headingSize: "xl",
      alignment: "left",
      height: "tall",
      buttons: [
        { label: "Get a Quote", href: "/contact?type=quote", bgColor: "#F97316", textColor: "#FFFFFF", variant: "primary", enabled: true },
        { label: "Book a Demo", href: "/contact?type=demo", bgColor: "#0F172A", textColor: "#FFFFFF", variant: "secondary", enabled: true },
      ],
      order: 1,
      isActive: true,
    });
  }

  // 9. Products (CRM & HRMS)
  const productSeed = [
    {
      name: "Trackolab CRM",
      slug: "crm-software",
      tagline: "Turn every enquiry into measurable revenue.",
      shortDescription:
        "A unified sales & lead management platform built for high-velocity teams across real estate, education, healthcare, and B2B services.",
      description:
        "Trackolab CRM centralizes lead capture from websites, Google Ads, Meta Ads, and WhatsApp, automates follow-up reminders, visualizes sales pipelines, and gives leadership real-time conversion analytics.",
      category: "Software Product",
      icon: "Users",
      features: [
        { title: "Omnichannel Lead Capture", description: "Auto-sync website forms, Google Ads, and Meta Lead Ads with UTM attribution.", icon: "Zap" },
        { title: "Visual Sales Pipeline", description: "Drag-and-drop stages from New to Converted with team assignment rules.", icon: "Kanban" },
        { title: "Automated Follow-ups", description: "Smart reminders, call logs, internal notes, and email notifications.", icon: "Bell" },
        { title: "Role-Based Dashboards", description: "Granular permissions for sales managers, executives, and leadership.", icon: "ShieldCheck" },
      ],
      benefits: [
        "Eliminate missed leads with instant assignment & SLA alerts",
        "Boost conversion rates by tracking exact campaign ROI",
        "Onboard new sales reps in minutes with a clean, fast interface",
        "Export reports anytime for executive reviews",
      ],
      pricingPlans: [
        {
          name: "Starter",
          price: "₹4,999",
          period: "/month",
          description: "For growing teams up to 5 users.",
          features: ["Up to 5 users", "Lead capture & UTM tracking", "Email notifications", "CSV exports"],
          highlighted: false,
          ctaLabel: "Get Started",
          ctaHref: "/contact?type=demo&product=crm",
        },
        {
          name: "Growth",
          price: "₹12,999",
          period: "/month",
          description: "For scaling sales organizations.",
          features: ["Up to 25 users", "Automated follow-ups", "Role-based permissions", "Priority support", "Custom forms & API"],
          highlighted: true,
          ctaLabel: "Book a Demo",
          ctaHref: "/contact?type=demo&product=crm",
        },
        {
          name: "Enterprise",
          price: "Custom",
          period: "",
          description: "Tailored deployment & integrations.",
          features: ["Unlimited users", "Dedicated onboarding", "Custom workflows", "SLA guarantee"],
          highlighted: false,
          ctaLabel: "Contact Sales",
          ctaHref: "/contact?type=quote&product=crm",
        },
      ],
      faqs: [
        { question: "Can we integrate website and ad leads automatically?", answer: "Yes, Trackolab CRM connects directly with website forms, Google Ads, and Meta Ads with UTM tracking." },
        { question: "Is training included during onboarding?", answer: "Yes, every Growth and Enterprise plan includes guided team onboarding and documentation." },
      ],
      status: "published",
      order: 1,
    },
    {
      name: "Trackolab HRMS",
      slug: "hrms-software",
      tagline: "Modern people operations without spreadsheet chaos.",
      shortDescription:
        "Streamline employee records, attendance, leave workflows, payroll readiness, and performance tracking from one secure platform.",
      description:
        "Built for startups, SMBs, and multi-branch enterprises, Trackolab HRMS simplifies the entire employee lifecycle with self-service portals, automated approvals, and compliance-ready reporting.",
      category: "Software Product",
      icon: "Briefcase",
      features: [
        { title: "Employee Directory & Docs", description: "Centralized profiles, onboarding checklists, and secure document storage.", icon: "FolderKanban" },
        { title: "Attendance & Shifts", description: "Daily check-ins, shift rosters, and overtime tracking across locations.", icon: "Clock" },
        { title: "Leave Management", description: "Multi-level approval chains, holiday calendars, and balance tracking.", icon: "CalendarCheck" },
        { title: "Payroll-Ready Reports", description: "Export clean monthly attendance and payout summaries with zero errors.", icon: "FileSpreadsheet" },
      ],
      benefits: [
        "Cut monthly HR admin time by up to 60%",
        "Empower employees with transparent self-service workflows",
        "Maintain accurate audit trails for every leave and policy update",
        "Scale effortlessly as your headcount grows",
      ],
      pricingPlans: [
        {
          name: "Essential",
          price: "₹5,999",
          period: "/month",
          description: "Up to 25 employees.",
          features: ["Employee directory", "Leave management", "Attendance tracking", "Basic reports"],
          highlighted: false,
          ctaLabel: "Book a Demo",
          ctaHref: "/contact?type=demo&product=hrms",
        },
        {
          name: "Business",
          price: "₹14,999",
          period: "/month",
          description: "Up to 100 employees.",
          features: ["Everything in Essential", "Multi-branch shifts", "Payroll summaries", "Role permissions", "Priority support"],
          highlighted: true,
          ctaLabel: "Book a Demo",
          ctaHref: "/contact?type=demo&product=hrms",
        },
        {
          name: "Enterprise",
          price: "Custom",
          period: "",
          description: "100+ employees & custom policies.",
          features: ["Unlimited employees", "Custom ERP/biometric integration", "Dedicated manager", "Custom SLAs"],
          highlighted: false,
          ctaLabel: "Contact Sales",
          ctaHref: "/contact?type=quote&product=hrms",
        },
      ],
      faqs: [
        { question: "Does Trackolab HRMS support remote and hybrid teams?", answer: "Yes, web-based check-ins and automated leave approvals work seamlessly for remote, hybrid, and on-site teams." },
        { question: "Can we migrate existing employee records from Excel?", answer: "Yes, our onboarding team helps import your existing spreadsheets cleanly and accurately." },
      ],
      status: "published",
      order: 2,
    },
  ];

  for (const p of productSeed) {
    await Product.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
  }

  // 10. Services
  const serviceSeed = [
    {
      name: "Business Website Development",
      slug: "business-website-development",
      category: "Website & Software Development",
      shortDescription: "High-converting corporate websites engineered with Next.js for speed, SEO, and scalability.",
      description: "We design and build fast, responsive, CMS-driven websites that reflect your brand authority and turn visitors into qualified leads.",
      icon: "Globe",
      features: ["Custom UI/UX design", "Next.js SSR & SEO optimization", "CMS & admin panel control", "Mobile-first performance"],
      benefits: ["Faster load times & better rankings", "Full content control without developers", "Higher lead conversion rates"],
      order: 1,
    },
    {
      name: "E-commerce Website Development",
      slug: "ecommerce-website-development",
      category: "Website & Software Development",
      shortDescription: "Scalable online stores with seamless checkout, payment gateways, and inventory control.",
      description: "Launch high-performing B2C and B2B e-commerce platforms optimized for mobile buyers, fast search, and automated order flows.",
      icon: "ShoppingBag",
      features: ["Product & catalog management", "Razorpay & Stripe checkout", "Order & shipping tracking", "Conversion analytics"],
      benefits: ["Smooth checkout that lowers cart abandonment", "Built to scale during peak sales", "Easy marketing & pixel integration"],
      order: 2,
    },
    {
      name: "Custom Software Development",
      slug: "custom-software-development",
      category: "Website & Software Development",
      shortDescription: "Tailored web applications, SaaS platforms, and internal business systems built to spec.",
      description: "From MVP to enterprise-grade platforms, our engineers architect secure, maintainable software around your unique business workflows.",
      icon: "Code2",
      features: ["Full-stack TypeScript & cloud architecture", "Secure REST APIs & integrations", "Role-based access control", "Automated testing & CI/CD"],
      benefits: ["Software tailored to your exact process", "Zero recurring per-seat bloat", "Long-term scalability & ownership"],
      order: 3,
    },
    {
      name: "Business Automation Solutions",
      slug: "business-automation-solutions",
      category: "Website & Software Development",
      shortDescription: "Connect CRMs, forms, emails, and reporting to eliminate repetitive manual work.",
      description: "We automate lead routing, invoicing notifications, approval flows, and data syncs so your team focuses on high-value execution.",
      icon: "Workflow",
      features: ["Workflow orchestration", "API & webhook integrations", "Automated email/alert triggers", "Real-time reporting pipelines"],
      benefits: ["Save dozens of hours every week", "Fewer manual errors", "Faster customer response times"],
      order: 4,
    },
    {
      name: "SEO Services",
      slug: "seo-services",
      category: "Digital Marketing & Advertising",
      shortDescription: "Technical SEO, content strategy, and authority building for compounding organic traffic.",
      description: "Dominate high-intent search queries with data-backed keyword research, Core Web Vitals optimization, schema markup, and editorial content.",
      icon: "Search",
      features: ["Technical SEO audits", "On-page & schema optimization", "Content & blog strategy", "Monthly ranking & traffic reports"],
      benefits: ["Sustainable long-term lead generation", "Lower customer acquisition cost", "Stronger brand credibility"],
      order: 5,
    },
    {
      name: "Google Ads",
      slug: "google-ads",
      category: "Digital Marketing & Advertising",
      shortDescription: "ROI-focused Search, Performance Max, and remarketing campaigns managed by specialists.",
      description: "Capture ready-to-buy customers the moment they search with tightly structured campaigns, high-converting landing pages, and accurate conversion tracking.",
      icon: "Target",
      features: ["Keyword & competitor research", "Conversion tracking & GA4 setup", "Landing page optimization", "Bid & ROAS management"],
      benefits: ["Immediate high-intent leads", "Transparent cost-per-lead reporting", "Continuous A/B testing"],
      order: 6,
    },
    {
      name: "Meta Ads (Facebook & Instagram)",
      slug: "meta-ads",
      category: "Digital Marketing & Advertising",
      shortDescription: "Scroll-stopping creative testing and full-funnel paid social campaigns that drive pipeline.",
      description: "Reach your ideal decision-makers and consumers across Facebook and Instagram with audience segmentation, Meta Pixel events, and lead-gen funnels.",
      icon: "Megaphone",
      features: ["Creative strategy & copywriting", "Pixel & Conversion API tracking", "Lead gen & retargeting funnels", "Weekly optimization reports"],
      benefits: ["Scalable demand generation", "Precision audience targeting", "Stronger brand recall & retargeting"],
      order: 7,
    },
    {
      name: "Social Media Marketing",
      slug: "social-media-marketing",
      category: "Digital Marketing & Advertising",
      shortDescription: "Consistent brand storytelling, content calendars, and community growth across channels.",
      description: "Build trust and engagement with strategic content tailored for LinkedIn, Instagram, Facebook, and YouTube.",
      icon: "Share2",
      features: ["Monthly content calendars", "Graphic & reel direction", "Publishing & community management", "Engagement analytics"],
      benefits: ["Consistent professional presence", "Higher audience trust", "Stronger organic discovery"],
      order: 8,
    },
    {
      name: "Branding & Creative Design",
      slug: "branding-creative-design",
      category: "Digital Marketing & Advertising",
      shortDescription: "Memorable visual identities, pitch decks, and ad creatives built to convert.",
      description: "Position your brand with sharp visual systems, cohesive typography, UI kits, and campaign creatives that stand out in crowded markets.",
      icon: "Palette",
      features: ["Logo & brand identity systems", "Marketing collateral & decks", "Social & ad creative design", "UI/UX design systems"],
      benefits: ["Instant visual differentiation", "Cohesive brand experience everywhere", "Higher ad click-through rates"],
      order: 9,
    },
  ];

  for (const s of serviceSeed) {
    await Service.findOneAndUpdate({ slug: s.slug }, { ...s, status: "published" }, { upsert: true, new: true });
  }

  // 11. Industries
  const industrySeed = [
    { name: "Startups", slug: "startups", description: "Rapid MVPs, scalable SaaS engineering, and launch growth funnels.", icon: "Rocket", solutions: ["MVP Development", "Growth Marketing", "CRM Setup"], order: 1 },
    { name: "Real Estate", slug: "real-estate", description: "High-intent property lead capture, CRM pipelines, and Meta/Google Ads.", icon: "Building2", solutions: ["Real Estate CRM", "Meta Lead Ads", "Property Portals"], order: 2 },
    { name: "Education", slug: "education", description: "Admissions CRM, student portals, and enrollment performance campaigns.", icon: "GraduationCap", solutions: ["Admissions CRM", "LMS & Portals", "SEO & Ads"], order: 3 },
    { name: "Healthcare", slug: "healthcare", description: "Clinic websites, appointment booking flows, and local SEO visibility.", icon: "HeartPulse", solutions: ["Patient Portals", "Local SEO", "HRMS for Staff"], order: 4 },
    { name: "Retail & E-commerce", slug: "retail-ecommerce", description: "Fast storefronts, payment integration, and ROAS-focused paid media.", icon: "ShoppingCart", solutions: ["E-commerce Stores", "Performance Ads", "Retention Funnels"], order: 5 },
    { name: "SMBs & Enterprises", slug: "enterprise", description: "Custom ERP/automation systems, HRMS rollout, and digital transformation.", icon: "Layers", solutions: ["Custom Software", "HRMS Software", "Automation"], order: 6 },
  ];

  for (const ind of industrySeed) {
    await Industry.findOneAndUpdate({ slug: ind.slug }, { ...ind, status: "published" }, { upsert: true, new: true });
  }

  // 12. Portfolio & Case Studies
  const portfolioSeed = [
    {
      title: "PropPulse Lead & Sales Platform",
      slug: "proppulse-lead-platform",
      client: "PropPulse Realty",
      category: "CRM & Automation",
      industry: "Real Estate",
      summary: "Unified CRM and Meta Ads pipeline that eliminated lead leakage across 4 regional sales teams.",
      challenge: "Leads from Facebook Ads and web portals were tracked in disconnected spreadsheets, causing slow callbacks.",
      solution: "Deployed Trackolab CRM with instant webhook capture, UTM attribution, and automated follow-up SLAs.",
      results: [
        { label: "Lead Response Time", value: "< 5 min" },
        { label: "Conversion Lift", value: "+38%" },
      ],
      technologies: ["Next.js", "MongoDB", "Trackolab CRM", "Meta API"],
      isCaseStudy: true,
      isFeatured: true,
      status: "published",
      order: 1,
    },
    {
      title: "EduScale Admissions Engine",
      slug: "eduscale-admissions-engine",
      client: "EduScale Institute",
      category: "Web & Google Ads",
      industry: "Education",
      summary: "High-speed website rebuild paired with Google Search Ads for peak admissions season.",
      challenge: "High bounce rates on mobile and rising cost-per-enquiry on paid campaigns.",
      solution: "Built a mobile-first Next.js admissions site with dedicated landing pages and GA4 conversion tracking.",
      results: [
        { label: "Cost per Lead", value: "-31%" },
        { label: "Qualified Enquiries", value: "2.4×" },
      ],
      technologies: ["Next.js", "Tailwind CSS", "Google Ads", "GA4"],
      isCaseStudy: true,
      isFeatured: true,
      status: "published",
      order: 2,
    },
    {
      title: "CareFirst Clinic Network Portal",
      slug: "carefirst-clinic-portal",
      client: "CareFirst Healthcare",
      category: "Custom Software",
      industry: "Healthcare",
      summary: "Multi-branch staff scheduling and patient enquiry platform.",
      challenge: "Managing staff shifts and branch enquiries manually across 8 clinics.",
      solution: "Implemented Trackolab HRMS alongside a custom appointment intake dashboard.",
      results: [
        { label: "Admin Time Saved", value: "18 hrs/wk" },
        { label: "Booking Completion", value: "+44%" },
      ],
      technologies: ["Next.js", "TypeScript", "MongoDB", "Trackolab HRMS"],
      isCaseStudy: false,
      isFeatured: true,
      status: "published",
      order: 3,
    },
  ];

  for (const item of portfolioSeed) {
    await Portfolio.findOneAndUpdate({ slug: item.slug }, item, { upsert: true, new: true });
  }

  // 13. Testimonials
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
        name: "Rajesh Verma",
        role: "Founder",
        company: "PropPulse Realty",
        quote: "Trackolab replaced three disconnected tools with one clean CRM. Our sales team responds faster and leadership finally sees real campaign ROI.",
        rating: 5,
        order: 1,
        isActive: true,
      },
      {
        name: "Neha Kulkarni",
        role: "Operations Head",
        company: "CareFirst Healthcare",
        quote: "Rolling out Trackolab HRMS across our clinics cut monthly attendance and leave reconciliation from days to minutes.",
        rating: 5,
        order: 2,
        isActive: true,
      },
      {
        name: "Amit Sharma",
        role: "Growth Director",
        company: "EduScale Institute",
        quote: "Their engineering and paid media teams work in lockstep. The new website and Google Ads funnel delivered our strongest admissions quarter yet.",
        rating: 5,
        order: 3,
        isActive: true,
      },
    ]);
  }

  // 14. FAQs
  if ((await FAQ.countDocuments()) === 0) {
    await FAQ.insertMany([
      {
        question: "What makes Trackolab different from a typical agency or software vendor?",
        answer: "Trackolab combines ready-to-deploy business software (CRM & HRMS), custom engineering, and performance marketing under one roof—so your technology and growth strategy stay aligned.",
        category: "General",
        order: 1,
        isActive: true,
      },
      {
        question: "Can we customize every section of our website without coding?",
        answer: "Yes. Every homepage section, banner, navigation menu, product, service, blog post, and SEO setting is managed directly inside the Trackolab Admin CMS.",
        category: "CMS",
        order: 2,
        isActive: true,
      },
      {
        question: "Do you offer demos for CRM and HRMS software?",
        answer: "Yes, click Book a Demo anywhere on the site to schedule a personalized walkthrough tailored to your team size and workflows.",
        category: "Products",
        order: 3,
        isActive: true,
      },
      {
        question: "How do you measure digital marketing success?",
        answer: "We connect GA4, Google Ads, Meta Pixel, and UTM tracking directly into the Lead CRM so you measure qualified leads, conversions, and actual revenue—not vanity clicks.",
        category: "Marketing",
        order: 4,
        isActive: true,
      },
    ]);
  }

  // 15. Blog Categories, Tags, Author, Posts
  const catEng = await BlogCategory.findOneAndUpdate(
    { slug: "engineering" },
    { name: "Engineering", slug: "engineering", description: "Modern web apps, architecture, and SaaS." },
    { upsert: true, new: true }
  );
  const catGrowth = await BlogCategory.findOneAndUpdate(
    { slug: "digital-growth" },
    { name: "Digital Growth", slug: "digital-growth", description: "SEO, Google Ads, Meta Ads, and conversion optimization." },
    { upsert: true, new: true }
  );
  await BlogTag.findOneAndUpdate({ slug: "nextjs" }, { name: "Next.js", slug: "nextjs" }, { upsert: true });
  await BlogTag.findOneAndUpdate({ slug: "crm" }, { name: "CRM", slug: "crm" }, { upsert: true });
  await BlogTag.findOneAndUpdate({ slug: "seo" }, { name: "SEO", slug: "seo" }, { upsert: true });

  const author = await Author.findOneAndUpdate(
    { email: "editorial@trackolab.com" },
    {
      name: "Trackolab Editorial",
      role: "Product & Growth Team",
      bio: "Insights from Trackolab engineers, product specialists, and performance marketers.",
      email: "editorial@trackolab.com",
    },
    { upsert: true, new: true }
  );

  const blogSeed = [
    {
      title: "Why High-Growth Businesses Unify CRM and Paid Ads Attribution",
      slug: "unify-crm-and-paid-ads-attribution",
      excerpt: "Stop optimizing for cheap clicks. Connect UTM data from Google and Meta Ads straight to closed deals in your CRM.",
      content: "<h2>The Gap Between Clicks and Revenue</h2><p>Most businesses track ad clicks in one dashboard and sales conversations in another. That blind spot wastes ad budget on campaigns that generate volume but not qualified buyers.</p><h2>Closing the Loop with UTM Attribution</h2><p>By capturing <code>utm_source</code>, <code>utm_medium</code>, and <code>utm_campaign</code> on every form submission and syncing it into Trackolab CRM, teams immediately see which ads produce real revenue.</p>",
      category: catGrowth._id,
      tags: ["CRM", "Google Ads", "Meta Ads"],
      author: author._id,
      status: "published",
      publishedAt: new Date(),
      isFeatured: true,
      readingTime: 4,
      seo: {
        title: "Unify CRM & Paid Ads Attribution | Trackolab",
        description: "Learn how connecting Google Ads and Meta Ads UTM tracking into your CRM improves ROI.",
        focusKeyword: "CRM ads attribution",
        includeInSitemap: true,
      },
    },
    {
      title: "How Next.js & Dynamic CMS Architecture Accelerates SEO Performance",
      slug: "nextjs-dynamic-cms-seo-performance",
      excerpt: "Server-side rendering paired with structured metadata gives marketing teams speed and engineering precision.",
      content: "<h2>Speed Meets Editability</h2><p>Marketing teams need the freedom to launch landing pages, publish blogs, and adjust CTAs without waiting for developer sprints. Next.js App Router combined with a structured MongoDB CMS makes that effortless.</p><h2>Built-in Technical SEO</h2><p>From clean semantic HTML to dynamic XML sitemaps, canonical URLs, and Article schema markup, every page is optimized for search engines out of the box.</p>",
      category: catEng._id,
      tags: ["Next.js", "SEO", "CMS"],
      author: author._id,
      status: "published",
      publishedAt: new Date(Date.now() - 86400000 * 3),
      isFeatured: false,
      readingTime: 5,
      seo: {
        title: "Next.js Dynamic CMS for SEO | Trackolab",
        description: "Why server-rendered Next.js websites powered by a dynamic CMS win organic rankings.",
        focusKeyword: "Next.js dynamic CMS SEO",
        includeInSitemap: true,
      },
    },
  ];

  for (const post of blogSeed) {
    await BlogPost.findOneAndUpdate({ slug: post.slug }, post, { upsert: true, new: true });
  }

  // 16. Default Dynamic Form
  await Form.findOneAndUpdate(
    { slug: "project-enquiry" },
    {
      name: "Project Enquiry Form",
      slug: "project-enquiry",
      description: "Reusable consultation & quote request form.",
      fields: [
        { name: "name", label: "Full Name", type: "text", placeholder: "Your full name", required: true, order: 1 },
        { name: "email", label: "Work Email", type: "email", placeholder: "you@company.com", required: true, order: 2 },
        { name: "phone", label: "Phone Number", type: "phone", placeholder: "+91 98765 43210", required: false, order: 3 },
        {
          name: "service",
          label: "Service / Product",
          type: "dropdown",
          required: true,
          options: ["CRM Software", "HRMS Software", "Website Development", "Custom Software", "SEO / Google Ads / Meta Ads"],
          order: 4,
        },
        { name: "message", label: "Project Details", type: "textarea", placeholder: "Tell us about your goals...", required: true, order: 5 },
      ],
      successMessage: "Thank you! Our team has received your enquiry and will respond within 1 business day.",
      isActive: true,
    },
    { upsert: true }
  );

  // 17. Homepage + All 16 Editable Sections
  const homePage = await Page.findOneAndUpdate(
    { slug: "home" },
    {
      title: "Home",
      slug: "home",
      status: "published",
      isHomepage: true,
      seo: {
        title: "Trackolab | Software Products, Web Development & Digital Growth",
        description:
          "Trackolab helps startups, SMBs, and enterprises streamline operations with CRM & HRMS software, custom web engineering, and ROI-driven digital marketing.",
      },
    },
    { upsert: true, new: true }
  );

  const existingSections = await PageSection.countDocuments({ pageId: homePage._id });
  if (existingSections === 0) {
    const sections = [
      { type: "hero", title: "Hero Banner", order: 1, backgroundColor: "#FFFFFF" },
      {
        type: "intro",
        title: "One Partner for Technology & Digital Growth",
        subtitle: "About Trackolab",
        description:
          "Most businesses juggle separate vendors for software, websites, and marketing. Trackolab brings product engineering, business automation, and performance marketing together so every system works toward measurable growth.",
        order: 2,
        backgroundColor: "#F8FAFC",
        cards: [
          { title: "Software Products", description: "Ready-to-deploy CRM & HRMS suites designed for fast-moving teams.", icon: "Layers" },
          { title: "Web & Software Engineering", description: "Next.js websites, e-commerce stores, and tailored business platforms.", icon: "Code2" },
          { title: "Digital Growth", description: "SEO, Google Ads, Meta Ads, and creative campaigns focused on real ROI.", icon: "TrendingUp" },
        ],
      },
      {
        type: "products",
        title: "Enterprise-Ready Software Products",
        subtitle: "Our Products",
        description: "Manage your sales pipeline and workforce operations with clean, scalable platforms built by Trackolab.",
        order: 3,
        backgroundColor: "#FFFFFF",
      },
      {
        type: "services",
        title: "End-to-End Digital Services",
        subtitle: "Our Services",
        description: "From custom web applications to high-ROAS advertising campaigns, we deliver outcomes that compound.",
        order: 4,
        backgroundColor: "#F8FAFC",
      },
      {
        type: "why_choose",
        title: "Why Businesses Choose Trackolab",
        subtitle: "Why Trackolab",
        description: "Built on clean engineering, transparent reporting, and deep accountability.",
        order: 5,
        backgroundColor: "#FFFFFF",
        cards: [
          { title: "Product + Growth Mindset", description: "Every website and campaign is engineered to capture and convert real pipeline.", icon: "Target" },
          { title: "100% Dynamic & Scalable", description: "Manage banners, pages, products, blogs, and leads directly from your admin CMS.", icon: "Settings" },
          { title: "Transparent Attribution", description: "Real-time dashboards linking marketing spend directly to sales outcomes.", icon: "BarChart3" },
          { title: "Dedicated Support", description: "Long-term engineering and marketing partnership with clear SLAs.", icon: "ShieldCheck" },
        ],
      },
      {
        type: "industries",
        title: "Industries We Serve",
        subtitle: "Domain Expertise",
        description: "Tailored digital solutions across high-growth verticals.",
        order: 6,
        backgroundColor: "#F8FAFC",
      },
      {
        type: "portfolio",
        title: "Featured Projects & Work",
        subtitle: "Portfolio",
        description: "Explore how we help brands modernize operations and scale online revenue.",
        order: 7,
        backgroundColor: "#FFFFFF",
      },
      {
        type: "process",
        title: "Our Development & Growth Process",
        subtitle: "How We Work",
        description: "A structured, transparent workflow from discovery to scale.",
        order: 8,
        backgroundColor: "#F8FAFC",
        cards: [
          { badge: "01", title: "Discovery & Audit", description: "Align on business goals, workflows, audience, and technical requirements." },
          { badge: "02", title: "Architecture & Design", description: "Craft premium UX prototypes, database schemas, and campaign blueprints." },
          { badge: "03", title: "Build & Launch", description: "Agile engineering, QA verification, SEO setup, and seamless deployment." },
          { badge: "04", title: "Optimize & Scale", description: "Continuous monitoring, conversion testing, and growth iteration." },
        ],
      },
      {
        type: "tech_stack",
        title: "Modern Technology Expertise",
        subtitle: "Tech Stack",
        description: "Battle-tested tools chosen for speed, security, and maintainability.",
        order: 9,
        backgroundColor: "#FFFFFF",
        cards: [
          { title: "Next.js & React" },
          { title: "TypeScript" },
          { title: "Tailwind CSS" },
          { title: "Node.js & REST APIs" },
          { title: "MongoDB Atlas" },
          { title: "Cloudinary" },
          { title: "Razorpay & Stripe" },
          { title: "GA4 & Meta Pixel" },
        ],
      },
      {
        type: "testimonials",
        title: "Trusted by Growing Teams",
        subtitle: "Client Testimonials",
        description: "Hear directly from founders and operators scaling with Trackolab.",
        order: 10,
        backgroundColor: "#F8FAFC",
      },
      {
        type: "case_studies",
        title: "Measurable Case Studies",
        subtitle: "Proven Results",
        description: "Real business impact delivered through software and performance marketing.",
        order: 11,
        backgroundColor: "#FFFFFF",
      },
      {
        type: "stats",
        title: "Built for Measurable Impact",
        subtitle: "Trackolab in Numbers",
        order: 12,
        backgroundColor: "#0F172A",
        textColor: "#FFFFFF",
        cards: [
          { metric: "2", title: "Flagship SaaS Products", description: "CRM & HRMS platforms" },
          { metric: "9+", title: "Core Service Lines", description: "Dev, Automation & Growth" },
          { metric: "6+", title: "Target Industries", description: "Startups to Enterprises" },
          { metric: "24/7", title: "CMS & Lead Visibility", description: "Real-time admin control" },
        ],
      },
      {
        type: "faq",
        title: "Frequently Asked Questions",
        subtitle: "FAQ",
        description: "Quick answers about Trackolab products, services, and dynamic CMS.",
        order: 13,
        backgroundColor: "#F8FAFC",
      },
      {
        type: "blog",
        title: "Latest Insights & Articles",
        subtitle: "From Our Blog",
        description: "Practical guides on software architecture, CRM automation, and digital growth.",
        order: 14,
        backgroundColor: "#FFFFFF",
      },
      {
        type: "cta",
        title: "Ready to Modernize Your Business & Accelerate Growth?",
        subtitle: "Start with Trackolab",
        description: "Book a personalized product demo or request a custom project proposal from our team.",
        order: 15,
        backgroundColor: "#FFF7ED",
        buttons: [
          { label: "Get a Quote", href: "/contact?type=quote", variant: "primary", enabled: true },
          { label: "Book a Demo", href: "/contact?type=demo", variant: "secondary", enabled: true },
        ],
      },
    ];

    await PageSection.insertMany(
      sections.map((s) => ({
        ...s,
        pageId: homePage._id,
        enabled: true,
        showOnDesktop: true,
        showOnMobile: true,
      }))
    );
  }

  console.log("✅ Trackolab database seeded successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
