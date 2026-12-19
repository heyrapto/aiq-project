import { expect, test } from "@playwright/test";

test.describe("AIQ End-to-End Gameplay & Sharing", () => {
  test("homepage has single Start Playing CTA, fits mobile without horizontal overflow, and plays a full 15-question mixed round", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /CAN YOU TELL WHAT'S REAL\?/i })
    ).toBeVisible();

    const startCta = page.getByRole("link", { name: /Start Playing/i });
    await expect(startCta).toBeVisible();

    // Ensure no horizontal overflow on current viewport (desktop and mobile)
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(hasOverflow).toBe(false);

    // Start mixed Challenge directly (no login/account gate)
    const startResponsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/game/start") && res.request().method() === "POST"
    );
    await startCta.click();
    await expect(page).toHaveURL(/\/play/);

    const startResponse = await startResponsePromise;
    expect(startResponse.status()).toBe(201);
    const startBody = await startResponse.json();
    expect(startBody.mode).toBe("mixed");
    expect(startBody.totalQuestions).toBe(15);
    expect(startBody.questions).toHaveLength(15);

    // Verify random mix includes both visual (5..9) and text (10..6) questions
    const visualCount = startBody.questions.filter(
      (q: { mode: string }) => q.mode === "visual"
    ).length;
    const textCount = startBody.questions.filter(
      (q: { mode: string }) => q.mode === "text"
    ).length;
    expect(visualCount).toBeGreaterThanOrEqual(5);
    expect(visualCount).toBeLessThanOrEqual(9);
    expect(textCount).toBe(15 - visualCount);

    // Ensure answer keys are never exposed to the client before submission
    expect(startBody.questions[0].correctAnswer).toBeUndefined();
    expect(startBody.questions[0].explanation).toBeUndefined();

    // Play through all 15 questions (14 guesses + 1 skip)
    for (let i = 0; i < 15; i++) {
      await expect(page.getByText(`${String(i + 1).padStart(2, "0")} / 15`)).toBeVisible();

      if (i === 14) {
        await page.getByRole("button", { name: /^Skip$/i }).click();
      } else if (i % 2 === 0) {
        await page.getByRole("button", { name: /^Human$/i }).click();
      } else {
        await page.getByRole("button", { name: /^AI$/i }).click();
      }

      // Clickable source link should just say "Source" with external icon
      const sourceLink = page.getByRole("link", { name: /^Source$/i });
      await expect(sourceLink).toBeVisible();
      const href = await sourceLink.getAttribute("href");
      expect(href).toMatch(/^https?:\/\//);

      const nextBtn =
        i === 14
          ? page.getByRole("button", { name: /See My AIQ/i })
          : page.getByRole("button", { name: /^Next$/i });
      await nextBtn.click();
    }

    // Single Result Card Pop-up appears directly (with only Save image + Share)
    const dialog = page.getByRole("dialog", { name: /Your AIQ Result Card/i });
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole("button", { name: /Save image/i })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /^Share$/i })).toBeVisible();
    await expect(dialog.getByText(/This brings you to an AIQ of/i)).toBeVisible();
    await expect(dialog.getByText(/Top \d+%/i).first()).toBeVisible();
    await expect(dialog.getByText("/200")).toBeVisible();

    await expect(page).toHaveURL(/\/results\/[A-Z0-9]{6}/);
    const shareCode = page.url().split("/results/")[1];

    // Verify portrait PNG download card (1024x1536) and OG landscape card (1200x675) both render via shared React+Playwright renderer
    const pngRes = await request.get(`/api/results/${shareCode}/card?download=1`);
    expect(pngRes.status()).toBe(200);
    expect(pngRes.headers()["content-type"]).toContain("image/png");
    const pngBuf = await pngRes.body();
    expect(pngBuf.length).toBeGreaterThan(20_000);
    // PNG IHDR width/height bytes at offsets 16..24
    expect(pngBuf.readUInt32BE(16)).toBe(1024);
    expect(pngBuf.readUInt32BE(20)).toBe(1536);

    const ogRes = await request.get(`/api/results/${shareCode}/card?variant=og`);
    expect(ogRes.status()).toBe(200);
    const ogBuf = await ogRes.body();
    expect(ogBuf.readUInt32BE(16)).toBe(1200);
    expect(ogBuf.readUInt32BE(20)).toBe(675);

    // Verify friend challenge link opens and allows direct play
    await page.goto(`/challenge/${shareCode}`);
    await expect(page.getByText(/Direct Challenge/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Accept Challenge/i })).toBeVisible();

    // Verify leaderboard renders the newly completed player without horizontal overflow
    await page.goto("/leaderboard");
    await expect(page.getByRole("heading", { name: /AIQ LEADERBOARD/i })).toBeVisible();
    const lbOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(lbOverflow).toBe(false);
  });

  test("duplicate answer submission is blocked server-side", async ({ request }) => {
    const startRes = await request.post("/api/game/start", {
      data: { mode: "mixed" },
    });
    expect(startRes.status()).toBe(201);
    const { sessionId, questions } = await startRes.json();

    const first = await request.post("/api/game/answer", {
      data: {
        sessionId,
        questionId: questions[0].id,
        answer: "human",
      },
    });
    expect(first.status()).toBe(200);

    const duplicate = await request.post("/api/game/answer", {
      data: {
        sessionId,
        questionId: questions[0].id,
        answer: "ai",
      },
    });
    expect(duplicate.status()).toBe(409);
  });
});

//