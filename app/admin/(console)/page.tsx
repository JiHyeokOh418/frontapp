import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import AdminHomeContainer from "./_component/AdminHomeContainer";

// A3 관리자 홈 (디자인: Main)
// GET /admin/verifications?status=pending, GET /admin/hospitals?suspended=true
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <AdminHomeContainer />
            </ClientOnly>
        </Suspense>
    );
}
