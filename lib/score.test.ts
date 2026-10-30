import test from "node:test";
import assert from "node:assert/strict";
import { findViralReels, median } from "./score.ts";

const reel = (n: number, likes: number) => ({
  media_product_type: "REELS",
  permalink: `https://instagram.com/reel/${n}/`,
  like_count: likes,
  comments_count: 0,
});

test("median", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.equal(median([]), 0);
});

test("평소보다 크게 터진 릴스만 고른다", () => {
  const media = [reel(1, 100), reel(2, 110), reel(3, 90), reel(4, 105), reel(5, 95), reel(6, 1000)];
  const out = findViralReels("a", 1000, media);
  assert.equal(out.length, 1);
  assert.match(out[0].permalink, /reel\/6/);
  assert.ok(out[0].viralMultiple > 5);
});

test("표본이 적으면 판단하지 않는다", () => {
  assert.deepEqual(findViralReels("a", 1000, [reel(1, 100), reel(2, 5000)]), []);
});

test("릴스가 아닌 게시물은 제외한다", () => {
  const media = [1, 2, 3, 4, 5, 6].map((n) => ({ ...reel(n, n === 6 ? 1000 : 100), media_product_type: "FEED" }));
  assert.deepEqual(findViralReels("a", 1000, media), []);
});
