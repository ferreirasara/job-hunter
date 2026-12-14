import { Divider, Drawer, Grid, List, Typography } from 'antd';
import { memo, useMemo } from 'react';
import Highlighter from 'react-highlight-words';
import AppliedButton from './AppliedButton';
import DiscardedButton from './DiscardedButton';
import MultipleTags from './MultipleTags';
import NumberOfInterviewsInput from './NumberOfInterviewsInput';
import NumberOfTestsInput from './NumberOfTestsInput';
import RecusedButton from './RecusedButton';
import UnwantedButton from './UnwantedButton';
import { useGetJobs } from '../hooks/useGetJobs';
import { formatYearsOfExperience } from '../utils/utils';

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedJobUuid?: string;
}

interface ListItemInnerProps {
  children: React.ReactNode;
  title: string;
}
const ListItemInner = memo(function ListItemInner({
  children,
  title,
}: ListItemInnerProps) {
  return (
    <div>
      <strong>{title}:</strong> {children}
    </div>
  );
});

const DetailsDrawer = ({
  onClose,
  open,
  selectedJobUuid,
}: DetailsDrawerProps) => {
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();

  const { data } = useGetJobs();

  const selectedJob = data?.data?.find((cur) => cur?.uuid === selectedJobUuid);
  const descriptionSplit = selectedJob?.description?.split('\n');
  const description = descriptionSplit?.filter((cur) => !!cur);
  const allRegex = useMemo(
    () =>
      selectedJob?.regex?.map(
        (cur) => new RegExp(cur?.replace('/', '')?.replace('/i', ''), 'i'),
      ),
    [selectedJob?.regex],
  );

  return (
    <Drawer
      title={
        <Typography.Link href={selectedJob?.url} target="_blank" copyable>
          {selectedJob?.title}
        </Typography.Link>
      }
      placement="right"
      onClose={onClose}
      open={open}
      size={screens?.xl ? '40%' : '100%'}
      destroyOnHidden
      styles={{
        body: {
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          paddingTop: 0,
          paddingBottom: 12,
          paddingLeft: screens?.xl ? 24 : 12,
          paddingRight: screens?.xl ? 24 : 12,
        },
      }}
    >
      <List size="small">
        <List.Item key="company">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <ListItemInner title="Empresa">
              {selectedJob?.company}
            </ListItemInner>
            <ListItemInner title="uuid">
              <Typography.Text copyable>{selectedJob?.uuid}</Typography.Text>
            </ListItemInner>
            <ListItemInner title="ID na Plataforma">
              {selectedJob?.idInPlatform}
            </ListItemInner>
          </div>
        </List.Item>
        <List.Item key="platform_type_hiringRegime">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <ListItemInner title="Plataforma">
              {selectedJob?.platform}
            </ListItemInner>
            <ListItemInner title="Tipo">
              <MultipleTags field={selectedJob?.type} />
            </ListItemInner>
            <ListItemInner title="Contratação">
              <MultipleTags field={selectedJob?.hiringRegime} />
            </ListItemInner>
            <ListItemInner title="Senioridade">
              <MultipleTags field={selectedJob?.seniority} />
            </ListItemInner>
            {selectedJob?.yearsOfExperience ? (
              <ListItemInner title="Experiência">
                {formatYearsOfExperience(selectedJob?.yearsOfExperience)}
              </ListItemInner>
            ) : null}
          </div>
        </List.Item>
        {selectedJob?.skills?.length ? (
          <List.Item key="skills">
            <ListItemInner title={`Skills (${selectedJob?.skillsRating})`}>
              <MultipleTags field={selectedJob?.skills} />
            </ListItemInner>
          </List.Item>
        ) : null}
        {selectedJob?.benefits?.length ? (
          <List.Item key="benefits">
            <ListItemInner
              title={`Benefícios (${selectedJob?.benefitsRating})`}
            >
              <MultipleTags field={selectedJob?.benefits} />
            </ListItemInner>
          </List.Item>
        ) : null}
        {selectedJob?.unwanted && selectedJob?.unwantedReason ? (
          <List.Item key="unwantedReason">
            <ListItemInner title="Indesejada por">
              {selectedJob?.unwantedReason}
            </ListItemInner>
          </List.Item>
        ) : null}
        {selectedJob?.country || selectedJob?.state || selectedJob?.city ? (
          <List.Item key="address">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {selectedJob?.country ? (
                <ListItemInner title="País">
                  {selectedJob?.country}
                </ListItemInner>
              ) : null}
              {selectedJob?.state ? (
                <ListItemInner title="Estado">
                  {selectedJob?.state}
                </ListItemInner>
              ) : null}
              {selectedJob?.city ? (
                <ListItemInner title="Cidade">
                  {selectedJob?.city}
                </ListItemInner>
              ) : null}
            </div>
          </List.Item>
        ) : null}
        <List.Item>
          <ListItemInner title="Ações">
            <div
              style={{
                display: 'flex',
                gap: 8,
                flexDirection: 'row',
                flexWrap: 'wrap',
              }}
            >
              <AppliedButton
                onFinish={onClose}
                uuid={selectedJob?.uuid}
                job={selectedJob}
              />
              <DiscardedButton
                onFinish={onClose}
                uuid={selectedJob?.uuid}
                job={selectedJob}
              />
              <RecusedButton
                onFinish={onClose}
                uuid={selectedJob?.uuid}
                job={selectedJob}
              />
              <UnwantedButton
                onFinish={onClose}
                uuid={selectedJob?.uuid}
                job={selectedJob}
              />
              {selectedJob?.applied ? (
                <NumberOfInterviewsInput
                  numberOfInterviews={selectedJob?.numberOfInterviews}
                  uuid={selectedJob?.uuid}
                />
              ) : null}
              {selectedJob?.applied ? (
                <NumberOfTestsInput
                  uuid={selectedJob?.uuid}
                  numberOfTests={selectedJob?.numberOfTests}
                />
              ) : null}
            </div>
          </ListItemInner>
        </List.Item>
      </List>
      <Divider
        style={{
          fontSize: '20px',
          fontWeight: '600',
          margin: 0,
        }}
      >
        Descrição
      </Divider>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {description?.map((cur, index) => (
          <Typography.Paragraph key={'paragraph_' + index}>
            <Highlighter searchWords={allRegex || []} textToHighlight={cur} />
          </Typography.Paragraph>
        ))}
      </div>
    </Drawer>
  );
};

export default memo(DetailsDrawer);
