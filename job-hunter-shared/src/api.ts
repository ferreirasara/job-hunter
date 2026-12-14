import {
  JobHiringRegime,
  JobPlatform,
  JobSeniority,
  JobType,
  UnwantedReason,
} from './enums';

/** Query parameters of `GET /jobs`. */
export interface JobsFilters {
  page: number;
  limit: number;
  platformFilter?: JobPlatform;
  typeFilter?: JobType;
  hiringRegimeFilter?: JobHiringRegime;
  skillFilter?: string;
  benefitFilter?: string;
  titleFilter?: string;
  companyFilter?: string;
  seniorityFilter?: JobSeniority;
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
}

/**
 * A job as sent by `GET /jobs`. `TDate` is `Date` in the API, before the JSON
 * serialization, and `string` for whoever reads the response.
 */
export interface Job<TDate = string> {
  uuid: string;
  idInPlatform?: string;
  company: string;
  platform: JobPlatform;
  title: string;
  description: string;
  url: string;
  country?: string;
  state?: string;
  city?: string;
  applied: boolean;
  discarded: boolean;
  recused: boolean;
  unwanted: boolean;
  createdAt: TDate;
  type?: JobType;
  hiringRegime?: JobHiringRegime;
  skills?: string;
  benefits?: string;
  skillsRating?: number;
  benefitsRating?: number;
  totalRating: number;
  numberOfInterviews: number;
  numberOfTests: number;
  seniority?: JobSeniority;
  yearsOfExperience?: number | null;
  regex: string[];
  unwantedReason?: UnwantedReason;
}

/** Response of `GET /jobs`. */
export interface JobsResponse<TDate = string> {
  message?: string;
  totalOfJobs: number;
  data: Job<TDate>[];
  minRating: number;
  maxRating: number;
  allSkills: string[];
  allBenefits: string[];
}

/** Response of `GET /stats`. */
export interface StatsResponse {
  message?: string;
  jobsPerPlatform: { platform: string; count: number }[];
  jobsPerCompany: { company: string; count: number }[];
  jobsPerRating: { totalRating: number; count: number }[];
  jobsPerType: { type: string; count: number }[];
  jobsPerHiringRegime: { hiringRegime: string; count: number }[];
  totalOfJobs: number;
  totalOfAppliedJobs: number;
  totalOfDiscardedJobs: number;
  totalOfRecusedJobs: number;
  totalOfUnwantedJobs: number;
  totalOfRecusedJobsWithoutEnterview: number;
  medianOfInterviews: number;
  medianOfTests: number;
  medianOfRatings: number;
}
