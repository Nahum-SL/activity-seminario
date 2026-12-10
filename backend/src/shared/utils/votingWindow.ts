
/**
 * Utilities for evaluating an election's voting window.
 *
 * All date and time comparisons are performed using the
 * `America/Lima` time zone, regardless of the server's local time zone.
 *
 * Expected formats:
 * - votingDate: YYYY-MM-DD
 * - startTime: HH:mm:ss
 * - endTime: HH:mm:ss
 *
 * The voting interval follows a half-open range:
 * `[startTime, endTime)`.
 *
 * This means voting is allowed at the exact start time but
 * rejected at the exact end time.
 */

const limaFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/**
 * Defines the date and time boundaries of an election.
 *
 * @property votingDate - Election date in `YYYY-MM-DD` format.
 * @property startTime - Voting start time in `HH:mm:ss` format.
 * @property endTime - Voting end time in `HH:mm:ss` format.
 */
export interface VotingWindow {
  votingDate: string;
  startTime: string;
  endTime: string;
}

/**
 * Returns the current date and time formatted in the Lima time zone.
 *
 * @param now - Reference timestamp. Defaults to the current system time.
 * @returns A normalized `YYYY-MM-DD HH:mm:ss` string.
 */
const limaNow = (now: Date): string => {
  const parts = Object.fromEntries(
    limaFormatter.formatToParts(now).map(({ type, value }) => [
      type,
      value,
    ]),
  );

  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
};

/**
 * Checks whether the election's voting start time has been reached.
 *
 * @param window - Election voting window.
 * @param now - Reference timestamp. Defaults to the current system time.
 * @returns `true` when the current Lima date and time are greater than
 * or equal to the configured voting start.
 */
export const hasStarted = (
  { votingDate, startTime }: VotingWindow,
  now = new Date(),
): boolean => limaNow(now) >= `${votingDate} ${startTime}`;

/**
 * Checks whether the election's voting end time has been reached.
 *
 * @param window - Election voting window.
 * @param now - Reference timestamp. Defaults to the current system time.
 * @returns `true` when the current Lima date and time are greater than
 * or equal to the configured voting end.
 */
export const hasEnded = (
  { votingDate, endTime }: VotingWindow,
  now = new Date(),
): boolean => limaNow(now) >= `${votingDate} ${endTime}`;

/**
 * Determines whether voting is currently available.
 *
 * Voting is available only when the start time has been reached
 * and the end time has not yet been reached.
 *
 * @param window - Election voting window.
 * @param now - Reference timestamp. Defaults to the current system time.
 * @returns `true` if voting is currently open; otherwise, `false`.
 */
export const isVotingOpen = (
  window: VotingWindow,
  now = new Date(),
): boolean => hasStarted(window, now) && !hasEnded(window, now);
