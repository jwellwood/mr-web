import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormContainer, ControlledSwitchInput } from '../../../../components';
import { FormModal } from '../../../../components/modals';
import { TPlayerOpponentFilters } from '../../context';
import OpponentFiltersDisplay from './OpponentFiltersDisplay';

interface Props {
  onSubmit: (values: TPlayerOpponentFilters) => void;
  onReset: () => void;
  defaultValues: TPlayerOpponentFilters;
}

export default function OpponentsFiltersForm({ onSubmit, onReset, defaultValues }: Props) {
  const { t } = useTranslation('players');
  const { handleSubmit, control, reset } = useForm<TPlayerOpponentFilters>({ defaultValues });

  const resetForm = () => {
    reset();
    onReset();
  };

  const submitHandler = (values: TPlayerOpponentFilters, close: () => void) => {
    onSubmit(values);
    close();
  };

  return (
    <FormModal title={t('FILTERS.TITLE')} opener={<OpponentFiltersDisplay />}>
      {close => (
        <FormContainer
          loading={false}
          onSubmit={handleSubmit(values => submitHandler(values, close))}
          submitBtn={{ text: t('FILTERS.APPLY'), confirm: { show: false } }}
          onReset={resetForm}
        >
          <ControlledSwitchInput
            name="showAllOpponents"
            label={t('FILTERS.SHOW_ALL_OPPONENTS')}
            control={control}
          />
          <ControlledSwitchInput
            name="showAverages"
            label={t('FILTERS.SHOW_AVERAGES')}
            control={control}
          />
        </FormContainer>
      )}
    </FormModal>
  );
}
