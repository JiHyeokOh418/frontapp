import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import ChatHistoryContainer from "./_component/ChatHistoryContainer";

// ③ 환자 상세 – AI 상담 전체 대화 기록 (AI 상담 탭 '전체 대화 보기')
// 사용 API: D-14 GET /doctor/chat-sessions/{sessionId}
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <ChatHistoryContainer />
            </ClientOnly>
        </Suspense>
    );
}
