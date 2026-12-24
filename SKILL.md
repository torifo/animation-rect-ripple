---
name: anim-rect-ripple
description: "Geometric / pattern hover / micro-interaction animation (pure HTML/CSS/JS, no deps). Use when you need a hover / micro-interaction effect with a geometric / pattern feel — e.g. CTA・ボタン・メニュー項目のフィードバック. ボタンにカーソルや指が入った辺からフィルが方向性を持って広がり、抜けた辺へ引いていく。押せばその位置から矩形リップルが弾ける。円ではなく矩形の、硬質な幾何フィードバック。"
---

# anim-rect-ripple (A·Ho · 矩形リップル)

Pure HTML + CSS + vanilla JS, **zero dependencies**. ボタンにカーソルや指が入った辺からフィルが方向性を持って広がり、抜けた辺へ引いていく。押せばその位置から矩形リップルが弾ける。円ではなく矩形の、硬質な幾何フィードバック。

## When to use / 使いどころ
- **EN:** a *hover / micro-interaction* effect with a *geometric / pattern* feel.
- **JP:** 幾何学・パターン × ホバー／マイクロインタラクション。推奨配置: CTA・ボタン・メニュー項目のフィードバック

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the component CSS block from `style.css` and the script from `script.js` (no build step), then follow the markup/parameters below.

### 1. 2 ファイルをコピー

`style.css` の `COMPONENT: .rect-btn` から `END COMPONENT` までと、`script.js` の全体を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<!-- 既定（wipe） -->
<button type="button" class="rect-btn" data-rect-ripple>
  <span class="rr-label">VIEW WORK</span>
</button>

<!-- モザイク伝播（grid）。リンクにも付けられる -->
<a class="rect-btn" href="/about" data-rect-ripple data-rr-mode="grid">
  <span class="rr-label">ABOUT</span>
</a>

<script src="./script.js"></script>
```

- ラベルは必ず `.rr-label` で包む。`wipe` は塗りの中に反転色の写しを作り、塗りごと切り抜いて、縁の所で文字の色を替える（文字全体の色をいっぺんに替えると、塗りの前後で読めなくなる）
- `data-rr-mode="grid"` でモザイク。マス目の細かさは `--rr-cell`（既定 16px）
- 濃色ボタンは `.rect-btn--solid` のように variant を作り、`--rr-*` 変数を上書き
- `data-rr-intro="160"` で、初めて画面に入ったときに 1 回だけ自分で満ちて引く（値は遅らせる ms）
- `script.js` は `</body>` の手前か `defer` で 1 回だけ読む。読んだあとに足したボタンには付かない

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数（`.rect-btn` 単位）
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--rr-fill` | フィルの色 | `#0a0a0a` |
| `--rr-text` | フィル時のラベル色 | `#fff` |
| `--rr-ripple` | 押したときのリップルの色 | `rgba(255,45,85,.5)` |
| `--rr-dur` | 満ちきるまでの時間（引くとき・リップルも同じ） | `540ms` |
| `--rr-ease` | イージング | `cubic-bezier(.6,0,.2,1)` |
| `--rr-cell` | grid モードのマス目の大きさ | `16px` |

### よくある調整例

```css
/* 赤のフィル（白い文字を 4.5:1 以上で読ませる濃さ） */
.rect-btn{ --rr-fill:#d4103a; --rr-text:#fff; }

/* 速くキレよく */
.rect-btn{ --rr-dur:280ms; --rr-ease:cubic-bezier(.85,0,.15,1); }
```

## 流用するときの決まり / Rules when reusing
- **使う所 / 使わない所**：CTA・ボタン・メニュー項目のような、押せる小さな面に使う。本文中のリンク、写真の上、カードや帯のような大きい面には使わない（反転が強すぎる）。
- **長さと数**：ラベルは 1 行で、英字 14 字・日本語 8 字くらいまで。1 画面に 10 個くらいまで。`grid` は 1 個 200 マスまでにし、面が大きいときは `--rr-cell` を上げる（12px より細かくしない）。
- **指とキーボード**：指は押した点から満ち、離すと近い辺へ引く。軽く触れただけでも満ちきってから引き、横になぞると隣のボタンへ渡る。Tab では選択が来た側から満ち、Enter・Space でリップルが出る。`touch-action`（縦の流しを止めない）と `:focus-visible` の枠は消さない。
- **動きを減らす設定**：満ち引きは一瞬の色替わりになり、リップルと `data-rr-intro` は出ない。
- **重くしない**：動かすのは `clip-path`・`scale`・`opacity` だけで、待っている間は何も描かない。`width` や `requestAnimationFrame` の輪に置き換えない。
- **やってはいけないこと**：`--rr-fill` と `--rr-text` を 4.5:1 未満の組にする（`#ff2d55` に白は足りない）。`:hover` で作り直す（指で触ったあと満ちたまま残る）。押してほしい本物の CTA に `data-rr-intro` を付ける。

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
