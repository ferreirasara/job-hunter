import { CloseCircleOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { memo, useCallback } from 'react';
import { useUpdateRecused } from '../hooks/useUpdateRecused';
import { Job } from 'job-hunter-shared';

interface RecusedButtonProps {
  uuid?: string;
  job?: Job;
  onFinish: () => void;
}

const RecusedButton = ({ uuid, job, onFinish }: RecusedButtonProps) => {
  const { mutateAsync, isPending } = useUpdateRecused();
  const handleSetAsRecused = useCallback(async () => {
    if (!uuid) return;
    await mutateAsync({ uuid, recused: !job?.recused });
    onFinish?.();
  }, [job?.recused, mutateAsync, onFinish, uuid]);

  return (
    <Button
      size="small"
      icon={<CloseCircleOutlined />}
      onClick={handleSetAsRecused}
      loading={isPending}
    >
      {job?.recused ? 'Não recusar' : 'Recusar'}
    </Button>
  );
};

export default memo(RecusedButton);
