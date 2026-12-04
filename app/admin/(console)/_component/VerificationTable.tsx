import Link from "next/link"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { formatKstDate } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { AdminVerificationDTO } from "@/types/admin/verification.type"
import { RequestTypeChip, VerificationStatusChip } from "./AdminChips"
import { TD, TH } from "./AdminUI"

const COLUMNS = ["신청일", "이름", "이메일", "병원", "유형", "면허 번호", "진료과", "상태", "처리일"]

// 승인 신청 표 (A3 최근 대기 신청, A4 목록). 반려 탭은 '반려 사유' 칸이 더 있다
// 카드 안쪽 여백(20px)까지 표를 넓히고, 좁으면 가로 스크롤 (디자인 min-width 960)
export default function VerificationTable({ rows, showRejectReason = false }: {
    rows: AdminVerificationDTO[]
    showRejectReason?: boolean
}) {
    return (
        <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse">
                <thead>
                    <tr>
                        {COLUMNS.map((c) => <th key={c} scope="col" className={TH}>{c}</th>)}
                        {showRejectReason && <th scope="col" className={TH}>반려 사유</th>}
                        <th scope="col" className={TH}><span className="sr-only">보기</span></th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((v) => {
                        const href = `/admin/verifications/${v.id}`
                        return (
                            <tr key={v.id}>
                                <td className={TD}>{formatKstDate(v.createdAt)}</td>
                                <td className={TD}>
                                    <Link href={href} className="text-body-m-bold text-text-strong hover:underline">{v.userName ?? "이름 없음"}</Link>
                                </td>
                                <td className={cn(TD, "text-text-sub")}>{v.userEmail ?? "—"}</td>
                                <td className={TD}>{v.hospitalName ?? "—"}</td>
                                <td className={TD}><RequestTypeChip type={v.requestType} /></td>
                                <td className={TD}>{v.licenseNumber}</td>
                                <td className={TD}>{v.specialty ?? "—"}</td>
                                <td className={TD}><VerificationStatusChip status={v.status} /></td>
                                <td className={cn(TD, !v.reviewedAt && "text-text-weak")}>{formatKstDate(v.reviewedAt)}</td>
                                {showRejectReason && (
                                    <td className={TD}>
                                        <span title={v.rejectReason ?? undefined} className="block max-w-[200px] truncate text-text-sub">
                                            {v.rejectReason ?? "—"}
                                        </span>
                                    </td>
                                )}
                                <td className={cn(TD, "text-right")}>
                                    <Link href={href} aria-label={`${v.userName ?? ""} 신청 보기`} className={adminButton("secondary", "sm")}>보기</Link>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
