import { NextResponse } from "next/server";
import { heuristicCritique, parseCritique } from "@/lib/answer";
import { recordCritique } from "@/lib/agenda";
import { buildContext, retrieve, toSources } from "@/lib/rag";
import { chatOnce, llmStatus } from "@/lib/llm";
import { rateLimit } from "@/lib/store";
import { ensureGuestId } from "@/lib/identity";
import { annotateLastTurn } from "@/lib/assistant-store";

export const dynamic = "force-dynamic";

/**
 * 回答末尾的「延伸」是刻意留白的问题清单，不是论断。
 * 送审前先剥掉，否则审稿人会把它当成无支撑判断扣分，产生「延伸问题无答案」这类噪音缺口。
 */
function stripFollowUps(text: string): string {
  const idx = text.search(/\n\s*(延伸|延伸问题|可以继续追问)\s*[：:]/);
  const kept = idx === -1 ? text : text.slice(0, idx);
  return kept.trim() || text;
}
export const maxDuration = 300;

const CRITIQUE_PROMPT = `你是「回声研究院」的审稿人。任务不是夸奖，而是给一份回答挑错，并判断证据够不够。

按顺序执行：
1. 逐条提取回答中的实质判断，特别盯住人名、作品名、年份、数据、因果断言。
2. 对每一条判断核对证据片段：证据是否直接支持？只靠常识或推测的，算「无支撑」。
3. 计分规则（必须遵守）：
   - 从 60 起评；
   - 每出现一条证据未支持的专名、年份或数据，扣 15 分；
   - 每条需要证据却没有标引的判断，扣 8 分；
   - 回答只覆盖单一来源时，上限 65 分；
   - 只有在覆盖 ≥3 个来源、且没有任何无支撑判断时，才可以给到 85 分以上。
4. 若回答里出现「文献未覆盖」「未涉及」「无法判定」等表述，说明本院知识库在这条问题上确实缺内容——这种情况必须写进 gaps（title 用缺失的主题名），这是研究议程最有价值的来源。
5. gaps 只写会导致结论不成立、无法核验或知识库确实缺失的缺口，最多 3 条；不要写「可以更详细」「可补充案例」这类空话。证据已经足够时返回空数组。
6. 送入审稿的文本已剔除回答末尾的「延伸」段。若仍看到类似追问清单，一律忽略：不得因「没有回答延伸问题」扣分或写缺口——那部分本就不在作答范围内。

7. topic 是议题名，用于把「同一问题的不同问法」归并成一条议程。写名词短语，10 字以内，去掉疑问词与语气词，只保留议题本身。
   例：问「音乐剧在四个门类里归哪一类？」与「音乐剧究竟属于哪一个门类？」都应写作「音乐剧的门类归属」。

返回 JSON，不要任何解释文字：
{"coverage": 0-100 的整数,
 "verdict": 一句不超过 60 字的结论，直说这份回答站不站得住、弱在哪,
 "topic": "议题名，10 字以内",
 "gaps": [{"title": "缺口名称，12 字以内", "why": "为什么这是缺口，40 字以内", "source": "需要补什么材料，30 字以内"}]}
`;

export async function POST(req: Request) {
  let body: {
    question?: unknown;
    answer?: unknown;
    sourceIds?: unknown;
    sessionId?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.slice(0, 500) : "";
  const answer = typeof body.answer === "string" ? body.answer.slice(0, 6000) : "";
  if (!question || !answer) {
    return NextResponse.json({ error: "缺少问题或回答" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`critique:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "自评过于频繁" }, { status: 429 });
  }

  const auditable = stripFollowUps(answer);

  const hits = retrieve(question, 6);
  const sources = toSources(hits);

  let critique = heuristicCritique(question, auditable, sources);
  let mode: "llm" | "heuristic" = "heuristic";

  const status = await llmStatus();
  if (status.available) {
    try {
      const raw = await chatOnce(
        [
          { role: "system", content: CRITIQUE_PROMPT },
          {
            role: "user",
            content: `证据片段：\n${buildContext(hits) || "（无）"}\n\n问题：${question}\n\n待审回答（已剔除延伸段）：\n${auditable}`,
          },
        ],
        { json: true },
      );
      const parsed = parseCritique(raw);
      if (parsed) {
        // 有缺口就不允许给高分：模型普遍偏宽容，这里做硬约束
        if (parsed.gaps.length > 0 && parsed.coverage > 72) {
          parsed.coverage = 72;
        }
        critique = parsed;
        mode = "llm";
      }
    } catch {
      /* 模型不可用或输出不可解析时保留启发式结果 */
    }
  }

  const entry = await recordCritique(question, critique, sources);

  // 自评结果回填到会话最近一轮，刷新页面后仍能看到这次打分与缺口
  if (typeof body.sessionId === "string" && body.sessionId) {
    try {
      const uid = await ensureGuestId();
      await annotateLastTurn(body.sessionId, uid, critique);
    } catch {
      /* 回填失败不影响自评结果返回 */
    }
  }

  return NextResponse.json({
    critique,
    entry,
    mode,
    sources: sources.map((s) => ({ n: s.n, title: s.title, href: s.href, kind: s.kind })),
  });
}
