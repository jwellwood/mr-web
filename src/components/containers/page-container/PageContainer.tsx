import React from 'react';
import { PageHeader } from '../../composed';

interface Props {
  children: React.ReactElement;
  title: string;
  backButton?: boolean;

  help?: React.ReactElement;
}

export default function PageContainer({ children, title, backButton = true, help }: Props) {
  return (
    <PageHeader title={title} backButton={backButton} help={help}>
      {children}
    </PageHeader>
  );
}
