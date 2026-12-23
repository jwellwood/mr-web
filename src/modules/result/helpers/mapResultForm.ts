import { ResultFormData } from '../forms/result/schema';
import { T_ADD_RESULT_VARIABLES, T_EDIT_RESULT_VARIABLES, T_FETCH_RESULT } from '../graphql';

type TResultDecision = 'NORMAL_TIME' | 'EXTRA_TIME' | 'PENALTIES';
type TWinnerSide = 'HOME' | 'AWAY';

const toResultDecision = (value: ResultFormData['decision']): TResultDecision | undefined => {
  if (value === 'NORMAL_TIME' || value === 'EXTRA_TIME' || value === 'PENALTIES') {
    return value;
  }
  return undefined;
};

const toWinnerSide = (value: ResultFormData['winnerSide']): TWinnerSide | undefined => {
  if (value === 'HOME' || value === 'AWAY') {
    return value;
  }
  return undefined;
};

export const mapFormToAddResult = (
  formData: ResultFormData,
  orgId: string,
  orgSeasonIdFromParams?: string
): T_ADD_RESULT_VARIABLES => {
  return {
    orgId,
    orgSeasonId: orgSeasonIdFromParams || 'default',
    competitionId: formData.competitionId || '',
    date: formData.date ? formData.date.toISOString() : new Date().toISOString(),
    gameWeek: Number(formData.gameWeek) || 0,
    homeTeam: formData.homeTeam || '',
    awayTeam: formData.awayTeam || '',
    homeGoals: Number(formData.homeGoals) || 0,
    awayGoals: Number(formData.awayGoals) || 0,
    kickoffTime: formData.kickoffTime || undefined,
    decision: toResultDecision(formData.decision),
    winnerSide: toWinnerSide(formData.winnerSide),
    isForfeit: formData.isForfeit || false,
    isBye: formData.isBye || false,
  };
};

export const mapResultToForm = (result: T_FETCH_RESULT['result']): ResultFormData => {
  return {
    date: result.date ? new Date(result.date) : new Date(),
    kickoffTime: result.kickoffTime || null,
    gameWeek: result.gameWeek ?? 0,
    competitionId: result.competitionId?._id ?? '',
    orgSeasonId: result.orgSeasonId?._id ?? '',
    homeTeam: result.homeTeam?._id ?? '',
    awayTeam: result.awayTeam?._id ?? '',
    homeGoals: result.homeGoals ?? 0,
    awayGoals: result.awayGoals ?? 0,
    decision: result.decision ?? null,
    winnerSide: result.winnerSide ?? null,
    isForfeit: result.isForfeit ?? false,
    isBye: result.isBye ?? false,
  };
};

export const mapFormToEditResult = (
  formData: ResultFormData,
  orgId: string,
  resultId: string
): T_EDIT_RESULT_VARIABLES => {
  return {
    orgId,
    resultId,
    orgSeasonId: formData.orgSeasonId || '',
    competitionId: formData.competitionId || '',
    date: formData.date ? formData.date.toISOString() : new Date().toISOString(),
    kickoffTime: formData.kickoffTime || null,
    gameWeek: Number(formData.gameWeek) || 0,
    homeTeam: formData.homeTeam || '',
    awayTeam: formData.awayTeam || '',
    homeGoals: Number(formData.homeGoals) || 0,
    awayGoals: Number(formData.awayGoals) || 0,
    isForfeit: formData.isForfeit || false,
    isBye: formData.isBye || false,
    decision: toResultDecision(formData.decision),
    winnerSide: toWinnerSide(formData.winnerSide),
  };
};
