import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import PendingContainer from "./_component/PendingContainer";

// D-04 회원가입 3: 승인 대기
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <PendingContainer />
            </ClientOnly>
        </Suspense>
    );
}
