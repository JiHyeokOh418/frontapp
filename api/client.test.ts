import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { logoutApi } from "./auth/auth.api"
import { backendFetch, setSessionExpiredHandler } from "./client"

const BASE = "http://backend.test"
const res = (status: number) => new Response(JSON.stringify({ data: null }), { status })
const calls = (fetchMock: ReturnType<typeof vi.fn>, path: string) =>
    fetchMock.mock.calls.filter(([url]) => url === `${BASE}${path}`).length

describe("backendFetch", () => {
    let fetchMock: ReturnType<typeof vi.fn>

    beforeEach(() => {
        vi.stubEnv("NEXT_PUBLIC_BACKEND_URL", BASE)
        fetchMock = vi.fn()
        vi.stubGlobal("fetch", fetchMock)
        setSessionExpiredHandler(() => {})
    })
    afterEach(() => {
        vi.unstubAllEnvs()
        vi.unstubAllGlobals()
    })

    it("401이면 /auth/refresh를 한 번 부르고 원래 요청을 한 번 다시 보낸다", async () => {
        fetchMock
            .mockResolvedValueOnce(res(401))   // /users/me
            .mockResolvedValueOnce(res(200))   // /auth/refresh
            .mockResolvedValueOnce(res(200))   // /users/me 재요청

        const response = await backendFetch("/users/me")

        expect(response.status).toBe(200)
        expect(calls(fetchMock, "/auth/refresh")).toBe(1)
        expect(calls(fetchMock, "/users/me")).toBe(2)
    })

    it("동시에 여러 요청이 401을 받아도 /auth/refresh는 한 번만 부른다", async () => {
        let firstTry = true
        fetchMock.mockImplementation(async (url: string) => {
            if (url.endsWith("/auth/refresh")) {
                firstTry = false
                return res(200)
            }
            return res(firstTry ? 401 : 200)
        })

        const responses = await Promise.all([backendFetch("/a"), backendFetch("/b"), backendFetch("/c")])

        expect(responses.map((r) => r.status)).toEqual([200, 200, 200])
        expect(calls(fetchMock, "/auth/refresh")).toBe(1)
    })

    it("재발급에 실패하면 세션 만료 핸들러를 부른다", async () => {
        const onExpired = vi.fn()
        setSessionExpiredHandler(onExpired)
        fetchMock
            .mockResolvedValueOnce(res(401))   // /users/me
            .mockResolvedValueOnce(res(401))   // /auth/refresh 실패

        await expect(backendFetch("/users/me")).rejects.toThrow()
        expect(onExpired).toHaveBeenCalledTimes(1)
        expect(calls(fetchMock, "/users/me")).toBe(1)
    })

    it("서버 오류로 재발급하지 못하면 세션 만료 핸들러를 부르지 않는다", async () => {
        const onExpired = vi.fn()
        setSessionExpiredHandler(onExpired)
        fetchMock
            .mockResolvedValueOnce(res(401))   // /users/me
            .mockResolvedValueOnce(res(500))   // /auth/refresh 서버 오류

        await expect(backendFetch("/users/me")).rejects.toThrow()
        expect(onExpired).not.toHaveBeenCalled()
    })

    it("로그아웃도 401이면 재발급한 뒤 다시 보낸다", async () => {
        fetchMock
            .mockResolvedValueOnce(res(401))   // /auth/logout
            .mockResolvedValueOnce(res(200))   // /auth/refresh
            .mockResolvedValueOnce(res(200))   // /auth/logout 재요청

        await logoutApi()

        expect(calls(fetchMock, "/auth/refresh")).toBe(1)
        expect(calls(fetchMock, "/auth/logout")).toBe(2)
    })

    it("401이 아니면 재발급하지 않는다", async () => {
        fetchMock.mockResolvedValueOnce(res(403))

        const response = await backendFetch("/users/me")

        expect(response.status).toBe(403)
        expect(calls(fetchMock, "/auth/refresh")).toBe(0)
        expect(fetchMock).toHaveBeenCalledTimes(1)
    })
})
