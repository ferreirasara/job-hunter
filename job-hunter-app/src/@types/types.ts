export interface GetJobsFromAPIArgs {
  page: number;
  limit: number;
  platformFilter?: string;
  typeFilter?: string;
  hiringRegimeFilter?: string;
  skillFilter?: string;
  benefitFilter?: string;
  skillsFilter?: string;
  titleFilter?: string;
  companyFilter?: string;
  seniorityFilter?: string;
  minYearsOfExperienceFilter?: number;
  maxYearsOfExperienceFilter?: number;
  orderByOrder?: 'ascend' | 'descend';
  orderByField?: string;
  showOnlyDiscarded?: boolean;
  showOnlyRecused?: boolean;
  showOnlyApplied?: boolean;
  showOnlyUnwanted?: boolean;
  showAllJobs?: boolean;
  lastDaysFilter?: number;
};

export interface FiltersState extends GetJobsFromAPIArgs {
  setState: (partialState: Partial<FiltersState>) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}

export enum JobPlatform {
  GUPY = 'GUPY',
  PROGRAMATHOR = 'PROGRAMATHOR',
  TRAMPOS = 'TRAMPOS',
  VAGAS = 'VAGAS',
  REMOTAR = 'REMOTAR',
  LINKEDIN = 'LINKEDIN',
  DIVULGA_VAGAS = 'DIVULGA_VAGAS',
  COODESH = 'COODESH',
  STARTUP = 'STARTUP',
  SOLIDES = 'SOLIDES',
  WE_WORK_REMOTELY = 'WE_WORK_REMOTELY',
  REMOTEOK = 'REMOTEOK',
  REMOTIFYEUROPE = 'REMOTIFYEUROPE',
  INHIRE = 'INHIRE',
  FRONTENDBR = 'FRONTENDBR',
  REMOTEROCKETSHIP = 'REMOTEROCKETSHIP',
  QUICKIN = 'QUICKIN',
  GREENHOUSE = 'GREENHOUSE',
  RECRUTEI = 'RECRUTEI',
  BUSCO_JOBS = 'BUSCO_JOBS',
}

export enum JobType {
  REMOTE = 'REMOTE',
  HYBRID = 'HYBRID',
  FACE_TO_FACE = 'FACE_TO_FACE',
}

export enum JobHiringRegime {
  PJ = 'PJ',
  CLT = 'CLT',
}

export enum JobSeniority {
  JUNIOR = 'JUNIOR',
  MID_LEVEL = 'MID_LEVEL',
  SENIOR = 'SENIOR',
}

export interface JobsTableData {
  uuid: string;
  idInPlatform: string;
  company: string;
  platform: JobPlatform;
  title: string;
  description: string;
  url: string;
  country: string;
  state: string;
  city: string;
  applied: boolean;
  discarded: boolean;
  recused: boolean;
  unwanted: boolean;
  createdAt: Date;
  type: JobType;
  hiringRegime: JobHiringRegime;
  skills: string;
  benefits: string;
  skillsRating: number;
  benefitsRating: number;
  totalRating: number;
  numberOfInterviews: number;
  numberOfTests: number;
  seniority: JobSeniority;
  yearsOfExperience?: number | null;
  regex: string[];
  unwantedReason?: string;
}

export interface JobsResponse {
  message?: string;
  totalOfJobs: number;
  data: JobsTableData[];
  minRating: number;
  maxRating: number;
  allSkills: string[];
  allBenefits: string[];
}

export interface StatsResponse {
  message ?: string;
  jobsPerPlatform: { platform: string; count: number } [];
  jobsPerCompany: { company: string; count: number } [];
  jobsPerRating: { totalRating: string; count: number } [];
  jobsPerType: { type: string; count: number } [];
  jobsPerHiringRegime: { hiringRegime: string; count: number } [];
  totalOfJobs: number;
  totalOfAppliedJobs: number;
  totalOfDiscardedJobs: number;
  totalOfRecusedJobs: number;
  totalOfUnwantedJobs: number;
  totalOfRecusedJobsWithoutEnterview: number;
  medianOfInterviews: number;
  medianOfTests: number;
  medianOfRatings: number;
};
