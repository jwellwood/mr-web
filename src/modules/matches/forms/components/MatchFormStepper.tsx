import { useState } from 'react';
import { FormStepper } from '../../../../components';
import { useCustomParams } from '../../../../hooks';
import { TApolloError } from '../../../../types/apollo';
import DeleteMatch from '../../containers/DeleteMatch';
import Step1MatchDetails from '../add-match-details/Step1MatchDetails';
import Step3MatchStats from '../add-match-player-stats/Step3MatchStats';
import Step2AddPlayers from '../add-match-players/Step2MatchPlayers';
import Step4SubmitMatch from '../submit-match/Step4SubmitMatch';
import MatchOverview from './MatchOverview';

interface Props {
  onSubmit: () => void;
  loading: boolean;
  error?: TApolloError;
  onDeleted?: () => void;
  setSubmitting?: (submitting: boolean) => void;
  originalSeasonId?: string;
}

export default function MatchFormStepper({
  onSubmit,
  loading,
  error,
  onDeleted,
  setSubmitting,
  originalSeasonId,
}: Props) {
  const { matchId } = useCustomParams();
  const [activeStep, setActiveStep] = useState(0);

  const handleNext = () => {
    setActiveStep(prevActiveStep => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep(prevActiveStep => prevActiveStep - 1);
  };

  const steps = [
    <Step1MatchDetails onNextClick={handleNext} loading={loading} error={error} />,
    <Step2AddPlayers onNextClick={handleNext} loading={loading} error={error} />,
    <Step3MatchStats onNextClick={handleNext} error={error} />,
    <Step4SubmitMatch onSubmit={onSubmit} loading={loading} error={error} />,
  ];

  return (
    <FormStepper steps={steps} activeStep={activeStep} handleBack={handleBack}>
      <>
        {activeStep !== 0 && activeStep !== 3 && <MatchOverview />}
        {steps[activeStep]}
        {activeStep === 0 && matchId && onDeleted && setSubmitting && originalSeasonId && (
          <DeleteMatch
            onDeleted={onDeleted}
            setSubmitting={setSubmitting}
            seasonId={originalSeasonId}
          />
        )}
      </>
    </FormStepper>
  );
}
