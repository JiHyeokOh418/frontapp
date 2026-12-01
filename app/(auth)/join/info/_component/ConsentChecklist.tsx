"use client"

import { Control, UseFormRegister, UseFormSetValue, useWatch } from "react-hook-form"
import { ConsentType } from "@/types/consent/consent.type"
import { DoctorJoinFormDTO } from "@/types/doctor/verification.type"

export type ConsentFieldName = `consents.${ConsentType}` | "licenseConsent"

interface ConsentChecklistProps {
    items: { name: ConsentFieldName; title: string }[]
    register: UseFormRegister<DoctorJoinFormDTO>
    control: Control<DoctorJoinFormDTO>
    setValue: UseFormSetValue<DoctorJoinFormDTO>
}

const CHECKBOX = "size-4 shrink-0 cursor-pointer accent-brand"

// 전체 동의 + [필수] 항목. 전체 동의는 모두를 한꺼번에 바꾸고, 하나라도 풀리면 전체도 풀린다
export default function ConsentChecklist({ items, register, control, setValue }: ConsentChecklistProps) {
    const checked = useWatch({ control, name: items.map((item) => item.name) })
    const allChecked = items.length > 0 && checked.every(Boolean)

    const onToggleAll = (value: boolean) => {
        items.forEach((item) => setValue(item.name, value, { shouldValidate: true }))
    }

    return (
        <div className="flex flex-col">
            <label className="flex cursor-pointer items-center gap-2 border-b border-line pb-2.5 text-body-m-bold text-text-strong">
                <input type="checkbox" className={CHECKBOX} checked={allChecked} onChange={(e) => onToggleAll(e.target.checked)} />
                전체 동의
            </label>
            <ul className="flex flex-col gap-2 pt-2.5">
                {items.map((item) => (
                    <li key={item.name} className="flex items-center gap-2">
                        <label className="flex flex-1 cursor-pointer items-center gap-2 text-caption text-text-body">
                            <input type="checkbox" className={CHECKBOX} {...register(item.name, { required: true })} />
                            [필수] {item.title} 동의
                        </label>
                        {/* [API 없음] 약관 본문 API가 없어 눌러도 동작하지 않는다 */}
                        <span className="text-micro text-text-weak underline">보기</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
