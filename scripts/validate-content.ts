import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const seedQuestionSchema = z.object({
  id: z.string().min(3),
  mode: z.enum(["visual", "text"]),
  content: z.string().min(8),
  mediaUrl: z.string().nullable(),
  correctAnswer: z.enum(["human", "ai"]),
  category: z.string().min(2),
  difficulty: z.number().int().min(50).max(200),
  explanation: z.string().min(15),
  source: z.string().min(3),
  provenance: z.string().min(5),
  license: z.string().min(3),
  isPublished: z.boolean(),
});

function main() {
  const seedPath = path.join(process.cwd(), "drizzle", "questions-seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const items = JSON.parse(raw) as unknown[];

  const seenIds = new Set<string>();
  let visualHuman = 0;
  let visualAi = 0;
  let textHuman = 0;
  let textAi = 0;

  for (let i = 0; i < items.length; i++) {
    const parsed = seedQuestionSchema.safeParse(items[i]);
    if (!parsed.success) {
      console.error(`Invalid item at index ${i}:`, parsed.error.flatten());
      process.exit(1);
    }

    const q = parsed.data;
    if (seenIds.has(q.id)) {
      console.error(`Duplicate question ID: ${q.id}`);
      process.exit(1);
    }
    seenIds.add(q.id);

    if (q.mode === "visual") {
      if (!q.mediaUrl) {
        console.error(`Visual question ${q.id} missing mediaUrl`);
        process.exit(1);
      }
      if (q.mediaUrl.startsWith("/")) {
        const localFile = path.join(process.cwd(), "public", q.mediaUrl);
        if (!fs.existsSync(localFile)) {
          console.error(`Missing local image for ${q.id}: ${localFile}`);
          process.exit(1);
        }
      }
      if (q.correctAnswer === "human") visualHuman++;
      else visualAi++;
    } else {
      if (q.content.length < 150) {
        console.error(`Text question ${q.id} too short (${q.content.length} chars)`);
        process.exit(1);
      }
      if (q.correctAnswer === "human") textHuman++;
      else textAi++;
    }
  }

  console.log("Content validation passed!");
  console.log({
    total: items.length,
    visualHuman,
    visualAi,
    textHuman,
    textAi,
  });

  if (items.length < 100) {
    console.error("Expected at least 100 total curated questions.");
    process.exit(1);
  }
}

main();
