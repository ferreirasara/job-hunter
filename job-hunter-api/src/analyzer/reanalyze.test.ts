import { describe, it, expect } from '@jest/globals';
import { reanalyzeJob } from './reanalyze';
import { isUnwantedSetByHand } from '../utils/utils';
import { JobPlatform, JobType, UnwantedReason } from 'job-hunter-shared';
import { JobOpportunity } from '../entity/JobOpportunity';

const BASE_JOB = {
  title: 'developer',
  company: 'some company',
  platform: JobPlatform.LINKEDIN,
  description: 'experiencia com react',
  skills: 'REACT',
  unwanted: false,
} as JobOpportunity;

describe('test reanalyzeJob function', () => {
  it('should decide if the job is unwanted using the recalculated skills', () => {
    expect(reanalyzeJob({ ...BASE_JOB, skills: '' }).unwanted).toEqual({
      unwanted: false,
    });
    expect(
      reanalyzeJob({ ...BASE_JOB, description: 'experiencia com html' })
        .unwanted,
    ).toEqual({ unwanted: true, reason: UnwantedReason.MISSING_REACT_SKILL });
  });

  it('should keep the skills of Programathor jobs, which are not in the description', () => {
    const job = {
      ...BASE_JOB,
      platform: JobPlatform.PROGRAMATHOR,
      description: 'vaga para dev',
      skills: 'REACT,TYPESCRIPT',
    };
    const result = reanalyzeJob(job);
    expect(result.skills).toEqual(['REACT', 'TYPESCRIPT']);
    expect(result.unwanted).toEqual({ unwanted: false });
    expect(
      reanalyzeJob({ ...job, platform: JobPlatform.LINKEDIN }).skills,
    ).toEqual([]);
  });

  it('should keep Gupy jobs remote', () => {
    const job = {
      ...BASE_JOB,
      description: 'react, modelo presencial',
      type: JobType.REMOTE,
    };
    expect(reanalyzeJob({ ...job, platform: JobPlatform.GUPY }).type).toBe(
      JobType.REMOTE,
    );
    expect(reanalyzeJob(job).type).toBe(JobType.FACE_TO_FACE);
  });

  it('should not change a flag set by hand', () => {
    // marked and unmarked with the button of the app
    expect(
      reanalyzeJob({
        ...BASE_JOB,
        unwanted: true,
        unwantedReason: UnwantedReason.MANUAL,
      }).unwanted,
    ).toBeUndefined();
    expect(
      reanalyzeJob({
        ...BASE_JOB,
        title: 'junior',
        unwantedReason: UnwantedReason.MANUAL,
      }).unwanted,
    ).toBeUndefined();
    // toggled before manual choices were recorded
    expect(
      reanalyzeJob({ ...BASE_JOB, unwanted: true }).unwanted,
    ).toBeUndefined();
    expect(
      reanalyzeJob({
        ...BASE_JOB,
        title: 'junior',
        unwantedReason: UnwantedReason.UNWANTED_TITLE_KEYWORD,
      }).unwanted,
    ).toBeUndefined();
  });
});

describe('test isUnwantedSetByHand function', () => {
  it('should not consider flags written by the rules as set by hand', () => {
    expect(isUnwantedSetByHand({ unwanted: false })).toBe(false);
    expect(isUnwantedSetByHand({ unwanted: false, unwantedReason: null })).toBe(
      false,
    );
    expect(
      isUnwantedSetByHand({
        unwanted: true,
        unwantedReason: UnwantedReason.UNWANTED_TITLE_KEYWORD,
      }),
    ).toBe(false);
  });
});
