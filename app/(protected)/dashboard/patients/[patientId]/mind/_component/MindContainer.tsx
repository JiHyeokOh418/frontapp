"use client"

import Card from "@/components/doctor/Card"
import LineChart from "@/components/doctor/LineChart"
import ProgressBar from "@/components/doctor/ProgressBar"
import { addDays, formatMD, usePatientId } from "@/lib/doctor"
import { useEmotionReport } from "@/hooks/doctor/usePatient"

// 태그 막대 색 (디자인: 불안 주황, 평온 초록, 나머지 연파랑)
const TAG_COLOR: Record<string, string> = { 불안: "bg-chart-orange", 평온: "bg-safe" }

function Kpi({ label, value, unit }: { label: string; value: string | number; unit: string }) {
    return (
        <Card outline className="px-4 py-3.5">
            <div className="text-caption-bold font-normal text-text-sub">{label}</div>
            <div className="mt-1.5">
                <span className="text-display-s">{value}</span> <span className="text-caption-bold font-normal text-text-sub">{unit}</span>
            </div>
        </Card>
    )
}

// 감정 그래프 탭: 요약 4칸 / 일별 기분 : 자주 고른 감정 태그 = 20fr : 7fr (1280 실측 743 / 260)
// period=month (디자인은 28일 구간). 부정 감정 비율 = 1 - 기쁨(joy) 비율 [계산 가정, API에 값 없음]
export default function MindContainer() {
    const patientId = usePatientId()
    const { data: report } = useEmotionReport(patientId, "month")
    if (!report) return null

    const { summary } = report
    const analyzed = report.weeklyEmotions.reduce((n, w) => n + w.total, 0)
    const joy = report.weeklyEmotions.reduce((n, w) => n + (w.ratios.joy ?? 0) * w.total, 0)
    const negative = analyzed ? Math.round((1 - joy / analyzed) * 100) : "—"
    const dawn = report.timeSlots.find((t) => t.slot === "dawn")?.count ?? 0
    const step = Math.ceil((summary.totalDays - 1) / 4)
    const axis = [0, 1, 2, 3, 4].map((i) => formatMD(addDays(report.startDate, Math.min(i * step, summary.totalDays - 1))))
    const maxTag = Math.max(1, ...report.keywords.map((k) => k.count))

    return (
        <div>
            <div className="grid grid-cols-4 gap-3">
                <Kpi label="평균 기분" value={summary.avgMoodScore?.toFixed(1) ?? "—"} unit="/ 5" />
                <Kpi label="기록한 날" value={summary.recordedDays} unit={`/ ${summary.totalDays}일`} />
                <Kpi label="부정 감정 비율 (AI 상담)" value={negative} unit="%" />
                <Kpi label="새벽 기록" value={dawn} unit="회" />
            </div>
            <div className="mt-3 grid grid-cols-[20fr_7fr] gap-3">
                <Card outline>
                    <div className="flex items-baseline justify-between gap-1.5">
                        <h3 className="text-title">일별 기분</h3>
                        <span className="text-micro-s text-text-sub">
                            {formatMD(report.startDate)} – {formatMD(report.endDate)} · 1(매우 나쁨) ~ 5(매우 좋음)
                        </span>
                    </div>
                    <div className="mt-4 px-[4%] py-[5px]">
                        <LineChart values={report.dailyMoods.map((d) => d.moodScore)} min={1} max={5} gridLines={5} className="h-[160px]"
                            label={`${formatMD(report.startDate)}부터 ${formatMD(report.endDate)}까지 일별 기분 점수, 평균 ${summary.avgMoodScore ?? "—"}점`} />
                    </div>
                    <div className="mt-1.5 flex justify-between px-[3%] text-micro-s text-text-weak">
                        {axis.map((d, i) => <span key={i}>{d}</span>)}
                    </div>
                </Card>
                <Card outline>
                    <h3 className="mb-2.5 text-title">자주 고른 감정 태그</h3>
                    {report.keywords.map((k) => (
                        <div key={k.keyword} className="flex h-[22px] items-center gap-3">
                            <span className="w-[42px] text-caption-bold font-normal">{k.keyword}</span>
                            <ProgressBar ratio={k.count / maxTag} colorClass={TAG_COLOR[k.keyword] ?? "bg-chart-blue"} className="h-[9px]" />
                            <span className="w-[30px] text-caption-bold">{k.count}회</span>
                        </div>
                    ))}
                </Card>
            </div>
        </div>
    )
}
