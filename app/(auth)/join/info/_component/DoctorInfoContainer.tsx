"use client"

import { ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLogout, useMe } from "@/hooks/auth/useMe"
import { useConsentPolicies } from "@/hooks/auth/useConsent"
import { useMyVerification, useSubmitDoctorJoin } from "@/hooks/doctor/useVerification"
import { apiErrorMessage } from "@/lib/doctor"
import { UserResponseDTO } from "@/types/auth/auth.type"
import { ConsentPolicyDTO } from "@/types/consent/consent.type"
import { DoctorJoinFormDTO, HospitalDTO, VerificationDTO } from "@/types/doctor/verification.type"
import JoinStepper from "../../../_component/JoinStepper"
import { SOCIAL, SocialIcon } from "../../../_component/SocialButtons"
import HospitalSearch from "./HospitalSearch"
import LicenseFileField from "./LicenseFileField"
import ConsentChecklist, { ConsentFieldName } from "./ConsentChecklist"

// [가정] 진료 분야 목록 (백엔드는 50자 이하 문자열만 받는다)
const SPECIALTIES = ["정신건강의학과", "신경과", "가정의학과", "내과", "소아청소년과", "기타"]

const INPUT = "h-10 w-full rounded-r8 border border-border-input bg-white px-3 text-body-l text-text-strong outline-none placeholder:text-text-weak focus:border-brand"
const SUB_BUTTON = "flex h-11 w-28 items-center justify-center rounded-r8 border border-border-input bg-white text-body-m-bold text-text-strong disabled:opacity-50"
const HINT = "text-micro text-text-weak"
const ERROR = "text-micro text-risk-high"

// hong***@kakao.com (앞 4글자만 노출)
const maskEmail = (email: string) => {
    const [local, domain] = email.split("@")
    return `${local.slice(0, 4)}***@${domain ?? ""}`
}

// 오늘 (YYYY-MM-DD, 브라우저 기준). 발급일이 미래인지 검사
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <p className="text-label text-text-strong">
                {label} <span className="text-risk-high">*</span>
            </p>
            {children}
        </div>
    )
}

// D-03 회원가입 2: 내 정보·동의 항목을 받아온 뒤 폼을 그린다 (폼 기본값에 이름이 필요)
// ?edit=1 (가입 대기 '신청 내용 수정'): 승인 대기 중인 신청 값을 채워 열고 PUT 으로 저장한다
export default function DoctorInfoContainer() {
    const edit = useSearchParams().get("edit") === "1"
    const { data: me, isError: meError } = useMe()
    const { data: policies, isError: policyError } = useConsentPolicies()
    const { data: mine } = useMyVerification()
    const editing = edit && mine?.verification?.status === "pending" ? mine.verification : undefined
    const ready = me && policies && (!edit || mine)

    return (
        <>
            <JoinStepper step={2} />
            <section className="w-120 rounded-r14 border border-line bg-white px-8 py-8">
                <h1 className="text-heading-2 text-text-strong">의사 정보와 면허를 입력해 주세요</h1>
                <p className="mt-1 text-caption text-text-sub">입력한 정보와 면허증은 의사 확인에만 사용돼요.</p>

                {(meError || policyError) && (
                    <div className="mt-6 flex flex-col items-start gap-3">
                        <p className={ERROR}>정보를 불러오지 못했어요. 다시 로그인해 주세요.</p>
                        <LogoutButton />
                    </div>
                )}
                {!meError && !policyError && !ready && <p className={cn(HINT, "mt-6")}>불러오는 중...</p>}
                {ready && <DoctorInfoForm me={me} policies={policies} editing={editing} applied={!!mine?.verification} />}
            </section>
        </>
    )
}

// 처음 신청하는 사람은 돌아갈 화면이 없다 (로그인 상태의 /join 은 다시 이 화면으로 온다) → 로그아웃으로 나간다
function LogoutButton() {
    const { logout, isPending } = useLogout()
    return <button type="button" onClick={logout} disabled={isPending} className={SUB_BUTTON}>로그아웃</button>
}

// applied: 이미 낸 신청이 있다 (수정·반려 후 재신청) → '이전' 은 신청 상태 화면으로
function DoctorInfoForm({ me, policies, editing, applied }: {
    me: UserResponseDTO; policies: ConsentPolicyDTO[]; editing?: VerificationDTO; applied: boolean
}) {
    const router = useRouter()
    const submit = useSubmitDoctorJoin()

    // 동의 목록: 백엔드 필수 항목 + 면허 정보 동의(승인 신청 body 의 licenseConsent)
    const requiredPolicies = policies.filter((policy) => policy.isRequired)
    const consentItems: { name: ConsentFieldName; title: string }[] = [
        ...requiredPolicies.map((policy) => ({ name: `consents.${policy.consentType}` as const, title: policy.title })),
        { name: "licenseConsent", title: "의사 확인을 위한 면허 정보 수집·이용" },
    ]

    const [hospitalHasOwner, setHospitalHasOwner] = useState(false)   // 고른 병원에 오너가 있으면 오너 신청 불가
    const {
        register, handleSubmit, setValue, getValues, control,
        formState: {
            errors
        }
    } = useForm<DoctorJoinFormDTO>({
        mode: "onChange",
        defaultValues: {
            name: me.name ?? "",
            hospitalId: editing?.hospitalId ?? null,
            specialty: editing?.specialty ?? SPECIALTIES[0],
            licenseNumber: editing?.licenseNumber ?? "",
            licenseIssuedAt: "",
            licenseFile: null,
            requestType: editing?.requestType ?? "doctor",
            employmentFile: null,
            // 수정이면 신청할 때 이미 동의했다
            consents: editing ? Object.fromEntries(requiredPolicies.map((policy) => [policy.consentType, true])) : {},
            licenseConsent: !!editing
        }
    })

    // 입력창이 따로 없는 값(병원·파일)은 register 만 하고 setValue 로 채운다
    useEffect(() => {
        register("hospitalId", { required: true })
        register("licenseFile", { required: !editing?.licenseFileUrl })   // 수정: 새 파일이 없으면 제출한 파일 그대로
        register("employmentFile", {
            validate: (file, form) => (editing?.requestType ?? form.requestType) !== "owner" || !!file || !!editing?.employmentFileUrl
        })
    }, [register, editing])

    const licenseFile = useWatch({ control, name: "licenseFile" })
    const employmentFile = useWatch({ control, name: "employmentFile" })
    // 수정에서는 라디오가 비활성이라 폼 값이 비므로 원래 신청 종류로 본다
    const watchedType = useWatch({ control, name: "requestType" })
    const requestType = editing?.requestType ?? watchedType

    const onSelectHospital = (hospital: HospitalDTO | null) => {
        setValue("hospitalId", hospital?.hospitalId ?? null, { shouldValidate: true })
        setHospitalHasOwner(!!hospital?.hasOwner)
        if (hospital?.hasOwner && getValues("requestType") === "owner") setValue("requestType", "doctor")
    }

    const onSubmit = (form: DoctorJoinFormDTO) => {
        submit.mutate(
            {
                name: form.name.trim(),
                consentTypes: requiredPolicies.map((policy) => policy.consentType),
                licenseFile: form.licenseFile,
                // 수정에서는 라디오가 비활성이라 원래 신청 종류로 본다
                employmentFile: (editing?.requestType ?? form.requestType) === "owner" ? form.employmentFile : null,
                editing,
                verification: {
                    hospitalId: form.hospitalId as number,
                    licenseNumber: form.licenseNumber,
                    specialty: form.specialty,
                    licenseConsent: form.licenseConsent,
                    requestType: form.requestType
                }
                // [API 없음] 면허 발급일(licenseIssuedAt)은 백엔드 DTO에 없어 보내지 않는다
            },
            { onSuccess: () => router.push("/join/pending") }
        )
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 flex flex-col gap-4">
            {/* 연결된 소셜 계정 */}
            <div className="flex items-center gap-2 rounded-r8 border border-line px-3 py-2.5 text-caption">
                <span className={cn("flex size-5 items-center justify-center rounded-r6", SOCIAL[me.socialProvider].button)}>
                    <SocialIcon provider={me.socialProvider} className="size-3" />
                </span>
                <span className="font-semibold text-text-strong">{SOCIAL[me.socialProvider].name} 계정으로 연결됨</span>
                <span className="text-text-sub">{maskEmail(me.email)}</span>
            </div>

            <Field label="이름">
                <input
                    type="text"
                    className={INPUT}
                    placeholder="이름을 입력하세요."
                    {...register("name", {
                        required: true,
                        maxLength: 50,
                        validate: (value) => value.trim().length > 0
                    })}
                />
                {(errors?.name?.type === "required" || errors?.name?.type === "validate") && (
                    <p className={ERROR}>이름을 입력해 주세요.</p>
                )}
                {errors?.name?.type === "maxLength" && (
                    <p className={ERROR}>이름은 50자 이하로 입력해 주세요.</p>
                )}
                <p className={HINT}>면허증에 적힌 이름과 같아야 해요.</p>
            </Field>

            <Field label="소속 병원">
                <HospitalSearch
                    initialName={editing?.hospitalName ?? ""}
                    inputClassName={cn(INPUT, "pr-9")}
                    onSelect={onSelectHospital}
                />
                {errors.hospitalId && <p className={ERROR}>병원을 검색해서 목록에서 선택해 주세요.</p>}
                <p className={HINT}>검색 결과에서 근무하는 병원을 선택해 주세요.</p>
            </Field>

            {/* 신청 종류: 오너가 있는 병원은 오너 신청 불가, 수정에서는 바꿀 수 없다 (결정 사항) */}
            <Field label="신청 종류">
                <div role="radiogroup" aria-label="신청 종류" className="flex gap-4 text-body-l text-text-strong">
                    {([["doctor", "일반 의사로 가입"], ["owner", "병원 대표(오너)로 가입"]] as const).map(([value, text]) => (
                        <label key={value} className="flex cursor-pointer items-center gap-2 has-disabled:cursor-not-allowed has-disabled:text-text-weak">
                            <input type="radio" value={value} className="accent-brand" {...register("requestType")}
                                disabled={!!editing || (value === "owner" && hospitalHasOwner)} />
                            {text}
                        </label>
                    ))}
                </div>
                {hospitalHasOwner && !editing && <p className={HINT}>이미 대표 의사가 있는 병원이에요.</p>}
                {editing && <p className={HINT}>신청 종류는 수정할 수 없어요.</p>}
            </Field>

            <Field label="진료 분야">
                <div className="relative">
                    <select className={cn(INPUT, "appearance-none pr-9")} {...register("specialty", { required: true })}>
                        {SPECIALTIES.map((specialty) => (
                            <option key={specialty} value={specialty}>{specialty}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="pointer-events-none absolute top-3 right-3 text-text-weak" aria-hidden="true" />
                </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
                <Field label="면허번호">
                    <input
                        type="text"
                        inputMode="numeric"
                        className={INPUT}
                        placeholder="숫자만 입력"
                        {...register("licenseNumber", {
                            required: true,
                            maxLength: 50,
                            pattern: /^\d+$/
                        })}
                    />
                    {errors?.licenseNumber?.type === "required" && (
                        <p className={ERROR}>면허번호를 입력해 주세요.</p>
                    )}
                    {errors?.licenseNumber?.type === "pattern" && (
                        <p className={ERROR}>숫자만 입력해 주세요.</p>
                    )}
                    {errors?.licenseNumber?.type === "maxLength" && (
                        <p className={ERROR}>50자 이하로 입력해 주세요.</p>
                    )}
                </Field>
                <Field label="면허 발급일">
                    <input
                        type="date"
                        max={today()}
                        className={INPUT}
                        {...register("licenseIssuedAt", {
                            required: !editing,   // 서버에 저장하지 않는 값이라 수정에서는 채울 수 없다
                            validate: (value) => value <= today()
                        })}
                    />
                    {errors?.licenseIssuedAt?.type === "required" && (
                        <p className={ERROR}>발급일을 입력해 주세요.</p>
                    )}
                    {errors?.licenseIssuedAt?.type === "validate" && (
                        <p className={ERROR}>오늘 이후 날짜는 고를 수 없어요.</p>
                    )}
                </Field>
            </div>

            <Field label="면허증 파일">
                <LicenseFileField
                    file={licenseFile}
                    onChange={(file) => setValue("licenseFile", file, { shouldValidate: true })}
                />
                {errors.licenseFile && <p className={ERROR}>면허증 파일을 올려 주세요.</p>}
                {editing?.licenseFileUrl && <p className={HINT}>새 파일을 고르지 않으면 제출한 면허증을 그대로 써요.</p>}
            </Field>

            {requestType === "owner" && (
                <Field label="재직증명서 파일">
                    <LicenseFileField
                        label="재직증명서"
                        file={employmentFile}
                        onChange={(file) => setValue("employmentFile", file, { shouldValidate: true })}
                    />
                    {errors.employmentFile && <p className={ERROR}>재직증명서 파일을 올려 주세요.</p>}
                    {editing?.employmentFileUrl && <p className={HINT}>새 파일을 고르지 않으면 제출한 재직증명서를 그대로 써요.</p>}
                </Field>
            )}

            <p className="rounded-r8 bg-brand-soft px-3.5 py-3 text-caption text-text-body">
                면허증의 이름 · 면허번호 · 발급일이 입력한 내용과 같아야 확인이 빨라요. 글자가 잘 보이게 찍어 주세요.
            </p>

            <ConsentChecklist items={consentItems} register={register} control={control} setValue={setValue} />
            {(errors.consents || errors.licenseConsent) && <p className={ERROR}>필수 동의 항목에 모두 동의해 주세요.</p>}

            {submit.isError && <p className={ERROR}>{apiErrorMessage(submit.error)}</p>}

            <div className="flex gap-2">
                {applied ? <Link href="/join/pending" className={SUB_BUTTON}>이전</Link> : <LogoutButton />}
                <button
                    type="submit"
                    disabled={submit.isPending}   // 누르면 handleSubmit 이 검사해서 빠진 칸의 오류를 보여 준다
                    className="h-11 flex-1 rounded-r8 bg-brand text-body-m-bold text-white disabled:cursor-not-allowed disabled:bg-bar-empty disabled:text-text-weak"
                >
                    {submit.step === "upload" ? "파일 올리는 중..." : submit.isPending ? (editing ? "저장 중..." : "신청 중...") : editing ? "수정 저장" : "가입 신청"}
                </button>
            </div>
        </form>
    )
}
