# ERP Platform

하나의 공통 엔진으로 기업별 ERP를 구성하는 플랫폼. Phase 00–01 기반 구현 및 Phase 02-A 데이터 기반 검토 중입니다. 실제 ERP 기능은 아직 제공하지 않습니다.

- [개발 규칙](AGENTS.md)
- [마스터 설계](docs/MASTER_BLUEPRINT.md)
- [개발 로드맵](docs/ROADMAP.md)
- [미확정 사항](docs/OPEN_QUESTIONS.md)

## 개발 환경
Node.js 24 LTS, pnpm (package.json 참조). 루트에서 `pnpm install --frozen-lockfile`, `pnpm dev` 실행. 검증: `pnpm verify`, 브라우저: `pnpm exec playwright install chromium` 후 `pnpm test:e2e`. 고정 lockfile 및 CI 검증 상태는 PR에서 확인하세요. 아직 DB나 외부 서비스 연결은 필요하지 않습니다.

Public 저장소: 고객 데이터, 인증 키, 내부 영업 자료를 절대 커밋하지 마세요.

## UI 개발 미리보기 (Phase 01-A/B)
로컬 개발 서버에서 `/design-system`을 열어 공통 토큰 및 기본 컴포넌트를 확인하세요. 실제 고객 데이터 없음. 운영 빌드에서는 기본 비활성화하며 CI 브라우저 테스트만 별도 환경 변수로 활성화합니다. Phase 00과 Phase 01-A/B PR의 병합 여부는 GitHub에서 확인하세요.

Phase 01-C: 개발 서버에서 `/shell-preview`로 공통 화면과 실제 메뉴 이동을 확인하세요. 운영에서는 기본 차단됩니다.

Phase 01-D: `/shell-preview/table`에서 가상 데이터로 공통 테이블을 검수합니다. 실제 고객 데이터와 연결하지 않습니다.

Phase 01-E: `/shell-preview/table`에서 고객명을 눌러 상세 패널 및 공통 입력 양식을 검수합니다. 예시 편집은 메모리에만 유지됩니다.

Phase 01-F: `/shell-preview/views`에서 동일한 가상 데이터의 테이블·칸반·캘린더·카드 전환을 검수합니다. 캘린더는 등록일 기준이며 좁은 화면은 일정 목록으로 표시합니다.

## Phase 02-A DB 검수
[데이터 기반 명세](docs/TENANT_DATA_FOUNDATION.md). 전용 개발 체크아웃에서만 Docker와 고정 Supabase CLI를 사용하세요. CI는 일회용 로컬 DB에 마이그레이션을 적용하고 pgTAP으로 검사합니다. 운영 프로젝트 연결·원격 reset·push 금지. 실제 고객 데이터 없음.

## Phase 02-B 로컬 인증
[인증 명세](docs/AUTHENTICATION.md). 전용 개발 체크아웃의 `supabase start`에서 로컬 Auth/Mailpit 사용. 앱 프로세스에 ERP_AUTH_LOCAL=1, ERP_AUTH_URL=http://127.0.0.1:54321, ERP_AUTH_PUBLIC_KEY(로컬 CLI가 제공하는 공개 키)를 설정하면 `/auth/login`을 검수할 수 있어요. 실제 계정 및 메일 사용 금지. 기본 비활성화, 업무 화면 접근 없음. 운영 키/프로젝트 연결 금지.
