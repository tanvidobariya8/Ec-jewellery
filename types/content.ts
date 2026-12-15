export type NavItem = {
  label: string;
  href: string;
  /** Thumbnail shown in the desktop dropdown (category image from the admin). */
  image?: string | null;
  /** Sub-links shown in a dropdown (desktop) / nested list (mobile). */
  children?: NavItem[];
};

export type NavGroup = {
  title: string;
  links: NavItem[];
};

export type HeroBannerContent = {
  eyebrow: string;
  heading: string;
  subtext: string;
  /** Hidden when the banner has no button. */
  cta?: NavItem;
  imageLabel: string;
  /** Path under /public (e.g. "/images/hero/…"); a placeholder shows when omitted. */
  image?: string;
};

export type BannerImage = { label: string; image: string; alt: string };

/** Home "custom made" band: copy plus a before → after pair of photos. */
export type CustomBannerContent = {
  eyebrow: string;
  heading: string;
  subtext: string;
  cta?: NavItem;
  before: BannerImage;
  after: BannerImage;
};

export type Review = {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  body: string;
  author: string;
  product?: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

/** A titled block of paragraphs. Used by blog posts, policies and guides. */
export type ContentSection = {
  heading?: string;
  paragraphs: string[];
  list?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  readingMinutes: number;
  sections: ContentSection[];
};

export type PolicyPage = {
  slug: string;
  title: string;
  summary: string;
  sections: ContentSection[];
};

export type TeamGroup = {
  title: string;
  description: string;
};

export type Office = {
  country: string;
  city: string;
  role: string;
};
