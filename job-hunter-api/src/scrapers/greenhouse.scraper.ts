import { JobPlatform } from 'job-hunter-shared';
import {
  GreenhouseJob,
  GreenhouseResponse,
  JobInitialData,
  JobInput,
} from '../@types/types';
import { decode } from 'html-entities';
import { analyzeDescription } from '../analyzer/analyzer';
import ScraperInterface from './scraperInterface';
import { GREENHOUSE_BOARDS } from '../urls/urls';
import { DEV_TITLE_REGEX } from '../constants/keywords';
import { fetchJson, htmlToText, mapWithConcurrency } from '../utils/utils';

const platform: JobPlatform = JobPlatform.GREENHOUSE;
const API_URL = 'https://boards-api.greenhouse.io/v1/boards';
const GREENHOUSE_JOB_URL = /greenhouse\.io\/([^/]+)\/jobs\/(\d+)/;
const CONCURRENCY = 5;

export default class GreenhouseScraper extends ScraperInterface {
  constructor({ initialUrl }: { initialUrl?: string }) {
    super({ platform, initialUrl });
  }

  public async getJobs(): Promise<JobInput[]> {
    this.log('Start');

    const allJobs = this.initialUrl
      ? await this.getSingleJob(this.initialUrl)
      : await this.getAllJobs();
    this.log(`Scraped jobs: ${allJobs.length}`);

    const newJobs = await this.filterJobs(
      allJobs.map((job) => ({
        url: job.url,
        idInPlatform: job.idInPlatform || '',
      })),
    );
    const newJobsIds = new Set(newJobs.map((cur) => cur.idInPlatform));
    const jobs = allJobs.filter((job) =>
      newJobsIds.has(job.idInPlatform || ''),
    );
    this.log(`Filtered jobs: ${jobs.length}`);

    this.log('End');
    return jobs;
  }

  private async getAllJobs(): Promise<JobInput[]> {
    const jobs = await mapWithConcurrency(
      GREENHOUSE_BOARDS,
      CONCURRENCY,
      async (board) => {
        const url = `${API_URL}/${board}/jobs?content=true`;
        try {
          const response = await fetchJson<GreenhouseResponse>(url);
          return (response.jobs || [])
            .filter((job) => DEV_TITLE_REGEX.test(job.title))
            .map((job) => this.convertJob(board, job));
        } catch (e) {
          this.log(e, { error: true, url });
          return [];
        }
      },
    );
    return jobs.flat();
  }

  private async getSingleJob(url: string): Promise<JobInput[]> {
    const [, board, id] = url.match(GREENHOUSE_JOB_URL) || [];
    if (!board || !id) {
      this.log('Not a Greenhouse job URL', { error: true, url });
      return [];
    }

    try {
      const job = await fetchJson<GreenhouseJob>(
        `${API_URL}/${board}/jobs/${id}`,
      );
      return [this.convertJob(board, job)];
    } catch (e) {
      this.log(e, { error: true, url });
      return [];
    }
  }

  private convertJob(board: string, job: GreenhouseJob): JobInput {
    const title = job.title.trim();
    const analyzerResponse = analyzeDescription({
      title,
      // the API returns the HTML itself escaped
      description: htmlToText(decode(job.content)),
    });

    return {
      title,
      company: board,
      description: analyzerResponse?.description,
      url: job.absolute_url,
      idInPlatform: String(job.id),
      type: analyzerResponse?.type,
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

  protected convertUrlToJobInitialData(url: string): JobInitialData {
    return {
      url,
      idInPlatform: url?.split('jobs/')?.[1]?.split('?')?.[0],
    };
  }
}
