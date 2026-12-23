import { DeepOmitTypename } from '../../../utils';
import {
  Add_ResultDocument,
  type Add_ResultMutation,
  type Add_ResultMutationVariables,
} from './__generated__/ADD_RESULT.generated';
import {
  Delete_ResultDocument,
  type Delete_ResultMutation,
} from './__generated__/DELETE_RESULT.generated';
import {
  Edit_ResultDocument,
  type Edit_ResultMutation,
  type Edit_ResultMutationVariables,
} from './__generated__/EDIT_RESULT.generated';
import {
  Fetch_ResultDocument,
  type Fetch_ResultQuery,
} from './__generated__/FETCH_RESULT.generated';

export {
  Fetch_ResultDocument as FETCH_RESULT,
  Add_ResultDocument as ADD_RESULT,
  Edit_ResultDocument as EDIT_RESULT,
  Delete_ResultDocument as DELETE_RESULT,
};

export type T_FETCH_RESULT = DeepOmitTypename<Fetch_ResultQuery>;
export type T_ADD_RESULT = DeepOmitTypename<Add_ResultMutation>;
export type T_EDIT_RESULT = DeepOmitTypename<Edit_ResultMutation>;
export type T_ADD_RESULT_VARIABLES = Add_ResultMutationVariables;
export type T_EDIT_RESULT_VARIABLES = Edit_ResultMutationVariables;
export type T_DELETE_RESULT = DeepOmitTypename<Delete_ResultMutation>;
