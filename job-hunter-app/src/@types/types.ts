import { JobsFilters } from 'job-hunter-shared';

export interface GetJobsFromAPIArgs extends JobsFilters {
  // sent by useGetJobs, but the API does not read it
  skillsFilter?: string;
}

export interface FiltersState extends GetJobsFromAPIArgs {
  setState: (partialState: Partial<FiltersState>) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}
