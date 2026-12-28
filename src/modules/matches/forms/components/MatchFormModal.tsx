import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../../components/modals';
import ConfirmationModal from '../../../../components/modals/confirmation-modal/ConfirmationModal';
import { resetTmpMatch, resetTmpPlayers } from '../../../../store';

interface Props {
  title: string;
  children: (close: () => void, setSubmitting: (submitting: boolean) => void) => ReactNode;
}

export default function MatchFormModal({ title, children }: Props) {
  const { t } = useTranslation('matches');
  const dispatch = useDispatch();
  const [closeRequested, setCloseRequested] = useState<(() => void) | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState(0);
  const active = useRef(false);

  useEffect(
    () => () => {
      if (active.current) {
        dispatch(resetTmpMatch());
        dispatch(resetTmpPlayers());
      }
    },
    [dispatch]
  );

  const resetDraft = () => {
    dispatch(resetTmpMatch());
    dispatch(resetTmpPlayers());
  };

  return (
    <>
      <FormModal
        title={title}
        onOpen={() => {
          resetDraft();
          active.current = true;
          setSession(previous => previous + 1);
        }}
        onClose={() => {
          active.current = false;
          resetDraft();
        }}
        onRequestClose={close => {
          if (!submitting) setCloseRequested(() => close);
        }}
      >
        {close => <Fragment key={session}>{children(close, setSubmitting)}</Fragment>}
      </FormModal>
      <ConfirmationModal
        title={t('FORMS.DISCARD.TITLE')}
        open={closeRequested !== null}
        loading={false}
        onClose={() => setCloseRequested(null)}
        onConfirm={() => {
          closeRequested?.();
          setCloseRequested(null);
        }}
      >
        {t('FORMS.DISCARD.MESSAGE')}
      </ConfirmationModal>
    </>
  );
}
