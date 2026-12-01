import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import DoctorInfoContainer from "./_component/DoctorInfoContainer";

// D-03 회원가입 2: 의사 정보·면허 제출
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <DoctorInfoContainer />
            </ClientOnly>
        </Suspense>
    );
}
