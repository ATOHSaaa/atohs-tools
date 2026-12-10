# tools.atohs.me（atohs-tools）

Browser-only の小さな Web ツール集です。日常で「ちょっと欲しい」と思った処理を、**ブラウザだけで済ませる**ためのポータルとして公開しています（GitHub リポジトリ説明: *Browser-only web tools (atohs-tools)*）。

## 公開URL

| URL | 状態 |
|-----|------|
| [https://tools.atohs.me/](https://tools.atohs.me/) | 本番（GitHub Pages・カスタムドメイン） |
| [https://atohsaaa.github.io/atohs-tools/](https://atohsaaa.github.io/atohs-tools/) | 上記へリダイレクト（301） |
| [https://github.com/ATOHSaaa/atohs-tools](https://github.com/ATOHSaaa/atohs-tools) | ソースリポジトリ |

GitHub Pages は `main` ブランチのルートから配信され、カスタムドメイン `tools.atohs.me` が設定されています（`CNAME` と一致）。

トップページ（`index.html`）から各ツールへ遷移できます。サイトの方針は [について](https://tools.atohs.me/about.html)、データの扱いは [プライバシーポリシー](https://tools.atohs.me/privacy.html) を参照してください。

## 主な機能

### トップに掲載されているツール

| ツール | パス | 概要 |
|--------|------|------|
| Font Simulator | `/font-simulator/` | Google Fonts の一覧プレビュー（ウェイト・行間・字間など） |
| CSS Text Playground | `/css-text-playground/` | `font-size` など、テキスト・フォント用 CSS プロパティを1つずつ試す |
| Web組版 Simulator | `/kumihan-simulator/` | 行送り・禁則・縦横組など、CSS 組版をスライダーで試す |
| BMI計算ツール | `/bmi/` | 身長と体重から体格指数（BMI）を算出 |
| 短歌生成ツール「銀河」 | `/ginga/` | 五七調の短歌をブラウザ内で自動生成 |
| 文豪神経衰弱 | `/bungo-memory/` | 肖像と代表作をペアにする神経衰弱（1〜4人） |

### トップ未掲載だが公開されているツール

| ツール | パス | 概要 |
|--------|------|------|
| 社会不適合タイプ診断 | [`/shakai-futekigo/`](https://tools.atohs.me/shakai-futekigo/) | 4軸・16タイプ・16問。娯乐・自己分析用（回答はサーバーへ送信されません） |

`/tanka/` は `/ginga/` へ、`/bungou-memory/` は `/bungo-memory/` へリダイレクトします。

共通 UI として、ライト／ダークテーマの切り替え（`localStorage`）があります。

## 使い方

1. [https://tools.atohs.me/](https://tools.atohs.me/) を開く
2. 一覧から使いたいツールを選ぶ（社会不適合タイプ診断は URL を直接開く）
3. 各ページの操作に従って利用する（入力内容は原則ブラウザ内のみで処理され、運営者のサーバーへ送信されません）

**Font Simulator** 利用時は、プレビュー用に Google Fonts（`fonts.googleapis.com` / `fonts.gstatic.com`）や [Fontsource API](https://fontsource.org/) へブラウザから接続します。サイト全体では **Google Analytics 4** のみを利用してアクセス解析を行っています（Microsoft Clarity は未導入）。詳細はプライバシーポリシーを参照してください。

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

- **配信**: GitHub Pages（`main` / ルート、`CNAME`、`404.html`、`.nojekyll`）
- **フロント**: HTML、CSS、JavaScript（ES modules）
- **解析**: Google Analytics 4（`assets/js/analytics.js`）
- **開発用**: Node.js スクリプト（`scripts/*.mjs`）、形態素解析に [kuromoji](https://www.npmjs.com/package/kuromoji)（`package.json` の devDependency）

## ライセンス

`package.json` の `license` フィールドは **ISC** です。リポジトリ直下に **LICENSE ファイルは含まれていません**。利用条件の詳細はオーナーへの確認が必要です。

## 作者

**伊藤祥太（あとーす）**

- Web: [https://atohs.me/](https://atohs.me/)
- X: [@atohsaaa](https://x.com/atohsaaa)