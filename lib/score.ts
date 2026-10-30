import type { Media, ViralReel } from "./types.ts";

export function isReel(m: Media): boolean {
  if (m.media_product_type) return m.media_product_type === "REELS";
  return m.media_type === "VIDEO";
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** 댓글은 좋아요보다 가치가 커서 2배 가중. 팔로워 수로 나눠 계정 크기를 보정한다. */
export function engagementRate(likes: number, comments: number, followers: number): number {
  return (likes + 2 * comments) / Math.max(followers, 1);
}

/**
 * 계정 하나의 릴스 중 "그 계정의 평소 반응(중앙값)"보다 크게 터진 것을 고른다.
 * viralMultiple = 해당 릴스 반응률 / 계정 릴스 반응률 중앙값
 */
export function findViralReels(
  username: string,
  followers: number,
  media: Media[],
  { minMultiple = 2, minSample = 5 } = {},
): ViralReel[] {
  const reels = media.filter((m) => isReel(m) && m.permalink);
  if (reels.length < minSample) return [];
  const rates = reels.map((m) => engagementRate(m.like_count ?? 0, m.comments_count ?? 0, followers));
  const base = median(rates);
  if (base <= 0) return [];
  return reels
    .map((m, i) => ({
      username,
      followers,
      permalink: m.permalink!,
      caption: m.caption ?? "",
      timestamp: m.timestamp ?? "",
      likes: m.like_count ?? 0,
      comments: m.comments_count ?? 0,
      engagementRate: rates[i],
      viralMultiple: rates[i] / base,
    }))
    .filter((r) => r.viralMultiple >= minMultiple)
    .sort((a, b) => b.viralMultiple - a.viralMultiple);
}
