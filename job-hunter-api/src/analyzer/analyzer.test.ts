import { describe, it, expect } from '@jest/globals';
import {
  analyzeDescription,
  getRatingsBasedOnSkillsAndBenefits,
} from './analyzer';
import {
  BENEFITS_REGEX,
  HIRING_REGIMES_REGEX,
  SENIORITY_REGEX,
  SKILLS_REGEX,
  TYPES_REGEX,
} from './regex';
import { JobSeniority, JobSkill, JobType } from 'job-hunter-shared';

describe('test getRatingsBasedOnSkillsAndBenefits function', () => {
  it('should ignore skills without a rating instead of zeroing the total', () => {
    const known = getRatingsBasedOnSkillsAndBenefits({
      skills: ['REACT'],
      benefits: ['PLR'],
    });
    const withUnknown = getRatingsBasedOnSkillsAndBenefits({
      skills: ['REACT', 'SPRING'],
      benefits: ['PLR', 'OTHER'],
    });
    expect(known.skillsRating).toBeGreaterThan(0);
    expect(withUnknown).toEqual(known);
  });
});

describe('test analyzeDescription function', () => {
  it('should read uppercase titles', () => {
    expect(
      analyzeDescription({
        title: 'Desenvolvedor SR',
        description: 'time com devs pleno',
      }).seniority,
    ).toBe(JobSeniority.SENIOR);
    expect(
      analyzeDescription({ title: 'Desenvolvedor HÍBRIDO', description: '' })
        .type,
    ).toBe(JobType.HYBRID);
  });

  it('should find accented and vite terms', () => {
    expect(
      analyzeDescription({ title: 'dev', description: 'Certificações AWS' })
        .skills,
    ).toContain(JobSkill.CERTIFICATIONS);
    expect(
      analyzeDescription({ title: 'dev', description: 'usamos Vite' }).skills,
    ).toContain(JobSkill.FRONTEND_BUILD_TOOLS);
    expect(
      analyzeDescription({
        title: 'dev',
        description: 'curso de aperfeiçoamento profissional',
      }).benefits,
    ).toContain('COURSE_HELP');
  });

  it('should only use case insensitive regexes, as titles are not lowercased', () => {
    const maps = [
      SKILLS_REGEX,
      BENEFITS_REGEX,
      HIRING_REGIMES_REGEX,
      TYPES_REGEX,
      SENIORITY_REGEX,
    ];
    const caseSensitive = maps
      .flatMap((map) => Object.values(map).flat())
      .filter((regex) => !regex.ignoreCase);
    expect(caseSensitive).toEqual([]);
  });
});
