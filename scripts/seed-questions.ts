import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { connectToDatabase, disconnectFromDatabase } from "@/lib/db";
import { AchievementModel, QuestionModel } from "@/lib/db/models";
import { ACHIEVEMENT_CATALOG } from "@/features/aiq/achievements";

dotenv.config({ path: ".env.local" });

interface SeedQuestion {
  id: string;
  mode: "visual" | "text";
  content: string;
  mediaUrl: string | null;
  correctAnswer: "human" | "ai";
  category: string;
  difficulty: number;
  explanation: string;
  source: string;
  provenance: string;
  license: string;
  isPublished: boolean;
}

async function main() {
  await connectToDatabase();
  const seedPath = path.join(process.cwd(), "drizzle", "questions-seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const items = JSON.parse(raw) as SeedQuestion[];

  console.log(`Seeding ${items.length} questions...`);

  for (const item of items) {
    const { id, ...fields } = item;
    await QuestionModel.updateOne(
      { id },
      {
        $set: fields,
        $setOnInsert: { id, createdAt: new Date() },
      },
      { upsert: true }
    ).exec();
  }

  for (const ach of ACHIEVEMENT_CATALOG) {
    await AchievementModel.updateOne(
      { code: ach.code },
      {
        $set: {
          id: ach.code,
          code: ach.code,
          name: ach.name,
          description: ach.description,
          icon: ach.icon,
          criteria: ach.criteria,
        },
      },
      { upsert: true }
    ).exec();
  }

  console.log(
    `Seeded ${items.length} questions and ${ACHIEVEMENT_CATALOG.length} achievements successfully.`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectFromDatabase();
  });
