import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("docs/database/schema.sql", "utf8")
  .split("\n")
  .map((l) => l.replace(/--.*$/, "")) // drop comments
  .join("\n");

describe("database schema", () => {
  it("never runs an UPDATE or DELETE without WHERE (Supabase's API connections reject it: 'UPDATE requires a WHERE clause')", () => {
    const statements =
      sql.match(
        /\b(update\s+(public\.)?\w+(\s+\w+)?\s+set\b|delete\s+from\s+(public\.)?\w+)[^;]*;/gi,
      ) ?? [];
    expect(statements.length).toBeGreaterThan(5);
    const bad = statements.filter((s) => !/\bwhere\b/i.test(s));
    expect(bad, `statements without WHERE:\n${bad.join("\n")}`).toEqual([]);
  });

  it("allows exactly the six team roles and maps each to a permission tier", () => {
    const check = /role in \(([^)]*)\)/.exec(sql)?.[1] ?? "";
    const roles = check.split(",").map((r) => r.trim().replace(/'/g, ""));
    expect(roles.sort()).toEqual([
      "admin",
      "assistant_manager",
      "executive",
      "intern",
      "manager",
      "user",
    ]);
    for (const r of roles) expect(sql).toMatch(new RegExp(`'${r}'`));
    expect(sql).toMatch(/when 'executive' then 'manager'/);
    expect(sql).toMatch(/when 'assistant_manager' then 'manager'/);
  });
});
