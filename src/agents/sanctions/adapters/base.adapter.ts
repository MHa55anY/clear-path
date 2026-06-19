export interface SanctionsEntry {
  id?: string;
  source: "OFAC" | "UN";
  entryType: "individual" | "entity";
  name: string;
  aliases: string[];
  countries: string[];
  listedOn?: Date;
  raw: unknown;
}

export interface SanctionsAdapter {
  source: "OFAC" | "UN";
  fetch(): Promise<SanctionsEntry[]>;
}
