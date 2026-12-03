import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("employees", (t) => {
    t.bigIncrements("id");
    t.specificType("dni", "char(8)").notNullable().unique();
    t.string("last_name", 120).notNullable();
    t.string("first_name", 120).notNullable();
    t.enu("gender", ["M", "F"]).notNullable();
    t.date("birth_date").notNullable();
    t.enu("contract_type", ["DIRECT", "THIRD_PARTY"]).notNullable();
    t.timestamps(true, true);
  });

  await knex.schema.createTable("elections", (t) => {
    t.bigIncrements("id");
    t.string("title", 150).notNullable();
    t.text("objective").notNullable();
    t.date("voting_date").notNullable();
    t.time("start_time").notNullable();
    t.time("end_time").notNullable();
    t.date("period_start").notNullable();
    t.date("period_end").notNullable();
    t.enu("status", ["DRAFT", "PUBLISHED", "CANCELLED"])
      .notNullable()
      .defaultTo("DRAFT");
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    
    t.check("?? > ??", ["end_time", "start_time"]);
    t.check("?? >= ??", ["period_end", "period_start"]);
  });

  await knex.schema.createTable("candidates", (t) => {
    t.bigIncrements("id");
    t.bigInteger("election_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("elections")
      .onDelete("CASCADE");
    t.string("name", 120).notNullable();
    t.string("slogan", 191).notNullable();

    t.unique(["election_id", "slogan"]);
    t.unique(["id", "election_id"]); // target of the composite FK in votes
  });

  await knex.schema.createTable("proposals", (t) => {
    t.bigIncrements("id");
    t.bigInteger("candidate_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("candidates")
      .onDelete("CASCADE");
    t.string("description", 500).notNullable();
  });

  await knex.schema.createTable("votes", (t) => {
    t.bigIncrements("id");
    t.bigInteger("election_id").unsigned().notNullable();
    t.bigInteger("employee_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("employees");
    t.bigInteger("candidate_id").unsigned().notNullable();
    t.timestamp("voted_at").notNullable().defaultTo(knex.fn.now());
    t.foreign(["candidate_id", "election_id"])
      .references(["id", "election_id"])
      .inTable("candidates");
    t.unique(["employee_id", "election_id"]); // one vote per election
    t.index(["election_id", "candidate_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  for (const table of [
    "votes",
    "proposals",
    "candidates",
    "elections",
    "employees",
  ]) {
    await knex.schema.dropTableIfExists(table);
  }
}
