# ERP Studio V0.1 — ADR-008
승인: AI 가이드 + 전문가 모드, 자연어 인터뷰 + 업무 자료 분석 + 추가 질문, Schema-driven 공통 컴포넌트, 버전 관리형 단일 Blueprint, Sandbox 검증 + 관리자 승인 후 적용, 수동 Studio 우선 + AI 단계적 연동, Assisted Setup → Self-service.
두 모드는 같은 Blueprint를 수정한다. 요구사항·근거·미해결 질문·결정 이력 유지. 구성은 조직, 모듈, 데이터/관계, UI, 권한, Workflow, 연동, 지표, 테스트 명세. 원본 자료와 분석 결과 분리. 데이터 이전은 매핑·타입·중복·관계·수식 검증 후 승인. Draft → Preview → Sandbox → 승인된 불변 버전 → Published → Archived. 운영 설정 변경은 diff, 영향 분석, 검증, 승인; 데이터 마이그레이션 복구 별도. Sandbox에서 실제 외부 효과 차단. AI가 확정 내용을 임의 변경하지 않으며 미지원 기능은 개발 요청. 모든 생성 화면에 DESIGN_PHILOSOPHY, UX_WRITING, UI_COMPONENTS 적용.
