import { DeepOmitTypename } from '../../../utils';
import {
  Batch_Confirm_ResultsDocument,
  type Batch_Confirm_ResultsMutation,
} from './__generated__/BATCH_CONFIRM_RESULTS.generated';
import {
  Fetch_ResultsDocument,
  type Fetch_ResultsQuery,
} from './__generated__/FETCH_RESULTS.generated';

export {
  Fetch_ResultsDocument as FETCH_RESULTS,
  Batch_Confirm_ResultsDocument as BATCH_CONFIRM_RESULTS,
};

export type T_FETCH_RESULTS = DeepOmitTypename<Fetch_ResultsQuery>;
export type T_BATCH_CONFIRM_RESULTS = DeepOmitTypename<Batch_Confirm_ResultsMutation>;
