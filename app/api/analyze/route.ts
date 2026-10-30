import { NextResponse } from "next/server";
import { analyze } from "@/lib/analyze";
import { getMyProfile, getMyReels, getPublicAccount } from "@/lib/instagram";
import { findViralReels } from "@/lib/score";
import type { ViralReel } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { accounts } = (await req.json()) as { accounts?: string[] };
    const names = [...new Set((accounts ?? []).map((a) => a.replace(/^@/, "").trim()).filter(Boolean))].slice(0, 20);
    if (names.length === 0) return NextResponse.json({ error: "비교할 계정을 입력하세요" }, { status: 400 });

    const [me, myReels] = await Promise.all([getMyProfile(), getMyReels()]);

    const failed: { username: string; reason: string }[] = [];
    const viral: ViralReel[] = [];
    await Promise.all(
      names.map(async (u) => {
        try {
          const { followers, media } = await getPublicAccount(u);
          viral.push(...findViralReels(u, followers, media));
        } catch (e) {
          failed.push({ username: u, reason: e instanceof Error ? e.message : String(e) });
        }
      }),
    );
    viral.sort((a, b) => b.viralMultiple - a.viralMultiple);
    const top = viral.slice(0, 20);

    const report = await analyze(me, myReels, top);
    return NextResponse.json({ me, myReels, viral: top, failed, report });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
