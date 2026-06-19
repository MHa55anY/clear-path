import pool from "../lib/db/client";
import { embedText } from "../agents/policy-rag/embeddings";

const POLICY_DOCS = [
  {
    source: "platform_policy",
    content: `Platform Campaign Policy:
Prohibited categories include: political campaigns, gambling, alcohol, weapons, and adult content.
All campaigns must have a clear, verifiable beneficiary.
Campaigns raising funds for individuals must include documentation of need.
Duplicate campaigns for the same cause are not permitted.
Campaign creators must verify their identity before withdrawing funds above $5,000.`,
  },
  {
    source: "zakat_rules",
    content: `Zakat Eligibility Rules:
The eight categories of Zakat recipients (asnaf) are: the poor (fuqara), the needy (masakin), 
Zakat administrators, those whose hearts are to be reconciled, those in bondage, 
the debt-ridden, in the cause of Allah (fi sabilillah), and the wayfarer (ibn al-sabil).
Medical emergencies qualify under the needy (masakin) category.
Educational campaigns may qualify under fi sabilillah if they serve Islamic education.
Business loans do not qualify for Zakat.
Campaigns for mosques and Islamic institutions qualify under fi sabilillah.`,
  },
  {
    source: "country_restrictions",
    content: `Country Restrictions:
The platform cannot process campaigns involving: North Korea, Iran (subject to OFAC sanctions),
Syria (certain restrictions apply), Cuba.
Additional KYC verification required for campaigns involving: Pakistan, Bangladesh, Nigeria, Somalia.
All campaigns must comply with the laws of both the creator's country and the beneficiary's country.
Campaigns involving international fund transfers must comply with FATF guidelines.`,
  },
];

async function seedPolicy() {
  console.log("Seeding policy chunks...");

  for (const doc of POLICY_DOCS) {
    const paragraphs = doc.content
      .split("\n")
      .filter((p) => p.trim().length > 20);

    for (let i = 0; i < paragraphs.length; i++) {
      const content = paragraphs[i].trim();
      console.log(`Embedding chunk ${i} from ${doc.source}...`);
      const embedding = await embedText(content);

      await pool.query(
        `INSERT INTO policy_chunks (source, chunk_index, content, embedding)
         VALUES ($1, $2, $3, $4::vector)
         ON CONFLICT (source, chunk_index) DO UPDATE SET content = $3, embedding = $4::vector`,
        [doc.source, i, content, JSON.stringify(embedding)],
      );
    }

    console.log(`✓ Seeded ${paragraphs.length} chunks from ${doc.source}`);
  }

  await pool.end();
}

seedPolicy().catch(console.error);
