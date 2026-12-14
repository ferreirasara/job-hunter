import { JobPlatform } from 'job-hunter-shared';
import { SaveJobsResponse } from '../@types/types';
import { sendMessageToTelegram } from '../utils/utils';
import CoodeshScraper from './coodesh.scraper';
import DivulgaVagasScraper from './divulgaVagas.scraper';
import FrontendBrScraper from './frontendbr.scraper';
import GreenhouseScraper from './greenhouse.scraper';
import GupyScraper from './gupy.scraper';
import InhireScraper from './inhire.scraper';
import LinkedinScraper from './linkedin.scraper';
import ProgramathorScraper from './programathor.scraper';
import RecruteiScraper from './recrutei.scraper';
import RemotarScraper from './remotar.scraper';
import RemoteOkScraper from './remoteok.scraper';
import RemotifyEuropeScraper from './remotifyeurope.scraper';
import ScraperInterface from './scraperInterface';
import SolidesScraper from './solides.scraper';
import StartupScraper from './startup.scraper';
import TramposScraper from './trampos.scraper';
import WeWorkRemotelyScraper from './weworkremotely.scraper';

export const runScrapers = async (
  scrapersToRun: JobPlatform | 'all',
  initialUrl?: string,
): Promise<number> => {
  let totalJobs = 0;
  let jobsSavedCount = 0;
  let unwantedJobsCount = 0;

  const updateCounts = (result: SaveJobsResponse) => {
    totalJobs += result.totalJobs;
    jobsSavedCount += result.jobsSavedCount;
    unwantedJobsCount += result.unwantedJobsCount;
  };

  const durations: { platform: JobPlatform; seconds: number }[] = [];

  const runScraper = async (scraper: ScraperInterface) => {
    const scraperStart = Date.now();
    try {
      updateCounts(await scraper.saveJobs());
    } catch (e) {
      // a single platform run reports the failure to its caller
      if (!runAll) throw e;
      console.log(
        `[${scraper.constructor.name}] failed, skipping to the next scraper`,
        e,
      );
    } finally {
      const seconds = (Date.now() - scraperStart) / 1000;
      durations.push({ platform: scraper.platform, seconds });
      scraper.log(`Duration: ${seconds.toFixed(1)}s`);
    }
  };

  const start = new Date();
  const runAll = scrapersToRun === 'all';

  if (scrapersToRun === JobPlatform.STARTUP || runAll) {
    await runScraper(
      new StartupScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.GUPY || runAll) {
    await runScraper(
      new GupyScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.LINKEDIN || runAll) {
    await runScraper(
      new LinkedinScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.PROGRAMATHOR || runAll) {
    await runScraper(
      new ProgramathorScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.REMOTAR || runAll) {
    await runScraper(
      new RemotarScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.TRAMPOS || runAll) {
    await runScraper(
      new TramposScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  // blocked by Cloudflare
  // if (scrapersToRun === JobPlatform.VAGAS || runAll) {
  //   const vagasScraper = new VagasScraper({ initialUrl: !runAll ? initialUrl : undefined });
  //   await runScraper(vagasScraper);
  // }

  if (scrapersToRun === JobPlatform.DIVULGA_VAGAS || runAll) {
    await runScraper(
      new DivulgaVagasScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.COODESH || runAll) {
    await runScraper(
      new CoodeshScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.SOLIDES || runAll) {
    await runScraper(
      new SolidesScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.WE_WORK_REMOTELY || runAll) {
    await runScraper(
      new WeWorkRemotelyScraper({
        initialUrl: !runAll ? initialUrl : undefined,
      }),
    );
  }

  if (scrapersToRun === JobPlatform.REMOTEOK || runAll) {
    await runScraper(
      new RemoteOkScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.REMOTIFYEUROPE || runAll) {
    await runScraper(
      new RemotifyEuropeScraper({
        initialUrl: !runAll ? initialUrl : undefined,
      }),
    );
  }

  if (scrapersToRun === JobPlatform.INHIRE || runAll) {
    await runScraper(
      new InhireScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.FRONTENDBR || runAll) {
    await runScraper(
      new FrontendBrScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  // blocked by Cloudflare
  // if (scrapersToRun === JobPlatform.REMOTEROCKETSHIP || runAll) {
  //   const remoteRocketshipScraper = new RemoteRocketshipScraper({ initialUrl: !runAll ? initialUrl : undefined });
  //   await runScraper(remoteRocketshipScraper);
  // }

  // if (scrapersToRun === JobPlatform.QUICKIN || runAll) {
  //   const quickinScraper = new QuickinScraper({ initialUrl: !runAll ? initialUrl : undefined });
  //   await runScraper(quickinScraper);
  // }

  if (scrapersToRun === JobPlatform.GREENHOUSE || runAll) {
    await runScraper(
      new GreenhouseScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  if (scrapersToRun === JobPlatform.RECRUTEI || runAll) {
    await runScraper(
      new RecruteiScraper({ initialUrl: !runAll ? initialUrl : undefined }),
    );
  }

  // if (scrapersToRun === JobPlatform.BUSCO_JOBS || runAll) {
  //   const buscoJobsScraper = new BuscoJobsScraper({ initialUrl: !runAll ? initialUrl : undefined });
  //   await runScraper(buscoJobsScraper);
  // }

  const end = new Date();
  const durationInMinutes = ((end.getTime() - start.getTime()) / 60000).toFixed(
    2,
  );

  if (runAll) {
    console.log('\nDuration by platform:');
    durations
      .sort((a, b) => b.seconds - a.seconds)
      .forEach(({ platform, seconds }) =>
        console.log(`  ${platform}: ${seconds.toFixed(1)}s`),
      );
  }

  if (totalJobs > 0) {
    console.log(`\n\n\x1b[43m Total jobs: ${totalJobs} \x1b[0m`);
    console.log(`\n\x1b[43m Number of saved jobs: ${jobsSavedCount} \x1b[0m`);
    console.log(
      `\x1b[43m Number of unwanted jobs: ${unwantedJobsCount} \x1b[0m`,
    );
    console.log(`\x1b[43m Scraping duration: ${durationInMinutes} min \x1b[0m`);

    if (jobsSavedCount > 0) {
      await sendMessageToTelegram(
        `Scrapers executed!\n\nNumber of total jobs: ${totalJobs}\nNumber of saved jobs: ${jobsSavedCount}\nNumber of unwanted jobs: ${unwantedJobsCount}\n\nScraping duration: ${durationInMinutes} min`,
      );
    }
  }

  return totalJobs;
};
