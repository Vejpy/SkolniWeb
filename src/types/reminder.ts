export interface Reminder {
  id: number;
  text: string;
  /** Na kdy – ISO datum `YYYY-MM-DD` */
  dueDate: string;
}
