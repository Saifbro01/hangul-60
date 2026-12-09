/** Bangla copy for lesson metadata that lives outside the lesson objects. */
export interface BanglaLessonText {
  title: string;
  description: string;
  objectives: string[];
  homework: {
    vocabulary: string;
    reading: string;
    listening: string;
    speaking: string;
  };
}
