import { afterEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { proxy } from "./proxy"

const request = (path: string, cookie?: string) =>
    new NextRequest(`http://localhost:3000${path}`, cookie ? { headers: { cookie } } : undefined)

// redirect 면 이동할 경로, 통과면 null
const redirectedTo = (path: string, cookie?: string) => {
    const location = proxy(request(path, cookie)).headers.get("location")
    return location ? new URL(location).pathname : null
}

describe("proxy", () => {
    afterEach(() => vi.unstubAllEnvs())

    it("쿠키가 없으면 /dashboard에서 /login으로 보낸다", () => {
        vi.stubEnv("NEXT_PUBLIC_USE_MOCK", "false")
        expect(redirectedTo("/dashboard")).toBe("/login")
    })

    it("쿠키가 있으면 /login에서 /로 보낸다", () => {
        vi.stubEnv("NEXT_PUBLIC_USE_MOCK", "false")
        expect(redirectedTo("/login", "refresh_token=abc")).toBe("/")
    })

    it("mock 모드이면 막지 않는다", () => {
        vi.stubEnv("NEXT_PUBLIC_USE_MOCK", "true")
        expect(redirectedTo("/dashboard")).toBeNull()
        expect(redirectedTo("/login", "refresh_token=abc")).toBeNull()
    })
})
