import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ControlledSelectInput, FormContainer, ISelectOptions } from '../../../components';
import { FormModal } from '../../../components/modals';
import { TGoalscorersFilters } from '../context';
import GoalscorersFiltersDisplay from './GoalscorersFiltersDisplay';

interface Props {
  onSubmit: (values: TGoalscorersFilters) => void;
  onReset: () => void;
  defaultValues: TGoalscorersFilters;
  competitionOptions: ISelectOptions[];
  teamOptions: ISelectOptions[];
}

export default function GoalscorersFiltersForm({
  onSubmit,
  onReset,
  defaultValues,
  competitionOptions,
  teamOptions,
}: Props) {
  const { t } = useTranslation('goalscorers');
  const { handleSubmit, control, reset } = useForm<TGoalscorersFilters>({ defaultValues });

  const resetForm = () => {
    reset();
    onReset();
  };

  const submitHandler = (values: TGoalscorersFilters, close: () => void) => {
    onSubmit(values);
    close();
  };

  return (
    <FormModal
      title={t('FILTERS.TITLE')}
      opener={
        <GoalscorersFiltersDisplay
          competitionOptions={competitionOptions}
          teamOptions={teamOptions}
        />
      }
    >
      {close => (
        <FormContainer
          loading={false}
          onSubmit={handleSubmit(values => submitHandler(values, close))}
          submitBtn={{ text: t('FILTERS.APPLY'), confirm: { show: false } }}
          onReset={resetForm}
        >
          <ControlledSelectInput
            name="competitionId"
            options={competitionOptions}
            label={t('FILTERS.COMPETITIONS')}
            control={control}
          />
          <ControlledSelectInput
            name="teamId"
            options={teamOptions}
            label={t('FILTERS.TEAMS')}
            control={control}
          />
        </FormContainer>
      )}
    </FormModal>
  );
}
