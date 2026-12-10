/**
 * Formatea la fecha horaria a la fecha de lima
 */
const limaFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Lima",
  dateStyle: "short",
  timeStyle: "medium",
});

/**
 * Opciones para votar
 */
export interface VotingWindow {
  votingDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
}

const limaNow = (now: Date): string => limaFormatter.format(now);

export const hasStarted = (
  { votingDate, startTime }: VotingWindow,
  now = new Date(),
) => limaNow(now) >= `${votingDate} ${startTime}`;

export const hasEnded = (
  { votingDate, endTime }: VotingWindow,
  now = new Date(),
) => limaNow(now) >= `${votingDate} ${endTime}`;

export const isVotingOpen = (window: VotingWindow, now = new Date()) =>
  hasStarted(window, now) && !hasEnded(window, now);
