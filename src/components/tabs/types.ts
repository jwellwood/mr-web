import { ReactElement } from 'react';

export interface ITab {
  id?: string;
  label: string | ReactElement;
  hidden?: boolean;
  icon?: string | ReactElement;
  component: ReactElement;
}

export type TabAppearance = 'competition' | 'competition-section';
