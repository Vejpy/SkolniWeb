export type Role = "teacher" | "student";

export type SessionPayload =
  | { role: "teacher"; name: string; expiresAt: string }
  | { role: "student"; studentId: number; name: string; expiresAt: string };

export type TeacherSession = Extract<SessionPayload, { role: "teacher" }>;
export type StudentSession = Extract<SessionPayload, { role: "student" }>;
