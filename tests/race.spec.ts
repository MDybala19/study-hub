import { test, expect } from "@playwright/test";

test("concurrent POSTs keep all race- texts", async ({ request }) => {
  const endpoint = process.env.ENDPOINT || "/api/tasks";
  const url = new URL(endpoint, "http://localhost:3000").toString();
  const sent = 50;
  const stamp = Date.now();
  const texts = Array.from({ length: sent }, (_, i) => `race-${stamp}-${i}`);
  const start = Date.now();

  const results = await Promise.all(
    texts.map((text) =>
      request.post(url, {
        data: { text },
      }),
    ),
  );

  const notOk = results.filter((r) => !r.ok()).length;

  const listRes = await request.get(url);
  expect(listRes.ok()).toBeTruthy();
  const tasks: { text: string }[] = await listRes.json();
  const wanted = new Set(texts);
  const saved = tasks.filter((t) => wanted.has(t.text)).length;
  const lost = sent - saved;
  const ms = Date.now() - start;

  console.log(`${endpoint}, ${sent}, ${saved}, ${lost}, ${notOk}, ${ms}`);

  expect(lost).toBe(0);
});
