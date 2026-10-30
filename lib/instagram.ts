import type { Media, MyReel, Profile } from "./types.ts";

const VERSION = process.env.IG_GRAPH_VERSION ?? "v23.0";

function config() {
  const userId = process.env.IG_USER_ID;
  const token = process.env.IG_ACCESS_TOKEN;
  if (!userId || !token) throw new Error("IG_USER_ID, IG_ACCESS_TOKEN 환경변수가 필요합니다 (.env.local)");
  return { userId, token };
}

async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const { token } = config();
  const url = new URL(`https://graph.facebook.com/${VERSION}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) throw new Error(`Instagram API: ${body?.error?.message ?? res.statusText}`);
  return body as T;
}

const MEDIA_FIELDS = "caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count";

export async function getMyProfile(): Promise<Profile> {
  const { userId } = config();
  return graph<Profile>(userId, { fields: "username,followers_count,media_count" });
}

/** 내 최근 릴스 + 인사이트(조회수·도달·저장·공유). 인사이트 실패 시 기본 지표만 반환. */
export async function getMyReels(limit = 25): Promise<MyReel[]> {
  const { userId } = config();
  const list = await graph<{ data: (Media & { id: string })[] }>(`${userId}/media`, {
    fields: `id,${MEDIA_FIELDS}`,
    limit: "50",
  });
  const reels = list.data.filter((m) => m.media_product_type === "REELS").slice(0, limit);
  return Promise.all(
    reels.map(async (m): Promise<MyReel> => {
      try {
        const ins = await graph<{ data: { name: string; values: { value: number }[] }[] }>(`${m.id}/insights`, {
          metric: "views,reach,saved,shares",
        });
        const v = (name: string) => ins.data.find((d) => d.name === name)?.values[0]?.value;
        return { ...m, views: v("views"), reach: v("reach"), saved: v("saved"), shares: v("shares") };
      } catch {
        return m;
      }
    }),
  );
}

/** Business Discovery: 다른 비즈니스/크리에이터 계정의 공개 미디어를 조회. */
export async function getPublicAccount(username: string): Promise<{ followers: number; media: Media[] }> {
  const { userId } = config();
  const clean = username.replace(/^@/, "").trim();
  if (!/^[A-Za-z0-9._]{1,30}$/.test(clean)) throw new Error(`잘못된 계정명: ${username}`);
  const res = await graph<{
    business_discovery: { followers_count: number; media?: { data: Media[] } };
  }>(userId, {
    fields: `business_discovery.username(${clean}){followers_count,media.limit(50){${MEDIA_FIELDS}}}`,
  });
  const bd = res.business_discovery;
  return { followers: bd.followers_count, media: bd.media?.data ?? [] };
}
