import { parseStringPromise } from "xml2js";
import { SanctionsAdapter, SanctionsEntry } from "./base.adapter";

export class UNAdapter implements SanctionsAdapter {
  source = "UN" as const;

  async fetch(): Promise<SanctionsEntry[]> {
    const res = await fetch(
      "https://scsanctions.un.org/resources/xml/en/consolidated.xml",
    );
    const text = await res.text();
    return this.parse(text);
  }

  async parse(raw: string): Promise<SanctionsEntry[]> {
    const parsed = await parseStringPromise(raw, {
      explicitArray: false,
      mergeAttrs: true,
    });

    const entries: SanctionsEntry[] = [];
    const root = parsed?.CONSOLIDATED_LIST;
    if (!root) return entries;

    const individuals = root.INDIVIDUALS?.INDIVIDUAL;
    const individualList = individuals
      ? Array.isArray(individuals)
        ? individuals
        : [individuals]
      : [];

    for (const ind of individualList) {
      const name =
        ind.FIRST_NAME && ind.SECOND_NAME
          ? `${ind.FIRST_NAME} ${ind.SECOND_NAME}`.trim()
          : (ind.NAME1 as string) ?? (ind.FIRST_NAME as string) ?? "";
      if (!name) continue;

      const aliases: string[] = [];
      const aka = ind.INDIVIDUAL_ALIAS;
      if (aka) {
        const akas = Array.isArray(aka) ? aka : [aka];
        for (const a of akas) {
          const aliasName = (a.ALIAS_NAME as string) ?? "";
          if (aliasName) aliases.push(aliasName);
        }
      }

      entries.push({
        source: "UN",
        entryType: "individual",
        name,
        aliases,
        countries: ind.NATIONALITY?.VALUE
          ? [ind.NATIONALITY.VALUE as string]
          : [],
        raw: ind,
      });
    }

    const entities = root.ENTITIES?.ENTITY;
    const entityList = entities
      ? Array.isArray(entities)
        ? entities
        : [entities]
      : [];

    for (const ent of entityList) {
      const name = (ent.FIRST_NAME as string) ?? (ent.NAME as string) ?? "";
      if (!name) continue;

      entries.push({
        source: "UN",
        entryType: "entity",
        name,
        aliases: [],
        countries: [],
        raw: ent,
      });
    }

    return entries;
  }
}
