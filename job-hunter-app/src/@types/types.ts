import { JobsFilters } from 'job-hunter-shared';

export interface FiltersState extends JobsFilters {
  setState: (partialState: Partial<FiltersState>) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}
