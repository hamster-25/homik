# Interactive Chess Portfolio

## 실행
- 폴더 전체를 로컬 서버로 실행하세요. (VS Code Live Server 권장)
- `index.html`을 직접 더블클릭하는 방식은 ES module / GLB 로딩 제한으로 권장하지 않습니다.

## 체스 말 GLB 연결
1. 직접 제작한 모델 파일을 `assets` 폴더에 넣습니다.
2. 파일명을 정확히 `chess-piece.glb`로 지정합니다.
3. 경로는 `assets/chess-piece.glb`여야 합니다.
4. 모델이 없거나 로딩에 실패하면 테스트용 체스 말 형태가 대신 표시됩니다.

현재 전달된 ZIP에는 GLB 모델 파일이 포함되어 있지 않아, 실제 체스 말 모델은 위 경로에 추가해야 합니다.

## YouTube 영상 연결
`index.html`의 `data-video` 속성에서 `YOUTUBE_VIDEO_ID_1` 등의 값을 실제 유튜브 영상 ID로 교체하세요.
예: `https://www.youtube.com/watch?v=abcdefghijk` 에서 영상 ID는 `abcdefghijk` 입니다.
쇼츠도 동일한 방식으로 11자리 영상 ID를 넣으면 임베드됩니다.

## 디자인 시스템
- Desktop margin: 60px
- Grid: 12 columns
- Gutter: 20px
- Mobile: 6-column / 1-column responsive layout
- Base padding: 20px (grid gutter 및 내부 요소 기준)
- Colors / typography: `style.css`의 `:root` 변수 및 타입 규칙 참고

## 파일
- `index.html`: 7개 포트폴리오 섹션 및 콘텐츠
- `style.css`: 디자인 시스템 / 반응형 12-column grid
- `three-scene.js`: Three.js GLB 로딩, 파티클, 스크롤 연동 체스 말 애니메이션
- `script.js`: 섹션 내비게이션 및 YouTube 임베드
