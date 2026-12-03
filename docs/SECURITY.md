# Security & Permission V0.1 — ADR-006
승인: Hybrid RBAC + ABAC, 기본+맞춤 역할, 모듈·데이터·필드·행동 단위, 관리자·민감정보 취급자 MFA, AI 위험도 승인+사용자 권한 제한, 고객 승인 기반 임시 지원 접근.
기본 차단; 모든 요청에서 인증, Membership, Tenant, 역할, 범위, 필드, 행동, 업무 조건 검증. HQ 권한과 고객 권한 분리. RLS는 추가 방어이며 privileged key는 서버 전용, 서비스 계정 최소 권한. 동일 Tenant FK 검증. 검색·캐시·파일·반출·Worker에도 동일 정책. 권한 상승 및 고위험 본인 승인 금지. 퇴사 시 해당 Membership 및 세션/토큰 회수. 지원 접근은 사유·범위·기간·고객 승인·감사, 자동 만료. 민감정보 로그/프롬프트 노출 금지. 감사 로그 보호. 시연은 가상 데이터 또는 마스킹, 마스킹은 접근 제어 대체 불가. HTTPS, 암호화, 비공개 저장소, Webhook 서명/중복 검증, 환경 격리, 복구 테스트. AI 임의 SQL/코드 실행·권한 변경 금지. 구체 인증 제공 설정·법적 요건·로그 보존 정책은 해당 단계 승인.

Phase 02-A 제한 정책 및 DB 테스트: [Tenant Data Foundation](TENANT_DATA_FOUNDATION.md). 실제 인증, 역할/필드/세션 정책과 배포 보안은 이후 승인 범위.

Phase 02-B: [Authentication](AUTHENTICATION.md). 인증 확인만으로 업무 권한 부여 금지. ERP 스키마 노출 금지 유지.
