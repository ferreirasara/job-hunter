import { JobPlatform } from './@types/types';
import {
  analyzeDescription,
  getProgramathorNormalizedSkill,
} from './analyzer/analyzer';
import JobOpportunityController from './controllers/JobOpportunity.controller';
import { AppDataSource } from './data-source';
import { capitalize, convertStrToArray, formSolidesUrl, isUnwantedJob, normalizeDescription } from './utils/utils';

const AVAILABLE_FUNCTIONS = [
  'update-jobs',
  'normalize-programathor-skills',
  'normalize-description',
  'update-solides-urls',
  'update-unwanted-jobs',
];

const PERCENTAGE_LOG_INTERVAL = 100;

AppDataSource.initialize()
  .then(async () => {
    const functionToCall = process?.argv?.[2];

    if (!functionToCall)
      throw new Error(`Please provide a function to call as argument (${AVAILABLE_FUNCTIONS.join(', ')})`);

    if (!AVAILABLE_FUNCTIONS.includes(functionToCall))
      throw new Error(`Invalid function provided. Available functions are: ${AVAILABLE_FUNCTIONS.join(', ')}`);

    if (functionToCall === 'update-jobs') {
      console.log(`[update-jobs] Start`);
      const allJobs = await JobOpportunityController.getAllJobs();
      const allJobsLength = allJobs?.length;
      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[update-jobs] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const newDescription = normalizeDescription(job?.description || '');
        const analyzerResponse = analyzeDescription({
          title: job?.title,
          description: newDescription,
        });
        const unwantedResponse = isUnwantedJob(job);

        await JobOpportunityController.updateSkills(
          job.uuid,
          analyzerResponse?.skills?.join(','),
        );
        await JobOpportunityController.updateBenefits(
          job.uuid,
          analyzerResponse?.benefits?.join(','),
        );
        await JobOpportunityController.updateDescription(
          job.uuid,
          analyzerResponse?.description,
        );
        await JobOpportunityController.updateHiringRegime(
          job.uuid,
          analyzerResponse?.hiringRegime,
        );
        await JobOpportunityController.updateType(
          job.uuid,
          analyzerResponse?.type,
        );
        await JobOpportunityController.updateSeniority(
          job.uuid,
          analyzerResponse?.seniority,
        );
        await JobOpportunityController.updateYearsOfExperience(
          job.uuid,
          analyzerResponse?.yearsOfExperience,
        );
        await JobOpportunityController.updateRatings(job.uuid, {
          skillsRating: analyzerResponse?.skillsRating,
          benefitsRating: analyzerResponse?.benefitsRating,
        });
        await JobOpportunityController.updateUnwanted(
          job.uuid,
          unwantedResponse?.unwanted,
        );
        if (unwantedResponse?.reason) await JobOpportunityController.updateUnwantedReason(
          job.uuid,
          unwantedResponse?.reason,
        );
      }
      console.log(`[update-jobs] End`);
    } else if (functionToCall === 'normalize-programathor-skills') {
      console.log(`[normalize-programathor-skills] Start`);
      const allJobs = await JobOpportunityController.getAllJobsFromPlatform(
        JobPlatform.PROGRAMATHOR,
      );
      const allJobsLength = allJobs?.length;
      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[normalize-programathor-skills] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const skills = convertStrToArray(job?.skills || '');
        const newSkills = skills?.map((cur) =>
          getProgramathorNormalizedSkill(cur),
        );
        await JobOpportunityController.updateSkills(
          job.uuid,
          newSkills?.join(','),
        );
      }
      console.log(`[normalize-programathor-skills] End`);
    } else if (functionToCall === 'normalize-description') {
      console.log(`[normalize-description] Start`);
      const allJobs = await JobOpportunityController.getAllJobs();
      const allJobsLength = allJobs?.length;
      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[normalize-description] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const newDescription = normalizeDescription(job?.description || '');
        await JobOpportunityController.updateDescription(
          job.uuid,
          newDescription,
        );
      }
      console.log(`[normalize-description] End`);
    } else if (functionToCall === 'update-solides-urls') {
      console.log(`[update-solides-urls] Start`);
      const allJobs = await JobOpportunityController.getAllJobsFromPlatform(JobPlatform.SOLIDES);
      const allJobsLength = allJobs?.length;
      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[update-solides-urls] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const newUrl = formSolidesUrl(job?.idInPlatform || '', job?.title);
        await JobOpportunityController.updateUrl(
          job.uuid,
          newUrl,
        );
      }
      console.log(`[update-solides-urls] End`);
    } else if (functionToCall === 'update-unwanted-jobs') {
      console.log(`[update-unwanted-jobs] Start`);
      const allJobs = await JobOpportunityController.getAllJobs();
      const allJobsLength = allJobs?.length;

      let updatedCount = 0;
      let notUpdatedCount = 0;

      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[update-unwanted-jobs] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const unwantedResponse = isUnwantedJob(job);

        if (unwantedResponse?.unwanted !== job?.unwanted) {
          await JobOpportunityController.updateUnwanted(
            job.uuid,
            unwantedResponse?.unwanted,
          );
          if (unwantedResponse.reason) await JobOpportunityController.updateUnwantedReason(
            job.uuid,
            unwantedResponse.reason,
          );
          updatedCount++;
        } else {
          notUpdatedCount++;
        }
      }
      console.log(`[update-unwanted-jobs] End. Updated count: ${updatedCount}. Not updated count: ${notUpdatedCount}`);
    } else if (functionToCall === 'capitalize-company') {
      console.log(`[capitalize-company] Start`);
      const allJobs = await JobOpportunityController.getAllJobs();
      const allJobsLength = allJobs?.length;

      let updatedCount = 0;

      for (let i = 0; i < allJobsLength; i++) {
        const job = allJobs[i];
        if (i % PERCENTAGE_LOG_INTERVAL === 0)
          console.log(
            `[capitalize-company] Updating job ${i + 1} of ${allJobsLength}`,
          );
        const capitalizedCompany = capitalize(job?.company);

        await JobOpportunityController.updateCompany(
          job.uuid,
          capitalizedCompany,
        );
        updatedCount++;
      }
      console.log(`[capitalize-company] End. Updated count: ${updatedCount}.`);
    }
  })
  .catch((error) => console.log(error));
