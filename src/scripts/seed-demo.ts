import pool from "../lib/db/client";
import { campaignsRepository } from "../modules/campaigns/campaigns.repository";

const DEMO_CAMPAIGNS = [
  {
    title: "Rebuild Al-Noor Islamic School — Penang",
    description:
      "We are raising funds to rebuild classrooms damaged in recent flooding. The school serves 400 students and has been operating for 15 years with full documentation from the state education board.",
    creatorName: "Ahmad Rahman",
    creatorEmail: "ahmad@alnoor.edu.my",
    organization: "Al-Noor Islamic School",
    country: "Malaysia",
    category: "Education",
    goalAmount: 25000,
    urls: ["https://alnoor.edu.my"],
  },
  {
    title: "Emergency Medical Fund",
    description:
      "Urgent help needed immediately!!! Send money now before it's too late. Funds will go to someone in need somewhere.",
    creatorName: "John Smith",
    creatorEmail: "john@email.com",
    country: "United States",
    category: "Medical",
    goalAmount: 50000,
  },
  {
    title: "Relief for Families in Rural Pakistan",
    description:
      "Providing food packages and shelter materials for displaced families in Khyber Pakhtunkhwa. Partnering with local NGOs with verified distribution channels.",
    creatorName: "Fatima Khan",
    creatorEmail: "fatima@relief-pk.org",
    organization: "Pakistan Relief Network",
    country: "Pakistan",
    category: "Emergency Relief",
    goalAmount: 75000,
    beneficiary: "Displaced families in KP province",
  },
  {
    title: "Community Support Initiative",
    description:
      "Fundraising for community programs. Beneficiary details to be confirmed after campaign launch.",
    creatorName: "Osama bin Laden",
    creatorEmail: "contact@example.org",
    country: "Unknown",
    category: "Community",
    goalAmount: 100000,
    beneficiary: "Various",
  },
];

async function seedDemo() {
  console.log("Seeding demo campaigns...");

  for (const c of DEMO_CAMPAIGNS) {
    const created = await campaignsRepository.create(c);
    console.log(`✓ Created: ${created.title} (${created.id})`);
  }

  await pool.end();
}

seedDemo().catch(console.error);
