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

    for (const { title, offset, status } of elections) {
      const [electionId] = await trx("elections").insert({
        title,
        objective: `Elect the ${title}`,
        voting_date: limaDate(offset),
        start_time: "00:00:00",
        end_time: "23:59:59",
        period_start: "2027-01-01",
        period_end: "2027-06-30",
        status,
      });

      for (let c = 1; c <= 3; c++) {
        const [candidateId] = await trx("candidates").insert({
          election_id: electionId,
          name: `Team ${c}`,
          slogan: `Slogan ${c}`,
        });
        await trx("proposals").insert(
          [1, 2, 3].map((p) => ({
            candidate_id: candidateId,
            description: `Proposal ${p}`,
          })),
        );
      }
    }
  });
}
