/**
 * Veřejné hodnoty (NEXT_PUBLIC_*) – Next.js je při buildu vloží do klientského kódu.
 * Nepatří sem nic tajného.
 */
export const publicEnv = {
  googleCalendarId: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID ?? "",
  googleDriveFolderId: process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID ?? "",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
} as const;
