# Design System V0.1 — ADR-002
승인: #16766B Deep Teal, radius 10px, compact, light sidebar, 기본 12px. Pretendard 및 흰색·쿨그레이 기반, outline 아이콘은 기준 후보. Teal은 주요 행동·선택 상태 중심, 상태는 의미에 맞는 색과 텍스트. 12px 기본값은 가독성/확대/모바일 접근성을 희생하지 않는다. 세부 토큰(간격, 대비, 행 높이, 반응형 breakpoint)은 Phase 01 검증 후 확정한다. 고객 중심 미니멀 원칙은 DESIGN_PHILOSOPHY 참조. 외부 UI 라이브러리 기본 스타일을 그대로 제품 디자인으로 사용하지 않는다.

## Phase 01-A 구현 후보
공통 `@erp/design-system` 패키지. CSS 토큰 및 Tailwind 의미별 색 연결. 기본 0.75rem(기본 브라우저 12px), 브라우저 루트 크기는 변경하지 않음. 모바일/터치 14px, 입력 16px, 버튼/입력 44px. PC 버튼 32px, 입력/행 36px. R10, sidebar 200/56, detail 400(이 단계에서는 토큰만). #16766B / #E8F3F1 / #F5F6F8 / #FFFFFF / #18232B / #E1E5E9. 입력 테두리 및 상태 텍스트의 대비 별도 검증. Pretendard Variable 1.3.9 npm 패키지를 빌드에 포함, 외부 CDN 없음. Motion 150ms, reduced motion 지원. 검증 전 세부 규격은 후보로 유지.

## Phase 01-G 검수 변경
승인된 Primary/R10/Compact/12px 유지. 회색 배경과 선택 배경 대비를 확보하기 위해 보조 및 placeholder #596A7D, 주의 #925A05 적용. 실제 CSS 토큰 대비 단위 검사 추가. 전체 시각 승인과 보조기기 실사용 검수는 별도 기록한다.
