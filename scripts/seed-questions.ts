import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";
import { achievements, questions } from "@/drizzle/schema";
import { ACHIEVEMENT_CATALOG } from "@/features/aiq/achievements";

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
  const seedPath = path.join(process.cwd(), "drizzle", "questions-seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const items = JSON.parse(raw) as SeedQuestion[];

  console.log(`Seeding ${items.length} questions...`);

  for (const item of items) {
    await db
      .insert(questions)
      .values({
        id: item.id,
        mode: item.mode,
        content: item.content,
        mediaUrl: item.mediaUrl,
        correctAnswer: item.correctAnswer,
        category: item.category,
        difficulty: item.difficulty,
        explanation: item.explanation,
        source: item.source,
        provenance: item.provenance,
        license: item.license,
        isPublished: item.isPublished,
      })
      .onConflictDoUpdate({
        target: questions.id,
        set: {
          mode: item.mode,
          content: item.content,
          mediaUrl: item.mediaUrl,
          correctAnswer: item.correctAnswer,
          category: item.category,
          difficulty: item.difficulty,
          explanation: item.explanation,
          source: item.source,
          provenance: item.provenance,
          license: item.license,
          isPublished: item.isPublished,
        },
      });
  }

  for (const ach of ACHIEVEMENT_CATALOG) {
    await db
      .insert(achievements)
      .values({
        id: ach.code,
        code: ach.code,
        name: ach.name,
        description: ach.description,
        icon: ach.icon,
        criteria: ach.criteria,
      })
      .onConflictDoUpdate({
        target: achievements.code,
        set: {
          name: ach.name,
          description: ach.description,
          icon: ach.icon,
          criteria: ach.criteria,
        },
      });
  }

  console.log(
    `Seeded ${items.length} questions and ${ACHIEVEMENT_CATALOG.length} achievements successfully.`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
