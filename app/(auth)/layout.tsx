import AuthLogo from "./_component/AuthLogo";

// 로그인·회원가입 (D-01 ~ D-04) 공통 레이아웃: 페이지 바탕 + 가운데 정렬 + 상단 로고
// 스텝퍼와 카드는 각 화면에서 그린다 (로그인 화면은 스텝퍼 없음)
export default function AuthLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="min-h-screen bg-page px-4 py-16">
            <div className="mx-auto flex flex-col items-center gap-6">
                <AuthLogo />
                {children}
            </div>
        </div>
    );
}
