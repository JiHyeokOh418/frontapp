import { HeartHandshake } from "lucide-react"

// 로그인·회원가입 상단 로고: 네모 아이콘 + '마음브릿지'
// [가정] 디자인 이미지는 'Mind Bridge' 글자 로고. 팀 표기(마음브릿지)에 맞춰 한글로 둔다
export default function AuthLogo() {
    return (
        <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-r8 bg-brand text-white">
                <HeartHandshake size={18} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-heading-1 tracking-[-0.5px] text-text-strong">마음브릿지</span>
        </div>
    )
}
