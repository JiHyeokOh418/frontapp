import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import JoinSocialContainer from "./_component/JoinSocialContainer";

// D-02 회원가입 1: 소셜 계정 연결
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <JoinSocialContainer />
            </ClientOnly>
        </Suspense>
    );
}
