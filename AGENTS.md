# Project Constitution — ERP Platform

1. 목표는 특정 산업 ERP가 아니라 하나의 공통 코드베이스로 기업별 ERP를 구축하는 플랫폼이다.
2. 작업 전 MASTER_BLUEPRINT, DECISIONS, ROADMAP, MVP_SCOPE 및 관련 상세 문서를 읽는다. 사용자 승인 범위 밖의 기능은 구현하지 않는다. 승인된 전략 변경은 이유·대안·영향을 제시하고 재승인 받는다.
3. 고객 경험이 최우선이다. [DESIGN_PHILOSOPHY](docs/DESIGN_PHILOSOPHY.md), [UX_WRITING](docs/UX_WRITING.md), [UX_CHECKLIST](docs/UX_CHECKLIST.md)를 모든 제품 표면에 적용한다. TOSS에서 영감을 받은 미니멀하고 심플한 경험, 친절하고 간결한 해요체. 불필요한 버튼·메뉴·카드·장식·애니메이션·중복 입력 금지. 기능만 작동해도 UX 검증 없이는 완료가 아니다.
4. 승인된 Deep Teal #16766B, 10px, Compact, 12px, Light Classic A, Flat Table, 단일 열 폼, 우측 400px 패널, 아이콘+텍스트, 테이블·칸반·캘린더·카드 유지. 접근성과 모바일 사용성 확보. 필요한 정보는 숨기지 않는다.
5. 공통 컴포넌트·엔진을 재사용한다. 고객별 fork/하드코딩 금지. 권한, Tenant 격리, 데이터 무결성, 승인 규칙은 UI·API·AI·자동화 모두에서 강제한다.
6. Public 저장소에 비밀정보·실제 고객정보·개인정보를 넣지 않는다. 운영 자원 생성·유료 결제·외부 실행은 승인 범위 외 금지.
7. main + develop + feature PR. 최초 빈 저장소의 기준 커밋만 예외. 다른 작업을 덮어쓰거나 force push하지 않는다. 운영 병합은 별도 검토 후 수행한다.
8. 모든 변경에 검증을 추가한다. 실패를 숨기거나 테스트를 제거해 통과시키지 않는다. 실행하지 못한 검증은 미검증으로 표시한다.
9. 완료 보고에는 변경 파일, PR, 실제 검사 결과, 장애·미확정 사항, 다음 단계 제안을 포함한다. 다음 Phase는 별도 승인 전 시작하지 않는다.
10. 문서 간 불일치는 DECISIONS의 명시 승인 사항을 우선하고, 해결되지 않으면 OPEN_QUESTIONS에 기록해 승인 요청한다. 예시와 후보를 확정 규칙으로 해석하지 않는다.
