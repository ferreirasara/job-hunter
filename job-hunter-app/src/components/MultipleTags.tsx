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

export default memo(MultipleTags);
