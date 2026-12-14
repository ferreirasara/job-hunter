import { Page } from 'puppeteer';
import { JobPlatform } from 'job-hunter-shared';
import { JobInitialData, JobInput, RecruteiResponse } from '../@types/types';
import { analyzeDescription } from '../analyzer/analyzer';
import ScraperInterface from './scraperInterface';
import { RECRUTEI_COMPANIES } from '../urls/urls';
import { fetchJson, mapWithConcurrency } from '../utils/utils';
import { DEV_TITLE_REGEX } from '../constants/keywords';

const platform: JobPlatform = JobPlatform.RECRUTEI;
const API_URL = 'https://api.recrutei.com.br/api/v2/vacancies/per-departments';
const CONCURRENCY = 4;

export default class RecruteiScraper extends ScraperInterface {
  constructor({ initialUrl }: { initialUrl?: string }) {
    super({ platform, initialUrl });
  }

  public async getJobs(): Promise<JobInput[]> {
    this.log('Start');

    const urls = await this.getUrls();
    this.log(`Scraped jobs: ${urls?.length}`);
    const filteredUrls = await this.filterJobs(urls);
    this.log(`Filtered jobs: ${filteredUrls?.length}`);

    const jobs: JobInput[] = [];
    // only the description still needs the browser
    if (filteredUrls.length > 0) {
      const { browser, page } = await this.getBrowser({
        abortScript: false,
        abortStyle: true,
      });
      jobs.push(...(await this.getDetails(page, filteredUrls)));
      await browser.close();
    }

    this.log('End');
    return jobs;
  }

  private async getUrls(): Promise<JobInitialData[]> {
    if (this.initialUrl) {
      return [this.convertUrlToJobInitialData(this.initialUrl)];
    }

    const result = await mapWithConcurrency(
      RECRUTEI_COMPANIES,
      CONCURRENCY,
      async (company) => {
        const url = `${API_URL}/${company}`;
        try {
          const response = await fetchJson<RecruteiResponse>(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ search: '', model: 'remote' }),
          });
          return (response.data?.vacancies || [])
            .flatMap((department) => department.items || [])
            .filter((job) => DEV_TITLE_REGEX.test(job.title))
            .map((job) => this.convertUrlToJobInitialData(job.public_link));
        } catch (e) {
          this.log(e, { error: true, url });
          return [];
        }
      },
    );
    return result.flat();
  }

  private async getDetails(
    page: Page,
    urls: JobInitialData[],
  ): Promise<JobInput[]> {
    const urlsLength = urls?.length;
    const jobs: JobInput[] = [];
    for (let i = 0; i < urlsLength; i++) {
      try {
        const obj = urls[i];
        await page.goto(obj?.url);

        const title = await page?.$eval('h2', (el) => el?.innerText);
        const company = obj?.url
          ?.split('jobs.recrutei.com.br/')?.[1]
          ?.split('/')?.[0];

        const description1 = await page?.$eval(
          'div.container-left',
          (el) => el?.innerText,
        );
        const description2 = await page?.$eval(
          'div.container-right',
          (el) => el?.innerText,
        );
        const analyzerResponse = analyzeDescription({
          title,
          description: description1 + '\n' + description2,
        });

        jobs?.push({
          title,
          company,
          description: analyzerResponse?.description,
          url: obj?.url,
          idInPlatform: obj?.idInPlatform,
          type: analyzerResponse?.type,
          platform: this.platform,
          skills: analyzerResponse?.skills?.join(','),
          benefits: analyzerResponse?.benefits?.join(','),
          benefitsRating: analyzerResponse?.benefitsRating,
          skillsRating: analyzerResponse?.skillsRating,
          hiringRegime: analyzerResponse?.hiringRegime,
          seniority: analyzerResponse?.seniority,
          yearsOfExperience: analyzerResponse?.yearsOfExperience,
        });
      } catch (e) {
        this.log(e, { error: true, url: urls?.[i]?.url });
        continue;
      }
    }

    return jobs;
  }

  protected convertUrlToJobInitialData(url: string): JobInitialData {
    return {
      url,
      idInPlatform: url?.split('vacancy/')?.[1]?.split('-')?.[0],
    };
  }
}
