import { cn } from "@/lib/utils"

interface LineChartProps {
    values: number[]
    min: number
    max: number
    gridLines?: number          // 가로 보조선 개수 (0 = 없음)
    baseline?: boolean          // 아래 기준선만
    highlightLast?: boolean     // 마지막 점 강조 (주간 진료 건수)
    className?: string          // 높이 지정 (예: h-[150px])
    label: string               // 스크린리더용 설명
}

// 꺾은선 그래프 (차트 라이브러리 없이 SVG). 높이는 고정, 폭만 카드에 맞춰 늘어난다.
// 선은 늘어나도 굵기가 같도록 non-scaling-stroke, 점은 찌그러지지 않도록 HTML로 그린다.
export default function LineChart({ values, min, max, gridLines = 0, baseline = false, highlightLast = false, className, label }: LineChartProps) {
    const x = (i: number) => (values.length > 1 ? (i / (values.length - 1)) * 100 : 50)
    const y = (v: number) => (1 - (v - min) / (max - min || 1)) * 100
    const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ")

    return (
        <div role="img" aria-label={label} className={cn("relative", className)}>
            {Array.from({ length: gridLines }, (_, i) => (
                <span key={i} className="absolute inset-x-0 h-px bg-line" style={{ top: `${(i / (gridLines - 1)) * 100}%` }} />
            ))}
            {baseline && <span className="absolute inset-x-0 bottom-0 h-px bg-line" />}
            <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={points} fill="none" className="stroke-brand" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </svg>
            {values.map((v, i) => {
                const last = highlightLast && i === values.length - 1
                return (
                    <span
                        key={i}
                        className={cn(
                            "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.6px] border-brand",
                            last ? "size-3.5 bg-brand" : "size-2.5 bg-white"
                        )}
                        style={{ left: `${x(i)}%`, top: `${y(v)}%` }}
                    />
                )
            })}
        </div>
    )
}
