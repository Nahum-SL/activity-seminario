
import type { Knex } from "knex";

const DAY_MS = 86_400_000;

const limaDate = (offsetDays: number): string =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(
    Date.now() + offsetDays * DAY_MS,
  );

export async function seed(knex: Knex): Promise<void> {
  // Destructive: never run against real data.
  if (process.env.NODE_ENV === "production")
    throw new Error("Seeding is disabled in production");

  await knex.transaction(async (trx) => {
    for (const table of [
      "votes",
      "proposals",
      "candidates",
      "elections",
      "employees",
    ]) {
      await trx(table).del();
    }

    // Employees
    await trx("employees").insert(
      Array.from({ length: 30 }, (_, i) => ({
        dni: String(90_000_001 + i),
        first_name: `Employee ${i + 1}`,
        last_name: "Test",
        gender: i % 2 === 0 ? "F" : "M",
        birth_date: "1990-01-15",
        contract_type: i % 3 === 0 ? "THIRD_PARTY" : "DIRECT",
      })),
    );

    // Past, open today, and upcoming draft.
    const elections = [
      { title: "Safety Committee", offset: -7, status: "PUBLISHED" },
      { title: "Welfare Committee", offset: 0, status: "PUBLISHED" },
      { title: "Culture Committee", offset: 7, status: "DRAFT" },
    ];

    let safetyElectionId: number | undefined;
    const safetyCandidateIds: number[] = [];

    for (const { title, offset, status } of elections) {
      const [rawElectionId] = await trx("elections").insert({
        title,
        objective: `Elect the ${title}`,
        voting_date: limaDate(offset),
        start_time: "00:00:00",
        end_time: "23:59:59",
        period_start: "2027-01-01",
        period_end: "2027-06-30",
        status,
      });

      const electionId = Number(rawElectionId);

      if (title === "Safety Committee") {
        safetyElectionId = electionId;
      }

      for (let c = 1; c <= 3; c++) {
        const [rawCandidateId] = await trx("candidates").insert({
          election_id: electionId,
          name: `Team ${c}`,
          slogan: `Slogan ${c}`,
        });

        const candidateId = Number(rawCandidateId);

        if (title === "Safety Committee") {
          safetyCandidateIds.push(candidateId);
        }

        await trx("proposals").insert(
          [1, 2, 3].map((p) => ({
            candidate_id: candidateId,
            description: `Proposal ${p}`,
          })),
        );
      }
    }

    // Safety Committee votes
    if (safetyElectionId === undefined || safetyCandidateIds.length !== 3) {
      throw new Error("Safety Committee seed data is incomplete");
    }

    const employees = await trx("employees")
      .select("id")
      .orderBy("id", "asc");

    const voteDistribution = [12, 10, 8];
    let employeeIndex = 0;

    const votes = safetyCandidateIds.flatMap((candidateId, index) => {
      const candidateVotes = Array.from(
        { length: voteDistribution[index]! },
        () => {
          const employee = employees[employeeIndex++];

          if (!employee) {
            throw new Error("Not enough employees to generate votes");
          }

          const voteTime = String(8 + Math.floor(employeeIndex / 60))
            .padStart(2, "0");

          const voteMinute = String(employeeIndex % 60).padStart(2, "0");

          return {
            election_id: safetyElectionId,
            employee_id: employee.id,
            candidate_id: candidateId,
            voted_at: `${limaDate(-7)} ${voteTime}:${voteMinute}:00`,
          };
        },
      );

      return candidateVotes;
    });

    await trx("votes").insert(votes);
  });
}
