import { Metadata } from "next"
import "./globals.css"

import { pretendard } from "@/styles/font/font"
import { cn } from "@/lib/utils"
import ReactQueryProvider from "@/providers/ReactQueryProvider"

export const metadata: Metadata = {
    title: "Next Project",
    description: "재밌게 공부하는 Next 16!",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="ko" className={cn(pretendard.variable, "font-sans")}>
            <body className="font-sans">
                <ReactQueryProvider>
                    {children}
                </ReactQueryProvider>
            </body>
        </html>
    )
}
