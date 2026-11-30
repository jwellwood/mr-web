import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledSelectInput,
  ControlledSwitchInput,
  type ISelectOptions,
} from '../../../components';
import { FormModal } from '../../../components/modals';
import { TFilters } from '../context/SquadStatsFiltersContext';
import StatsFiltersDisplay from '../forms/StatsFiltersDisplay';

interface Props {
  onSubmit: (values: { seasons: string; competitions: string }) => void;
  onReset: () => void;
  defaultValues: TFilters;
  seasonOptions: ISelectOptions[];
  competitionOptions: ISelectOptions[];
}

export default function StatsFiltersForm({
  onSubmit,
  onReset,
  seasonOptions,
  competitionOptions,
  defaultValues,
}: Props) {
  const { t } = useTranslation('squad');
  const { handleSubmit, control, reset } = useForm<TFilters>({ defaultValues });

  const resetForm = () => {
    reset();
    onReset();
  };

  const submitHandler = (values: { seasons: string; competitions: string }, close: () => void) => {
    onSubmit(values);
    close();
  };

  return (
    <FormModal
      title={t('FILTERS.TITLE')}
      opener={
        <StatsFiltersDisplay
          seasonOptions={seasonOptions}
          competitionOptions={competitionOptions}
        />
      }
    >
      {close => (
        <FormContainer
          onSubmit={handleSubmit(values => submitHandler(values, close))}
          loading={false}
          submitBtn={{ text: t('FILTERS.APPLY'), confirm: { show: false } }}
          onReset={resetForm}
        >
          <ControlledSelectInput
            name="seasons"
            options={seasonOptions}
            label={t('FILTERS.LABELS.SEASON')}
            control={control}
          />
          <ControlledSelectInput
            name="competitions"
            options={competitionOptions}
            label={t('FILTERS.LABELS.COMPETITION')}
            control={control}
          />
          <ControlledSwitchInput
            name="showAverages"
            label={t('FILTERS.LABELS.SHOW_AVERAGES')}
            control={control}
          />
        </FormContainer>
      )}
    </FormModal>
  );
}
