/** Žák z pohledu učitele (včetně přístupového kódu). */
export interface Student {
  id: number;
  name: string;
  accessCode: string;
  lastSeenAt: Date | null;
}

/** Řádek v přehledu žáků. */
export interface StudentOverview extends Student {
  quizAverage: number | null;
  quizCount: number;
  openNotes: number;
  doneNotes: number;
}

export interface PracticeNote {
  id: number;
  studentId: number;
  text: string;
  link: string | null;
  done: boolean;
  createdAt: Date;
  doneAt: Date | null;
}
