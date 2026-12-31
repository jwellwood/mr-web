import { CustomTypography } from '../../../../components';
import { RESULT_STATUS } from '../../../result/constants';

interface Props {
  resultStatus?: keyof typeof RESULT_STATUS | null;
  goals?: number;
}

export default function ResultScoreBox({ resultStatus, goals }: Props) {
  const renderGoals = (goals: number | undefined) => {
    const display =
      resultStatus === RESULT_STATUS.PENDING || goals === undefined ? '' : String(goals);
    return (
      <span style={{ padding: '0 4px' }}>
        <CustomTypography bold color="data">
          {display}
        </CustomTypography>
      </span>
    );
  };

  return renderGoals(goals);
}
