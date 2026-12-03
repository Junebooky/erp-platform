# ERP Platform

하나의 공통 엔진으로 기업별 ERP를 구성하는 플랫폼. 현재 Phase 00 기반 구축 중이며 실제 ERP 기능은 아직 제공하지 않습니다.

- [개발 규칙](AGENTS.md)
- [마스터 설계](docs/MASTER_BLUEPRINT.md)
- [개발 로드맵](docs/ROADMAP.md)
- [미확정 사항](docs/OPEN_QUESTIONS.md)

## 개발 환경
Node.js 24 LTS, pnpm (package.json 참조). 루트에서 `pnpm install --frozen-lockfile`, `pnpm dev` 실행. 검증: `pnpm verify`, 브라우저: `pnpm exec playwright install chromium` 후 `pnpm test:e2e`. 고정 lockfile 및 CI 검증 상태는 PR에서 확인하세요. 아직 DB나 외부 서비스 연결은 필요하지 않습니다.

Public 저장소: 고객 데이터, 인증 키, 내부 영업 자료를 절대 커밋하지 마세요.
