# MULTI LAB GUIDE 広告・アフィリエイト管理画面

## 管理画面
https://multilab-guide.mlguide.workers.dev/admin/affiliate-report.html

このHTML/JSは公開配信されますが、実績データはブラウザ内で読み込み、サイトのサーバーには送信しません。Cloudflareの集計APIは専用トークンで保護します。管理トークンをGitHubに書かないでください。

## 現在可能なこと
- Amazonアソシエイト、A8.net、Adsterra、忍者AdMax、およびその他の媒体を一画面で集計
- 正式な日別CSV/TSVの読み込み（媒体選択→ファイル取り込み）
- 表示・クリック・CTR・発生報酬・確定報酬を期間別に表示
- レポートを手入力して追記
- セッションの終了時にはデータが消えるので、必要なら集計CSVとして書き出し
- 正式な報酬レポートがない項目は「—」表示（収益を推測しない）

## Cloudflareの計測APIを有効にするための設定

### 2026-12-10の稼働確認
Worker自体は公開ドメインで稼働しています。確認できた応答は次のとおりです。

- `GET /api/affiliate-event` → **405 Method Not Allowed**（POST専用ルートとして正常）
- `GET /api/affiliate-summary` → **503 Service Unavailable**（管理用トークン未設定）
- `GET /api/world-score-admin` → **401 Unauthorized**（認証が必要なルートとして応答）

したがって、現在の問題は「Workerが未デプロイで404」ではありません。ソースの `worker/affiliate-analytics.js` では、`/api/affiliate-summary` は `MLG_ADMIN_TOKEN` が存在しない場合に503を返す実装です。**再デプロイを繰り返す前に、Cloudflare側のSecretを設定してください。**

### 必要なCloudflare設定
1. Cloudflare Dashboardで **Workers & Pages → multilab-guide → Settings → Variables and Secrets** を開く。
2. Production環境に `MLG_ADMIN_TOKEN` という名前の **Secret** を追加する。値は推測されにくいランダムな32文字以上とし、GitHub・公開HTML・チャットには記載しない。
3. `wrangler.jsonc` に定義済みの `MLG_EVENTS`（Analytics Engine）と `MLG_SQL`（Analytics SQL）のBindingがProductionに反映されていることを確認する。Analytics SQLにはWrangler 4.145.0以降が必要。
4. Secretの保存後、Cloudflareが要求する場合のみWorkerを再デプロイする。通常のサイト静的ファイルや広告設定を変更する必要はない。
5. 認証なしの `GET /api/affiliate-summary?days=7` が **401** になることを確認する。これはSecretが読み込まれ、認証チェックまで到達した状態。管理画面に同じトークンを入力すると、Authorization: Bearerヘッダーで集計JSONを取得する。
6. Secret設定後も503が続く場合は、CloudflareのProduction環境における `MLG_SQL` BindingとAnalytics SQLの有効化・デプロイログを確認する。

`/api/affiliate-event` はPOST専用です。GETが405であることは正常です。実際のページ表示・リンク表示・クリックは `affiliate-tracker.js` が送信します。テスト目的で本番APIへ架空イベントをPOSTすると実績を汚すため、送信しないでください。

Cloudflare Analytics Engine はサイトのページ表示、アフィリエイトリンクの画面内表示、クリックをCookieなしで記録します。ASP広告iframe内のクリックは記録できません。サーバ側に個人名・IP・クエリ文字列・Cookieなどを集めない設計です。

## 集計ソースの注意
- AmazonやA8.net: 実際の報酬は各管理画面の発生・確定データをCSVで取得する（サイト内クリックだけで成約・報酬は分からない）。
- Adsterraや忍者AdMax: iframe等で配信される広告のインプレッション・クリック・報酬は各社管理画面の数値を利用する。
- サイト内CTR: `サイト側クリック ÷ アフィリエイトリンクが画面に表示された回数 × 100`
- ASPレポート上のCTR: `広告会社のクリック ÷ 広告会社の表示回数 × 100`。計測方式が異なるため同じ数字にならない場合がある。
- 他のASPを含め、ログインできる公式API連携が用意されるまでは、自動収益同期を行わない。

## CSVのシンプルな書式
```csv
date,provider,impressions,clicks,gross_yen,confirmed_yen
2026-10-26,amazon,200,9,450,400
2026-10-26,a8,140,12,600,300
```

この数値は形式を説明する架空の例で、実績ではありません。実際の収益は必ず公式レポートから取り込んでください。