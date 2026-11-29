"use client"

import Card from "@/components/doctor/Card"
import ProgressBar from "@/components/doctor/ProgressBar"
import { cn } from "@/lib/utils"
import { formatTime, INSTRUMENT_LABEL, INSTRUMENT_MAX, minutesBetween, SEVERITY_LABEL, usePatientId } from "@/lib/doctor"
import { useIntake } from "@/hooks/doctor/usePatient"

const INSTRUMENT_SUB = { phq9: "우울", gad7: "불안", isi: "불면", bdi2: "우울" } as const

// severity → 칩·막대 색 (디자인은 중등도=주황만 있음. 나머지는 위험도 색을 따름)
const SEVERITY_STYLE: Record<string, { chip: string; bar: string }> = {
    minimal: { chip: "bg-safe-bg text-safe", bar: "bg-chart-green" },
    mild: { chip: "bg-brand-soft text-brand-strong", bar: "bg-brand" },
    moderate: { chip: "bg-risk-medium-bg text-risk-medium-text", bar: "bg-chart-orange" },
    moderately_severe: { chip: "bg-risk-medium-bg text-risk-medium-text", bar: "bg-chart-orange" },
    severe: { chip: "bg-risk-high-bg text-risk-high", bar: "bg-risk-high" },
}

// 설문 결과 탭: 사전 문진 척도 3장(3열, 1280 실측 331px) + PHQ-9 문항별 응답
export default function SurveyContainer() {
    const patientId = usePatientId()
    const { data: intake, isError } = useIntake(patientId)
    // 백엔드는 사전 문진이 없으면 404 (서버 이슈 정리 #6) → 빈 상태로 보여 준다
    if (isError) return <p className="text-caption text-text-weak">사전 문진 결과가 없습니다.</p>
    if (!intake) return null

    const phq9 = intake.answers.filter((a) => a.instrument === "phq9")
    const phq9Total = phq9.reduce((n, a) => n + (typeof a.value === "number" ? a.value : 0), 0)

    return (
        <div>
            {intake.startedAt && (
                <div className="mb-2.5 text-caption-s text-text-sub">
                    검사일 {intake.startedAt.slice(0, 10)} {formatTime(intake.startedAt)} · AI 사전 문진
                    {intake.endedAt && ` · 소요 ${minutesBetween(intake.startedAt, intake.endedAt)}분`}
                </div>
            )}
            <div className="grid grid-cols-3 gap-3">
                {intake.scores.map((s) => {
                    const style = SEVERITY_STYLE[s.severity ?? ""] ?? SEVERITY_STYLE.mild
                    return (
                        <Card outline key={s.instrument} className="px-4 py-3.5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <b className="text-body-m-bold">{INSTRUMENT_LABEL[s.instrument]}</b>{" "}
                                    <span className="text-micro text-text-sub">{INSTRUMENT_SUB[s.instrument]}</span>
                                </div>
                                {s.severity && (
                                    <span className={cn("rounded-[5px] px-[7px] py-px text-micro font-bold", style.chip)}>
                                        {SEVERITY_LABEL[s.severity] ?? s.severity}
                                    </span>
                                )}
                            </div>
                            <div className="my-2">
                                <span className="text-display-s">{s.totalScore ?? "—"}</span>{" "}
                                <span className="text-caption-bold font-normal text-text-sub">/ {INSTRUMENT_MAX[s.instrument]}</span>
                            </div>
                            <ProgressBar ratio={(s.totalScore ?? 0) / INSTRUMENT_MAX[s.instrument]} colorClass={style.bar} className="h-1.5" />
                        </Card>
                    )
                })}
            </div>

            {phq9.length > 0 && (
                <Card outline className="mt-3">
                    <div className="mb-1 flex items-baseline justify-between gap-1.5">
                        <h3 className="text-title">PHQ-9 문항별 응답</h3>
                        <span className="text-micro-s text-text-sub">0 전혀 아님 · 1 며칠 · 2 절반 이상 · 3 거의 매일</span>
                    </div>
                    {phq9.map((a) => {
                        const value = typeof a.value === "number" ? a.value : null
                        return (
                            <div key={a.itemKey} className="flex h-[31px] items-center gap-3 border-b border-line">
                                <span className="flex-1 text-caption">{a.itemNo}. {a.label}</span>
                                <span className="flex gap-[3px]" aria-hidden="true">
                                    {[0, 1, 2].map((i) => (
                                        <span key={i} className={cn("h-[7px] w-[34px] rounded-[2px]",
                                            value !== null && i < value ? (value === 3 ? "bg-risk-high" : "bg-brand") : "bg-bar-empty")} />
                                    ))}
                                </span>
                                <span className={cn("w-[30px] text-right text-caption-bold", value === 3 && "text-risk-high")}>
                                    {value !== null ? `${value}점` : a.status === "skipped" ? "건너뜀" : "—"}
                                </span>
                            </div>
                        )
                    })}
                    <div className="mt-3 text-right text-caption font-bold">합계 {phq9Total} / {INSTRUMENT_MAX.phq9}점</div>
                </Card>
            )}
        </div>
    )
}
