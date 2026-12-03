# Master Roadmap
각 단계는 작업 전략 승인 → 구현 → 검증 → 보고 → 다음 승인. 기획 승인과 개발 완료는 별개.
| Phase | 산출물 | 완료 기준 |
|---|---|---|
| 00 | Foundation | 문서·설치·실행·빌드·CI·보안 정책 확인 |
| 01 | Design/UI | 승인 UI, 상태·반응형·접근성·UX 검수 |
| 02 | Tenant/Security | RLS, 권한/필드/MFA, 격리/감사 테스트 |
| 03 | HQ | 기업 등록/초대/사용 자격, HQ 경계 |
| 04 | Module/Data | CRM/업무, 맞춤화, 의존성/데이터 보존 |
| 05 | Manual Studio | 무코드 Blueprint, 격리 Sandbox, 승인/게시 |
| 06 | Workflow | 큐 복구/중복 방지/승인/예외 관리; Core MVP |
| 07 | Transport | 예약→배차→운행·경비, 중복 배정 차단 |
| 08 | Cross-industry | IT/에이전시, 데이터 이전, 산업 독립성 |
| 09 | Integration/AI | Inbox/Connector/Gateway, 권한·비용·장애 검증 |
| 10 | Commercial | 운영 복구·보안·법률·지원·과금 검증 |

Phase 00 승인 범위: A 명세, B Monorepo, C 개발 표준, D 보안 정책, E CI/Git, F 검수. Public 유지. 최초 기준 커밋만 main 직접 생성 예외. 이후 feature PR, develop 통합, main 운영 병합은 별도 검토. Phase 01-A/B는 사용자 승인. Phase 00 Git 관리 조건 미충족으로 별도 검토 브랜치에서 구현/검증하며 main/develop 병합은 보류한다. Phase 01-C 승인: 공통 Classic Shell·메뉴·모바일 내비게이션. 별도 Draft 브랜치에서 이전 검증도 재실행; main/develop 병합은 보류. Phase 01-D 승인: 공통 Flat Table·검색·필터·정렬·컬럼·선택·페이지·상태. 별도 Draft 브랜치 검증, 병합 보류 유지. Phase 01-E 승인: SchemaForm·400px DetailPanel·테이블 연결·미저장 보호·모바일. 별도 Draft 브랜치 검증, 병합 보류 유지. Phase 01-F 승인: 공통 ViewSchema·4뷰·공통 필터·상세 연결. 별도 Draft 브랜치 검증, 병합 보류 유지. Phase 01-G 승인: UI 품질 검수와 필요한 보완, 실제 화면 캡처 및 회귀 검증. 별도 Draft 브랜치, 병합 보류 유지. Phase 02-A 승인: Tenant/조직/사용자/Membership 스키마, 기본 차단 RLS, 관계 무결성, 격리된 DB 검증. 운영 Supabase/배포 및 02-B 이후 제외. 이전 병합 게이트 유지. Phase 02-B 승인: 로컬 초대 인증·로그인·재설정·세션·로그아웃·보호 화면·실제 로컬 검증. 운영 연결/업무 권한 제외, 병합 보류. Phase 02-C 이후 미승인.
