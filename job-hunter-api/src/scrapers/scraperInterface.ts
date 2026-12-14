import puppeteer from 'puppeteer-extra';
import type { Browser } from 'puppeteer';
import { JobPlatform, formatDateHour } from 'job-hunter-shared';
import { JobInitialData, JobInput, SaveJobsResponse } from '../@types/types';
import JobOpportunityController from '../controllers/JobOpportunity.controller';
import {
  capitalize,
  interceptRequest,
  isUnwantedJob,
  sleep,
} from '../utils/utils';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { uniqBy, uniqWith } from 'lodash';

puppeteer.use(StealthPlugin());

type LogOptions = {
  color?: string;
  error?: boolean;
  url?: string;
};

export default abstract class ScraperInterface {
  protected platform: JobPlatform;
  protected initialUrl?: string;
  private browser?: Browser;

  constructor({
    platform,
    initialUrl,
  }: {
    platform: JobPlatform;
    initialUrl?: string;
  }) {
    this.platform = platform;
    this.initialUrl = initialUrl;
  }

  public abstract getJobs(): Promise<JobInput[]>;

  protected async getBrowser({
    abortScript,
    abortStyle,
    headless = true,
  }: {
    abortScript?: boolean;
    abortStyle?: boolean;
    headless?: boolean;
  }) {
    const browser = await puppeteer.launch({
      headless,
      args: ['--no-sandbox'],
    });
    this.browser = browser;
    const page = await browser.newPage();
    const ua =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    await page.setUserAgent(ua);
    await page.setRequestInterception(true);
    page.on('request', (request) =>
      interceptRequest({ request, abortScript, abortStyle }),
    );

    page.on('response', (response) => {
      const isPageLoad =
        response.request().isNavigationRequest() &&
        response.frame() === page.mainFrame();
      // without this, a blocked page looks like a search without results
      if (isPageLoad && response.status() >= 400)
        this.log(`HTTP ${response.status()}`, {
          error: true,
          url: response.url(),
        });
    });

    return { browser, page };
  }

  // a redirect made by the page itself can destroy the context being read
  protected async retryOnNavigation<T>(
    callback: () => Promise<T>,
    attempts = 3,
  ): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await callback();
      } catch (e) {
        const isNavigationError = String(e).includes(
          'Execution context was destroyed',
        );
        if (!isNavigationError || attempt >= attempts) throw e;
        await sleep(1000);
      }
    }
  }

  protected log(message: unknown, options: LogOptions = {}) {
    const timestamp = formatDateHour(new Date().toISOString());
    const logMessage = options.error
      ? `${String(message)}. ${options.url || ''}`
      : String(message);
    const plainLog = `[${this.platform}] [${timestamp}] ${logMessage}`;
    const consoleLog = options.color
      ? `${options.color}${plainLog}\x1b[0m`
      : plainLog;

    console.log(consoleLog);
  }

  public async saveJobs(): Promise<SaveJobsResponse> {
    let allJobs: JobInput[];
    try {
      allJobs = await this.getJobs();
    } finally {
      // scrapers close their browser on success, this covers the ones that threw
      if (this.browser?.connected) await this.browser.close();
    }
    const uniqJobs = uniqWith(
      allJobs,
      (a, b) =>
        a.title.toLowerCase() === b.title.toLowerCase() &&
        a.company.toLowerCase() === b.company.toLowerCase(),
    );
    const jobsLength = uniqJobs?.length;
    let jobsSavedCount = 0;
    let unwantedJobsCount = 0;

    for (let i = 0; i < jobsLength; i++) {
      const job = uniqJobs?.[i];

      const unwantedResponse = isUnwantedJob(job);
      const unwanted = unwantedResponse?.unwanted;

      const response = await JobOpportunityController.insert({
        ...job,
        company: capitalize(job?.company),
        unwanted,
        unwantedReason: unwantedResponse?.reason,
      });

      if (response?.success) {
        if (!unwanted) jobsSavedCount++;
      } else {
        this.log(
          `Error while saving job: ${job.title} (${job.company}). ${response?.message || ''}`,
          { error: true },
        );
      }

      if (unwanted) {
        unwantedJobsCount++;
        this.log(
          `Unwanted job: ${job.title} (${job.company}). Reason: ${unwantedResponse?.reason || 'N/A'}`,
          {
            color: '\x1b[34m',
          },
        );
      }
    }

    this.log(`saved ${jobsSavedCount} jobs!`);

    return {
      jobsSavedCount,
      unwantedJobsCount,
      totalJobs: uniqJobs?.length,
    };
  }

  protected abstract convertUrlToJobInitialData(url: string): JobInitialData;

  protected async filterJobs(
    jobs: JobInitialData[],
  ): Promise<JobInitialData[]> {
    const existentJobs = await JobOpportunityController.getAllJobsFromPlatform(
      this.platform,
    );
    const existentJobsIds = existentJobs?.map((cur) => cur?.idInPlatform);

    return uniqBy(jobs, 'idInPlatform')?.filter(
      (cur) => !existentJobsIds?.includes(cur?.idInPlatform),
    );
  }
}
