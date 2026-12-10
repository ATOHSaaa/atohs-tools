# tools.atohs.me（atohs-tools）

日常で「ちょっと欲しい」と思った処理を、**ブラウザだけで済ませる**ための小さな Web ツールのポータルです。フロントエンドのみの静的サイトとして配信しています。

## 公開URL

- **本番**: [https://tools.atohs.me/](https://tools.atohs.me/)
- **ソース**: [https://github.com/ATOHSaaa/atohs-tools](https://github.com/ATOHSaaa/atohs-tools)

トップページ（`index.html`）から各ツールへ遷移できます。サイトの方針や運営については [について](https://tools.atohs.me/about.html)、データの扱いは [プライバシーポリシー](https://tools.atohs.me/privacy.html) を参照してください。

## 主な機能

トップに掲載されているツール（2026年時点）:

| ツール | パス | 概要 |
|--------|------|------|
| Font Simulator | `/font-simulator/` | Google Fonts の一覧プレビュー（ウェイト・行間・字間など） |
| CSS Text Playground | `/css-text-playground/` | `font-size` など、テキスト・フォント用 CSS プロパティを1つずつ試す |
| Web組版 Simulator | `/kumihan-simulator/` | 行送り・禁則・縦横組など、CSS 組版をスライダーで試す |
| BMI計算ツール | `/bmi/` | 身長と体重から体格指数（BMI）を算出 |
| 短歌生成ツール「銀河」 | `/ginga/` | 五七調の短歌をブラウザ内で自動生成 |
| 文豪神経衰弱 | `/bungo-memory/` | 肖像と代表作をペアにする神経衰弱（1〜4人） |

共通 UI として、ライト／ダークテーマの切り替え（`localStorage`）があります。

## 使い方

1. [https://tools.atohs.me/](https://tools.atohs.me/) を開く
2. 一覧から使いたいツールを選ぶ
3. 各ページの操作に従って利用する（入力内容は原則ブラウザ内のみで処理され、運営者のサーバーへ送信されません）

**Font Simulator** 利用時は、プレビュー用に Google Fonts（`fonts.googleapis.com` / `fonts.gstatic.com`）や [Fontsource API](https://fontsource.org/) へブラウザから接続します。サイト全体では Google Analytics 4 によりアクセス解析を行っています。詳細はプライバシーポリシーを参照してください。

## ローカルでの動かし方

静的ファイルのため、リポジトリのルートを HTTP で配信します。パスが `/assets/...` のように絶対指定のため、**ファイルを直接 `file://` で開くのではなく**ローカルサーバーを使ってください。

```sh
git clone https://github.com/ATOHSaaa/atohs-tools.git
cd atohs-tools
python3 -m http.server 8080
```

ブラウザで [http://localhost:8080/](http://localhost:8080/) を開きます。

### 短歌生成「銀河」のデータ生成（任意）

「銀河」のフレーズデータを更新・再生成する場合のみ、Node.js と `npm` が必要です。

```sh
npm install
npm run ginga:phrases      # scripts/shino-tweets.json からフレーズを構築
npm run ginga:morph-filter
npm run ginga:roles
npm run ginga:chunks
```

## 使っている技術

- **配信**: GitHub Pages 想定（リポジトリ直下の `CNAME`、`404.html`、`.nojekyll`）
- **フロント**: HTML、CSS、JavaScript（ES modules）
- **解析**: Google Analytics 4（計測 ID は各 HTML から読み込み）
- **開発用**: Node.js スクリプト（`scripts/*.mjs`）、形態素解析に [kuromoji](https://www.npmjs.com/package/kuromoji)（`package.json` の devDependency）

## 作者

**伊藤祥太（あとーす）**

- Web: [https://atohs.me/](https://atohs.me/)
- X: [@atohsaaa](https://x.com/atohsaaa)