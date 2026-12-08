"use client"

import { DragEvent, useRef, useState } from "react"
import { CircleCheck, CloudUpload, FileText, X } from "lucide-react"
import { cn } from "@/lib/utils"

const ACCEPT_TYPES = ["image/jpeg", "image/png", "application/pdf"]
const MAX_SIZE = 10 * 1024 * 1024 // 10MB

// 면허증 파일 1개 (JPG·PNG·PDF, 10MB 이하): 끌어다 놓기 또는 '파일 선택'
// 고르기만 하고 실제 업로드는 '가입 신청' 때 한다 (hooks/doctor/useVerification useSubmitDoctorJoin)
// label: 안내 문구의 서류 이름 (기본 '면허증', 오너 신청의 재직증명서에도 쓴다)
export default function LicenseFileField({ file, onChange, label = "면허증" }: { file: File | null; onChange: (file: File | null) => void; label?: string }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [dragging, setDragging] = useState(false)
    const [error, setError] = useState("")

    const pickFile = (picked: File | undefined) => {
        if (!picked) return
        if (!ACCEPT_TYPES.includes(picked.type)) return setError("JPG·PNG·PDF 파일만 올릴 수 있어요.")
        if (picked.size > MAX_SIZE) return setError("10MB 이하 파일만 올릴 수 있어요.")
        setError("")
        onChange(picked)
    }

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setDragging(false)
        pickFile(e.dataTransfer.files[0])
    }

    const onRemove = () => {
        onChange(null)
        if (inputRef.current) inputRef.current.value = "" // 같은 파일을 다시 고를 수 있게
    }

    return (
        <div className="flex flex-col gap-2">
            <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                    "flex flex-col items-center gap-1 rounded-r8 border border-dashed px-4 py-6 text-center",
                    dragging ? "border-brand bg-brand-soft" : "border-brand-line"
                )}
            >
                <CloudUpload size={22} className="text-brand" aria-hidden="true" />
                <p className="mt-1 text-caption text-text-body">
                    {label} 사진이나 PDF를 끌어다 놓거나{" "}
                    <button type="button" onClick={() => inputRef.current?.click()} className="font-bold text-brand-strong underline underline-offset-2">
                        파일 선택
                    </button>
                </p>
                <p className="text-micro text-text-weak">JPG · PNG · PDF | 10MB 이하 | 1개</p>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                />
            </div>

            {error && <p className="text-micro text-risk-high">{error}</p>}

            {file && (
                <div className="flex items-center gap-2.5 rounded-r8 border border-line px-3 py-2.5">
                    <FileText size={20} className="shrink-0 text-brand" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-caption text-text-strong">{file.name}</p>
                        <p className="text-micro text-text-weak">{(file.size / 1024 / 1024).toFixed(1)}MB</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-micro font-semibold text-safe">
                        <CircleCheck size={13} aria-hidden="true" />선택됨
                    </span>
                    <button type="button" onClick={onRemove} aria-label="파일 삭제" className="shrink-0 text-text-weak hover:text-text-strong">
                        <X size={16} />
                    </button>
                </div>
            )}
        </div>
    )
}
