import { parseStringPromise } from "xml2js";
import { SanctionsAdapter, SanctionsEntry } from "./base.adapter";

export class OFACAdapter implements SanctionsAdapter {
  source = "OFAC" as const;

  async fetch(): Promise<SanctionsEntry[]> {
    const res = await fetch(
      "https://www.treasury.gov/ofac/downloads/sdn.xml"
    );
    const xml = await res.text();
    return this.parse(xml);
  }

  async parse(xml: string): Promise<SanctionsEntry[]> {
    const parsed = await parseStringPromise(xml, {
      explicitArray: false,
      mergeAttrs: true,
    });

    const entries: SanctionsEntry[] = [];
    const sdnList = parsed?.sdnList;
    if (!sdnList) return entries;

    const sdnEntries = Array.isArray(sdnList.sdnEntry)
      ? sdnList.sdnEntry
      : sdnList.sdnEntry
        ? [sdnList.sdnEntry]
        : [];

    for (const entry of sdnEntries) {
      const firstName = entry.firstName ?? "";
      const lastName = entry.lastName ?? "";
      const name = [firstName, lastName].filter(Boolean).join(" ").trim();
      if (!name) continue;

      const akaList = entry.akaList?.aka;
      const aliases: string[] = [];
      if (akaList) {
        const akas = Array.isArray(akaList) ? akaList : [akaList];
        for (const aka of akas) {
          const akaName = [aka.firstName, aka.lastName]
            .filter(Boolean)
            .join(" ")
            .trim();
          if (akaName) aliases.push(akaName);
        }
      }

      const sdnType = (entry.sdnType as string) ?? "Individual";
      const entryType =
        sdnType.toLowerCase() === "entity" ? "entity" : "individual";

      entries.push({
        source: "OFAC",
        entryType,
        name,
        aliases,
        countries: [],
        raw: entry,
      });
    }

    return entries;
  }
}
