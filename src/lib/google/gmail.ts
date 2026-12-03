/** Otevře nový e-mail v Gmailu s předvyplněným předmětem a textem (bez adresátů). */
export function gmailComposeUrl(subject: string, body: string): string {
  const params = new URLSearchParams({ view: "cm", fs: "1", su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
