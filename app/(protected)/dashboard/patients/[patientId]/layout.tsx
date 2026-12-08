import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import PatientHeader from "./_component/PatientHeader";
import PatientTabs from "./_component/PatientTabs";

// ③ 환자 상세 공통: 환자 목록 링크 · 환자 헤더 · 탭 (탭 내용만 하위 페이지로 바뀐다)
// 헤더·탭은 [patientId]·현재 주소를 읽으므로 Suspense 안에 둔다 (cacheComponents)
export default function PatientLayout({ children }: LayoutProps<"/dashboard/patients/[patientId]">) {
    return (
        <div className="flex flex-col gap-4">
            <Link href="/dashboard/patients" className="mt-1 inline-flex items-center gap-1 self-start text-caption font-semibold text-brand-strong">
                <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />환자 목록
            </Link>
            <Suspense fallback={null}>
                <ClientOnly>
                    <PatientHeader />
                    <PatientTabs />
                </ClientOnly>
            </Suspense>
            <section className="page-enter min-w-0 rounded-r14 bg-white p-[18px]">{children}</section>
        </div>
    );
}
