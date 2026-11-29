import localFont from 'next/font/local'

// 의사 웹 기본 서체: Pretendard → Noto Sans KR (디자인 '마인드브릿지 의사 페이지' 기준)
// - 디자인에서 쓰는 굵기 400 · 500 · 600 · 700 만 불러온다
// - Noto Sans KR은 파일을 받지 않고 fallback 이름으로만 둔다 (Pretendard가 한글 전체를 가지고 있음)
// - 이전 서체(나눔고딕) 파일은 public/assets/fonts/nanumgothic 에 그대로 있다
const pretendard = localFont({
    src: [
        {
            path: "../../public/assets/fonts/pretendard/Pretendard-Regular.woff2",
            weight: "400",
        },
        {
            path: "../../public/assets/fonts/pretendard/Pretendard-Medium.woff2",
            weight: "500",
        },
        {
            path: "../../public/assets/fonts/pretendard/Pretendard-SemiBold.woff2",
            weight: "600",
        },
        {
            path: "../../public/assets/fonts/pretendard/Pretendard-Bold.woff2",
            weight: "700",
        },
    ],
    display: "swap",
    fallback: ["Noto Sans KR", "system-ui", "sans-serif"],
    variable: "--font-pretendard"
})

export { pretendard }
