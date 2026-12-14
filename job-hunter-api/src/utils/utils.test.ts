import { afterEach, describe, it, expect } from '@jest/globals';
import {
  addMarkdown,
  convertStrToArray,
  getNumberFromString,
  htmlToText,
  isUnwantedJob,
  isValidToken,
  mapWithConcurrency,
  normalizeDescription,
  orderObjectsByField,
  removeAccent,
  sleep,
  stringContainsAny,
} from './utils';
import { DEV_TITLE_REGEX } from '../constants/keywords';
import { UnwantedReason } from 'job-hunter-shared';
import { JobInput } from '../@types/types';

const BASE_JOB: JobInput = {
  title: 'developer',
  company: 'some company',
  description: 'some description',
  skills: 'REACT',
} as JobInput;

describe('test isUnwantedJob function', () => {
  it('should return true for unwanted job based on title', () => {
    const result1 = isUnwantedJob({ ...BASE_JOB, title: 'junior developer' });
    expect(result1.unwanted).toBe(true);
    expect(result1.reason).toBe(UnwantedReason.UNWANTED_TITLE_KEYWORD);

    const result2 = isUnwantedJob({ ...BASE_JOB, title: 'python developer' });
    expect(result2.unwanted).toBe(true);
    expect(result2.reason).toBe(UnwantedReason.UNWANTED_TITLE_KEYWORD);

    const result3 = isUnwantedJob({
      ...BASE_JOB,
      title: 'angular and vue developer',
    });
    expect(result3.unwanted).toBe(true);
    expect(result3.reason).toBe(UnwantedReason.UNWANTED_TITLE_KEYWORD);

    const result4 = isUnwantedJob({ ...BASE_JOB, title: 'banco de talentos' });
    expect(result4.unwanted).toBe(true);
    expect(result4.reason).toBe(UnwantedReason.UNWANTED_TITLE_KEYWORD);
  });

  it('should return true for unwanted job based on company', () => {
    const result1 = isUnwantedJob({ ...BASE_JOB, company: 'bairesdev' });
    expect(result1.unwanted).toBe(true);
    expect(result1.reason).toBe(UnwantedReason.UNWANTED_COMPANY_KEYWORD);

    const result2 = isUnwantedJob({ ...BASE_JOB, company: 'jobgether' });
    expect(result2.unwanted).toBe(true);
    expect(result2.reason).toBe(UnwantedReason.UNWANTED_COMPANY_KEYWORD);
  });

  it('should return true for unwanted job based on description', () => {
    const result1 = isUnwantedJob({
      ...BASE_JOB,
      description: 'telemarketing',
    });
    expect(result1.unwanted).toBe(true);
    expect(result1.reason).toBe(UnwantedReason.UNWANTED_DESCRIPTION_KEYWORD);

    const result2 = isUnwantedJob({ ...BASE_JOB, description: 'us-based' });
    expect(result2.unwanted).toBe(true);
    expect(result2.reason).toBe(UnwantedReason.UNWANTED_DESCRIPTION_KEYWORD);

    const result3 = isUnwantedJob({ ...BASE_JOB, description: 'us based' });
    expect(result3.unwanted).toBe(true);
    expect(result3.reason).toBe(UnwantedReason.UNWANTED_DESCRIPTION_KEYWORD);
  });

  it('should return true for unwanted job based on missing required skills', () => {
    const result = isUnwantedJob({ ...BASE_JOB, skills: 'ANGULAR' });
    expect(result.unwanted).toBe(true);
    expect(result.reason).toBe(UnwantedReason.MISSING_REACT_SKILL);
  });

  it('should return false for wanted job', () => {
    const result = isUnwantedJob({ ...BASE_JOB });
    expect(result.unwanted).toBe(false);
    expect(result.reason).toBeUndefined();
  });
});

describe('test stringContainsAny function', () => {
  it('should return true if the string contains any of the specified substrings', () => {
    const str = 'I am a frontend developer';
    const filterArray: RegExp[] = [/frontend/, /backend/];
    const result = stringContainsAny(str, filterArray);
    expect(result).toBe(true);
  });

  it('should return false if the string does not contain any of the specified substrings', () => {
    const str = 'I am a frontend developer';
    const filterArray: RegExp[] = [/python/, /java/];
    const result = stringContainsAny(str, filterArray);
    expect(result).toBe(false);
  });
});

describe('test convertStrToArray function', () => {
  it('should convert a comma-separated string into an array', () => {
    const str = 'angular,react,vue';
    const result = convertStrToArray(str);
    expect(result).toEqual(['angular', 'react', 'vue']);
  });
});

describe('test orderObjectsByField function', () => {
  it('should order objects by the specified field', () => {
    const arr = [
      { name: 'react', cont: 2 },
      { name: 'python', cont: 1 },
      { name: 'typescript', cont: 1 },
    ];
    const result = orderObjectsByField(arr, 'cont');
    expect(result).toEqual([
      { name: 'react', cont: 2 },
      { name: 'python', cont: 1 },
      { name: 'typescript', cont: 1 },
    ]);
  });
});

describe('test sleep function', () => {
  it('should delay execution for the specified amount of time', async () => {
    const start = Date.now();
    await sleep(100);
    const end = Date.now();
    expect(end - start).toBeGreaterThanOrEqual(100);
  });
});

describe('test removeAccent function', () => {
  it('should remove accents from the input string', () => {
    const str = 'áéíóú';
    const result = removeAccent(str);
    expect(result).toBe('aeiou');
  });
});

describe('test addMarkdown function', () => {
  it('should add markdown syntax to the input string', () => {
    const str = 'react developer';
    const result = addMarkdown(str, [/react/]);
    expect(result).toBe('`react` developer');
  });
});

describe('test getNumberFromString function', () => {
  it('should return the correct number based on the input string', () => {
    expect(getNumberFromString('um')).toBe(1);
    expect(getNumberFromString('one')).toBe(1);
    expect(getNumberFromString('dois')).toBe(2);
    expect(getNumberFromString('two')).toBe(2);
    expect(getNumberFromString('três')).toBe(3);
    expect(getNumberFromString('three')).toBe(3);
    expect(getNumberFromString('quatro')).toBe(4);
    expect(getNumberFromString('four')).toBe(4);
    expect(getNumberFromString('cinco')).toBe(5);
    expect(getNumberFromString('five')).toBe(5);
    expect(getNumberFromString('seis')).toBe(6);
    expect(getNumberFromString('six')).toBe(6);
    expect(getNumberFromString('sete')).toBe(7);
    expect(getNumberFromString('seven')).toBe(7);
    expect(getNumberFromString('oito')).toBe(8);
    expect(getNumberFromString('eight')).toBe(8);
    expect(getNumberFromString('nove')).toBe(9);
    expect(getNumberFromString('nine')).toBe(9);
    expect(getNumberFromString('dez')).toBe(10);
    expect(getNumberFromString('ten')).toBe(10);
    expect(getNumberFromString('zero')).toBe(undefined);
  });
});

describe('test isValidToken function', () => {
  const originalToken = process.env.SECRET_TOKEN;
  afterEach(() => {
    if (originalToken === undefined) delete process.env.SECRET_TOKEN;
    else process.env.SECRET_TOKEN = originalToken;
  });

  it('should accept only the configured token', () => {
    process.env.SECRET_TOKEN = 'test-token';
    expect(isValidToken('test-token')).toBe(true);
    expect(isValidToken('other-token')).toBe(false);
    expect(isValidToken(undefined)).toBe(false);
  });

  it('should reject every request when the token is not configured', () => {
    delete process.env.SECRET_TOKEN;
    expect(isValidToken(undefined)).toBe(false);
    process.env.SECRET_TOKEN = '';
    expect(isValidToken('')).toBe(false);
  });
});

describe('test intern rule of isUnwantedJob', () => {
  it('should not flag titles that only contain "intern" inside another word', () => {
    for (const title of [
      'Frontend Developer International',
      'Internal Tools Developer',
      'Developer Internet Banking',
    ])
      expect(isUnwantedJob({ ...BASE_JOB, title }).unwanted).toBe(false);
  });

  it('should flag internships', () => {
    for (const title of [
      'Frontend Intern',
      'Software Internship',
      'Developer Interns',
    ])
      expect(isUnwantedJob({ ...BASE_JOB, title }).unwanted).toBe(true);
  });
});

describe('test normalizeDescription function', () => {
  it('should keep words of different HTML blocks apart', () => {
    expect(
      normalizeDescription('<ul><li>React</li><li>TypeScript</li></ul>'),
    ).toBe('react\ntypescript');
    expect(normalizeDescription('CSS<br/>HTML<p class="a">Node</p>')).toBe(
      'css\nhtml\nnode',
    );
  });

  it('should not split a word around inline tags', () => {
    expect(normalizeDescription('Type<strong>Script</strong>')).toBe(
      'typescript',
    );
  });
});

describe('test removeAccent with decomposed text and plain letters', () => {
  it('should handle decomposed accents', () => {
    expect(removeAccent('remoção são híbrido'.normalize('NFD'))).toBe(
      'remocao sao hibrido',
    );
  });

  it('should not change the case of plain letters', () => {
    expect(removeAccent('SR HIJ NPS TWY')).toBe('SR HIJ NPS TWY');
  });
});

describe('test htmlToText function', () => {
  it('should remove tags and decode entities', () => {
    expect(htmlToText('<p>Benef&iacute;cios</p><p>R&amp;D</p>').trim()).toBe(
      'Benefícios\n\nR&D',
    );
  });

  it('should return an empty string when there is no html', () => {
    expect(htmlToText(undefined as unknown as string)).toBe('');
  });
});

describe('test mapWithConcurrency function', () => {
  it('should keep the order and respect the limit', async () => {
    let running = 0;
    let maxRunning = 0;
    const result = await mapWithConcurrency([30, 10, 20, 1], 2, async (ms) => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await sleep(ms);
      running--;
      return ms * 2;
    });

    expect(result).toEqual([60, 20, 40, 2]);
    expect(maxRunning).toBe(2);
  });
});

describe('test DEV_TITLE_REGEX', () => {
  it.each([
    'Pessoa Desenvolvedora Front-end',
    'Software Engineer',
    'Dev React Pleno',
    'Fullstack NodeJS',
    'PL Desenvolvimento Back-end (Java)',
  ])('should match %s', (title) => {
    expect(DEV_TITLE_REGEX.test(title)).toBe(true);
  });

  it.each([
    'Analista de Pré-Vendas',
    'Desenvolvimento de Negócios',
    'DevOps Engineer',
  ])('should not match %s', (title) => {
    expect(DEV_TITLE_REGEX.test(title)).toBe(false);
  });
});
