import { describe, expect, it, vi } from "vitest"
import { getChatWeeklySummaryApi } from "./chat.api"
import { doctorRequest } from "./request"

vi.mock("./request", () => ({ doctorRequest: vi.fn() }))

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString()
const session = (startedAt: string | null, preview: string | null, topics: unknown) =>
    ({ id: 1, sessionType: "counseling", status: "ended", startedAt, endedAt: null, summaryStatus: "done", preview, topics, hasRisk: false })

describe("getChatWeeklySummaryApi (실제 모드)", () => {
    it("7일 넘은 세션은 빼고, topics 중복을 지우고, 남는 게 없으면 null", async () => {
        vi.mocked(doctorRequest).mockResolvedValueOnce({
            items: [
                session(daysAgo(1), "어제 요약", ["수면", "불안"]),
                session(daysAgo(2), "그제 요약", ["수면", 3, "직장"]),
                session(daysAgo(10), "오래된 요약", ["가족"]),
                session(null, "시각 없음", ["학교"]),
                session(daysAgo(3), null, { mood: "low" }),   // dict topics 는 무시
            ],
        })
        expect(await getChatWeeklySummaryApi(1)).toEqual({ points: ["어제 요약", "그제 요약"], topics: ["수면", "불안", "직장"] })

        vi.mocked(doctorRequest).mockResolvedValueOnce({ items: [session(daysAgo(8), "오래된 요약", ["가족"])] })
        expect(await getChatWeeklySummaryApi(1)).toBeNull()
    })
})
