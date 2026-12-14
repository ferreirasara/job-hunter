import { deburr, kebabCase } from 'lodash';
import { JobPlatform, JobType } from 'job-hunter-shared';
import {
  InhireJobDetails,
  InhireJobsResponse,
  InhireTenantResponse,
  JobInitialData,
  JobInput,
} from '../@types/types';
import { analyzeDescription } from '../analyzer/analyzer';
import ScraperInterface from './scraperInterface';
import { INHIRE_URLS } from '../urls/urls';
import { DEV_TITLE_REGEX } from '../constants/keywords';
import { fetchJson, htmlToText, mapWithConcurrency } from '../utils/utils';

const platform: JobPlatform = JobPlatform.INHIRE;
const API_URL = 'https://api.inhire.app';
const CONCURRENCY = 5;
const WORKPLACE_TYPES: Record<string, JobType> = {
  Remote: JobType.REMOTE,
  Hybrid: JobType.HYBRID,
  'On-site': JobType.FACE_TO_FACE,
};

export default class InhireScraper extends ScraperInterface {
  constructor({ initialUrl }: { initialUrl?: string }) {
    super({ platform, initialUrl });
  }

  public async getJobs(): Promise<JobInput[]> {
    this.log('Start');

    const urls = await this.getUrls();
    this.log(`Scraped jobs: ${urls?.length}`);
    const filteredUrls = await this.filterJobs(urls);
    this.log(`Filtered jobs: ${filteredUrls?.length}`);

    const jobs: JobInput[] = await this.getDetails(filteredUrls);

    this.log('End');
    return jobs;
  }

  private async getUrls(): Promise<JobInitialData[]> {
    if (this.initialUrl) {
      return [this.convertUrlToJobInitialData(this.initialUrl)];
    }

    const result = await mapWithConcurrency(
      INHIRE_URLS,
      CONCURRENCY,
      async (url) => {
        try {
          return await this.getCompanyJobs(url);
        } catch (e) {
          this.log(e, { error: true, url });
          return [];
        }
      },
    );
    return result.flat();
  }

  private async getCompanyJobs(url: string): Promise<JobInitialData[]> {
    const tenant = this.getTenant(url);
    const headers = { 'x-tenant': tenant };

    // the API keeps listing the jobs of companies whose page was deactivated
    const { tenant: company } = await fetchJson<InhireTenantResponse>(
      `${API_URL}/tenants/public/config/resolve/${tenant}`,
      { headers },
    );
    if (company?.status === 'inactive') {
      this.log(`Inactive company: ${url}`);
      return [];
    }

    // https://company.inhire.app/vagas/ or https://company.inhire.app/page/vagas/
    const careerPage = new URL(url).pathname.match(/^\/([^/]+)\/vagas/)?.[1];
    const { jobsPage } = await fetchJson<InhireJobsResponse>(
      `${API_URL}/job-posts/public/pages${careerPage ? `/careerPage/${careerPage}` : ''}`,
      { headers },
    );

    return (jobsPage || [])
      .filter((job) => DEV_TITLE_REGEX.test(job.displayName))
      .map((job) => ({
        url: `${url}${job.jobId}/${kebabCase(deburr(job.displayName))}`,
        idInPlatform: job.jobId,
      }));
  }

  private async getDetails(urls: JobInitialData[]): Promise<JobInput[]> {
    const jobs = await mapWithConcurrency(urls, CONCURRENCY, async (obj) => {
      try {
        return [await this.getJob(obj)];
      } catch (e) {
        this.log(e, { error: true, url: obj.url });
        return [];
      }
    });
    return jobs.flat();
  }

  private async getJob(obj: JobInitialData): Promise<JobInput> {
    const tenant = this.getTenant(obj.url);
    const job = await fetchJson<InhireJobDetails>(
      `${API_URL}/job-posts/public/pages/${obj.idInPlatform}`,
      { headers: { 'x-tenant': tenant } },
    );
    const title = job.displayName.trim();
    const analyzerResponse = analyzeDescription({
      title,
      description: htmlToText(job.description),
    });

    return {
      title,
      company: tenant,
      description: analyzerResponse?.description,
      url: obj.url,
      idInPlatform: obj.idInPlatform,
      type: WORKPLACE_TYPES[job.workplaceType || ''] || analyzerResponse?.type,
      platform: this.platform,
      skills: analyzerResponse?.skills?.join(','),
      benefits: analyzerResponse?.benefits?.join(','),
      benefitsRating: analyzerResponse?.benefitsRating,
      skillsRating: analyzerResponse?.skillsRating,
      hiringRegime: analyzerResponse?.hiringRegime,
      seniority: analyzerResponse?.seniority,
      yearsOfExperience: analyzerResponse?.yearsOfExperience,
    };
  }

  private getTenant(url: string): string {
    return new URL(url).hostname.split('.')[0];
  }

  protected convertUrlToJobInitialData(url: string): JobInitialData {
    return {
      url,
      idInPlatform: url?.split('vagas/')?.[1]?.split(/[/?]/)?.[0],
    };
  }
}
