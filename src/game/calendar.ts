import { CampusSeason, TOTAL_ACADEMIC_WEEKS } from './calendarConstants';
import { AcademicTerm, WeekInfo, WeekSpecialType } from '../types/game';

export const FALL_TERM_END = 15;
export const FALL_MIDTERM_WEEK = 8;
export const FALL_FINAL_WEEK = 15;
export const SPRING_MIDTERM_WEEK = 23;
export const SPRING_FINAL_WEEK = 30;

export function getWeekInfo(rawWeek: number): WeekInfo {
  const week = Math.max(1, Math.min(TOTAL_ACADEMIC_WEEKS, Math.floor(rawWeek)));
  const isFall = week <= FALL_TERM_END;
  const term: AcademicTerm = isFall ? 'Güz Dönemi' : 'Bahar Dönemi';
  const termWeek = isFall ? week : week - FALL_TERM_END;

  let specialType: WeekSpecialType = 'normal';
  let specialLabel: string | null = null;

  if (week === 1) {
    specialType = 'opening';
    specialLabel = 'Dönem Açılışı';
  } else if (week === FALL_MIDTERM_WEEK) {
    specialType = 'midterm';
    specialLabel = 'Güz Vizeleri';
  } else if (week === FALL_FINAL_WEEK) {
    specialType = 'final';
    specialLabel = 'Güz Finalleri';
  } else if (week === SPRING_MIDTERM_WEEK) {
    specialType = 'midterm';
    specialLabel = 'Bahar Vizeleri';
  } else if (week === SPRING_FINAL_WEEK) {
    specialType = 'final';
    specialLabel = 'Bahar Finalleri';
  }

  let season: CampusSeason = 'autumn';
  if (week >= 11 && week <= 19) {
    season = 'winter';
  } else if (week >= 20) {
    season = 'spring';
  }

  return {
    week,
    totalWeeks: TOTAL_ACADEMIC_WEEKS,
    term,
    termWeek,
    specialType,
    specialLabel,
    season,
  };
}

export function isExamWeek(week: number): boolean {
  return (
    week === FALL_MIDTERM_WEEK ||
    week === FALL_FINAL_WEEK ||
    week === SPRING_MIDTERM_WEEK ||
    week === SPRING_FINAL_WEEK
  );
}

export function getAcademicProgressPercent(week: number): number {
  const clamped = Math.max(1, Math.min(TOTAL_ACADEMIC_WEEKS, week));
  return Math.round((clamped / TOTAL_ACADEMIC_WEEKS) * 100);
}
