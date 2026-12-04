"use client"

import { useEffect, useState } from "react"
import { ChevronDown, Search } from "lucide-react"

// 목록 위 필터·검색 (A4 신청 유형, A6 상태 + 병원 이름 검색)

/** 디자인의 '신청 유형 전체 ▾' 버튼 → 브라우저 select (키보드·스크린리더 기본 지원) */
export function FilterSelect<T extends string>({ label, value, options, onChange }: {
    label: string
    value: T
    options: { value: T; label: string }[]
    onChange: (value: T) => void
}) {
    return (
        <label className="relative flex h-8 shrink-0 items-center gap-1.5 rounded-r8 border border-border-input bg-white pl-2.5 text-caption text-text-strong">
            <span className="text-text-sub">{label}</span>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value as T)}
                className="h-full cursor-pointer appearance-none bg-transparent pr-7 font-semibold outline-none"
            >
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} strokeWidth={1.7} aria-hidden="true" className="pointer-events-none absolute right-2.5" />
        </label>
    )
}

/** 병원 이름 검색: 입력을 멈추고 300ms 뒤에 onSearch (의사 웹 HospitalSearch 와 같은 지연) */
export function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
    const [text, setText] = useState("")

    useEffect(() => {
        const timer = setTimeout(() => onSearch(text.trim()), 300)
        return () => clearTimeout(timer)
    }, [text, onSearch])

    return (
        <label className="flex h-8 w-[220px] items-center gap-2 rounded-r8 border border-border-input bg-white px-2.5 text-text-sub">
            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
                type="search"
                aria-label="병원 이름 검색"
                placeholder="병원 이름 검색"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-caption text-text-strong outline-none"
            />
        </label>
    )
}
