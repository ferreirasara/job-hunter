import {
  BarChartOutlined,
  CopyOutlined,
  FilePdfOutlined,
  FilterOutlined,
  LinkOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Divider,
  Dropdown,
  MenuProps,
  message,
  Space,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate } from 'react-router-dom';
import DetailsDrawer from '../components/DetailsDrawer';
import FiltersDrawer from '../components/FiltersDrawer';
import JobsTable from '../components/JobsTable';
import { useGetJobs } from '../hooks/useGetJobs';
import { useShallow } from 'zustand/shallow';
import { useFilters } from '../store/filters.store';
import { calcLimit } from '../utils/utils';
import { useRunScrapers } from '../hooks/useRunScrapers';
import { COVER_LETTER } from '../utils/constants';
import ImportJobModal from '../components/ImportJobModal';

export default function Root() {
  const [selectedJobUuid, setSelectedJobUuid] = useState<string>();
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState<boolean>(false);
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState<boolean>(false);
  const [importJobModalOpen, setImportJobModalOpen] = useState<boolean>(false);
  const setLimit = useFilters(useShallow((state) => state.setLimit));
  const [messageApi, contextHolder] = message.useMessage();

  const { data, isLoading, error, refetch } = useGetJobs();

  const handleSeeDetails = useCallback((uuid: string) => {
    setSelectedJobUuid(uuid);
    setDetailsDrawerOpen(true);
  }, []);

  const onCloseDrawer = useCallback(() => {
    setDetailsDrawerOpen(false);
    setSelectedJobUuid(undefined);
  }, []);

  useEffect(() => {
    setLimit(calcLimit());
  }, [setLimit]);

  const { mutateAsync } = useRunScrapers();
  const handleRunScrapers = useCallback(async () => {
    await mutateAsync();
    messageApi.open({
      content: 'Scrapers executados com sucesso! Aguarde alguns minutos.',
      type: 'success',
      duration: 10,
    });
  }, [messageApi, mutateAsync]);

  const handleCopyCoverLetter = useCallback(() => {
    navigator.clipboard.writeText(COVER_LETTER);
    messageApi.open({
      content: 'Carta de apresentação copiada para a área de transferencia.',
      type: 'success',
      duration: 10,
    });
  }, [messageApi]);

  const items: MenuProps['items'] = [
    {
      key: 'stats',
      label: <NavLink to="/stats">Ver estatísticas</NavLink>,
      icon: <BarChartOutlined />,
    },
    {
      key: 'run-scrapers',
      label: 'Executar scrapers',
      onClick: () => handleRunScrapers(),
      icon: <PlayCircleOutlined />,
    },
    {
      key: 'import-job',
      label: 'Importar vaga',
      onClick: () => setImportJobModalOpen(true),
      icon: <UploadOutlined />,
    },
    {
      key: 'copy-cover-letter',
      label: 'Copiar carta de apresentação',
      onClick: () => handleCopyCoverLetter(),
      icon: <CopyOutlined />,
    },
    {
      key: 'online-curriculum-en',
      label: (
        <a
          href="https://ferreirasara.github.io/curriculum-vitae/"
          target="_blank"
          rel="noreferrer"
        >
          Currículo on-line (en)
        </a>
      ),
      icon: <LinkOutlined />,
    },
    {
      key: 'online-curriculum-pt-br',
      label: (
        <a
          href="https://ferreirasara.github.io/curriculum-vitae/index-pt-br/"
          target="_blank"
          rel="noreferrer"
        >
          Currículo on-line (pt-br)
        </a>
      ),
      icon: <LinkOutlined />,
    },
    {
      key: 'online-curriculum-pdf',
      label: (
        <a
          href="https://github.com/ferreirasara/curriculum-vitae/blob/a692d9cb7cc3558410e31d169fa051b1fb46a636/curriculum-vitae-sara-ferreira.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Currículo on-line em pdf
        </a>
      ),
      icon: <FilePdfOutlined />,
    },
  ];

  const secretToken = localStorage?.getItem('secret_token');
  if (!secretToken) return <Navigate to="/login" replace={true} />;

  return (
    <div>
      {contextHolder}
      <Space orientation="vertical" style={{ padding: '0 16px' }}>
        <Divider style={{ fontSize: '24px', fontWeight: '600' }}>
          Job Hunter
        </Divider>
        <Space.Compact>
          <Button
            icon={<FilterOutlined />}
            onClick={() => setFiltersDrawerOpen(true)}
          >
            Filtrar vagas
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Recarregar
          </Button>
          <Dropdown menu={{ items }}>
            <Button icon={<MoreOutlined />} />
          </Dropdown>
        </Space.Compact>
        {error ? (
          <Alert type="error" showIcon message={error?.message} />
        ) : null}
        <JobsTable handleSelectJob={(uuid) => handleSeeDetails(uuid)} />
      </Space>
      {!!selectedJobUuid && detailsDrawerOpen && (
        <DetailsDrawer
          open={detailsDrawerOpen}
          onClose={onCloseDrawer}
          selectedJobUuid={selectedJobUuid}
        />
      )}
      {filtersDrawerOpen && (
        <FiltersDrawer
          open={filtersDrawerOpen}
          onClose={() => setFiltersDrawerOpen(false)}
          allSkills={data?.allSkills || []}
          allBenefits={data?.allBenefits || []}
          loading={isLoading}
        />
      )}
      {importJobModalOpen && (
        <ImportJobModal
          open={importJobModalOpen}
          onClose={() => setImportJobModalOpen(false)}
        />
      )}
    </div>
  );
}
