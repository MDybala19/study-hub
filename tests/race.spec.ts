import { expect, test } from "@playwright/test";

test("50 concurrent posts are all saved", async ({ request }) => {
  const endpoint = process.env.ENDPOINT ?? "/api/tasks";
  const url = `http://localhost:3000${endpoint}`;
  const sent = 50;
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const texts = Array.from({ length: sent }, (_, i) => `race-${stamp}-${i}`);

  const started = Date.now();
  const responses = await Promise.all(
    texts.map((text) =>
      request.post(url, {
        data: { text },
      }),
    ),
  );
  const ms = Date.now() - started;

  let notOk = 0;
  let failStatus = "";
  let failBody = "";
  for (const res of responses) {
    if (!res.ok()) {
      notOk += 1;
      if (failStatus === "") {
        failStatus = String(res.status());
        failBody = await res.text();
      }
    }
  }

  const list = await (await request.get(url)).json();
  const savedTexts = new Set(
    (Array.isArray(list) ? list : []).map((task: { text?: string }) => task.text),
  );
  const saved = texts.filter((text) => savedTexts.has(text)).length;
  const lost = sent - saved;

  console.log(
    `endpoint=${endpoint} sent=${sent} saved=${saved} lost=${lost} not ok=${notOk} ms=${ms} status=${failStatus} body=${JSON.stringify(failBody)}`,
  );

  expect(lost).toBe(0);
});
