import { ZoomInOutlined } from '@ant-design/icons';
import { Button, Grid, Table, Typography } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { memo, useMemo } from 'react';
import { formatDateHour, formatYearsOfExperience } from '../utils/utils';
import MultipleTags from './MultipleTags';
import Rating from './Rating';
import WaitingBadge from './WaitingBadge';
import { JobsTableData } from '../@types/types';
import { useFilters } from '../store/filters.store';
import { useGetJobs } from '../hooks/useGetJobs';
import DiscardedButton from './DiscardedButton';

interface JobsTableProps {
  handleSelectJob: (uuid: string) => void;
}

const JobsTable = ({ handleSelectJob }: JobsTableProps) => {
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const { limit, page, setLimit, setPage, showOnlyApplied } = useFilters(
    (state) => state,
  );
  const { data, isLoading, isFetching } = useGetJobs();

  const columns: ColumnsType<JobsTableData> = useMemo(
    () => [
      {
        title: 'Criada em',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (createdAt, record) => {
          return (
            <div>
              {formatDateHour(createdAt)}
              {showOnlyApplied && !record.recused && (
                <WaitingBadge createdAt={createdAt} />
              )}
            </div>
          );
        },
        width: screens?.xl ? 145 : undefined,
        align: 'center',
        showSorterTooltip: false,
        responsive: ['xl', 'xxl'],
      },
      {
        title: 'Plataforma',
        dataIndex: 'platform',
        key: 'platform',
        width: screens?.xl ? 125 : undefined,
        ellipsis: true,
        showSorterTooltip: false,
        align: 'center',
        responsive: ['xl', 'xxl'],
      },
      {
        title: 'Empresa',
        dataIndex: 'company',
        key: 'company',
        width: screens?.xl ? 170 : undefined,
        ellipsis: true,
        showSorterTooltip: false,
        responsive: ['xl', 'xxl'],
      },
      {
        title: 'Título',
        dataIndex: 'title',
        key: 'title',
        width: screens?.xxl ? 400 : undefined,
        ellipsis: true,
        showSorterTooltip: false,
        render: (title, record) =>
          record.url ? (
            <Typography.Link href={record.url} target="_blank">
              {title}
            </Typography.Link>
          ) : (
            <Typography.Text>{title}</Typography.Text>
          ),
      },
      {
        title: 'Tipo',
        dataIndex: 'type',
        key: 'type',
        width: screens?.xxl ? 110 : undefined,
        align: 'center',
        showSorterTooltip: false,
        render: (type: string) => <MultipleTags field={type} />,
        responsive: ['xxl'],
      },
      {
        title: 'Contratação',
        dataIndex: 'hiringRegime',
        key: 'hiringRegime',
        width: screens?.xxl ? 100 : undefined,
        align: 'center',
        showSorterTooltip: false,
        render: (type: string) => <MultipleTags field={type} />,
        responsive: ['xxl'],
      },
      {
        title: 'Senioridade',
        dataIndex: 'seniority',
        key: 'seniority',
        width: screens?.xxl ? 130 : undefined,
        align: 'center',
        showSorterTooltip: false,
        render: (type: string) => <MultipleTags field={type} />,
        responsive: ['xxl'],
      },
      {
        title: 'Experiência',
        dataIndex: 'yearsOfExperience',
        key: 'yearsOfExperience',
        width: screens?.xxl ? 110 : undefined,
        align: 'center',
        showSorterTooltip: false,
        render: (years: number | null) => formatYearsOfExperience(years),
        responsive: ['xxl'],
      },
      {
        title: 'Skills',
        dataIndex: 'skills',
        key: 'skills',
        ellipsis: true,
        render: (skills: string) => <MultipleTags field={skills} />,
        responsive: ['xl', 'xxl'],
      },
      {
        title: 'Rating',
        dataIndex: 'totalRating',
        key: 'totalRating',
        width: screens?.xl ? 75 : undefined,
        align: 'center',
        render: (rating) => (
          <Rating
            rating={rating}
            minRating={data?.minRating}
            maxRating={data?.maxRating}
          />
        ),
        showSorterTooltip: false,
        responsive: ['xl', 'xxl'],
      },
      {
        title: '',
        dataIndex: 'uuid',
        key: 'uuid',
        width: 70,
        align: 'center',
        render: (uuid) => (
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <Button
              size="small"
              onClick={() => handleSelectJob(uuid)}
              icon={<ZoomInOutlined />}
              type="text"
            />
            <DiscardedButton uuid={uuid} onlyIcon />
          </div>
        ),
      },
    ],
    [
      data?.minRating,
      data?.maxRating,
      handleSelectJob,
      screens?.xl,
      screens?.xxl,
      showOnlyApplied,
    ],
  );

  return (
    <Table
      bordered
      loading={isLoading || isFetching}
      columns={columns}
      dataSource={data?.data || []}
      rowKey="uuid"
      size="small"
      onRow={(data) => ({
        onClick: () => handleSelectJob(data.uuid),
      })}
      rowHoverable
      styles={{ body: { row: { cursor: 'pointer' } } }}
      pagination={{
        position: ['bottomCenter'],
        onChange: (page, pageSize) => {
          setPage(page - 1);
          setLimit(pageSize);
        },
        total: data?.totalOfJobs || 0,
        current: page + 1,
        pageSize: limit,
      }}
      footer={() =>
        `Total de vagas com os filtros atuais: ${data?.totalOfJobs || 0} | Vagas nessa página: ${data?.data?.length || 0}`
      }
    />
  );
};

export default memo(JobsTable);
