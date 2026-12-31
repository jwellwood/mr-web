import type { ISelectOptions } from '../inputs';

type FilterBase = {
  name: string;
  label: string;
  applied: boolean;
};

export type FilterData = FilterBase &
  (
    | {
        type: 'select';
        value: string;
        options: ISelectOptions[];
        onChange: (value: string) => void;
      }
    | {
        type: 'toggle';
        checked: boolean;
        onToggle: () => void;
      }
  );
