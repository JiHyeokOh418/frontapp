import { Suspense } from "react";
import Sidebar from "./_component/Sidebar";
import ClientOnly from "./_component/ClientOnly";

// 의사 웹 (로그인 후) 공통 레이아웃: 사이드바 + 본문 (디자인 그대로, 팝업 구조 없음)
// - 배치는 모니터와 상관없이 같다: 최소 폭 1280px(좁으면 가로 스크롤), 최대 폭 1600px(넓으면 가운데 정렬)
// - 사이드바는 180px 고정, 본문만 늘어난다
// - 데이터를 쓰는 사이드바·본문은 브라우저에서만 그린다 (ClientOnly, 본문은 각 page.tsx 에서)
// - usePathname·useParams·현재 시각을 쓰므로 cacheComponents 설정에서 Suspense 안에 둔다
// - 움직임(iOS 느낌)은 .doctor-motion·.page-stagger 로 켠다 (app/globals.css)
export default function ProtectedLayout({ children }: LayoutProps<"/">) {
    const sidebarSpace = <div className="w-45 shrink-0" />;
    return (
        <div className="doctor-motion min-h-screen min-w-[1280px] bg-page">
            <div className="mx-auto flex max-w-page gap-4 px-4">
                <Suspense fallback={sidebarSpace}>
                    <ClientOnly fallback={sidebarSpace}>
                        <Sidebar />
                    </ClientOnly>
                </Suspense>
                {/* 페이지는 각 page.tsx 안에서 ClientOnly 로 감싼다 (여기서 감싸면 페이지 구간이 서버 렌더링에서 빠져 instant 검증 오류) */}
                <main className="page-stagger min-w-0 flex-1 py-4">{children}</main>
            </div>
        </div>
    );
}
