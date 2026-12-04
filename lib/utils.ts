import { createCn } from "cn/config"

// tailwind.theme.css 의 사용자 정의 글자 크기·반경 토큰을 등록한다.
// 등록하지 않으면 text-micro(크기)와 text-brand(색)를 같은 그룹으로 보고 하나를 지운다.
export const cn = createCn({
    extend: {
        classGroups: {
            "font-size": [{
                text: [
                    "heading-1", "heading-2", "heading-3", "title", "body-l", "body-m-bold", "label", "body-s",
                    "caption-bold", "caption", "display", "display-s", "caption-s", "micro", "micro-s", "tiny",
                    "display-l", "notice-title", "dialog-title",
                ],
            }],
            rounded: [{ rounded: ["r3", "r6", "r8", "r10", "r12", "r14", "r16", "r18", "r20", "r22", "r24"] }],
        },
    },
})
