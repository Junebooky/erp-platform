# Data Architecture V0.1 — ADR-005
승인: 혼합형 DB(초기 공유, 향후 독립 DB), 관계형 + JSONB, 유연한 다법인·다사업장·부서·팀, 맞춤 필드 + 맞춤 엔티티. User와 Membership 분리. 모든 Tenant 소유 레코드에 tenant_id와 적절한 복합 FK·RLS. 계정 등 전역 데이터는 별도 경계. 공통 Core, 산업 Module, 기업 Custom 데이터 구분. 핵심 금액/수량/관계/상태는 관계형과 제약으로 보호하고 JSONB는 타입·검증된 확장 정보에 사용. 거래처 단일 원본(Party/Contact), 확정 문서 스냅샷 보존. 회계·재고는 거래 이력 기반, 단순 값 덮어쓰기 금지. 변경 이력·동시 수정·복구·보존/반출 정책. 이벤트는 DB 거래와 함께 기록하는 outbox, 외부 실행은 별도 큐. AI 의미 사전과 검증된 지표는 이후 확장. 세부 스키마/보존 기한/복구 목표 미확정.

Phase 02-A 구현 상세: [Tenant Data Foundation](TENANT_DATA_FOUNDATION.md). 기존 ADR 유지; 실제 운영 데이터/API 없음.
