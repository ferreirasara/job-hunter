import {
  Between,
  FindOptionsOrder,
  FindOptionsWhere,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import {
  JobBenefit,
  JobHiringRegime,
  JobInput,
  JobPlatform,
  JobSeniority,
  JobSkill,
  JobType,
  UnwantedJobResponse,
  UnwantedReason,
} from '../@types/types';
import { AppDataSource } from '../data-source';
import { JobOpportunity } from '../entity/JobOpportunity';
import { getJobRegex } from '../utils/utils';

const getOrderBy = (
  orderByField: string,
  orderByOrder: string,
): FindOptionsOrder<JobOpportunity> => {
  // secondary key guarantees a deterministic order for rows tied on the primary field
  const tiebreaker = { uuid: 'ASC' } as const;

  if (!orderByField) return { createdAt: 'DESC', ...tiebreaker };

  if (orderByField === 'createdAt')
    return {
      createdAt: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'platform')
    return {
      platform: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'company')
    return {
      company: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'title')
    return { title: orderByOrder === 'ascend' ? 'ASC' : 'DESC', ...tiebreaker };
  if (orderByField === 'type')
    return { type: orderByOrder === 'ascend' ? 'ASC' : 'DESC', ...tiebreaker };
  if (orderByField === 'hiringRegime')
    return {
      hiringRegime: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'skills')
    return {
      skills: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'totalRating')
    return {
      totalRating: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'seniority')
    return {
      seniority: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
      ...tiebreaker,
    };
  if (orderByField === 'yearsOfExperience')
    return {
      yearsOfExperience: {
        direction: orderByOrder === 'ascend' ? 'ASC' : 'DESC',
        nulls: 'LAST',
      },
      ...tiebreaker,
    };

  return { createdAt: 'DESC', ...tiebreaker };
};

export default class JobOpportunityController {
  public static async insert(jobInput: JobInput): Promise<{
    success: boolean;
    uuid?: string;
    message?: 'Duplicated' | string;
  }> {
    const existentJob = await AppDataSource.manager.findOne(JobOpportunity, {
      where: {
        company: jobInput.company,
        title: jobInput.title,
        idInPlatform: jobInput.idInPlatform,
        createdAt: MoreThanOrEqual(
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        ), // Check for jobs created in the last 30 days
      },
    });

    if (!existentJob) {
      const newJob = new JobOpportunity();
      newJob.company = jobInput.company;
      newJob.description = jobInput.description;
      newJob.platform = jobInput.platform;
      newJob.title = jobInput.title;
      newJob.idInPlatform = jobInput.idInPlatform;
      newJob.country = jobInput.country;
      newJob.state = jobInput.state;
      newJob.city = jobInput.city;
      newJob.url = jobInput.url;
      newJob.skills = jobInput.skills;
      newJob.benefits = jobInput.benefits;
      newJob.type = jobInput.type;
      newJob.hiringRegime = jobInput.hiringRegime;
      newJob.skillsRating = jobInput.skillsRating;
      newJob.benefitsRating = jobInput.benefitsRating;
      newJob.totalRating =
        (jobInput?.skillsRating || 0) + (jobInput?.benefitsRating || 0);
      newJob.applied = jobInput.applied || false;
      newJob.discarded = jobInput.discarded || false;
      newJob.unwanted = jobInput.unwanted || false;
      newJob.seniority = jobInput.seniority;
      newJob.yearsOfExperience = jobInput.yearsOfExperience;
      newJob.unwantedReason = jobInput.unwantedReason;
      // set here so it doesn't depend on the column default of an unsynchronized schema
      newJob.createdAt = new Date();

      try {
        const res = await AppDataSource.manager.save(newJob);
        return { success: true, uuid: res.uuid };
      } catch (e) {
        console.log(e);
        return { success: false, message: 'Error on saving job' };
      }
    } else {
      return { success: false, message: 'Duplicated' };
    }
  }

  public static async getAllJobsWithFilter(args: {
    limit?: number;
    page?: number;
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
    orderByField?: string;
    orderByOrder?: string;
    showOnlyDiscarded?: string;
    showOnlyRecused?: string;
    showOnlyApplied?: string;
    showOnlyUnwanted?: string;
    showAllJobs?: string;
    lastDaysFilter?: number;
  }) {
    const where: FindOptionsWhere<JobOpportunity> = {};

    where.discarded = args?.showOnlyDiscarded === 'true' || false;
    where.recused = args?.showOnlyRecused === 'true' || false;
    where.applied = args?.showOnlyApplied === 'true' || false;
    where.unwanted = args?.showOnlyUnwanted === 'true' || false;
    if (args?.showAllJobs === 'true') {
      delete where.discarded;
      delete where.recused;
      delete where.applied;
      delete where.unwanted;
    }

    if (args?.platformFilter)
      where.platform = ILike<JobPlatform>(args?.platformFilter);
    if (args?.typeFilter) where.type = ILike<JobType>(args?.typeFilter);
    if (args?.hiringRegimeFilter)
      where.hiringRegime = ILike<JobHiringRegime>(args?.hiringRegimeFilter);
    if (args?.skillFilter) where.skills = ILike(`%${args?.skillFilter}%`);
    if (args?.benefitFilter) where.benefits = ILike(`%${args?.benefitFilter}%`);
    if (args?.titleFilter) where.title = ILike(`%${args?.titleFilter}%`);
    if (args?.companyFilter) where.company = ILike(`%${args?.companyFilter}%`);
    if (args?.seniorityFilter)
      where.seniority = ILike<JobSeniority>(args?.seniorityFilter);
    const minYears = args?.minYearsOfExperienceFilter;
    const maxYears = args?.maxYearsOfExperienceFilter;
    // jobs without years of experience are left out when any of these filters is set
    if (minYears !== undefined && maxYears !== undefined)
      where.yearsOfExperience = Between(minYears, maxYears);
    else if (minYears !== undefined)
      where.yearsOfExperience = MoreThanOrEqual(minYears);
    else if (maxYears !== undefined)
      where.yearsOfExperience = LessThanOrEqual(maxYears);
    if (args?.lastDaysFilter) {
      const date = new Date();
      date.setDate(date.getDate() - args?.lastDaysFilter);
      where.createdAt = MoreThanOrEqual(date);
    }

    const jobs = await AppDataSource.manager.find(JobOpportunity, {
      skip: (args?.page || 0) * (args?.limit || 10),
      take: args?.limit,
      where,
      order: getOrderBy(
        args?.orderByField || 'createdAt',
        args?.orderByOrder || 'descend',
      ),
    });

    const jobsWithRegex = jobs?.map((job) => ({
      ...job,
      regex: getJobRegex(job),
    }));

    const totalOfJobs = await AppDataSource.manager.count(JobOpportunity, {
      where,
      select: { uuid: true },
    });
    const minRating = await AppDataSource.manager
      .createQueryBuilder(JobOpportunity, 'job')
      .select('MIN(job.totalRating)', 'min')
      .getRawOne()
      .then((res) => res?.min || 0);
    const maxRating = await AppDataSource.manager
      .createQueryBuilder(JobOpportunity, 'job')
      .select('MAX(job.totalRating)', 'max')
      .getRawOne()
      .then((res) => res?.max || 0);

    return {
      totalOfJobs,
      data: jobsWithRegex,
      minRating,
      maxRating,
      allSkills: Object.keys(JobSkill)?.sort((a, b) =>
        (a || '')?.localeCompare(b || ''),
      ),
      allBenefits: Object.keys(JobBenefit)?.sort((a, b) =>
        (a || '')?.localeCompare(b || ''),
      ),
    };
  }

  public static async getAllJobs() {
    const jobs = await AppDataSource.manager.find(JobOpportunity);
    return jobs;
  }

  public static async getJobByUuid(uuid: string) {
    const job = await AppDataSource.manager.findOne(JobOpportunity, {
      where: { uuid },
    });
    return job;
  }

  public static async updateApplied(uuid: string, applied: boolean) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      applied,
      unwanted: false,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateDiscarded(uuid: string, discarded: boolean) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      discarded,
      applied: false,
      recused: false,
      unwanted: false,
    });
    return response?.affected && response?.affected > 0;
  }

  // choice made by hand in the app, which the reason protects from the maintenance tasks
  public static async updateUnwanted(uuid: string, unwanted: boolean) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      unwanted,
      unwantedReason: UnwantedReason.MANUAL,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateRecused(uuid: string, recused: boolean) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      recused,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateNumberOfInterviews(
    uuid: string,
    numberOfInterviews: number,
  ) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      numberOfInterviews,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateNumberOfTests(uuid: string, numberOfTests: number) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      numberOfTests,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateSkills(uuid: string, skills: string) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      skills,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateBenefits(uuid: string, benefits: string) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      benefits,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateRatings(
    uuid: string,
    rating: { skillsRating?: number; benefitsRating?: number },
  ) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      skillsRating: rating.skillsRating,
      benefitsRating: rating.benefitsRating,
      totalRating: (rating?.skillsRating || 0) + (rating?.benefitsRating || 0),
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateType(uuid: string, type: JobType) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      type,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateHiringRegime(
    uuid: string,
    hiringRegime: JobHiringRegime,
  ) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      hiringRegime,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateSeniority(uuid: string, seniority: JobSeniority) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      seniority,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateYearsOfExperience(
    uuid: string,
    yearsOfExperience: number | null,
  ) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      yearsOfExperience,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateDescription(uuid: string, description: string) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      description,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateUrl(uuid: string, url: string) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      url,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateUnwantedByRules(
    uuid: string,
    { unwanted, reason }: UnwantedJobResponse,
  ) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      unwanted,
      // null clears the reason of a job that is no longer unwanted, undefined would keep it
      unwantedReason: reason ?? (null as unknown as UnwantedReason),
    });
    return response?.affected && response?.affected > 0;
  }

  public static async updateCompany(uuid: string, company: string) {
    const response = await AppDataSource.manager.update(JobOpportunity, uuid, {
      company,
    });
    return response?.affected && response?.affected > 0;
  }

  public static async getAllJobsFromPlatform(platform: JobPlatform) {
    const jobs = await AppDataSource.manager.find(JobOpportunity, {
      where: { platform: platform },
    });
    return jobs;
  }

  public static async getExistingIdsFromPlatform(
    platform: JobPlatform,
  ): Promise<Set<string>> {
    // only the id, since loading the descriptions of every job is expensive
    const jobs = await AppDataSource.manager.find(JobOpportunity, {
      select: { idInPlatform: true },
      where: { platform },
    });
    return new Set(jobs.map((job) => job.idInPlatform || ''));
  }

  public static async getStats() {
    const jobsPerPlatform: { platform: string; count: string }[] =
      await AppDataSource.manager.query(
        'SELECT platform, COUNT(uuid) FROM job_opportunity WHERE unwanted = false GROUP BY platform',
      );
    const jobsPerCompany: { company: string; count: string }[] =
      await AppDataSource.manager.query(
        'SELECT company, COUNT(uuid) FROM job_opportunity WHERE unwanted = false GROUP BY company',
      );
    const jobsPerRating: { totalRating: number; count: string }[] =
      await AppDataSource.manager.query(
        'SELECT "totalRating", COUNT(uuid) FROM job_opportunity WHERE unwanted = false GROUP BY "totalRating"',
      );
    const jobsPerType: { type: string; count: string }[] =
      await AppDataSource.manager.query(
        'SELECT type, COUNT(uuid) FROM job_opportunity WHERE unwanted = false GROUP BY type',
      );
    const jobsPerHiringRegime: { hiringRegime: string; count: string }[] =
      await AppDataSource.manager.query(
        'SELECT "hiringRegime", COUNT(uuid) FROM job_opportunity WHERE unwanted = false GROUP BY "hiringRegime"',
      );
    const totalOfJobs = await AppDataSource.manager.count(JobOpportunity, {
      select: { uuid: true },
    });
    const totalOfAppliedJobs = await AppDataSource.manager.count(
      JobOpportunity,
      { select: { uuid: true }, where: { applied: true } },
    );
    const totalOfDiscardedJobs = await AppDataSource.manager.count(
      JobOpportunity,
      { select: { uuid: true }, where: { discarded: true } },
    );
    const totalOfRecusedJobs = await AppDataSource.manager.count(
      JobOpportunity,
      { select: { uuid: true }, where: { recused: true } },
    );
    const totalOfUnwantedJobs = await AppDataSource.manager.count(
      JobOpportunity,
      { select: { uuid: true }, where: { unwanted: true } },
    );
    const totalOfRecusedJobsWithoutEnterview =
      await AppDataSource.manager.count(JobOpportunity, {
        select: { uuid: true },
        where: { recused: true, numberOfInterviews: 0 },
      });
    const sumOfNumberOfInterviews =
      (await AppDataSource.manager.sum(JobOpportunity, 'numberOfInterviews', {
        applied: true,
      })) || 0;
    const sumOfNumberOfTests =
      (await AppDataSource.manager.sum(JobOpportunity, 'numberOfTests', {
        applied: true,
      })) || 0;
    const sumOfTotalRatings =
      (await AppDataSource.manager.sum(JobOpportunity, 'totalRating')) || 0;

    return {
      jobsPerPlatform: jobsPerPlatform
        ?.map((cur) => ({ ...cur, count: parseInt(cur?.count) }))
        ?.sort((a, b) => b.count - a.count),
      jobsPerCompany: jobsPerCompany
        ?.map((cur) => ({ ...cur, count: parseInt(cur?.count) }))
        ?.sort((a, b) => b.count - a.count),
      jobsPerRating: jobsPerRating?.map((cur) => ({
        ...cur,
        count: parseInt(cur?.count),
      })),
      jobsPerType: jobsPerType
        ?.map((cur) => ({ ...cur, count: parseInt(cur?.count) }))
        ?.sort((a, b) => b.count - a.count),
      jobsPerHiringRegime: jobsPerHiringRegime
        ?.map((cur) => ({ ...cur, count: parseInt(cur?.count) }))
        ?.sort((a, b) => b.count - a.count),
      totalOfJobs,
      totalOfAppliedJobs,
      totalOfDiscardedJobs,
      totalOfUnwantedJobs,
      totalOfRecusedJobs,
      totalOfRecusedJobsWithoutEnterview,
      medianOfInterviews: sumOfNumberOfInterviews / totalOfAppliedJobs,
      medianOfTests: sumOfNumberOfTests / totalOfAppliedJobs,
      medianOfRatings: sumOfTotalRatings / totalOfJobs,
    };
  }
}
