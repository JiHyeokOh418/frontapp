import AdminGate from "./_component/AdminGate";

// 관리자 웹 (로그인 후) 공통 레이아웃: 의사 웹 (protected)/layout 과 같은 배치
// - 최소 폭 1280px, 최대 폭 1600px 가운데, 사이드바 180px 고정(sticky)
// - (console) 은 라우트 그룹: 주소에 들어가지 않고, /admin/login 은 이 레이아웃을 받지 않는다
//   (docs: 03-file-conventions/route-groups.md "Opting specific route segments into sharing a layout")
// - GET /admin/me 가 403 이면 AdminGate 가 사이드바 없이 A2 를 보여 준다
export default function AdminConsoleLayout({ children }: LayoutProps<"/admin">) {
    return <AdminGate>{children}</AdminGate>;
}
