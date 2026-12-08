"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { useHospitalSearch } from "@/hooks/doctor/useVerification"
import { HospitalDTO } from "@/types/doctor/verification.type"

// 소속 병원 검색: 입력하고 300ms 뒤 검색 → 목록에서 골라야 hospitalId 가 채워진다
// initialName: 수정할 때 이미 고른 병원 이름
export default function HospitalSearch({ inputClassName, onSelect, initialName = "" }: {
    inputClassName: string; onSelect: (hospital: HospitalDTO | null) => void; initialName?: string
}) {
    const [text, setText] = useState(initialName)
    const [query, setQuery] = useState("")
    const [open, setOpen] = useState(false)
    const { data: hospitals = [], isFetching } = useHospitalSearch(query)

    // 입력이 멈추고 300ms 뒤에 검색어 확정
    useEffect(() => {
        const timer = setTimeout(() => setQuery(text.trim()), 300)
        return () => clearTimeout(timer)
    }, [text])

    const onChangeText = (value: string) => {
        setText(value)
        setOpen(true)
        onSelect(null) // 글자를 고치면 선택을 푼다
    }

    const onClickHospital = (hospital: HospitalDTO) => {
        setText(hospital.name)
        setOpen(false)
        onSelect(hospital)
    }

    return (
        <div className="relative">
            <input
                type="text"
                value={text}
                onChange={(e) => onChangeText(e.target.value)}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                placeholder="병원 이름으로 검색"
                className={inputClassName}
                aria-label="소속 병원 검색"
            />
            <Search size={16} className="pointer-events-none absolute top-3 right-3 text-text-weak" aria-hidden="true" />

            {open && query.length > 0 && (
                <ul className="absolute top-11 right-0 left-0 z-10 max-h-56 overflow-y-auto rounded-r8 border border-line bg-white py-1 shadow-popup">
                    {isFetching && hospitals.length === 0 && <li className="px-3 py-2 text-caption text-text-weak">검색 중...</li>}
                    {!isFetching && hospitals.length === 0 && <li className="px-3 py-2 text-caption text-text-weak">검색 결과가 없어요.</li>}
                    {hospitals.map((hospital) => (
                        <li key={hospital.hospitalId}>
                            {/* onMouseDown: 입력창 blur 로 목록이 닫히기 전에 선택 */}
                            <button
                                type="button"
                                onMouseDown={(e) => { e.preventDefault(); onClickHospital(hospital) }}
                                className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-page"
                            >
                                <span className="text-body-l text-text-strong">{hospital.name}</span>
                                {hospital.address && <span className="text-micro text-text-weak">{hospital.address}</span>}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
