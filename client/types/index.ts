export interface NavChild {
  label: string;
  href: string;
  description?: string;
}

export interface NavItem {
  label: string;
  href: string;
  order?: number;
  openInNewTab?: boolean;
  children?: NavChild[];
}

export interface BannerButton {
  label: string;
  href: string;
  bgColor?: string;
  textColor?: string;
  variant?: "primary" | "secondary" | "outline";
  enabled?: boolean;
}

export interface BannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  desktopImage?: string;
  mobileImage?: string;
  backgroundImage?: string;
  backgroundColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  textColor?: string;
  headingSize?: "md" | "lg" | "xl" | "2xl";
  alignment?: "left" | "center" | "right";
  height?: "compact" | "medium" | "tall" | "full";
  overlayColor?: string;
  overlayOpacity?: number;
  buttons?: BannerButton[];
  order?: number;
  isActive?: boolean;
}

export interface SectionCard {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: string;
  image?: string;
  metric?: string;
  href?: string;
  badge?: string;
}

export interface PageSectionItem {
  _id: string;
  pageId: string;
  type: string;
  title: string;
  subtitle?: string;
  description?: string;
  layout?: string;
  backgroundColor?: string;
  textColor?: string;
  image?: string;
  order: number;
  enabled: boolean;
  showOnDesktop?: boolean;
  showOnMobile?: boolean;
  cards?: SectionCard[];
  buttons?: BannerButton[];
  metadata?: Record<string, any>;
}

export interface GlobalSettingsData {
  general?: {
    companyName?: string;
    tagline?: string;
    logo?: string;
    favicon?: string;
    description?: string;
    phone?: string;
    email?: string;
    address?: string;
    socialLinks?: Record<string, string>;
  };
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
    headingFont?: string;
    bodyFont?: string;
    buttonStyle?: "rounded" | "pill" | "sharp";
    borderRadius?: string;
  };
  header?: {
    sticky?: boolean;
    backgroundColor?: string;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
  };
  footer?: {
    description?: string;
    copyrightText?: string;
    showNewsletter?: boolean;
  };
  seo?: {
    defaultTitle?: string;
    defaultDescription?: string;
    defaultOgImage?: string;
    robotsTxt?: string;
    enableSitemap?: boolean;
    searchConsoleVerification?: string;
    organizationSchema?: string;
  };
}
