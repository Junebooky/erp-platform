# Approved Decision Register
2026-12-03 기준. 상세 내용은 링크된 문서가 담당한다. 변경 시 기존 결정 보존, 새 ADR에 이유·영향·승인 기록.
| ID | 명시 승인 | 상세 |
|---|---|---|
| ADR-001 | Hybrid ERP | PRODUCT_STRATEGY.md |
| ADR-002 | #16766B · R10 · Compact · Light · 12px | DESIGN_SYSTEM.md |
| ADR-003 | Classic A · 우측 상세 | APPLICATION_SHELL.md |
| ADR-004 | Flat Table · 단일 열 · 400px · 아이콘+텍스트 · 4뷰 | UI_COMPONENTS.md |
| ADR-005 | Hybrid DB 초기 공유 · 관계형+JSONB · 유연 조직 · Field+Entity | DATA_ARCHITECTURE.md |
| ADR-006 | Hybrid RBAC+ABAC · 맞춤 역할 · 모듈/데이터/필드/행동 · 관리자/민감 MFA · AI 위험도 · 고객 승인 지원 | SECURITY.md |
| ADR-007 | Metadata+Code · 모듈/패키지/AI · 의존성 자동+확인 · 설정 분리 · 버전/검증/승인 · 공식 우선 | MODULE_ENGINE.md |
| ADR-008 | AI+전문가 · 인터뷰/자료/질문 · Schema-driven · 단일 Blueprint · Sandbox+승인 · 수동 우선 · Assisted→Self-service | ERP_STUDIO.md |
| ADR-009 | 규칙+AI · 단계형→노드 · Inbox · Connector · 독립 Gateway · 단일 비서 · 이벤트/큐/예외 · 규칙 우선 | AUTOMATION.md |
| ADR-010 | Modular Monolith · Next/TS/Supabase/Vercel · Monorepo · Core · 운송→IT · main/develop/feature PR · 00–10 | MVP_SCOPE.md |
| POLICY-UX | 고객 중심 · TOSS 영감 미니멀/심플 · 친절·간결한 문구 · 모든 플랫폼 | DESIGN_PHILOSOPHY.md |
| APPROVAL-00 | Phase 00 전체 진행 · Public 유지 | ROADMAP.md |
| APPROVAL-01-AB | Phase 01-A/B · 고객 중심 UX 유지 · Public 유지 · 후속 범위 제외 | ROADMAP.md |
| APPROVAL-01-C | Classic Application Shell · 메뉴 이동 · 모바일 내비게이션 | APPLICATION_SHELL.md |
| APPROVAL-01-D | Universal Data Table · 선택적 기능 · 기존 디자인 유지 | UI_COMPONENTS.md |
| APPROVAL-01-E | SchemaForm · 우측 400px 상세 패널 · 미저장 보호 | UI_COMPONENTS.md |
| APPROVAL-01-F | Universal Data Views · 4뷰 선택 · 기존 상세 패널 재사용 | UI_COMPONENTS.md |
| APPROVAL-01-G | UI 품질 검수 · 접근성 · 반응형 · 필요한 보완 | UI_COMPONENTS.md |
| APPROVAL-02-A | Tenant & Data Foundation · 기본 차단 RLS · 격리 테스트 · 운영 연결 금지 | TENANT_DATA_FOUNDATION.md |
| APPROVAL-02-B | 로컬 초대 인증 · 세션 · 재설정 · 운영 연결 금지 | AUTHENTICATION.md |

세부 수치, 예시 데이터, 공급업체 플랜, 구현 시안은 별도 명시 승인이 없는 한 후보/검증 대상이다.
