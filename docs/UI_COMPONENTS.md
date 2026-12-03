# Universal UI Components V0.1 — ADR-004
승인: Flat Table, 단일 열 입력 폼, 400px 우측 상세 패널, 상태 아이콘+텍스트, 테이블·칸반·캘린더·카드. 모바일 패널은 화면에 적합하게 조정. 데이터 특성에 적합한 뷰만 제공. 공통 데이터/폼 스키마와 서버 검증 사용. 검색·정렬·필터·컬럼·페이지 이동은 필요한 화면에서만 제공. 필수 입력 먼저, 선택 항목은 필요할 때 공개. 로딩/빈 화면/오류/권한 제한/성공 상태와 키보드 접근성 필수. 동일 기능 버튼 중복 및 무의미한 모션 금지. 문구는 UX_WRITING 적용.

## Phase 01-B 구현 후보
`@erp/ui-components`: Button, Input, Textarea, Select, Checkbox, Radio, Switch, Dialog, Tooltip, Toast, Status, EmptyState, Skeleton, ErrorState. Native input/select/dialog 우선, 명시적 라벨·오류 연결·키보드 초점·실제 처리 결과에 맞는 메시지. 고객 업무 페이지는 아직 없음. /design-system은 개발 검수용이며 운영 빌드에서는 기본 차단(테스트에서만 ERP_UI_PREVIEW=1로 활성화). 실제 저장·삭제가 아닌 예시 동작만 수행. 토큰 및 컴포넌트 검증 후 다음 Phase 01-C 제안. Shell/테이블/상세 패널/DB/AI 미구현.
