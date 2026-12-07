"use client"

import Link from "next/link"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import RiskBadge from "@/components/doctor/RiskBadge"
import ScoreDelta from "@/components/doctor/ScoreDelta"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ageOf, apiErrorMessage, formatDotDate, formatMDTime, GENDER_LABEL, riskGrade, useToday, usePatientId } from "@/lib/doctor"
import { useAssessments, usePatientProfile } from "@/hooks/doctor/usePatient"
import { usePatientAppointments } from "@/hooks/doctor/useAppointment"
import { Instrument } from "@/types/doctor/patient.type"
import AppointmentFormButton from "./AppointmentFormButton"

function Score({ patientId, instrument, label }: { patientId: number; instrument: Instrument; label: string }) {
    const { data } = useAssessments(patientId, instrument)
    const latest = data?.latest
    const diff = latest && data?.previous ? latest.totalScore - data.previous.totalScore : undefined
    return (
        <Metric label={label}>
            {latest ? <>{latest.totalScore}점 <ScoreDelta value={diff} className="text-micro" /></> : "—"}
        </Metric>
    )
}

function Metric({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="border-l border-line px-[18px]">
            <div className="text-micro text-text-weak">{label}</div>
            <div className="mt-0.5 text-heading-3 whitespace-nowrap">{children}</div>
        </div>
    )
}

// 환자 헤더: 이름·위험도·기본 정보 (환자 1명 조회) / PHQ-9·GAD-7·ISI (assessments) / 다음 예약 (환자별 예약) / 메모 추가·예약 추가
export default function PatientHeader() {
    const patientId = usePatientId()
    const today = useToday()
    const { data: profile, isError, error } = usePatientProfile(patientId)
    const { data: appointments } = usePatientAppointments(patientId)

    const next = appointments?.items
        .filter((a) => a.status === "booked" && a.scheduledAt.slice(0, 10) >= today)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]
    const age = ageOf(profile?.birthDate, today)
    // 이름: 환자 1명 조회 값이 기준. 예약 API 이름은 그 응답을 받기 전에만 보여 주는 보조값
    const name = profile?.name ?? appointments?.patient.name ?? null
    const info = isError ? apiErrorMessage(error) : profile && [
        profile.gender && GENDER_LABEL[profile.gender],
        age !== null && `${age}세`,
        profile.chartNo,
        profile.visitCount > 0 ? `재진 ${profile.visitCount}회차` : "초진",
        profile.firstVisitAt && `첫 진료 ${formatDotDate(profile.firstVisitAt)}`,
    ].filter(Boolean).join(" · ")

    return (
        <Card className="px-5 py-4">
            <div className="flex items-center gap-3.5">
                <Avatar name={name} className="size-11 text-body-s" />
                <div className="mr-auto min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="text-heading-2">{name ?? "—"}</span>
                        {profile && <RiskBadge grade={riskGrade(profile.riskLevel)} />}
                    </div>
                    {info && <div className="mt-1 text-caption-s text-text-sub">{info}</div>}
                </div>
                <div className="flex">
                    <Score patientId={patientId} instrument="phq9" label="PHQ-9" />
                    <Score patientId={patientId} instrument="gad7" label="GAD-7" />
                    <Score patientId={patientId} instrument="isi" label="ISI" />
                    <Metric label="다음 예약">{next ? formatMDTime(next.scheduledAt) : "—"}</Metric>
                </div>
                <div className="flex gap-2">
                    {/* 메모 추가: 메모 탭으로 이동해 입력란에 포커스 */}
                    <Link href={`/dashboard/patients/${patientId}/memo?focus=memo`}
                        className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>
                        메모 추가
                    </Link>
                    <AppointmentFormButton mode="create" patientId={patientId} />
                </div>
            </div>
        </Card>
    )
}
