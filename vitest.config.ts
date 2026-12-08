import { defineConfig } from "vitest/config"

// 테스트에서도 tsconfig 의 "@/..." 경로를 쓴다
export default defineConfig({ resolve: { alias: { "@": import.meta.dirname } } })
