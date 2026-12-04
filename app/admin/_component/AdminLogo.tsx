// 관리자 로고: '마인드브릿지' 글자 로고(의사 사이드바와 같은 모양) + 선택적으로 검정 '관리자' 배지
export default function AdminLogo({ badge = false }: { badge?: boolean }) {
    return (
        <div className="flex items-center gap-1.5">
            <span className="whitespace-nowrap text-heading-2 tracking-[-0.5px] text-text-strong">
                마<span className="relative">인<span className="absolute top-px left-[3px] size-1 rounded-full bg-logo-accent" /></span>
                <span className="border-b-2 border-logo-accent">드브</span>릿지
            </span>
            {badge && (
                <span className="shrink-0 whitespace-nowrap rounded-full bg-text-strong px-[7px] py-0.5 text-micro-s font-bold text-white">관리자</span>
            )}
        </div>
    )
}
