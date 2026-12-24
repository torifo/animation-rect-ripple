# A·Ho · 矩形リップル

> ボタンにカーソルや指が入った辺からフィルが方向性を持って広がり、抜けた辺へ引いていく。押せばその位置から矩形リップルが弾ける。円ではなく矩形の、硬質な幾何フィードバック。

**Live demo**: https://torifo.github.io/animation-rect-ripple/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | A · 幾何学・パターン |
| 用途 | Ho · ホバー / マイクロインタラクション |
| 主な参考 | Material Design, Vercel |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | CTA・ボタン・メニュー項目のフィードバック |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-rect-ripple
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-rect-ripple
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-rect-ripple`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-rect-ripple`).

## フィルモード（`data-rr-mode`）

| 値 | 動き |
|---|---|
| `wipe`（既定） | 入った辺から矩形が方向性を持って満ち、抜けた辺へ引く |
| `grid` | ボタンを小さな正方形に分割し、触れた所から距離順に弾けるモザイク伝播で満ちる |

どちらも押すと矩形リップルが弾ける。

## 操作ごとの動き

| 操作 | 動き |
|---|---|
| カーソル | 入った辺から満ち、抜けた辺へ引く。途中で抜けたら、その形のまま続きから引く |
| 指 | 押した点から満ち、離すと近い辺へ引く。軽く触れただけでも満ちきってから引く。横になぞると隣のボタンへ渡る。縦に流し始めたら、すぐ押した点へ戻る |
| キーボード | 選択が来た側から満ち、移った側へ引く。選ばれている間は満ちたまま。Enter・Space で中央からリップル |

## 仕組み

JS は「どこから・どこへ」を CSS 変数で渡し、`.is-filled` を付け外しするだけ。満ち引きは CSS の transition がする。

**wipe**
1. JS が `.rr-fill` を挿入
2. 入るとき：ひとつ前のポインターの位置から「入口」の辺を判定（速く横切って、最初に拾われた位置が反対側に寄っていても取り違えない）→ その辺に張りついた大きさ 0 の矩形を `--rr-shut` に入れ、`clip-path` を `inset(0)` まで開く。指が降りたときは、辺ではなく押した点から開く
3. 抜けるとき：`--rr-shut` を「出口」の辺に替えて閉じる。満ちる途中で抜けても、いまの形から続くので跳ねない

**grid**
1. マス目の数は CSS Grid の `auto-fill` が `--rr-cell` から決める（低背でも縦に最低 3 マス）。JS はその数だけ `.rr-cell` を敷く。止まっているときに毎回敷き直すので、書体が遅れて届いても画面の向きが変わってもずれない
2. 入るとき：触れた所から各マスの中心までの距離（**ボタンを単位正方形とみなして正規化**＝幅広/低背でも縦横が均等に伝播）を 0〜1 にして `--d` へ渡す。CSS がその分だけ `scale(0→1.15)` を遅らせる（重ねて継ぎ目を隠す）
3. 抜けるとき：抜けた所を起点に、同じ順で 0 へ

**共通：リップル**
押した点を `transform-origin` にした矩形 `.rr-ripple` を `scale(0→1)` で広げ、端まで届いてから消す（`animationend` で除去）。ボタンの大きさによらず、同じ時間で端に届く。

`wipe` は、フィルの中に同じ文字を `--rr-text` の色で写し、フィルごと切り抜く。塗りの縁の所で文字の色がきっちり替わる。`grid` は、塗りが文字に届くころに `--rr-text` へ替える。

## 組み込み手順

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

- ラベルは必ず `.rr-label` で包む（塗りの縁で文字の色を替えるため）
- `data-rr-mode="grid"` でモザイク。マス目の細かさは `--rr-cell`（既定 16px）
- 濃色ボタンは `.rect-btn--solid` のように variant を作り、`--rr-*` 変数を上書き
- `data-rr-intro="160"` で、初めて画面に入ったときに 1 回だけ自分で満ちて引く（値は遅らせる ms）。触る前に動きを伝える見本用で、本物の CTA には付けない

## カスタマイズ可能な CSS 変数（`.rect-btn` 単位）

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

## アクセシビリティ

- `prefers-reduced-motion: reduce` のとき、満ち引きは一瞬の色替わりになり、リップルと `data-rr-intro` は出ない
- 縦に流す動きと 2 本指の拡大は止めない（`touch-action: pan-y pinch-zoom`）
- JS が動かなくても、ふつうのボタン・リンクとして読めて押せる

## 制約 / 既知の挙動

- フィル/リップルは `.rect-btn{ overflow:hidden }` で角を切る。角丸にする場合は `border-radius` を付ければどちらも追従
- 読み込んだときにあるボタンだけに付く。`script.js` は `</body>` の手前か `defer` で 1 回だけ読む
- `grid` のマス目はボタンごとに DOM を作る。大きい面では `--rr-cell` を上げ、1 個 200 マスくらいまでに抑える

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
