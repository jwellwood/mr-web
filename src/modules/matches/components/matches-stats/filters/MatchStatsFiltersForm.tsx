import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormContainer } from '../../../../../components/forms';
import {
  ControlledSwitchInput,
  ControlledSelectInput,
  type ISelectOptions,
} from '../../../../../components/inputs';
import { FormModal } from '../../../../../components/modals';
import { TMatchStatsFilters } from '../../../context';
import MatchStatsFiltersDisplay from './MatchStatsFiltersDisplay';

interface Props {
  onSubmit: (values: TMatchStatsFilters) => void;
  onReset: () => void;
  defaultValues: TMatchStatsFilters;
  competitionOptions: ISelectOptions[];
}

export default function MatchStatsFiltersForm({
  onSubmit,
  onReset,
  defaultValues,
  competitionOptions,
}: Props) {
  const { t } = useTranslation('matches');
  const { handleSubmit, control, reset } = useForm<TMatchStatsFilters>({ defaultValues });
  const resetForm = () => {
    reset();
    onReset();
  };

  const submitHandler = (values: TMatchStatsFilters, close: () => void) => {
    onSubmit(values);
    close();
  };

  return (
    <FormModal
      title={t('FILTERS.TITLE')}
      opener={<MatchStatsFiltersDisplay competitionOptions={competitionOptions} />}
    >
      {close => (
        <FormContainer
          loading={false}
          onSubmit={handleSubmit(values => submitHandler(values, close))}
          submitBtn={{ text: t('FORMS.BUTTONS.APPLY'), confirm: { show: false } }}
          onReset={resetForm}
        >
          <ControlledSelectInput
            name="competition"
            options={competitionOptions}
            label={t('FILTERS.COMPETITIONS')}
            control={control}
          />
          <ControlledSwitchInput
            name="includeForfeits"
            label={t('FILTERS.INCLUDE_FORFEITS')}
            control={control}
          />
        </FormContainer>
      )}
    </FormModal>
  );
}
