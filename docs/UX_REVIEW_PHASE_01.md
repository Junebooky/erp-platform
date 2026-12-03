# Phase 01-G UX review
기준: ADR-002/003/004, POLICY-UX, UX_CHECKLIST. 가상 데이터 검수이며 운영 UI/보안 인증이 아니다.
- 코드 검토: 회색 배경 대비, 중복 건수, 월간 셀 부가 정보, 필수 항목 표시, 선택값 빈 상태, 편집 시작 및 사라진 행 초점 복귀, 권한 제한 표시.
- 자동 검수: 전체 기존 CI 및 새 contrast/denied/focus/keyboard/text resize/actual screenshot tests. 실제 실행 결과는 PR에서 확인.
- 실제 화면 캡처는 Actions artifact에 저장한다. 기준 이미지 승인 전 시각 회귀의 자동 합격을 주장하지 않는다.
- 남은 수동 검수: 고객 대표 시나리오, 화면 읽기 프로그램(NVDA/VoiceOver 등) 실사용, 독립 리뷰. 브랜치 보호 및 병합 미해결.
- Phase 02 및 실제 DB/auth/배포는 범위 밖. Public 유지.

실제 1차 CI 화면 12장(1440px PC, 390 CSS px 모바일)을 다운로드하여 확인: 활성 뷰가 클릭/hover 후 구분되지 않는 문제, 모바일 날짜 줄바꿈, 테이블 도구 영역 시각적 분리, 전체 건수 반복을 발견해 보완했다. 모달 캡처는 viewport만 촬영한다. 필수 표시 변경으로 기존 getByLabel exact 검사가 실패한 것은 접근성 role/name 기반으로 수정하며 업무 동작 검사를 유지한다. 최종 CI와 캡처를 재검수한다.
