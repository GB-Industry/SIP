# SIP — Sketch Isometric Puzzles

세 개의 투상도(평면도·정면도·우측면도)를 읽고, 등각 격자 위에 그 입체의 **등각투상도**를 그려 맞히는 웹 퍼즐 게임입니다.
청사진(Blueprint) 도면 위에서 실제로 제도하는 느낌으로 만들었습니다.

![SIP 게임 화면](assets/screenshot.png)

## 플레이 방법

1. 왼쪽의 세 투상도(3각법)를 보고 입체의 모양을 떠올립니다.
2. 오른쪽 작도판에서 점을 누른 채 끌어 선을 긋습니다. 누른 채로 점마다 방향을 바꿀 수 있습니다.
3. 보이는 모서리만 그리면 되고, 숨은선은 그리지 않습니다.
4. **결재** 도장을 누르면 채점합니다. 맞으면 승인 도장이 찍히고 다음 도면으로 넘어가며, 틀리면 반려됩니다.

| 도구 | 단축키 |
|---|---|
| 그리기 | `P` |
| 지우기 | `E` (또는 오른쪽 클릭·Shift+드래그) |
| 되돌리기 | `Ctrl+Z` |

총 20개의 도면이 있고, 작도판 왼쪽 위 `i` 버튼으로 안내를, 스피커 버튼으로 효과음을 켜고 끌 수 있습니다.

## 실행

빌드 과정이 없는 정적 웹페이지(HTML/CSS/JS + SVG)입니다. 폴더에서 아무 정적 서버나 띄우면 됩니다.

```bash
python -m http.server 5180
```

그다음 브라우저에서 http://localhost:5180 을 엽니다. 효과음 파일을 불러오기 때문에 `index.html`을 파일로 바로 여는 것보다 서버로 여는 쪽을 권장합니다.

## 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 구조 |
| `style.css` | 청사진 스타일 |
| `geometry.js` | 등각 격자 좌표, 투상도·정답 선 계산, 채점 |
| `puzzles.js` | 20개 도면 데이터 (높이 지도) |
| `game.js` | 입력, 그리기, 판정, 도면 넘김 |
| `sound.js` | 효과음 (Web Audio 합성 + 연필 녹음) |
| `DESIGN.md`, `PRODUCT.md` | 디자인 시스템과 제품 메모 |

## 크레딧

- 폰트: [Gowun Dodum](https://fonts.google.com/specimen/Gowun+Dodum), [Gothic A1](https://fonts.google.com/specimen/Gothic+A1) (SIL Open Font License)
- 연필 소리: freesound_community의 "pencil" (Pixabay, #29272)을 무음 구간 제거·루프 처리하여 사용

© GB INDUSTRIES
