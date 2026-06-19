import pool from "../lib/db/client";
import { OFACAdapter } from "../agents/sanctions/adapters/ofac.adapter";
import { UNAdapter } from "../agents/sanctions/adapters/un.adapter";

async function seedSanctions() {
  console.log("Seeding sanctions data...");

  const adapters = [new OFACAdapter(), new UNAdapter()];

  for (const adapter of adapters) {
    console.log(`Fetching ${adapter.source}...`);
    const entries = await adapter.fetch();
    console.log(`Parsed ${entries.length} entries from ${adapter.source}`);

    const batchSize = 100;
    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      await Promise.all(
        batch.map((entry) =>
          pool.query(
            `INSERT INTO sanctions_entries
              (source, entry_type, name, aliases, countries, listed_on, raw)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [
              entry.source,
              entry.entryType,
              entry.name,
              entry.aliases,
              entry.countries,
              entry.listedOn ?? null,
              JSON.stringify(entry.raw),
            ],
          ),
        ),
      );
    }
    console.log(`✓ Seeded ${entries.length} ${adapter.source} entries`);
  }

  await pool.end();
}

seedSanctions().catch(console.error);
