/**
 * Lớp dữ liệu chung hai khối: Sinh học 10 (19 bài, nguyên vẹn) + pilot Sinh học 11
 * (Bài 4, 10, 17). Mọi nơi cần tra bài theo id / lọc theo khối dùng file này,
 * không sửa LESSONS của khối 10.
 */
import { CHAPTERS, LESSONS, ChapterInfo, LessonPack } from './bio10';
import { CHAPTERS_11, LESSONS_11 } from './bio11';
import { CHAPTERS_12, LESSONS_12 } from './bio12';

export type Grade = 10 | 11 | 12;

export const ALL_LESSONS: LessonPack[] = [
  ...LESSONS.map(l => ({ ...l, grade: 10 as const })),
  ...LESSONS_11,
  ...LESSONS_12,
];
export const ALL_LESSON_BY_ID: Record<string, LessonPack> = Object.fromEntries(ALL_LESSONS.map(l => [l.id, l]));

export function getAnyLesson(id: string): LessonPack | undefined {
  return ALL_LESSON_BY_ID[id];
}
export function gradeOfLesson(l: LessonPack): Grade {
  return (l.grade || 10) as Grade;
}
export function lessonsOfGrade(grade: Grade): LessonPack[] {
  return ALL_LESSONS.filter(l => gradeOfLesson(l) === grade);
}
export function chaptersOfGrade(grade: Grade): ChapterInfo[] {
  return grade === 12 ? CHAPTERS_12 : grade === 11 ? CHAPTERS_11 : CHAPTERS;
}
export function getAnyChapter(key: string): ChapterInfo {
  return CHAPTERS_12.find(c => c.key === key) || CHAPTERS_11.find(c => c.key === key) || CHAPTERS.find(c => c.key === key) || CHAPTERS[0];
}
