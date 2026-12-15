import { describe, expect, it } from "vitest"
import { checklistAnswerText } from "./doctor"

const text = (answerType: string, value: unknown, options: unknown = null) => checklistAnswerText({ answerType, options, value })

describe("checklistAnswerText", () => {
    it("상담 저장 형식 {message_id, answer}를 답 형태별로 바꾼다", () => {
        expect(text("boolean", { message_id: 1, answer: false })).toBe("아니오")
        expect(text("scale", { message_id: 1, answer: 0 }, { min: 0, max: 3 })).toBe("0 / 3점")
        expect(text("number", { message_id: 1, answer: 5.5 }, { min: 0, max: 24 })).toBe("5.5")
        expect(text("choice", { message_id: 1, answer: "자다 깼다" })).toBe("자다 깼다")
    })

    it("답만 저장된 시드 형식도 읽고, 답이 없으면 null", () => {
        expect(text("scale", 2, { min: 0, max: 3 })).toBe("2 / 3점")
        expect(text("text", null)).toBeNull()
        expect(text("text", { message_id: 1, answer: "" })).toBeNull()
    })
})
