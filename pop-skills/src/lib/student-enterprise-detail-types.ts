export type StudentEnterpriseJobCtaVariant = "primary" | "outline";

export type StudentEnterpriseJob = {
  id: string;
  titleFr: string;
  titleEn: string;
  metaFr: string;
  metaEn: string;
  matchScore: number;
  ctaFr: string;
  ctaEn: string;
  /** Primary = dark fill (#18181B); outline = white with border (design variants). */
  ctaVariant?: StudentEnterpriseJobCtaVariant;
};

export type StudentEnterpriseTeamMember = {
  name: string;
  roleFr: string;
  roleEn: string;
  photoUrl: string;
};

export type StudentEnterpriseCulturePillar = {
  titleFr: string;
  titleEn: string;
  bodyFr: string;
  bodyEn: string;
};

export type StudentEnterpriseDetail = {
  id: string;
  name: string;
  logoUrl: string;
  industryFr: string;
  industryEn: string;
  location: string;
  employeeRangeFr: string;
  employeeRangeEn: string;
  aboutTitleFr: string;
  aboutTitleEn: string;
  aboutBodyFr: string;
  aboutBodyEn: string;
  galleryThumbs: string[];
  galleryMainUrl: string;
  team: StudentEnterpriseTeamMember[];
  culture: StudentEnterpriseCulturePillar[];
  benefitsFr: string[];
  benefitsEn: string[];
  jobs: StudentEnterpriseJob[];
};
