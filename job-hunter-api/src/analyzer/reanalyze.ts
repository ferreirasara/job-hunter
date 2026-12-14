import { JobPlatform, JobType } from 'job-hunter-shared';
import { JobOpportunity } from '../entity/JobOpportunity';
import {
  convertStrToArray,
  isUnwantedJob,
  isUnwantedSetByHand,
} from '../utils/utils';
import { analyzeDescription } from './analyzer';

// Analyzes a stored job again, keeping what can't be rebuilt from its title and description
export const reanalyzeJob = (job: JobOpportunity) => {
  const analysis = analyzeDescription({
    title: job.title,
    description: job.description || '',
    // Programathor lists skills outside the description, so the stored ones are the only record of them
    skills:
      job.platform === JobPlatform.PROGRAMATHOR
        ? convertStrToArray(job.skills || '')
        : undefined,
  });
  // Gupy informs that a job is remote outside the description
  const type =
    job.platform === JobPlatform.GUPY && job.type === JobType.REMOTE
      ? JobType.REMOTE
      : analysis.type;
  // undefined means the flag was set by hand and must stay as it is
  const unwanted = isUnwantedSetByHand(job)
    ? undefined
    : isUnwantedJob({
        ...job,
        skills: analysis.skills.join(','),
        description: analysis.description,
      });

  return { ...analysis, type, unwanted };
};
