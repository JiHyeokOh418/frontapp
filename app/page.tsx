import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import AuthRedirect from "./_component/AuthRedirect";

// 첫 화면: 소셜 로그인 후 백엔드가 여기('/')로 돌려보낸다 → 상태에 맞는 화면으로 이동
export default function Home() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <AuthRedirect />
            </ClientOnly>
        </Suspense>
    );
}
