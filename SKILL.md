---
name: anim-rect-ripple
description: "Geometric / pattern hover / micro-interaction animation (pure HTML/CSS/JS, no deps). Use when you need a hover / micro-interaction effect with a geometric / pattern feel — e.g. CTA・ボタン・メニュー項目のフィードバック. ボタンにカーソルが入った辺からフィルが方向性を持って広がり、抜けた辺へ引いていく。クリックすればその位置から矩形リップルが弾ける。円ではなく矩形の、硬質な幾何フィードバック。"
---

# anim-rect-ripple (A·Ho · 矩形リップル)

Pure HTML + CSS + vanilla JS, **zero dependencies**. ボタンにカーソルが入った辺からフィルが方向性を持って広がり、抜けた辺へ引いていく。クリックすればその位置から矩形リップルが弾ける。円ではなく矩形の、硬質な幾何フィードバック。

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

`style.css` / `script.js` を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<!-- 既定（wipe） -->
<button class="rect-btn" data-rect-ripple>
  <span class="rr-label">VIEW WORK</span>
</button>

<!-- モザイク伝播（grid） -->
<button class="rect-btn" data-rect-ripple data-rr-mode="grid">
  <span class="rr-label">ABOUT</span>
</button>

<script src="./rect-ripple.js"></script>
```

- ラベルは必ず `.rr-label` で包む（フィルの上に出すため）
- `data-rr-mode="grid"` でモザイク。マス目の細かさは `--rr-cell`（既定 22px）
- 濃色ボタンは `.rect-btn--solid` のように variant を作り、`--rr-*` 変数を上書き

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数（`.rect-btn` 単位）
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--rr-fill` | ホバーフィルの色 | `#0a0a0a` |
| `--rr-text` | フィル時のラベル色 | `#fff` |
| `--rr-ripple` | クリックリップルの色 | `rgba(255,45,85,.5)` |
| `--rr-dur` | フィル / リップルの時間 | `540ms` |
| `--rr-ease` | イージング | `cubic-bezier(.6,0,.2,1)` |
| `--rr-cell` | grid モードのマス目サイズ | `22px` |

### よくある調整例

```css
/* マゼンタのフィル */
.rect-btn{ --rr-fill:#ff2d55; --rr-text:#fff; }

/* 速くキレよく */
.rect-btn{ --rr-dur:280ms; --rr-ease:cubic-bezier(.85,0,.15,1); }
```

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
