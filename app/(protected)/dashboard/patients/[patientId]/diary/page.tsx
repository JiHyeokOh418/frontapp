import { Suspense } from "react"
import ClientOnly from "@/app/(protected)/_component/ClientOnly"
import DiaryContainer from "./_component/DiaryContainer"

// ③ 환자 상세 – 마음 일기 탭 (환자가 '의료진 제공'에 동의했을 때만 모든 일기)
// GET /doctor/patients/{patientId}/diaries
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <DiaryContainer />
            </ClientOnly>
        </Suspense>
    )
}
