import { MobileDatePicker, LocalizationProvider, DateView } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { PickerValue } from '@mui/x-date-pickers/internals';
import { theme } from '../../../theme';
import FormErrorMessage from '../form-error-message/FormErrorMessage';
import FormLabel from '../form-label/FormLabel';
import { TypedFormError } from '../types';

interface Props {
  inputName: string;
  /** preferred: controlled value */
  value?: Date | null;
  /** legacy: uncontrolled default value */
  defaultValue?: Date | null;
  onChange: (date: PickerValue) => void;
  label: string;
  disableFuture: boolean;
  openTo?: DateView;
  view?: DateView;
  errors?: TypedFormError[];
  isDirty?: boolean;
  isValid?: boolean;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
}

export default function DateInput({
  inputName,
  value,
  defaultValue,
  onChange,
  label,
  openTo,
  errors,
  view,
  disableFuture,
  helperText,
  required = false,
  disabled = false,
}: Props) {
  let views = ['year', 'month', 'day'] as DateView[];
  if (view === 'year') {
    views = ['year'];
  }

  return (
    <>
      <FormLabel id={inputName} required={required} label={label} helperText={helperText} />
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <MobileDatePicker
          value={value !== undefined ? value : defaultValue}
          onChange={onChange}
          openTo={openTo || views[views.length - 1]}
          disableFuture={disableFuture}
          views={views}
          disabled={disabled}
          slotProps={{
            textField: {
              id: inputName,
              variant: 'filled',
              required: required,
              disabled: disabled,
              fullWidth: true,
              sx: {
                '& .MuiPickersInputBase-sectionsContainer': {
                  py: 1,
                },
                '& .MuiPickersInputBase-root.MuiPickersFilledInput-root': {
                  mt: '-8px',
                },
              },
            },
            mobilePaper: {
              sx: {
                backgroundColor: theme.palette.common.white,
                p: 1,
                '& .MuiPickersLayout-root': {
                  backgroundColor: theme.palette.secondary.main,
                  color: theme.palette.common.white,
                  fontWeight: 'bold',
                },
                '& .MuiPickersToolbar-root': {
                  backgroundColor: theme.palette.common.white,
                  color: theme.palette.dark.main,
                  '& .MuiTypography-root': {
                    color: theme.palette.dark.main,
                  },
                },
                '& .MuiPickersCalendarHeader-label, & .MuiDayCalendar-weekDayLabel, & .MuiPickersArrowSwitcher-button, & .MuiYearCalendar-button':
                  {
                    color: theme.palette.common.white,
                  },
                '& .MuiYearCalendar-button.Mui-disabled:not(.Mui-selected)': {
                  color: theme.palette.label.main,
                  opacity: 1,
                },
              },
            },
            day: {
              sx: {
                color: theme.palette.common.white,
                '&.Mui-disabled:not(.Mui-selected)': {
                  color: theme.palette.label.main,
                  opacity: 1,
                },
              },
            },
            actionBar: {
              actions: ['cancel', 'accept'],
              sx: {
                '& .MuiButton-root:first-of-type': {
                  color: theme.palette.tertiary.main,
                },
                '& .MuiButton-root:last-of-type': {
                  color: theme.palette.primary.main,
                },
              },
            },
            openPickerButton: {
              style: { color: theme.palette.label.main },
            },
          }}
        />
      </LocalizationProvider>
      {errors?.[0] ? <FormErrorMessage error={errors[0]} /> : null}
    </>
  );
}
