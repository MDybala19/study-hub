import { test, expect } from "@playwright/test";

const url = "http://localhost:3000/api/tasks";
const N = 50;

test("concurrent adds are not lost", async ({ request }) => {
  const before = (await (await request.get(url)).json()).length;
  const start = performance.now();
  await Promise.all(
    Array.from({ length: N }, (_, i) =>
      request.post(url, { data: { text: "task " + i } })
    )
  );
  const ms = Math.round(performance.now() - start);
  const after = (await (await request.get(url)).json()).length;
  const lost = N - (after - before);
  console.log(
    "sent " + N + ", saved " + (after - before) + ", lost " + lost + ", " + ms + " ms"
  );
  expect(lost).toBe(0);
});