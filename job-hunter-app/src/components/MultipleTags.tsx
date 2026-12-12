import { Tag } from 'antd';
import { memo } from 'react';
import { getBenefitRating, getSkillRating, getTagColor } from '../utils/utils';

interface MultipleTagsProps {
  field?: string;
}

interface TagValue {
  value: string;
  color: string;
  skillRating?: number;
  benefitRating?: number;
}

const MultipleTags = ({ field }: MultipleTagsProps) => {
  if (!field || field === '') return null;
  const values: TagValue[] = field
    .split(',')
    .map((value) => {
      const skillRating = getSkillRating(value);
      const benefitRating = getBenefitRating(value);
      const color = getTagColor(value, skillRating, benefitRating);

      return { value, color, skillRating, benefitRating };
    })
    ?.sort((a, b) =>
      a.skillRating !== undefined && b.skillRating !== undefined
        ? a.skillRating - b.skillRating
        : a.value.localeCompare(b.value),
    );

  return (
    <>
      {values?.map((cur) => (
        <Tag color={cur.color} style={{ margin: 2 }} key={cur?.value}>
          {cur?.value}
        </Tag>
      ))}
    </>
  );
};

export const SKILL_RATING = {
  ACCESSIBILITY: 3,
  AG_GRID: 4,
  AGILE: 4,
  AI_AGENTS: 3,
  ANGULAR: -5,
  ANTD: 5,
  AJAX: -4,
  API: 4,
  APOLLO: 3,
  ARTIFICIAL_INTELLIGENCE: -3,
  AUTHENTICATION: 3,
  BACHELORS_DEGREE: 5,
  BACKBONE: -5,
  BLAZOR: -5,
  BLOCKCHAIN: -5,
  BLUEPRINTJS: 5,
  BOOTSTRAP: 4,
  C: -5,
  CERTIFICATIONS: -5,
  CHARTS: 3,
  COBOL: -5,
  CODE_MAINTAINABILITY: 5,
  CODE_REVIEW: 4,
  CODE_VERSIONING: 5,
  COLLABORATIVE_TOOLS: 5,
  CPLUSPLUS: -5,
  CLEAN_CODE: 5,
  CSS: 5,
  CYBER_SECURITY: -5,
  CSHARP: -5,
  DART: -5,
  DATA: 5,
  DB: 3,
  DELPHI: -5,
  DESIGN: 2,
  DESIGN_SYSTEM: 4,
  DEV_OPS: 3,
  DJANGO: -3,
  DOT_NET: -5,
  DRUPAL: -5,
  ECOMMERCE: 4,
  ELASTIC_SEARCH: -4,
  ELECTRON: -5,
  ELIXIR: -5,
  EMBER: -5,
  ENGLISH: 4,
  FEATURE_FLAG: 3,
  FLASK: -5,
  FLUTTER: -5,
  FRONTEND_BUILD_TOOLS: 4,
  FULL_STACK: 4,
  GAME_ENGINE: -5,
  GATSBY: -5,
  GOOD_PRACTICES: 5,
  GOLANG: -5,
  GRAPHQL: 3,
  HTML: 5,
  INTEGRATIONS: 4,
  INTERNATIONALIZATION: 5,
  IONIC: -5,
  JAVA: -5,
  JAVASCRIPT: 5,
  JQUERY: -5,
  KOTLIN: -5,
  LIGHTHOUSE: 4,
  LINUX: 4,
  LOW_CODE: -5,
  LEAN: -4,
  MACHINE_LEARNING: -5,
  MAGENTO: -5,
  MARKETING: -5,
  MATERIAL_UI: 5,
  MENSAGERIA: -1,
  MICRO_FRONTENDS: 2,
  MICRO_SERVICES: -3,
  MOBILE_DEVELOPMENT: -5,
  NEST: 3,
  NEXT: 5,
  NETWORK: -4,
  NUXT: 4,
  NODE: 5,
  OBJECTIVE_C: -5,
  ORM: 4,
  PACKAGE_MANAGER: 4,
  PAYMENT_INTEGRATIONS: -5,
  PENTEST: -5,
  PERFORMANCE_OPTIMIZATION: 5,
  PERL: -5,
  PHONEGAP: -5,
  PHP: -5,
  PIXEL_PERFECT: 4,
  POSTMAN: 3,
  POWER_BI: -5,
  PRISMA: 3,
  PRODUCT_MANAGER: -5,
  PROGRAMMING_LOGIC: 5,
  PROTOTYPING: 4,
  PYTHON: -4,
  PWA: 4,
  RAZOR: -5,
  REACT: 5,
  REACT_HOOKS: 5,
  REACT_ROUTER: 5,
  REASONML: -5,
  RESPONSIVE_DESIGN: 5,
  RUBY: -5,
  RUST: -5,
  SALESFORCE: -5,
  SAP: -5,
  SASS: 3,
  SAS: -5,
  SCALA: -5,
  SCRIPT: 3,
  SITE_RENDERING: 4,
  SPA: 5,
  SPANISH: -4,
  STATE_MANAGEMENT: 5,
  STORYBOOK: 3,
  STRAPI: -5,
  STYLED_COMPONENTS: 5,
  SVELTE: -5,
  SWAGGER: 4,
  SWIFT: -5,
  TAILWIND: 4,
  TANSTAK: 4,
  TECH_LEAD: 3,
  TELECOMMUNICATIONS: -5,
  TEST: 5,
  TOMCAT: -5,
  TOTVS: -5,
  TYPESCRIPT: 5,
  UI: 5,
  UTILITY_LIBRARY: 5,
  UX: 5,
  VANILLA: -3,
  VITE: 5,
  VTEX: -5,
  VUE: -5,
  WEB_HOOKS: 3,
  WEBRTC: -2,
  WINDOWS_FORMS: -5,
  WORDPRESS: -5,
};

export const BENEFITS_RATING = {
  ANUAL_BONUS: 1,
  BIRTHDAY_DAYOFF: 1,
  COURSE_HELP: 1,
  CHRISTMAS_BASKET: 1,
  FLEXIBLE_HOURS: 2,
  FOURTEENTH_SALARY: 1,
  GYMPASS: 2,
  HEALTH_OR_DENTAL_PLAN: 2,
  HOME_OFFICE_VOUCHER: 2,
  LIFE_INSURANCE: 1,
  MATERNITY_LEAVE: 1,
  MEAL_VOUCHER: 1,
  NOTEBOOK: 1,
  PAID_VACATIONS: 1,
  PET_HELP: 1,
  PHARMACY_AGREEMENT: 1,
  PLR: 1,
  PRIVATE_PENSION: 1,
  PRODUCTIVITY_BONUS: 1,
  PSYCHOLOGICAL_HELP: 1,
  REFERRAL_BONUS: 1,
  STOCK_OPTIONS: 1,
  THIRTEENTH_SALARY: 1,
  TRANSPORTATION_VOUCHER: 1,
  USD_SALARY: 1,
};

export default memo(MultipleTags);
