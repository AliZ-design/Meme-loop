import { test } from "node:test";
import assert from "node:assert/strict";
import { seed, apply, progress, boards, view } from "../public/game.js";
const key = "a";
const vote = (s, id, kind = 0) => apply(s, key, { type: "react", id, kind });
const post = (s, id, patch = {}) =>
  apply(s, key, { type: "add", id, pic: 1, text: "", overlay: "", ...patch });
function unlock() {
  const s = seed();
  for (let i = 1; i <= 5; i++) vote(s, i);
  return s;
}
test("Latest and duplicate votes do not unlock posts", () => {
  const s = seed();
  vote(s, 18);
  vote(s, 1);
  vote(s, 1, 2);
  vote(s, 1, 2);
  assert.equal(progress(s.nodes, key, s.ballots.a), 1);
  assert.deepEqual(s.nodes[0].counts, [63, 6, 15]);
  assert.ok(post(s, 18));
  assert.ok(vote(s, 2, 3));
});
test("Five distinct prior votes permit a reply to the global tip only", () => {
  const s = unlock();
  assert.ok(post(s, 17));
  assert.equal(post(s, 18), undefined);
  assert.equal(s.nodes.at(-1).parent, 18);
  assert.ok(post(s, 18));
  assert.ok(vote(s, 19));
  assert.equal(post(s, 19), undefined);
  assert.equal(progress(s.nodes, key, s.ballots.a), 5);
  assert.equal(view(s, "other").votes[2], undefined);
});
test("Image required, optional caption capped at 140 code points", () => {
  const s = unlock();
  assert.ok(post(s, 18, { pic: undefined }));
  assert.ok(post(s, 18, { text: "م".repeat(141) }));
  assert.equal(post(s, 18, { text: "😄".repeat(140) }), undefined);
});
test("Only the top ten earn points in each category", () => {
  const [fun, hate, cold, score] = boards(
    Array.from({ length: 14 }, (_, i) => ({
      author: "u" + i,
      id: i + 1,
      counts: [15 - i, i, i],
    })),
  );
  assert.deepEqual([fun.length, hate.length, cold.length], [10, 10, 10]);
  assert.equal(new Map(score).get("u13"), 150);
  assert.equal(new Map(score).get("u0"), 30);
  assert.equal(new Map(score).get("u4"), 33);
});
test("Three different reports hide content without losing the chain", () => {
  const s = seed();
  for (const id of ["a", "a", "b"]) apply(s, id, { type: "report", id: 6 });
  assert.ok(!s.nodes[5].hidden);
  apply(s, "c", { type: "report", id: 6 });
  assert.ok(view(s, key).nodes[5].hidden);
  assert.ok(!boards(s.nodes)[1].includes(s.nodes[5]));
});
test("A new branch begins only on the latest tip and keeps its ancestry", () => {
  const s = unlock();
  assert.ok(post(s, 17, { fork: true }));
  assert.equal(post(s, 18, { fork: true }), undefined);
  assert.equal(s.nodes.at(-1).branch, 19);
  assert.ok(post(s, 18, { fork: true }));
  post(s, 19);
  assert.equal(s.nodes.at(-1).branch, 19);
  assert.equal(s.nodes.at(-1).parent, 19);
});
