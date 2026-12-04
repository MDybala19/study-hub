import { test, expect } from "@playwright/test";

const endpoint = process.env.ENDPOINT || "/api/tasks";
const baseURL = process.env.BASE_URL || "http://localhost:3000";

test("50 concurrent POSTs lose no race- texts", async ({ request }) => {
  const sent = 50;
  const stamp = Date.now();
  const texts = Array.from({ length: sent }, (_, i) => `race-${stamp}-${i}`);

  const started = Date.now();
  const posts = await Promise.all(
    texts.map((text) =>
      request.post(`${baseURL}${endpoint}`, { data: { text } }),
    ),
  );
  const notOk = posts.filter((r) => !r.ok()).length;

  const listRes = await request.get(`${baseURL}${endpoint}`);
  expect(listRes.ok()).toBeTruthy();
  const tasks: { text: string }[] = await listRes.json();
  const savedSet = new Set(tasks.map((t) => t.text));
  const saved = texts.filter((t) => savedSet.has(t)).length;
  const lost = sent - saved;
  const ms = Date.now() - started;

  console.log(`${endpoint} ${sent} ${saved} ${lost} ${notOk} ${ms}`);

  expect(lost).toBe(0);
});
