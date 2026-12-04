import { expect, test } from '@playwright/test';

const baseURL = 'http://localhost:3000';
const endpoint = process.env.ENDPOINT ?? '/api/tasks';

test('50 concurrent task creates are all saved', async ({ request }) => {
  const sent = 50;
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const texts = Array.from({ length: sent }, (_, i) => `race-${stamp}-${i}`);

  const start = Date.now();
  const responses = await Promise.all(
    texts.map((text) =>
      request.post(`${baseURL}${endpoint}`, {
        data: { text },
      }),
    ),
  );
  const failed = responses.filter((response) => !response.ok());

  const list = await request.get(`${baseURL}${endpoint}`);
  const tasks: { text: string }[] = await list.json();
  const ms = Date.now() - start;

  const savedTexts = new Set(tasks.map((task) => task.text));
  const saved = texts.filter((text) => savedTexts.has(text)).length;
  const lost = sent - saved;

  console.log(`sent ${sent}, saved ${saved}, lost ${lost}, ms ${ms}`);
  console.log(`not ok ${failed.length}`);
  if (failed.length > 0) {
    console.log(failed[0].status(), await failed[0].text());
  }
  expect(lost).toBe(0);
});
