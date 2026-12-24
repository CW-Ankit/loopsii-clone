import dotenv from "dotenv";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { appState, users, workspaces } from "./schema";
import { createSeedState } from "../lib/seed-data";

dotenv.config({ path: ".env.local" });
dotenv.config();

async function main() {
  const db = getDb();
  const seed = createSeedState();

  // Upsert demo user & workspace into normalized tables
  await db
    .insert(users)
    .values({
      id: seed.user.id,
      name: seed.user.name,
      email: seed.user.email,
      role: seed.user.role,
      image: seed.user.avatarUrl ?? null,
    })
    .onConflictDoNothing();

  await db
    .insert(workspaces)
    .values({
      id: seed.workspace.id,
      name: seed.workspace.name,
      slug: seed.workspace.slug,
      ownerId: seed.user.id,
      businessName: seed.workspace.businessName,
      businessEmail: seed.workspace.businessEmail,
      businessAddress: seed.workspace.businessAddress,
      taxId: seed.workspace.taxId,
      defaultCurrency: seed.workspace.defaultCurrency,
      defaultHourlyRateCents: seed.workspace.defaultHourlyRateCents,
      monthlyIncomeGoalCents: seed.workspace.monthlyIncomeGoalCents,
      plan: seed.workspace.plan,
    })
    .onConflictDoNothing();

  // Seed or preserve app_state snapshot
  const existing = await db
    .select()
    .from(appState)
    .where(eq(appState.id, "default"))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(appState).values({
      id: "default",
      data: seed,
    });
    console.log("Seeded app_state='default' in Neon Postgres.");
  } else {
    console.log("app_state='default' already exists in Neon Postgres.");
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
