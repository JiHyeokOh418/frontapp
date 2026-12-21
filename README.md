<div align="center">

<img src="docs/images/banner.jpg" alt="마인드브릿지 배너" width="100%" />

# 🌱 마인드브릿지 (Mind Bridge)

**진료와 진료 사이를 잇는 AI 마음 돌봄 앱**<br/>
일상 기록과 AI 상담 속 위험 신호를 담당 의사에게 연결합니다.

<br/>

![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo_58-000020?style=flat-square&logo=expo&logoColor=white)
![Claude](https://img.shields.io/badge/Claude_API-D97757?style=flat-square&logo=anthropic&logoColor=white)

<br/>

| 📱 환자 앱 | 🩺 의사·관리자 웹 | ⚙️ 백엔드 API |
| :---: | :---: | :---: |
| [mobileapp](https://github.com/JiHyeokOh418/mobileapp) | [frontapp](https://github.com/JiHyeokOh418/frontapp) | [backapp](https://github.com/JiHyeokOh418/backapp) |

**KDT 3조 팀 프로젝트** · 2026.11.18 ~ 2026.12.16 · 최종 발표 2026.12.15

</div>

<br/>

## 📑 목차

1. [프로젝트 소개](#-프로젝트-소개)
2. [서비스 흐름](#-서비스-흐름)
3. [주요 기능](#-주요-기능)
4. [AI 구성](#-ai-구성)
5. [시스템 아키텍처](#-시스템-아키텍처)
6. [기술 스택](#-기술-스택)
7. [프로젝트 구조](#-프로젝트-구조)
8. [실행 방법](#-실행-방법)
9. [트러블슈팅](#-트러블슈팅)
10. [팀원 소개](#-팀원-소개)

<br/>

## 💡 프로젝트 소개

> 정신건강 문제를 겪은 성인 중 **실제 치료로 이어진 비율은 26%** 에 그칩니다.<br/>
> 위험 신호를 알아차려도 치료·관리로 이어지지 않는 것이 핵심 문제입니다.

마인드브릿지는 정신건강의학과 환자가 **진료와 진료 사이에도 혼자 버티지 않도록**, 매일의 AI 상담과 마음 기록을 담당 의사에게 이어 주는 비대면 추적관리 서비스입니다.

- 🌤️ **환자**는 캐릭터 '마음이'와 함께 하루 4번 대화하고, 마음 날씨·수면·일기를 가볍게 남깁니다.
- 🚨 **AI**는 대화마다 위험도를 판정하고, 위험하면 담당 의사에게 바로 알립니다.
- 🩺 **의사**는 웹 대시보드에서 환자의 변화와 위험 신호를 확인하고 다음 진료에 활용합니다.

> ⚠️ AI 판정은 참고용이며, 최종 판단과 조치는 의사가 합니다.

<br/>

## 🔄 서비스 흐름

<img src="docs/images/service-flow.jpg" alt="서비스 흐름" width="100%" />

| 단계 | 내용 |
| :---: | --- |
| **1. 기록 · AI 상담** | 감정·수면·일기를 남기고, 하루 4번(아침·점심·저녁·밤) AI와 대화 |
| **2. AI 위험 판단** | 대화마다 위험도 4등급 판정 + 하루 1번 추세 점검 |
| **3. 담당 의사 확인** | 위험하면 담당 의사에게 알림 → 근거 발화 확인·메모·예약 |
| **4. 병원 연결** | 담당 의사가 없으면 근처 병원에 진료 요청 → 채팅으로 예약 |

<br/>

## ✨ 주요 기능

<img src="docs/images/platforms.jpg" alt="서비스 구성" width="100%" />

<details open>
<summary><b>📝 마음 기록 — 기록이 바꾸는 앱의 하늘</b></summary>
<br/>

<img src="docs/images/mood-record.jpg" alt="마음 기록" width="100%" />

- **마음 날씨**: 날씨 5단계 + 키워드 + 한 줄 기록. 저장하면 홈·기록 화면의 하늘이 그 날씨로 바뀝니다.
- **마음 일기**: 하루 1편, 7일 안에만 수정 가능
- **캘린더**: 날짜별 날씨 아이콘과 여러 날 일정 표시
- **의사에게 공유**: '의료진 제공' 동의가 있을 때만 의사 웹에서 일기 열람

</details>

<details>
<summary><b>🌱 마음이 돌봄 — 기록할수록 자라는 캐릭터</b></summary>
<br/>

<img src="docs/images/care-loop.jpg" alt="마음이 돌봄" width="100%" />

- 일일목표 5개(접속·상담·마음 기록·일기·놀아주기)를 **서버가 기록을 보고 자동 달성**
- 포인트로 간식을 사서 마이룸에서 마음이를 돌보고, 새싹 → 만개까지 성장하면 꽃 도감에 등록

</details>

<details>
<summary><b>🚨 실시간 위기 알림 — high 발생 시 담당 의사 즉시 알림</b></summary>
<br/>

<img src="docs/images/crisis-alert.jpg" alt="실시간 위기 알림" width="100%" />

- 같은 환자의 high가 60분 안에 다시 나오면 기존 알림에 묶어 알림 피로를 줄임
- 알림 전송이 실패해도 판정 기록은 남김

</details>

<details>
<summary><b>🩺 의사 웹 — 위험 환자 우선 확인</b></summary>
<br/>

<img src="docs/images/doctor-web.jpg" alt="의사 웹" width="100%" />

- 대시보드: 오늘 일정과 위험 환자 요약
- 환자 상세: 위험·상담·일기·마음·설문·메모·예약 탭
- 일정: 예약 등록·변경, 진료 요청 수락

</details>

<details>
<summary><b>🏥 진료 요청 — 담당 의사가 없어도 근처 병원과 바로 연결</b></summary>
<br/>

<img src="docs/images/care-request.jpg" alt="진료 요청" width="100%" />

주소 입력 → 카카오맵으로 근처 병원 검색 → 요청 전송 → 병원 수락 → 채팅으로 예약 → 길찾기

</details>

<details>
<summary><b>🔐 보안 · 개인정보 — 민감한 정신건강 정보 보호</b></summary>
<br/>

<img src="docs/images/security.jpg" alt="보안" width="100%" />

- 카카오·네이버·구글 **소셜 로그인만** 사용 (비밀번호 저장 없음)
- refresh 토큰을 기기별로 저장하고 재발급마다 회전, 재사용 감지
- 모바일 로그인 PKCE(S256), Redis 레이트 리밋, 보안 헤더
- AI 분석·국외 이전은 선택 동의, 동의가 없으면 AI 기능이 403으로 막힘

</details>

<br/>

## 🤖 AI 구성

<img src="docs/images/ai-overview.jpg" alt="AI 구성" width="100%" />

| AI | 사용 기술 | 역할 |
| --- | --- | --- |
| **AI 상담** | Claude API | 하루 4번 시간대별 상담 + 14일마다 PHQ-9 검사. JSON 형식으로 받아 서버가 검증 |
| **RAG · 상담 기억** | LlamaIndex, OpenAI 임베딩, pgvector | 상담 지침 문서 검색 + 지난 상담 요약 3건을 다음 대화에 사용 |
| **감정 분석** | KcELECTRA (공개 모델) | 발화마다 6가지 감정을 붙여 상담 프롬프트에 전달 |
| **F6 위험도 판단** | KcELECTRA (자체 파인튜닝) | 발화마다 4등급(none·low·mid·high) 판정 → 의사 알림 |
| **게이트 B · 위험 배치** | 규칙 | 챗봇 답변 안전 검사, 하루 1번 추세·미접속 점검 |

```text
상담 한 턴 = 감정 분석 + 위험 판단 → RAG 검색 → LLM 답변 → 형식·안전 검사 → 저장
```

### F6 위험도 판단 — 모델 + 규칙 결합

<img src="docs/images/f6-architecture.jpg" alt="F6 판정 구조" width="100%" />

<img src="docs/images/f6-result.jpg" alt="F6 최종 성능" width="100%" />

> 자살 암시 같은 고위험을 놓치는 것이 가장 위험하기 때문에 **high 재현율**을 기준으로 모델을 골랐습니다.<br/>
> 최종 모델 v18에서 처음 보는 테스트 세트의 고위험 재현율이 **25.0% → 71.6%** 로 올랐습니다.

### 답변 안전 검사 (게이트 B)

<img src="docs/images/safety-guard.jpg" alt="답변 안전 검사" width="100%" />

Claude가 만든 답변을 환자에게 보내기 전에 규칙으로 한 번 더 검사합니다. **방법 정보 · 동조·정상화 · 연계 회피** 표현이 걸리면 안전 문구로 바꿔 보냅니다.

<br/>

## 🏗️ 시스템 아키텍처

<img src="docs/images/system-architecture.jpg" alt="시스템 아키텍처" width="100%" />

```mermaid
flowchart LR
    subgraph Client
        A["📱 환자 앱<br/>Expo · React Native"]
        B["🩺 의사 웹<br/>Next.js"]
        C["🛠️ 관리자 웹<br/>Next.js /admin"]
    end

    subgraph Server["⚙️ FastAPI 백엔드"]
        API["API 라우터"]
        F6["F6 위험도 판단<br/>KcELECTRA 4분류"]
        EMO["감정 분석<br/>KcELECTRA 6분류"]
        GB["게이트 B<br/>답변 규칙 검사"]
        BAT["위험 감지 배치<br/>하루 1번"]
    end

    subgraph Infra
        PG[("PostgreSQL<br/>+ pgvector")]
        RD[("Redis<br/>세션 · 요청 제한")]
        S3[("AWS S3<br/>면허증 파일")]
    end

    subgraph External
        LLM["Claude API<br/>LlamaIndex"]
        KK["카카오<br/>로그인 · 지도"]
        PUSH["Expo Push"]
    end

    A & B & C --> API
    API --> F6 & EMO & GB & BAT
    API --> PG & RD & S3
    API --> LLM & KK & PUSH
```

<br/>

## 🛠️ 기술 스택

| 구분 | 기술 |
| --- | --- |
| **Backend** | ![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white) ![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy_2.0-D71F00?style=flat-square&logo=sqlalchemy&logoColor=white) ![Pydantic](https://img.shields.io/badge/Pydantic-E92063?style=flat-square&logo=pydantic&logoColor=white) |
| **Web** | ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) |
| **Mobile** | ![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white) ![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black) ![NativeWind](https://img.shields.io/badge/NativeWind-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white) |
| **State** | ![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white) ![Zustand](https://img.shields.io/badge/Zustand-443E38?style=flat-square&logo=react&logoColor=white) |
| **AI / ML** | ![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white) ![Hugging Face](https://img.shields.io/badge/Transformers-FFD21E?style=flat-square&logo=huggingface&logoColor=black) ![LlamaIndex](https://img.shields.io/badge/LlamaIndex-8B5CF6?style=flat-square) ![Claude](https://img.shields.io/badge/Claude_API-D97757?style=flat-square&logo=anthropic&logoColor=white) ![OpenAI](https://img.shields.io/badge/OpenAI_Embedding-412991?style=flat-square&logo=openai&logoColor=white) |
| **DB / Infra** | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white) ![pgvector](https://img.shields.io/badge/pgvector-336791?style=flat-square) ![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white) ![AWS S3](https://img.shields.io/badge/AWS_S3-569A31?style=flat-square&logo=amazons3&logoColor=white) |
| **API** | ![Kakao](https://img.shields.io/badge/Kakao_Map·Login-FFCD00?style=flat-square&logo=kakao&logoColor=black) ![Naver](https://img.shields.io/badge/Naver_Login-03C75A?style=flat-square&logo=naver&logoColor=white) ![Google](https://img.shields.io/badge/Google_Login-4285F4?style=flat-square&logo=google&logoColor=white) ![Expo Push](https://img.shields.io/badge/Expo_Push-000020?style=flat-square&logo=expo&logoColor=white) |
| **Tools** | ![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white) ![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white) ![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white) ![Figma](https://img.shields.io/badge/Figma-F24E1E?style=flat-square&logo=figma&logoColor=white) |

<br/>

## 📂 프로젝트 구조

```text
project/
├── backapp/                 # ⚙️ 백엔드 API 서버 (FastAPI)
│   ├── src/
│   │   ├── main.py
│   │   └── app/
│   │       ├── api/         # 라우터 (Swagger 문서)
│   │       ├── service/     # 비즈니스 로직 · 트랜잭션
│   │       ├── repository/  # DB 쿼리
│   │       ├── models/      # SQLAlchemy 모델
│   │       ├── schema/      # Pydantic DTO
│   │       ├── llm_call/    # Claude 상담 · RAG · 프롬프트
│   │       ├── ml/          # 감정 분석 · F6 위험도 · 게이트 B
│   │       └── security/    # CORS · 보안 헤더 · 설정 검사
│   ├── docs/sql/            # DB 변경 SQL
│   └── tests/
│
├── frontapp/                # 🩺 의사 · 관리자 웹 (Next.js)
│   ├── app/                 # (auth) · (protected)/dashboard · admin
│   ├── api/ · hooks/ · types/ · mocks/ · stores/
│   └── components/
│
└── mobileapp/               # 📱 환자 앱 (Expo)
    └── src/
        ├── app/             # (auth) · (tabs) · (stack) 화면
        ├── apis/ · hooks/
        └── components/
```

<br/>

## 🚀 실행 방법

> 각 앱 폴더의 `.env.example` · `env_memo.txt`를 참고해 환경변수(DB, Redis, JWT, OAuth, Claude·OpenAI API 키 등)를 먼저 설정하세요.

### ⚙️ backapp

```bash
cd backapp
conda env create -f environment.yaml
conda activate backapp

cd src
uvicorn main:app --reload --port 10000
# Swagger 문서: http://localhost:10000/docs
```

### 🩺 frontapp

```bash
cd frontapp
npm install          # npm만 사용합니다
npm run dev          # http://localhost:3000
```

### 📱 mobileapp

```bash
cd mobileapp
npm install
npx expo start       # Expo Go 또는 개발 빌드로 실행
```

<br/>

## 🧯 트러블슈팅

<img src="docs/images/troubleshooting.jpg" alt="트러블슈팅" width="100%" />

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| LLM 정상 답변 탈락 | 검증 단계에서 첫 시도 약 19%가 탈락 | 이미 완료된 항목 변경만 무시하고 답변은 저장 |
| 동시 구매 시 포인트 1번만 차감 | 잠금 전에 읽은 잔액을 잠금 뒤에도 그대로 사용 | 잠금 조회 때 DB 값을 다시 읽음 |
| PHQ-9 문항이 안전 규칙에 걸림 | 9번 자해 문항 질문 자체가 게이트 B에 차단됨 | 검사 세션의 해당 턴만 규칙 차단 해제 (방법 안내 차단은 유지) |
| 위험 모델 단일 문장 성능 악화 | 시기마다 바뀐 라벨 기준이 데이터에 섞임 | 라벨 규칙 v3로 전체 재정비 |
| LLM 호출 중 DB 점유 | 응답을 기다리는 동안 트랜잭션 유지 | 저장 전후로 트랜잭션 분리 |
| 여러 날 일정이 중복 표시 | 걸친 날마다 같은 일정이 내려옴 | 일정 번호로 중복 제거 |

<br/>

## 👥 팀원 소개

<div align="center">

| <img src="https://github.com/JiHyeokOh418.png" width="100" /> | <img src="https://github.com/chaejinseong.png" width="100" /> | 🌱 | 🌱 | 🌱 |
| :---: | :---: | :---: | :---: | :---: |
| **오지혁** | **채진성** | **김진휘** | **조수민** | **정우영** |
| 팀장 | 부팀장 | 팀원 | 팀원 | 팀원 |
| [@JiHyeokOh418](https://github.com/JiHyeokOh418) | [@chaejinseong](https://github.com/chaejinseong) | | | |
| DB 모델 설계 · 예약 · 진료 연결<br/>로그인 · 카카오맵 · 동의<br/>의사 웹 일정 · 상담 기록 | AI 위험 판단<br/>(F6 · 게이트 B · 위험 배치)<br/>의사 웹 · 일정 · 관리자 | AI 상담 (LLM)<br/>마이룸 · 상점 · 도감<br/>포인트 · 일일목표 | 감정 기록 · 마음 돌아보기<br/>마이페이지 · 일정 API<br/>하늘 장면 · 마이룸 연출 | 마음 일기<br/>(서버 · 환자 앱 · 웹)<br/>의사 일기 열람 |

</div>

<br/>

<div align="center">

**마인드브릿지** · 진료와 진료 사이를 잇는 AI 마음 돌봄 🌱

</div>
