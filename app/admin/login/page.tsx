import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import AdminLoginContainer from "./_component/AdminLoginContainer";

// A1 관리자 로그인 (사이드바 없음. (console) 레이아웃 밖)
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <AdminLoginContainer />
            </ClientOnly>
        </Suspense>
    );
}
