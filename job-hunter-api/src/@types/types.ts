import {
  JobHiringRegime,
  JobPlatform,
  JobSeniority,
  JobType,
  UnwantedReason,
} from 'job-hunter-shared';

export type GupyResponse = {
  data: GupyData[];
};
export type GupyData = {
  id: number;
  companyId: number;
  name: string;
  description: string;
  careerPageId: number;
  careerPageName: string;
  careerPageLogo: string;
  type: string;
  publishedDate: string;
  applicationDeadline: unknown;
  isRemoteWork: boolean;
  city: string;
  state: string;
  country: string;
  jobUrl: string;
  badges: {
    friendlyBadge: boolean;
  };
  disabilities: boolean;
  careerPageUrl: string;
};

export type JobInitialData = { url: string; idInPlatform: string };

export type JobInput = {
  company: string;
  platform: JobPlatform;
  title: string;
  description: string;
  url: string;
  country?: string;
  state?: string;
  city?: string;
  idInPlatform?: string;
  skills?: string;
  benefits?: string;
  type?: JobType;
  hiringRegime?: JobHiringRegime;
  skillsRating?: number;
  benefitsRating?: number;
  applied?: boolean;
  discarded?: boolean;
  unwanted?: boolean;
  seniority?: JobSeniority;
  yearsOfExperience?: number | null;
  unwantedReason?: UnwantedReason;
};

export type OrderBy = { field: string; order: 'ascend' | 'descend' };

export type UpdateJobBody = {
  applied?: boolean;
  discarded?: boolean;
  recused?: boolean;
  unwanted?: boolean;
  numberOfInterviews?: number;
  numberOfTests?: number;
};

export type SaveJobsResponse = {
  totalJobs: number;
  jobsSavedCount: number;
  unwantedJobsCount: number;
};

export type SolidesResponse = {
  totalPages?: number;
  currentPage?: number;
  count?: number;
  data?: SolidesJob[];
};

export type InhireTenantResponse = {
  tenant?: { status?: string };
};

export type InhireJob = {
  jobId: string;
  displayName: string;
  workplaceType?: string;
};

export type InhireJobsResponse = {
  jobsPage?: InhireJob[];
};

export type InhireJobDetails = InhireJob & {
  description: string;
};

export type GreenhouseJob = {
  id: number;
  title: string;
  absolute_url: string;
  content: string;
};

export type GreenhouseResponse = {
  jobs?: GreenhouseJob[];
};

export type RecruteiResponse = {
  data?: {
    vacancies?: {
      items?: { id: number; title: string; public_link: string }[];
    }[];
  };
};

export type SolidesJob = {
  id: number;
  title: string;
  description: string;
  companyName: string;
  state: {
    name: string;
  };
  city: {
    name: string;
  };
  seniority: {
    name: string;
  }[];
  recruitmentContractType: {
    name: string;
  }[];
  benefits: {
    name: string;
  }[];
  language: {
    name: string;
  }[];
  hardSkills: {
    name: string;
  }[];
  education: {
    name: string;
  }[];
  occupationAreas: {
    name: string;
  }[];
};

export interface UnwantedJobResponse {
  unwanted: boolean;
  reason?: UnwantedReason;
}
