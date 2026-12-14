import { useQuery } from '@tanstack/react-query';
import { JobsResponse } from 'job-hunter-shared';
import { API_URL, LOCAL_STORAGE_SECRET_TOKEN_KEY } from '../utils/utils';
import { useFilters } from '../store/filters.store';

export const useGetJobs = () => {
  const {
    page,
    limit,
    platformFilter,
    typeFilter,
    hiringRegimeFilter,
    skillFilter,
    benefitFilter,
    skillsFilter,
    titleFilter,
    companyFilter,
    seniorityFilter,
    minYearsOfExperienceFilter,
    maxYearsOfExperienceFilter,
    orderByOrder,
    orderByField,
    showOnlyDiscarded,
    showOnlyRecused,
    showOnlyApplied,
    showOnlyUnwanted,
    showAllJobs,
    lastDaysFilter,
  } = useFilters((state) => state);

  return useQuery({
    queryKey: [
      'jobs',
      page,
      limit,
      platformFilter,
      typeFilter,
      hiringRegimeFilter,
      skillFilter,
      benefitFilter,
      skillsFilter,
      titleFilter,
      companyFilter,
      seniorityFilter,
      minYearsOfExperienceFilter,
      maxYearsOfExperienceFilter,
      orderByField,
      orderByOrder,
      showOnlyDiscarded,
      showOnlyRecused,
      showOnlyApplied,
      showOnlyUnwanted,
      showAllJobs,
      lastDaysFilter,
    ],
    queryFn: async (): Promise<JobsResponse> => {
      const searchParams: Record<string, string> = {};

      if (limit) searchParams.limit = limit?.toString();
      if (page || page === 0) searchParams.page = page?.toString();
      if (platformFilter) searchParams.platformFilter = platformFilter;
      if (skillsFilter) searchParams.skillsFilter = skillsFilter;
      if (typeFilter) searchParams.typeFilter = typeFilter;
      if (hiringRegimeFilter)
        searchParams.hiringRegimeFilter = hiringRegimeFilter;
      if (skillFilter) searchParams.skillFilter = skillFilter;
      if (benefitFilter) searchParams.benefitFilter = benefitFilter;
      if (titleFilter) searchParams.titleFilter = titleFilter;
      if (companyFilter) searchParams.companyFilter = companyFilter;
      if (seniorityFilter) searchParams.seniorityFilter = seniorityFilter;
      if (minYearsOfExperienceFilter)
        searchParams.minYearsOfExperienceFilter =
          minYearsOfExperienceFilter.toString();
      if (maxYearsOfExperienceFilter)
        searchParams.maxYearsOfExperienceFilter =
          maxYearsOfExperienceFilter.toString();
      if (showOnlyDiscarded)
        searchParams.showOnlyDiscarded = showOnlyDiscarded.toString();
      if (showOnlyRecused)
        searchParams.showOnlyRecused = showOnlyRecused.toString();
      if (showOnlyApplied)
        searchParams.showOnlyApplied = showOnlyApplied.toString();
      if (showOnlyUnwanted)
        searchParams.showOnlyUnwanted = showOnlyUnwanted.toString();
      if (showAllJobs) searchParams.showAllJobs = showAllJobs.toString();
      if (orderByField) searchParams.orderByField = orderByField;
      if (orderByOrder) searchParams.orderByOrder = orderByOrder;
      if (lastDaysFilter)
        searchParams.lastDaysFilter = lastDaysFilter.toString();

      const qs = new URLSearchParams(searchParams);

      const secretToken =
        localStorage?.getItem(LOCAL_STORAGE_SECRET_TOKEN_KEY) || '';
      const response = await fetch(`${API_URL}/jobs?${qs.toString()}`, {
        headers: { Authorization: secretToken },
      });

      const responseJson = await response.json();

      if (!response.ok) {
        throw new Error(responseJson?.message || 'Failed to get jobs');
      }

      return responseJson;
    },
  });
};
