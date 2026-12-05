import { test, expect } from "@playwright/test";

const endpoint = process.env.ENDPOINT || "/api/tasks";
const baseURL = process.env.BASE_URL || "http://localhost:3000";

test("50 concurrent POSTs lose no writes", async ({ playwright }) => {
  const request = await playwright.request.newContext({ baseURL });
  const sent = 50;
  const texts = Array.from(
    { length: sent },
    (_, i) => `race-${i}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const started = Date.now();
  const posts = await Promise.all(
    texts.map((text) => request.post(endpoint, { data: { text } })),
  );
  const notOk = posts.filter((r) => !r.ok()).length;

  const list = await request.get(endpoint);
  expect(list.ok()).toBeTruthy();
  const tasks: { text: string }[] = await list.json();
  const savedSet = new Set(tasks.map((t) => t.text));
  const saved = texts.filter((t) => savedSet.has(t)).length;
  const lost = sent - saved;
  const ms = Date.now() - started;

  console.log(
    `${endpoint} sent=${sent} saved=${saved} lost=${lost} not ok=${notOk} ms=${ms}`,
  );

  await request.dispose();
  expect(lost).toBe(0);
});
