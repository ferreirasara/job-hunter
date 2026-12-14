import { decode } from 'html-entities';
import { flatten, uniq } from 'lodash';
import { HTTPRequest } from 'puppeteer';
import {
  JobInput,
  JobSkill,
  UnwantedJobResponse,
  UnwantedReason,
} from '../@types/types';
import {
  BENEFITS_REGEX,
  EXPERIENCE_REGEX,
  HIRING_REGIMES_REGEX,
  SENIORITY_REGEX,
  SKILLS_REGEX,
  TYPES_REGEX,
} from '../analyzer/regex';
import { JobOpportunity } from '../entity/JobOpportunity';

export const interceptRequest = ({
  request,
  abortScript = true,
  abortStyle = true,
}: {
  request: HTTPRequest;
  abortScript?: boolean;
  abortStyle?: boolean;
}) => {
  const resourcesToSkip = ['image', 'font'];
  if (abortScript) resourcesToSkip.push('script');
  if (abortStyle) resourcesToSkip.push('stylesheet');
  if (resourcesToSkip.includes(request.resourceType())) {
    request.abort();
  } else {
    request.continue();
  }
};

export const stringContainsAny = (
  inputString: string,
  filterArray: RegExp[],
) => {
  for (let i = 0; i < filterArray.length; i++) {
    const regex = filterArray[i];
    if (regex?.test(inputString)) {
      return true;
    }
  }
  return false;
};

export const convertStrToArray = (str: string): string[] => {
  return uniq(str?.split(',')?.map((cur) => cur?.trim()));
};

export function orderObjectsByField<T extends object>(
  objs: T[],
  field: keyof T,
  ascending?: boolean,
): T[] {
  return objs.sort((a, b) => {
    let comparison = 0;
    if (a[field] > b[field]) {
      comparison = ascending ? 1 : -1;
    } else if (a[field] < b[field]) {
      comparison = ascending ? -1 : 1;
    }
    return comparison;
  });
}

// an unset or empty SECRET_TOKEN must never authorize a request
export const isValidToken = (token?: string): boolean =>
  !!process.env.SECRET_TOKEN && token === process.env.SECRET_TOKEN;

export const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const removeAccent = (str: string) => {
  const accentMap: { [key: string]: string } = {
    ẚ: 'a',
    Á: 'a',
    á: 'a',
    À: 'a',
    à: 'a',
    Ă: 'a',
    ă: 'a',
    Ắ: 'a',
    ắ: 'a',
    Ằ: 'a',
    ằ: 'a',
    Ẵ: 'a',
    ẵ: 'a',
    Ẳ: 'a',
    ẳ: 'a',
    Â: 'a',
    â: 'a',
    Ấ: 'a',
    ấ: 'a',
    Ầ: 'a',
    ầ: 'a',
    Ẫ: 'a',
    ẫ: 'a',
    Ẩ: 'a',
    ẩ: 'a',
    Ǎ: 'a',
    ǎ: 'a',
    Å: 'a',
    å: 'a',
    Ǻ: 'a',
    ǻ: 'a',
    Ä: 'a',
    ä: 'a',
    Ǟ: 'a',
    ǟ: 'a',
    Ã: 'a',
    ã: 'a',
    Ȧ: 'a',
    ȧ: 'a',
    Ǡ: 'a',
    ǡ: 'a',
    Ą: 'a',
    ą: 'a',
    Ā: 'a',
    ā: 'a',
    Ả: 'a',
    ả: 'a',
    Ȁ: 'a',
    ȁ: 'a',
    Ȃ: 'a',
    ȃ: 'a',
    Ạ: 'a',
    ạ: 'a',
    Ặ: 'a',
    ặ: 'a',
    Ậ: 'a',
    ậ: 'a',
    Ḁ: 'a',
    ḁ: 'a',
    Ⱥ: 'a',
    ⱥ: 'a',
    Ǽ: 'a',
    ǽ: 'a',
    Ǣ: 'a',
    ǣ: 'a',
    Ḃ: 'b',
    ḃ: 'b',
    Ḅ: 'b',
    ḅ: 'b',
    Ḇ: 'b',
    ḇ: 'b',
    Ƀ: 'b',
    ƀ: 'b',
    ᵬ: 'b',
    Ɓ: 'b',
    ɓ: 'b',
    Ƃ: 'b',
    ƃ: 'b',
    Ć: 'c',
    ć: 'c',
    Ĉ: 'c',
    ĉ: 'c',
    Č: 'c',
    č: 'c',
    Ċ: 'c',
    ċ: 'c',
    Ç: 'c',
    ç: 'c',
    Ḉ: 'c',
    ḉ: 'c',
    Ȼ: 'c',
    ȼ: 'c',
    Ƈ: 'c',
    ƈ: 'c',
    ɕ: 'c',
    Ď: 'd',
    ď: 'd',
    Ḋ: 'd',
    ḋ: 'd',
    Ḑ: 'd',
    ḑ: 'd',
    Ḍ: 'd',
    ḍ: 'd',
    Ḓ: 'd',
    ḓ: 'd',
    Ḏ: 'd',
    ḏ: 'd',
    Đ: 'd',
    đ: 'd',
    ᵭ: 'd',
    Ɖ: 'd',
    ɖ: 'd',
    Ɗ: 'd',
    ɗ: 'd',
    Ƌ: 'd',
    ƌ: 'd',
    ȡ: 'd',
    ð: 'd',
    É: 'e',
    Ə: 'e',
    Ǝ: 'e',
    ǝ: 'e',
    é: 'e',
    È: 'e',
    è: 'e',
    Ĕ: 'e',
    ĕ: 'e',
    Ê: 'e',
    ê: 'e',
    Ế: 'e',
    ế: 'e',
    Ề: 'e',
    ề: 'e',
    Ễ: 'e',
    ễ: 'e',
    Ể: 'e',
    ể: 'e',
    Ě: 'e',
    ě: 'e',
    Ë: 'e',
    ë: 'e',
    Ẽ: 'e',
    ẽ: 'e',
    Ė: 'e',
    ė: 'e',
    Ȩ: 'e',
    ȩ: 'e',
    Ḝ: 'e',
    ḝ: 'e',
    Ę: 'e',
    ę: 'e',
    Ē: 'e',
    ē: 'e',
    Ḗ: 'e',
    ḗ: 'e',
    Ḕ: 'e',
    ḕ: 'e',
    Ẻ: 'e',
    ẻ: 'e',
    Ȅ: 'e',
    ȅ: 'e',
    Ȇ: 'e',
    ȇ: 'e',
    Ẹ: 'e',
    ẹ: 'e',
    Ệ: 'e',
    ệ: 'e',
    Ḙ: 'e',
    ḙ: 'e',
    Ḛ: 'e',
    ḛ: 'e',
    Ɇ: 'e',
    ɇ: 'e',
    ɚ: 'e',
    ɝ: 'e',
    Ḟ: 'f',
    ḟ: 'f',
    ᵮ: 'f',
    Ƒ: 'f',
    ƒ: 'f',
    Ǵ: 'g',
    ǵ: 'g',
    Ğ: 'g',
    ğ: 'g',
    Ĝ: 'g',
    ĝ: 'g',
    Ǧ: 'g',
    ǧ: 'g',
    Ġ: 'g',
    ġ: 'g',
    Ģ: 'g',
    ģ: 'g',
    Ḡ: 'g',
    ḡ: 'g',
    Ǥ: 'g',
    ǥ: 'g',
    Ɠ: 'g',
    ɠ: 'g',
    Ĥ: 'h',
    ĥ: 'h',
    Ȟ: 'h',
    ȟ: 'h',
    Ḧ: 'h',
    ḧ: 'h',
    Ḣ: 'h',
    ḣ: 'h',
    Ḩ: 'h',
    ḩ: 'h',
    Ḥ: 'h',
    ḥ: 'h',
    Ḫ: 'h',
    ḫ: 'h',
    ẖ: 'h',
    Ħ: 'h',
    ħ: 'h',
    Ⱨ: 'h',
    ⱨ: 'h',
    Í: 'i',
    í: 'i',
    Ì: 'i',
    ì: 'i',
    Ĭ: 'i',
    ĭ: 'i',
    Î: 'i',
    î: 'i',
    Ǐ: 'i',
    ǐ: 'i',
    Ï: 'i',
    ï: 'i',
    Ḯ: 'i',
    ḯ: 'i',
    Ĩ: 'i',
    ĩ: 'i',
    İ: 'i',
    Į: 'i',
    į: 'i',
    Ī: 'i',
    ī: 'i',
    Ỉ: 'i',
    ỉ: 'i',
    Ȉ: 'i',
    ȉ: 'i',
    Ȋ: 'i',
    ȋ: 'i',
    Ị: 'i',
    ị: 'i',
    Ḭ: 'i',
    ḭ: 'i',
    ı: 'i',
    Ɨ: 'i',
    ɨ: 'i',
    Ĵ: 'j',
    ĵ: 'j',
    ǰ: 'j',
    ȷ: 'j',
    Ɉ: 'j',
    ɉ: 'j',
    ʝ: 'j',
    ɟ: 'j',
    ʄ: 'j',
    Ḱ: 'k',
    ḱ: 'k',
    Ǩ: 'k',
    ǩ: 'k',
    Ķ: 'k',
    ķ: 'k',
    Ḳ: 'k',
    ḳ: 'k',
    Ḵ: 'k',
    ḵ: 'k',
    Ƙ: 'k',
    ƙ: 'k',
    Ⱪ: 'k',
    ⱪ: 'k',
    Ĺ: 'l',
    ĺ: 'l',
    Ľ: 'l',
    ľ: 'l',
    Ļ: 'l',
    ļ: 'l',
    Ḷ: 'l',
    ḷ: 'l',
    Ḹ: 'l',
    ḹ: 'l',
    Ḽ: 'l',
    ḽ: 'l',
    Ḻ: 'l',
    ḻ: 'l',
    Ł: 'l',
    ł: 'l',
    Ŀ: 'l',
    ŀ: 'l',
    Ƚ: 'l',
    ƚ: 'l',
    Ⱡ: 'l',
    ⱡ: 'l',
    Ɫ: 'l',
    ɫ: 'l',
    ɬ: 'l',
    ɭ: 'l',
    ȴ: 'l',
    Ḿ: 'm',
    ḿ: 'm',
    Ṁ: 'm',
    ṁ: 'm',
    Ṃ: 'm',
    ṃ: 'm',
    ɱ: 'm',
    Ń: 'n',
    ń: 'n',
    Ǹ: 'n',
    ǹ: 'n',
    Ň: 'n',
    ň: 'n',
    Ñ: 'n',
    ñ: 'n',
    Ṅ: 'n',
    ṅ: 'n',
    Ņ: 'n',
    ņ: 'n',
    Ṇ: 'n',
    ṇ: 'n',
    Ṋ: 'n',
    ṋ: 'n',
    Ṉ: 'n',
    ṉ: 'n',
    Ɲ: 'n',
    ɲ: 'n',
    Ƞ: 'n',
    ƞ: 'n',
    ɳ: 'n',
    ȵ: 'n',
    Ó: 'o',
    ó: 'o',
    Ò: 'o',
    ò: 'o',
    Ŏ: 'o',
    ŏ: 'o',
    Ô: 'o',
    ô: 'o',
    Ố: 'o',
    ố: 'o',
    Ồ: 'o',
    ồ: 'o',
    Ỗ: 'o',
    ỗ: 'o',
    Ổ: 'o',
    ổ: 'o',
    Ǒ: 'o',
    ǒ: 'o',
    Ö: 'o',
    ö: 'o',
    Ȫ: 'o',
    ȫ: 'o',
    Ő: 'o',
    ő: 'o',
    Õ: 'o',
    õ: 'o',
    Ṍ: 'o',
    ṍ: 'o',
    Ṏ: 'o',
    ṏ: 'o',
    Ȭ: 'o',
    ȭ: 'o',
    Ȯ: 'o',
    ȯ: 'o',
    Ȱ: 'o',
    ȱ: 'o',
    Ø: 'o',
    ø: 'o',
    Ǿ: 'o',
    ǿ: 'o',
    Ǫ: 'o',
    ǫ: 'o',
    Ǭ: 'o',
    ǭ: 'o',
    Ō: 'o',
    ō: 'o',
    Ṓ: 'o',
    ṓ: 'o',
    Ṑ: 'o',
    ṑ: 'o',
    Ỏ: 'o',
    ỏ: 'o',
    Ȍ: 'o',
    ȍ: 'o',
    Ȏ: 'o',
    ȏ: 'o',
    Ơ: 'o',
    ơ: 'o',
    Ớ: 'o',
    ớ: 'o',
    Ờ: 'o',
    ờ: 'o',
    Ỡ: 'o',
    ỡ: 'o',
    Ở: 'o',
    ở: 'o',
    Ợ: 'o',
    ợ: 'o',
    Ọ: 'o',
    ọ: 'o',
    Ộ: 'o',
    ộ: 'o',
    Ɵ: 'o',
    ɵ: 'o',
    Ṕ: 'p',
    ṕ: 'p',
    Ṗ: 'p',
    ṗ: 'p',
    Ᵽ: 'p',
    Ƥ: 'p',
    ƥ: 'p',
    ʠ: 'q',
    Ɋ: 'q',
    ɋ: 'q',
    Ŕ: 'r',
    ŕ: 'r',
    Ř: 'r',
    ř: 'r',
    Ṙ: 'r',
    ṙ: 'r',
    Ŗ: 'r',
    ŗ: 'r',
    Ȑ: 'r',
    ȑ: 'r',
    Ȓ: 'r',
    ȓ: 'r',
    Ṛ: 'r',
    ṛ: 'r',
    Ṝ: 'r',
    ṝ: 'r',
    Ṟ: 'r',
    ṟ: 'r',
    Ɍ: 'r',
    ɍ: 'r',
    ᵲ: 'r',
    ɼ: 'r',
    Ɽ: 'r',
    ɽ: 'r',
    ɾ: 'r',
    ᵳ: 'r',
    ß: 's',
    Ś: 's',
    ś: 's',
    Ṥ: 's',
    ṥ: 's',
    Ŝ: 's',
    ŝ: 's',
    Š: 's',
    š: 's',
    Ṧ: 's',
    ṧ: 's',
    Ṡ: 's',
    ṡ: 's',
    ẛ: 's',
    Ş: 's',
    ş: 's',
    Ṣ: 's',
    ṣ: 's',
    Ṩ: 's',
    ṩ: 's',
    Ș: 's',
    ș: 's',
    ʂ: 's',
    Þ: 't',
    þ: 't',
    Ť: 't',
    ť: 't',
    ẗ: 't',
    Ṫ: 't',
    ṫ: 't',
    Ţ: 't',
    ţ: 't',
    Ṭ: 't',
    ṭ: 't',
    Ț: 't',
    ț: 't',
    Ṱ: 't',
    ṱ: 't',
    Ṯ: 't',
    ṯ: 't',
    Ŧ: 't',
    ŧ: 't',
    Ⱦ: 't',
    ⱦ: 't',
    ᵵ: 't',
    ƫ: 't',
    Ƭ: 't',
    ƭ: 't',
    Ʈ: 't',
    ʈ: 't',
    ȶ: 't',
    Ú: 'u',
    ú: 'u',
    Ù: 'u',
    ù: 'u',
    Ŭ: 'u',
    ŭ: 'u',
    Û: 'u',
    û: 'u',
    Ǔ: 'u',
    ǔ: 'u',
    Ů: 'u',
    ů: 'u',
    Ü: 'u',
    ü: 'u',
    Ǘ: 'u',
    ǘ: 'u',
    Ǜ: 'u',
    ǜ: 'u',
    Ǚ: 'u',
    ǚ: 'u',
    Ǖ: 'u',
    ǖ: 'u',
    Ű: 'u',
    ű: 'u',
    Ũ: 'u',
    ũ: 'u',
    Ṹ: 'u',
    ṹ: 'u',
    Ų: 'u',
    ų: 'u',
    Ū: 'u',
    ū: 'u',
    Ṻ: 'u',
    ṻ: 'u',
    Ủ: 'u',
    ủ: 'u',
    Ȕ: 'u',
    ȕ: 'u',
    Ȗ: 'u',
    ȗ: 'u',
    Ư: 'u',
    ư: 'u',
    Ứ: 'u',
    ứ: 'u',
    Ừ: 'u',
    ừ: 'u',
    Ữ: 'u',
    ữ: 'u',
    Ử: 'u',
    ử: 'u',
    Ự: 'u',
    ự: 'u',
    Ụ: 'u',
    ụ: 'u',
    Ṳ: 'u',
    ṳ: 'u',
    Ṷ: 'u',
    ṷ: 'u',
    Ṵ: 'u',
    ṵ: 'u',
    Ʉ: 'u',
    ʉ: 'u',
    Ṽ: 'v',
    ṽ: 'v',
    Ṿ: 'v',
    ṿ: 'v',
    Ʋ: 'v',
    ʋ: 'v',
    Ẃ: 'w',
    ẃ: 'w',
    Ẁ: 'w',
    ẁ: 'w',
    Ŵ: 'w',
    ŵ: 'w',
    ẘ: 'w',
    Ẅ: 'w',
    ẅ: 'w',
    Ẇ: 'w',
    ẇ: 'w',
    Ẉ: 'w',
    ẉ: 'w',
    Ẍ: 'x',
    ẍ: 'x',
    Ẋ: 'x',
    ẋ: 'x',
    Ý: 'y',
    ý: 'y',
    Ỳ: 'y',
    ỳ: 'y',
    Ŷ: 'y',
    ŷ: 'y',
    ẙ: 'y',
    Ÿ: 'y',
    ÿ: 'y',
    Ỹ: 'y',
    ỹ: 'y',
    Ẏ: 'y',
    ẏ: 'y',
    Ȳ: 'y',
    ȳ: 'y',
    Ỷ: 'y',
    ỷ: 'y',
    Ỵ: 'y',
    ỵ: 'y',
    ʏ: 'y',
    Ɏ: 'y',
    ɏ: 'y',
    Ƴ: 'y',
    ƴ: 'y',
    Ź: 'z',
    ź: 'z',
    Ẑ: 'z',
    ẑ: 'z',
    Ž: 'z',
    ž: 'z',
    Ż: 'z',
    ż: 'z',
    Ẓ: 'z',
    ẓ: 'z',
    Ẕ: 'z',
    ẕ: 'z',
    Ƶ: 'z',
    ƶ: 'z',
    Ȥ: 'z',
    ȥ: 'z',
    ʐ: 'z',
    ʑ: 'z',
    Ⱬ: 'z',
    ⱬ: 'z',
    Ǯ: 'z',
    ǯ: 'z',
    ƺ: 'z',

    // Roman fullwidth ascii equivalents: 0xff00 to 0xff5e
    '２': '2',
    '６': '6',
    Ｂ: 'B',
    Ｆ: 'F',
    Ｊ: 'J',
    Ｎ: 'N',
    Ｒ: 'R',
    Ｖ: 'V',
    Ｚ: 'Z',
    ｂ: 'b',
    ｆ: 'f',
    ｊ: 'j',
    ｎ: 'n',
    ｒ: 'r',
    ｖ: 'v',
    ｚ: 'z',
    '１': '1',
    '５': '5',
    '９': '9',
    Ａ: 'A',
    Ｅ: 'E',
    Ｉ: 'I',
    Ｍ: 'M',
    Ｑ: 'Q',
    Ｕ: 'U',
    Ｙ: 'Y',
    ａ: 'a',
    ｅ: 'e',
    ｉ: 'i',
    ｍ: 'm',
    ｑ: 'q',
    ｕ: 'u',
    ｙ: 'y',
    '０': '0',
    '４': '4',
    '８': '8',
    Ｄ: 'D',
    Ｈ: 'H',
    Ｌ: 'L',
    Ｐ: 'P',
    Ｔ: 'T',
    Ｘ: 'X',
    ｄ: 'd',
    ｈ: 'h',
    ｌ: 'l',
    ｐ: 'p',
    ｔ: 't',
    ｘ: 'x',
    '３': '3',
    '７': '7',
    Ｃ: 'C',
    Ｇ: 'G',
    Ｋ: 'K',
    Ｏ: 'O',
    Ｓ: 'S',
    Ｗ: 'W',
    ｃ: 'c',
    ｇ: 'g',
    ｋ: 'k',
    ｏ: 'o',
    ｓ: 's',
    ｗ: 'w',
  };

  // composes first, so decomposed accents ("a" followed by "~") are found in the map
  const composed = str.normalize('NFC');
  let finalStr = '';
  for (let i = 0; i < composed.length; i++)
    finalStr += accentMap[composed.charAt(i)] || composed.charAt(i);
  // drops the marks that have no composed form
  return finalStr.replace(/[\u0300-\u036f]/g, '');
};

export const addMarkdown = (str: string, toMark: RegExp[]) => {
  let newString = str;
  for (let i = 0; i < toMark?.length; i++) {
    try {
      const regex = toMark[i];
      const res = str?.match(regex);
      if (res) {
        const strFound = res?.[0];
        const regexGlobal = new RegExp(regex, 'g');
        newString = newString?.replace(regexGlobal, `\`${strFound}\``);
      }
    } catch {
      continue;
    }
  }
  return newString;
};

export const sendMessageToTelegram = async (messageToSend: string) => {
  if (!process.env.TELEGRAM_BOT_TOKEN) return;

  await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage?chat_id=364508175&parse_mode=Markdown&text=${encodeURIComponent(messageToSend)}`,
  );
};

export const normalizeDescription = (description: string) => {
  if (!description) return '';

  return removeAccent(removeHtmlTags(description.toLowerCase()))
    ?.replace(/`/g, '')
    ?.replace(/\xA0/g, ' ')
    ?.replace(//g, '-')
    ?.replace(/[^\S\r\n]+/g, ' ')
    ?.replace(/\.\s+/g, '.\n')
    ?.replace(/;\s*/g, ';\n')
    ?.replace(/•/g, '\n-')
    ?.replace(/\n+/g, '\n')
    ?.trim();
};

export const getNumberFromString = (str: string): number | undefined => {
  const numberStrMap: { [key: string]: number } = {
    um: 1,
    one: 1,
    dois: 2,
    two: 2,
    três: 3,
    tres: 3,
    three: 3,
    quatro: 4,
    four: 4,
    cinco: 5,
    five: 5,
    seis: 6,
    six: 6,
    sete: 7,
    seven: 7,
    oito: 8,
    eight: 8,
    nove: 9,
    nine: 9,
    dez: 10,
    ten: 10,
  };

  const words = str?.split(/\s/);
  for (const word of words)
    if (numberStrMap?.[word]) return numberStrMap?.[word];

  return undefined;
};

// the rules always write the flag together with its reason, so a mismatch means someone toggled it by hand
export const isUnwantedSetByHand = (job: {
  unwanted?: boolean;
  unwantedReason?: UnwantedReason | null;
}): boolean =>
  job.unwantedReason === UnwantedReason.MANUAL ||
  !!job.unwanted !== !!job.unwantedReason;

export const isUnwantedJob = (job: JobInput): UnwantedJobResponse => {
  if (job.applied || job.discarded) return { unwanted: false };

  const unwantedTitleRegex = [
    /(banco|hub) de (talentos|oportunidades)/,
    /talent pool/,
    /manager|director|gerente|\bcto\b/,
    /junior|staff|estagi(o|ario)|\bjr\b|\bintern(s|ship)?\b/,
    /design(er)?/,
    /hibrido|presencial/,
    /(product|technical|engineering|tech) (lead|owner)/,
    /\bqa\b/,
  ];
  const unwantedCompanyKeywords = [
    'bairesdev',
    'jobgether',
    'buscar vagas consultoria',
  ];
  const unwantedDescriptionKeywords = [
    'telemarketing',
    'us-based',
    'us based',
    'vaga hibrida',
  ];
  const unwantedSkillsInTitleKeywords = [
    SKILLS_REGEX.ANGULAR,
    SKILLS_REGEX.VUE,
    SKILLS_REGEX.PYTHON,
    SKILLS_REGEX.PHP,
    SKILLS_REGEX.DOT_NET,
    SKILLS_REGEX.MOBILE_DEVELOPMENT,
    SKILLS_REGEX.JAVA,
    SKILLS_REGEX.VTEX,
    SKILLS_REGEX.FLUTTER,
  ];

  const title = removeAccent(job?.title?.toLowerCase());
  const company = removeAccent(job?.company?.toLowerCase());
  const description = removeAccent(job?.description?.toLowerCase());

  const isUnwantedByTitle: UnwantedJobResponse = {
    unwanted: stringContainsAny(title, unwantedTitleRegex),
    reason: UnwantedReason.UNWANTED_TITLE_KEYWORD,
  };
  if (isUnwantedByTitle.unwanted) return isUnwantedByTitle;

  const isUnwantedByCompany: UnwantedJobResponse = {
    unwanted: unwantedCompanyKeywords?.some((cur) => company?.includes(cur)),
    reason: UnwantedReason.UNWANTED_COMPANY_KEYWORD,
  };
  if (isUnwantedByCompany.unwanted) return isUnwantedByCompany;

  const isUnwantedByDescription: UnwantedJobResponse = {
    unwanted: unwantedDescriptionKeywords?.some((cur) =>
      description?.includes(cur),
    ),
    reason: UnwantedReason.UNWANTED_DESCRIPTION_KEYWORD,
  };
  if (isUnwantedByDescription.unwanted) return isUnwantedByDescription;

  const isUnwantedBySkillsInTitle: UnwantedJobResponse = {
    unwanted: unwantedSkillsInTitleKeywords?.some((cur) =>
      stringContainsAny(title, cur),
    ),
    reason: UnwantedReason.UNWANTED_TITLE_KEYWORD,
  };
  if (isUnwantedBySkillsInTitle.unwanted) return isUnwantedBySkillsInTitle;

  const isUnwantedByMissingReactSkill: UnwantedJobResponse = {
    unwanted: !job?.skills?.includes(JobSkill.REACT),
    reason: UnwantedReason.MISSING_REACT_SKILL,
  };
  if (isUnwantedByMissingReactSkill.unwanted)
    return isUnwantedByMissingReactSkill;

  return { unwanted: false };
};

export const getJobRegex = (job: JobOpportunity): string[] => {
  const skills = job?.skills?.split(',') as Array<keyof typeof SKILLS_REGEX>;
  const benefits = job?.benefits?.split(',') as Array<
    keyof typeof BENEFITS_REGEX
  >;

  const skillsRegex = skills?.map((cur) => SKILLS_REGEX[cur]);
  const benefitsRegex = benefits?.map((cur) => BENEFITS_REGEX[cur]);
  const hiringRegimeRegex =
    HIRING_REGIMES_REGEX[
      job?.hiringRegime as keyof typeof HIRING_REGIMES_REGEX
    ];
  const seniorityRegex =
    SENIORITY_REGEX[job?.seniority as keyof typeof SENIORITY_REGEX];
  const typeRegex = TYPES_REGEX[job?.type as keyof typeof TYPES_REGEX];

  const allRegex: RegExp[] = flatten([
    ...skillsRegex,
    ...benefitsRegex,
    ...hiringRegimeRegex,
    ...seniorityRegex,
    ...typeRegex,
    ...(job?.yearsOfExperience ? EXPERIENCE_REGEX : []),
  ]);
  return allRegex?.map((cur) => String(cur));
};

export const formatDateHour = (date: string): string => {
  const dateObj = new Date(date);
  return dateObj?.toLocaleString('pt-br', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// removing these without a line break would glue the surrounding words together
const BLOCK_TAGS_REGEX =
  /<\/?(address|article|aside|blockquote|br|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi;

export const removeHtmlTags = (html: string): string => {
  return html.replace(BLOCK_TAGS_REGEX, '\n').replace(/<[^>]*>/g, '');
};

export const htmlToText = (html: string): string =>
  decode(removeHtmlTags(html || ''));

export const fetchJson = async <T>(
  url: string,
  init?: RequestInit,
): Promise<T> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(30000),
    ...init,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
};

export const mapWithConcurrency = async <T, R>(
  items: T[],
  concurrency: number,
  callback: (item: T) => Promise<R>,
): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await callback(items[index]);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
};

export const formSolidesUrl = (id: number | string, title: string) => {
  return `https://vagas.solides.com.br/vaga/${id}/${encodeURIComponent(title.toLowerCase()).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s+/g, '-')}`;
};

export const capitalize = (str: string): string => {
  return str
    .replace(/-/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
