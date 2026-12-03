# Master Blueprint V0.1

2026-12-03: 10개 기획 승인 완료. Phase 00 전체 착수 승인, Public 유지. 업무 기능은 Phase 01 이후 별도 승인. 고객 중심 디자인 헌법은 전 영역 필수.

| 설계 | 기준 문서 |
|---|---|
| ADR-001 제품 | [Product](PRODUCT_STRATEGY.md) |
| ADR-002 디자인 | [Design](DESIGN_SYSTEM.md) |
| ADR-003 Shell | [Shell](APPLICATION_SHELL.md) |
| ADR-004 UI | [Components](UI_COMPONENTS.md) |
| ADR-005 데이터 | [Data](DATA_ARCHITECTURE.md) |
| ADR-006 보안 | [Security](SECURITY.md) |
| ADR-007 모듈 | [Modules](MODULE_ENGINE.md) |
| ADR-008 Studio | [Studio](ERP_STUDIO.md) |
| ADR-009 자동화 | [Automation](AUTOMATION.md) |
| ADR-010 개발 | [Scope](MVP_SCOPE.md), [Roadmap](ROADMAP.md) |

공통 엔진 → Platform HQ / ERP Studio / Company Workspace. UI와 AI는 동일한 업무 API·권한 규칙을 사용한다. 기술: Modular Monolith, 단일 Monorepo, Next.js + TypeScript + Supabase + Vercel. PostgreSQL 기반, 장시간 작업은 별도 Worker. 공통 모듈 + 산업 모듈 + 기업 설정. 물리적 스키마 배포와 Tenant별 활성화 분리.
[디자인 헌법](DESIGN_PHILOSOPHY.md) · [문구](UX_WRITING.md) · [UX 검수](UX_CHECKLIST.md) · [결정](DECISIONS.md) · [QA](QA_CHECKLIST.md) · [미확정](OPEN_QUESTIONS.md).
