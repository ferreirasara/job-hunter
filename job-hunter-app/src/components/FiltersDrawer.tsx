import {
  INITIAL_FILTERS_STATE,
  PLATFORM_OPTIONS,
  TYPE_OPTIONS,
  HIRING_REGIME_OPTIONS,
  SENIORITY_OPTIONS,
} from '../utils/constants';
import { memo } from 'react';
import { JobsFilters } from 'job-hunter-shared';
import { useFilters } from '../store/filters.store';
import { useGetJobs } from '../hooks/useGetJobs';
import { ClearOutlined, FilterOutlined } from '@ant-design/icons';
import {
  Grid,
  Form,
  Drawer,
  Select,
  Input,
  Switch,
  Radio,
  Space,
  Button,
} from 'antd';

interface FiltersDrawerProps {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  allSkills: string[];
  allBenefits: string[];
}

const formItemStyle: React.CSSProperties = { marginBottom: 8 };

const FiltersDrawer = ({ onClose, open }: FiltersDrawerProps) => {
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const [form] = Form.useForm<JobsFilters>();
  const state = useFilters((state) => state);
  const { data, isLoading } = useGetJobs();
  const showAllJobs = Form.useWatch('showAllJobs', form);

  const initialValues: JobsFilters = {
    benefitFilter: state.benefitFilter,
    companyFilter: state.companyFilter,
    hiringRegimeFilter: state.hiringRegimeFilter,
    platformFilter: state.platformFilter,
    skillFilter: state.skillFilter,
    titleFilter: state.titleFilter,
    typeFilter: state.typeFilter,
    seniorityFilter: state.seniorityFilter,
    minYearsOfExperienceFilter: state.minYearsOfExperienceFilter,
    maxYearsOfExperienceFilter: state.maxYearsOfExperienceFilter,
    showOnlyApplied: state.showOnlyApplied,
    showOnlyDiscarded: state.showOnlyDiscarded,
    showOnlyRecused: state.showOnlyRecused,
    showOnlyUnwanted: state.showOnlyUnwanted,
    page: state.page,
    limit: state.limit,
    orderByOrder: state.orderByOrder,
    orderByField: state.orderByField,
    showAllJobs: state.showAllJobs,
    lastDaysFilter: state.lastDaysFilter,
  };

  const handleReset = () => {
    form.setFields([
      { name: 'benefitFilter', value: INITIAL_FILTERS_STATE.benefitFilter },
      { name: 'companyFilter', value: INITIAL_FILTERS_STATE.companyFilter },
      {
        name: 'hiringRegimeFilter',
        value: INITIAL_FILTERS_STATE.hiringRegimeFilter,
      },
      { name: 'platformFilter', value: INITIAL_FILTERS_STATE.platformFilter },
      { name: 'skillFilter', value: INITIAL_FILTERS_STATE.skillFilter },
      { name: 'titleFilter', value: INITIAL_FILTERS_STATE.titleFilter },
      { name: 'typeFilter', value: INITIAL_FILTERS_STATE.typeFilter },
      { name: 'seniorityFilter', value: INITIAL_FILTERS_STATE.seniorityFilter },
      {
        name: 'minYearsOfExperienceFilter',
        value: INITIAL_FILTERS_STATE.minYearsOfExperienceFilter,
      },
      {
        name: 'maxYearsOfExperienceFilter',
        value: INITIAL_FILTERS_STATE.maxYearsOfExperienceFilter,
      },
      { name: 'showOnlyApplied', value: INITIAL_FILTERS_STATE.showOnlyApplied },
      {
        name: 'showOnlyDiscarded',
        value: INITIAL_FILTERS_STATE.showOnlyDiscarded,
      },
      { name: 'showOnlyRecused', value: INITIAL_FILTERS_STATE.showOnlyRecused },
      {
        name: 'showOnlyUnwanted',
        value: INITIAL_FILTERS_STATE.showOnlyUnwanted,
      },
      { name: 'orderByOrder', value: INITIAL_FILTERS_STATE.orderByOrder },
      { name: 'orderByField', value: INITIAL_FILTERS_STATE.orderByField },
      { name: 'showAllJobs', value: INITIAL_FILTERS_STATE.showAllJobs },
      { name: 'lastDaysFilter', value: INITIAL_FILTERS_STATE.lastDaysFilter },
    ]);
    state.setState({
      benefitFilter: INITIAL_FILTERS_STATE.benefitFilter,
      companyFilter: INITIAL_FILTERS_STATE.companyFilter,
      hiringRegimeFilter: INITIAL_FILTERS_STATE.hiringRegimeFilter,
      platformFilter: INITIAL_FILTERS_STATE.platformFilter,
      skillFilter: INITIAL_FILTERS_STATE.skillFilter,
      titleFilter: INITIAL_FILTERS_STATE.titleFilter,
      typeFilter: INITIAL_FILTERS_STATE.typeFilter,
      seniorityFilter: INITIAL_FILTERS_STATE.seniorityFilter,
      minYearsOfExperienceFilter:
        INITIAL_FILTERS_STATE.minYearsOfExperienceFilter,
      maxYearsOfExperienceFilter:
        INITIAL_FILTERS_STATE.maxYearsOfExperienceFilter,
      showOnlyApplied: INITIAL_FILTERS_STATE.showOnlyApplied,
      showOnlyDiscarded: INITIAL_FILTERS_STATE.showOnlyDiscarded,
      showOnlyRecused: INITIAL_FILTERS_STATE.showOnlyRecused,
      showOnlyUnwanted: INITIAL_FILTERS_STATE.showOnlyUnwanted,
      orderByOrder: INITIAL_FILTERS_STATE.orderByOrder,
      orderByField: INITIAL_FILTERS_STATE.orderByField,
      showAllJobs: INITIAL_FILTERS_STATE.showAllJobs,
      lastDaysFilter: INITIAL_FILTERS_STATE.lastDaysFilter,
    });
  };

  return (
    <Drawer
      title="Filtrar vagas"
      placement="right"
      onClose={onClose}
      open={open}
      size={screens?.md ? 400 : '100%'}
    >
      <Form
        form={form}
        initialValues={initialValues}
        disabled={isLoading}
        onFinish={(values) => state.setState({ ...values, page: 0 })}
      >
        <Form.Item
          label="Plataforma"
          name="platformFilter"
          style={formItemStyle}
        >
          <Select
            allowClear
            showSearch
            options={PLATFORM_OPTIONS?.map((cur) => ({
              label: cur,
              value: cur,
            }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item label="Empresa" name="companyFilter" style={formItemStyle}>
          <Input allowClear autoComplete="off" />
        </Form.Item>
        <Form.Item label="Título" name="titleFilter" style={formItemStyle}>
          <Input allowClear autoComplete="off" />
        </Form.Item>
        <Form.Item label="Tipo" name="typeFilter" style={formItemStyle}>
          <Select
            allowClear
            showSearch
            options={TYPE_OPTIONS?.map((cur) => ({ label: cur, value: cur }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item
          label="Contratação"
          name="hiringRegimeFilter"
          style={formItemStyle}
        >
          <Select
            allowClear
            showSearch
            options={HIRING_REGIME_OPTIONS?.map((cur) => ({
              label: cur,
              value: cur,
            }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item
          label="Senioridade"
          name="seniorityFilter"
          style={formItemStyle}
        >
          <Select
            allowClear
            showSearch
            options={SENIORITY_OPTIONS?.map((cur) => ({
              label: cur,
              value: cur,
            }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item
          label="Experiência mín. (anos)"
          name="minYearsOfExperienceFilter"
          style={formItemStyle}
        >
          <Input type="number" min={0} allowClear autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="Experiência máx. (anos)"
          name="maxYearsOfExperienceFilter"
          style={formItemStyle}
        >
          <Input type="number" min={0} allowClear autoComplete="off" />
        </Form.Item>
        <Form.Item label="Skill" name="skillFilter" style={formItemStyle}>
          <Select
            allowClear
            showSearch
            options={data?.allSkills?.map((cur) => ({
              label: cur,
              value: cur,
            }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item label="Benefício" name="benefitFilter" style={formItemStyle}>
          <Select
            allowClear
            showSearch
            options={data?.allBenefits?.map((cur) => ({
              label: cur,
              value: cur,
            }))}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item
          name="lastDaysFilter"
          style={formItemStyle}
          label="Últimos dias"
        >
          <Input type="number" min={0} autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="Ordenação (campo)"
          name="orderByField"
          style={formItemStyle}
        >
          <Select
            allowClear
            showSearch
            options={[
              { label: 'Criada em', value: 'createdAt' },
              { label: 'Plataforma', value: 'platform' },
              { label: 'Empresa', value: 'company' },
              { label: 'Título', value: 'title' },
              { label: 'Tipo', value: 'type' },
              { label: 'Contratação', value: 'hiringRegime' },
              { label: 'Senioridade', value: 'seniority' },
              { label: 'Experiência', value: 'yearsOfExperience' },
              { label: 'Rating', value: 'totalRating' },
            ]}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item
          label="Ordenação (ordem)"
          name="orderByOrder"
          style={formItemStyle}
        >
          <Select
            allowClear
            showSearch
            options={[
              { label: 'Ascendente', value: 'ascend' },
              { label: 'Descendente', value: 'descend' },
            ]}
            autoComplete="off"
          />
        </Form.Item>
        <Form.Item name="showAllJobs" style={formItemStyle} label="Todas">
          <Switch size="small" />
        </Form.Item>
        <Form.Item name="showOnlyApplied" style={formItemStyle}>
          <Radio.Group
            options={[
              { value: true, label: 'Aplicadas' },
              { value: false, label: 'Não aplicadas' },
            ]}
            disabled={showAllJobs}
          />
        </Form.Item>
        <Form.Item name="showOnlyRecused" style={formItemStyle}>
          <Radio.Group
            options={[
              { value: true, label: 'Recusadas' },
              { value: false, label: 'Não recusadas' },
            ]}
            disabled={showAllJobs}
          />
        </Form.Item>
        <Form.Item name="showOnlyDiscarded" style={formItemStyle}>
          <Radio.Group
            options={[
              { value: true, label: 'Descartadas' },
              { value: false, label: 'Não descartadas' },
            ]}
            disabled={showAllJobs}
          />
        </Form.Item>
        <Form.Item name="showOnlyUnwanted" style={formItemStyle}>
          <Radio.Group
            options={[
              { value: true, label: 'Indesejadas' },
              { value: false, label: 'Não indesejadas' },
            ]}
            disabled={showAllJobs}
          />
        </Form.Item>
        <Space>
          <Button
            icon={<FilterOutlined />}
            loading={isLoading}
            type="primary"
            htmlType="submit"
          >
            Filtrar
          </Button>
          <Button
            icon={<ClearOutlined />}
            loading={isLoading}
            type="default"
            onClick={handleReset}
          >
            Resetar
          </Button>
        </Space>
      </Form>
    </Drawer>
  );
};

export default memo(FiltersDrawer);
