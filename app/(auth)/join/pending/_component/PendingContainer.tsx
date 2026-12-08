"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleCheck, CircleX, Clock, LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLogout, useMe } from "@/hooks/auth/useMe"
import { useMyVerification } from "@/hooks/doctor/useVerification"
import JoinStepper from "../../../_component/JoinStepper"

type View = "pending" | "rejected" | "relogin"

// 상태별 아이콘·뱃지·문구
const VIEW: Record<View, { icon: LucideIcon; iconBox: string; badge: string; badgeStyle: string; title: string; desc: string[] }> = {
    pending: {
        icon: Clock, iconBox: "bg-brand-soft text-brand",
        badge: "확인 중", badgeStyle: "bg-risk-medium-bg text-risk-medium-text",
        title: "면허 확인을 기다리고 있어요",
        desc: ["제출한 면허 정보를 관리자가 확인하고 있어요.", "확인이 끝나면 의사 화면을 바로 이용할 수 있어요."],   // 첫 줄은 승인 주체별로 바뀐다
    },
    rejected: {
        icon: CircleX, iconBox: "bg-risk-high-bg text-risk-high",
        badge: "반려", badgeStyle: "bg-risk-high-bg text-risk-high",
        title: "면허 확인이 반려됐어요",
        desc: ["아래 사유를 확인하고 정보를 고쳐 다시 제출해 주세요."],
    },
    relogin: {
        icon: CircleCheck, iconBox: "bg-safe-bg text-safe",
        badge: "승인 완료", badgeStyle: "bg-safe-bg text-safe",
        title: "승인 완료! 다시 로그인해 주세요",
        desc: ["의사 계정으로 바뀌었어요.", "로그아웃 후 다시 로그인하면 의사 화면을 이용할 수 있어요."],
    },
}

const BUTTON = "flex h-11 flex-1 items-center justify-center rounded-r8 border border-border-input bg-white text-body-m-bold text-text-strong disabled:opacity-50"

// 면허번호는 앞 2자리만 보여 준다
const maskLicense = (licenseNumber: string) => `${licenseNumber.slice(0, 2)}*****`

// D-04 회원가입 3: 승인 대기 (반려·승인 완료도 같은 화면)
export default function PendingContainer() {
    const router = useRouter()
    const { data: me } = useMe()
    const { data, isError } = useMyVerification()
    const logout = useLogout()

    const onLogout = () => logout.mutate(undefined, { onSettled: () => router.push("/login") })

    const verification = data?.verification
    const view: View = data?.reloginRequired ? "relogin" : verification?.status === "rejected" ? "rejected" : "pending"
    const { icon: Icon, iconBox, badge, badgeStyle, title, desc: viewDesc } = VIEW[view]
    // [가정] 승인 주체: 오너 신청은 관리자만, 일반 신청은 병원 대표 의사(오너가 있으면) 또는 관리자
    const reviewerLine = verification?.requestType === "owner" ? "제출한 면허와 재직증명서를 관리자가 확인하고 있어요."
        : data?.hospitalHasOwner ? "제출한 면허 정보를 병원 대표 의사가 확인하고 있어요." : null
    const desc = view === "pending" && reviewerLine ? [reviewerLine, ...viewDesc.slice(1)] : viewDesc

    const rows = verification ? [
        { label: "이름", value: me?.name ?? verification.userName ?? "-" },
        { label: "소속 병원", value: verification.hospitalName ?? "-" },
        { label: "신청 종류", value: verification.requestType === "owner" ? "병원 대표" : "일반 의사" },
        { label: "진료 분야", value: verification.specialty ?? "-" },
        { label: "면허번호", value: maskLicense(verification.licenseNumber) },
        { label: "면허증", value: verification.licenseFileUrl ? "제출됨" : "-" },   // 값은 저장소 키라 보여 주지 않는다
        ...(verification.requestType === "owner" ? [{ label: "재직증명서", value: verification.employmentFileUrl ? "제출됨" : "-" }] : []),
        { label: "제출일", value: verification.createdAt.slice(0, 10) },
    ] : []

    return (
        <>
            <JoinStepper step={3} />
            <section className="flex w-[480px] flex-col items-center rounded-r14 border border-line bg-white px-8 py-9">
                {isError && <p className="text-caption text-risk-high">신청 정보를 불러오지 못했어요. 다시 로그인해 주세요.</p>}
                {!isError && !data && <p className="text-caption text-text-weak">불러오는 중...</p>}

                {data && !verification && (
                    <div className="flex flex-col items-center gap-3 text-center">
                        <p className="text-body-l text-text-sub">아직 제출한 신청이 없어요.</p>
                        <Link href="/join/info" className="font-bold text-brand-strong underline underline-offset-2">의사 정보 제출하기</Link>
                    </div>
                )}

                {verification && (
                    <>
                        <span className={cn("flex size-[72px] items-center justify-center rounded-full", iconBox)}>
                            <Icon size={32} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <span className={cn("mt-4 rounded-full px-2.5 py-0.5 text-micro font-semibold", badgeStyle)}>{badge}</span>
                        <h1 className="mt-2.5 text-heading-1 text-text-strong">{title}</h1>
                        <p className="mt-2 text-center text-body-l text-text-sub">
                            {desc.map((line) => <span key={line} className="block">{line}</span>)}
                        </p>

                        {view === "rejected" && (
                            <p className="mt-4 w-full rounded-r8 bg-risk-high-bg px-3.5 py-3 text-caption text-risk-high">
                                반려 사유: {verification.rejectReason ?? "사유가 없어요."}
                            </p>
                        )}

                        <dl className="mt-5 w-full divide-y divide-line rounded-r8 border border-line">
                            {rows.map(({ label, value }) => (
                                <div key={label} className="flex px-4 py-2.5 text-caption">
                                    <dt className="w-24 shrink-0 text-text-sub">{label}</dt>
                                    <dd className="min-w-0 truncate text-text-strong">{value}</dd>
                                </div>
                            ))}
                        </dl>

                        {view !== "relogin" && (
                            <p className="mt-4 text-center text-micro text-text-weak">
                                반려되면 사유를 알려 드려요. 사유를 확인하고 정보를 고쳐 다시 제출할 수 있어요.
                            </p>
                        )}

                        <div className="mt-4 flex w-full gap-2">
                            {/* 대기 중: PUT /doctor/verifications/me 로 수정 / 반려: 새로 신청 */}
                            {view === "pending" && <Link href="/join/info?edit=1" className={BUTTON}>신청 내용 수정</Link>}
                            {view === "rejected" && <Link href="/join/info" className={BUTTON}>제출 정보 수정</Link>}
                            <button type="button" onClick={onLogout} disabled={logout.isPending} className={cn(BUTTON, view === "relogin" && "border-brand bg-brand text-white")}>
                                로그아웃
                            </button>
                        </div>
                    </>
                )}
            </section>
        </>
    )
}
