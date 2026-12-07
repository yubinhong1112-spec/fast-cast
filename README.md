# Fast Quest

스타트업과 중소기업을 위한 실무 채용 데모입니다. 기업은 과제를 만들어 응시 링크를 공유합니다. 지원자는 답안과 포트폴리오를 제출하고, 기업은 과제 점수와 면접 리포트를 확인합니다.

[공개 데모](https://marketing-quest-studio.coraldune35.chatgpt.site/)

## 디자인 수정하기

| 수정할 화면 | 파일 |
| --- | --- |
| 첫 화면 문구와 예시 카드 | [dist/hero.js](dist/hero.js), [dist/hero.css](dist/hero.css) |
| 공통 레이아웃, 역할별 내비게이션, 퀘스트·응시·결과 화면 | [dist/index.html](dist/index.html), [dist/studio.js](dist/studio.js), [dist/studio.css](dist/studio.css) |
| 역할별 첫 이용 안내 | [dist/onboarding.js](dist/onboarding.js), [dist/onboarding.css](dist/onboarding.css) |
| 면접 리포트 미리보기 | [dist/interview-example.js](dist/interview-example.js) |
| 신제품 론칭 연습 과제 | [content.mjs](content.mjs), [dist/approved-marketing.json](dist/approved-marketing.json) |

이 프로젝트에서 `dist/`의 HTML·CSS·JS는 직접 편집하는 원본입니다. `dist/server/`는 빌드 결과물입니다.

## 로컬에서 보기

Node.js 24로 확인했습니다. 저장소를 내려받아 루트 폴더에서 아래 명령을 실행합니다. 프런트엔드 미리보기에 npm 패키지 설치나 API 키는 필요 없습니다.

Windows PowerShell

```powershell
node build.mjs
node dev.mjs
```

브라우저에서 [http://127.0.0.1:8769](http://127.0.0.1:8769)를 엽니다. 디자인을 바꾼 뒤 실행 창에서 Ctrl+C를 누르고 두 명령을 다시 실행합니다. 로컬 기본 DB는 메모리에 있어 서버를 종료하면 초기화됩니다. 기업과 지원자 화면을 동시에 확인하려면 일반 창과 시크릿 창을 각각 사용합니다.

`node verify.mjs`는 실행 중인 **로컬** 서버에 테스트용 과제와 응시를 만들어 동의, 권한, 채점, 면접 대상 선정을 확인합니다. 별도 PowerShell 창에서 실행합니다.

## 서버와 로컬 분석기

- [worker.mjs](worker.mjs)는 퀘스트 등록, 응시, 평가와 리포트 API를 처리합니다. [drizzle/](drizzle/)에는 DB 마이그레이션이 있습니다.
- [local-agent/](local-agent/)에는 회사 PC용 분석기의 Python 원본과 실행 안내, 가상 예제가 있습니다. 웹에서 내려받는 파일은 [dist/local-agent.zip](dist/local-agent.zip)입니다.
- `Start-QuestQuest.ps1`은 로컬 Ollama 모델을 연결하는 선택 실행 방식입니다. 공개 데모의 새 제출물은 담당자가 채점하며, **면접 리포트 예시**에서 가상 지원자 분석 화면을 볼 수 있습니다.

디자인을 수정한 브랜치는 이 저장소에 PR로 공유할 수 있습니다. GitHub에 푸시해도 기존 공개 데모에는 자동 반영되지 않습니다.

