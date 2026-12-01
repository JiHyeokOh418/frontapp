import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import LoginContainer from "./_component/LoginContainer";

// D-01 로그인
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <LoginContainer />
            </ClientOnly>
        </Suspense>
    );
}
