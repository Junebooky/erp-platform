# Open questions / blockers
- 상세 UI 토큰, 반응형 breakpoint, Pretendard 제공 방식: Phase 01.
- DB schema, RLS 구현, Auth/MFA 세부, 저장 지역/백업/RPO/RTO/보존, 개인정보 요건: Phase 02 이후.
- 구체 Worker 호스팅/큐 실행 환경: Phase 06.
- 실제 고객 Pilot 및 테스트 규모: Phase 07–08. 실제 고객 정보는 Public에 기록하지 않는다.
- 모델/LLM 비용/외부 연동 자격: Phase 09.
- 가격, 구독, 계약, 상용 법적 요건: Phase 10.
- 초기 도구 버전은 후보로 시작하며 실제 설치·호환성·취약점 검사로 확정. CI에서 생성한 lockfile을 커밋하고 frozen 설치를 재검증한다. 현재 실행 환경의 npm DNS 접근 실패로 로컬 설치는 미검증; GitHub Actions 결과를 참고한다. ESLint 9 및 일부 Actions 런타임의 지원 종료 경고는 호환성 검토 대상으로 기록한다.
- 브랜치 보호 기능 및 별도 리뷰어/설정 권한 확인. 운영 main 병합은 별도 검토.
- 공개 저장소 유지 승인. 설계 문서에는 고객 데이터, 개인 정보, 비공개 영업 자료, 비밀정보 금지.

- 02-A: 조직 이동/동시 변경, 계정·조직 삭제/보존 정책, 운영 서비스 계정 및 API 노출은 별도 승인. DB CI 실행 결과 및 실제 CLI 호환성은 PR에서 확인.

- 02-B: 운영 인증 도메인/HTTPS, 메일 발송, 초대 관리자 정책, rate limits/CAPTCHA, 세션 만료 및 회수 정책, MFA는 별도 승인. 로컬 브라우저 검사 범위는 PR 참조.
