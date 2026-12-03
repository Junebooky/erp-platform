# Universal UI Components V0.1 — ADR-004
승인: Flat Table, 단일 열 입력 폼, 400px 우측 상세 패널, 상태 아이콘+텍스트, 테이블·칸반·캘린더·카드. 모바일 패널은 화면에 적합하게 조정. 데이터 특성에 적합한 뷰만 제공. 공통 데이터/폼 스키마와 서버 검증 사용. 검색·정렬·필터·컬럼·페이지 이동은 필요한 화면에서만 제공. 필수 입력 먼저, 선택 항목은 필요할 때 공개. 로딩/빈 화면/오류/권한 제한/성공 상태와 키보드 접근성 필수. 동일 기능 버튼 중복 및 무의미한 모션 금지. 문구는 UX_WRITING 적용.

## Phase 01-B 구현 후보
`@erp/ui-components`: Button, Input, Textarea, Select, Checkbox, Radio, Switch, Dialog, Tooltip, Toast, Status, EmptyState, Skeleton, ErrorState. Native input/select/dialog 우선, 명시적 라벨·오류 연결·키보드 초점·실제 처리 결과에 맞는 메시지. 고객 업무 페이지는 아직 없음. /design-system은 개발 검수용이며 운영 빌드에서는 기본 차단(테스트에서만 ERP_UI_PREVIEW=1로 활성화). 실제 저장·삭제가 아닌 예시 동작만 수행. 토큰 및 컴포넌트 검증 후 다음 Phase 01-C 제안. Shell/테이블/상세 패널/DB/AI 미구현.

## Phase 01-D — Universal Data Table
공통 DataTable 및 TableColumn/Filter/Query 규격. Flat Table, 검색 가능 필드 명시, 조건 필터, 숫자/텍스트 정렬, 선택적 컬럼 표시, 페이지 이동, 현재 페이지 선택(조건·정렬·페이지 변경 시 해제), 접근 가능한 native table, aria-sort, 일부 선택 표시, 모바일 표 내부 스크롤. 검색·필터·선택·페이지 이동은 필요한 경우만 노출한다. 로딩/빈 목록/검색 결과 없음/오류/재시도 상태를 기존 컴포넌트로 구성. onOpenRow는 실제 호출자가 제공할 때만 표시하며 400px 상세 패널은 01-E. 현재는 전달받은 로컬 데이터만 처리하며 TableQuery는 향후 서버 연동 규격 후보. 권한은 호출자·서버에서 검증한다. /shell-preview/table은 개발 전용 가상 데이터이며 실제 CRUD/일괄 실행/DB 연동 없음. 외부 라이브러리 추가 없음. 

## Phase 01-E — Form & Detail Panel
공통 FormField/FormValues 및 SchemaForm: 단일 열, text/textarea/select, 필수값·허용 선택지·길이 검증, 첫 오류 초점, 필수 항목은 추가 정보에 숨기지 않음, 선택 항목 펼치기, 호출자가 draft/저장/오류/대기 상태를 소유. 서버 검증을 대체하지 않는다. DetailPanel은 native modal 기반 우측 400px, 모바일 768px 미만 전체 화면, 제목·닫기·ESC·초점 복귀. 편집 중 닫기/ESC/취소는 변경사항 확인, 계속 수정 시 draft 유지, 폐기 확인 시 닫기. 브라우저 새로고침/이탈은 beforeunload 안내(브라우저 지원 범위); 앱 전체 라우팅 가드는 후속 실제 업무 단계. 기존 테이블은 마운트 유지하여 검색/정렬/페이지/컬럼 상태 보존, 편집 결과가 필터에서 벗어나면 결과는 재계산. 미리보기에서만 메모리 데이터 편집, 새로고침 시 초기화. 실제 DB/권한/저장 API 없음. 외부 의존성 추가 없음.
