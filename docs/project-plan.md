# statfetch Project Plan

## 1. 目的

`statfetch` は、AI エージェントが公的統計 API から必要なデータを安全かつ再現可能に取得するための TypeScript ライブラリ/Skill 基盤です。

MVP では e-Stat のみを対象とし、以下を責務とします。

- ユーザー要求を構造化された `DataRequest` として扱う
- 統計表を検索する
- メタ情報を確認して取得条件を確定する
- 正しい API リクエストを組み立てる
- 統計データを取得する
- 欠損、不足、曖昧さを検証する
- CSV または JSON で出力する
- 出典、取得条件、警告、完全性ステータスを返す

## 2. やること / やらないこと

### やること

- e-Stat API の検索、メタ確認、データ取得
- `DataRequest -> FetchPlan -> FetchResult` の決定的な取得パイプライン
- AI エージェントが使える Skill 定義
- 出典情報、取得条件、欠損情報、warning、status を含む出力
- 将来の provider 追加に耐える抽象基盤

### やらないこと

- データ分析
- グラフ作成
- 将来予測
- 政策提案
- レポート生成
- データの解釈や示唆出し

## 3. 設計方針

### 3.1 レイヤーアーキテクチャ

`statfetch` は以下のレイヤーで構成します。

- `core`
  - 正準モデルと共通 schema
- `application`
  - 計画、実行、検証のユースケース
- `infrastructure`
  - e-Stat など provider 固有のクライアント、schema、mapper
- `adapters`
  - LLM 入力、CSV/JSON 出力、Skill 連携

### 3.2 LLM の役割

LLM は補助的に扱います。

- やること
  - 自然言語を `DataRequest` に変換する
  - 曖昧な条件を抽出する
  - 必要に応じて検索語候補を補助する
- やらないこと
  - API URL を直接組み立てる
  - 軸コードを推測で決める
  - その場で取得用スクリプトを書く

取得の本体は、常に `statfetch` の決定的なコードパスで行います。

## 4. e-Stat MVP 取得フロー

MVP の取得フローは以下で固定します。

1. `DataRequest` を受け取る
2. 要求の不足や曖昧さを確認する
3. `getStatsList` で統計表候補を検索する
4. `getMetaInfo` で候補表の軸メタ情報を確認する
5. 地域、時間、分類、単位などを `FetchPlan` に解決する
6. `getStatsData` で統計データを取得する
7. 欠損、部分取得、単位不一致、期待件数不足を検証する
8. `FetchResult` として JSON/CSV 出力する

`getMetaInfo` を飛ばして直接 `getStatsData` を組み立てることはしません。

## 5. 固定するもの / 更新するもの

### 5.1 固定するもの

- `DataRequest`, `FetchPlan`, `FetchResult` などの正準モデル
- e-Stat provider の request model
- e-Stat の主要 response schema
- 取得フロー
- 正規化ルール
- 欠損や warning の判定ルール
- JSON/CSV 出力ルール

### 5.2 定期更新するもの

- 推奨 `statsDataId` 候補
- テーブル選択ルールの優先順位
- fixture レスポンス
- 人口系などの既知ユースケース用 catalog
- 既知の注意点と例外ルール

### 5.3 更新前提

e-Stat の API 構造は大きくは変わりにくいと見込み、schema と取得フローはかなり固定寄りで設計します。
一方で、統計表の追加、差し替え、軸コード追加には対応できるように、catalog と fixture は更新可能に保ちます。

## 6. Schema 方針

### 6.1 方針

schema は完全再現ではなく、取得基盤に必要な契約を厳密化します。

- 正準 schema は厳密
- provider raw schema は必要部分を厳密に定義
- 補助的フィールドは optional で扱う
- 未使用の詳細は raw payload に保持可能にする

### 6.2 e-Stat schema ファイル粒度

MVP では以下の 4 ファイルを基本とします。

```txt
src/infrastructure/providers/estat/schemas/
  common.ts
  get-stats-list.ts
  get-meta-info.ts
  get-stats-data.ts
```

### 6.3 Schema 取得・確認プロセス

schema は仕様書だけでなく、実レスポンス確認を前提に管理します。

1. 公式仕様書で endpoint の request/response を確認する
2. 代表ケースの実レスポンスを収集する
3. schema を定義する
4. fixture に対して parse を実行する
5. 差分があれば optional 化か正規化で吸収する
6. schema 更新時は fixture とテストも更新する

## 7. 推奨ディレクトリ構造

```txt
src/
  core/
    models/
    schemas/
    types/
    errors/
  application/
    plan/
    execute/
    validate/
  infrastructure/
    providers/
      shared/
      estat/
        client/
        schemas/
        mappers/
        services/
        catalog/
  adapters/
    llm/
    export/
    skill/

docs/
  project-plan.md
  schema-acquisition.md
  update-runbook.md

fixtures/
  estat/
    get-stats-list/
    get-meta-info/
    get-stats-data/
```

## 8. データモデル案

### 8.1 DataRequest

`DataRequest` はユーザー要求の意味を表す入力モデルです。e-Stat 固有の `cdArea` や `cdCat01` は露出しません。

想定項目:

- 指標名
- 地域粒度
- 地域名または地域コード
- 時間条件
- 任意の分類条件
- 出力形式
- 厳密性設定

### 8.2 FetchPlan

`FetchPlan` は provider 実行用の解決済み計画です。

想定項目:

- provider
- statsDataId
- tableName
- 解決済みフィルタ
- unresolved 条件
- warnings

### 8.3 FetchResult

`FetchResult` は再現可能な取得結果です。

必須で含めたい内容:

- source provider
- statsDataId
- 統計表名
- 取得日時
- 実際に使った API リクエスト条件
- 年度または年次
- 地域コード
- 地域名
- 値
- 単位
- 欠損情報
- warning
- status

## 9. 実装段階

### Phase 1: 設計固定

- 計画書作成
- `DataRequest` と `FetchPlan` の責務確定
- e-Stat MVP フロー確定

### Phase 2: 型と schema

- `core` の正準モデル作成
- e-Stat raw schema 作成
- fixture 取得方針を文書化

### Phase 3: e-Stat provider 実装

- `getStatsList` クライアント
- `getMetaInfo` クライアント
- `getStatsData` クライアント
- raw response normalizer

### Phase 4: planning / execution

- 要求不足チェック
- テーブル候補選定
- 軸解決
- FetchPlan 生成
- 実行器
- 検証器

### Phase 5: 出力と Skill

- JSON exporter
- CSV exporter
- Skill 定義
- 欠損や曖昧さの返し方ルール

### Phase 6: 自然言語入力の簡易対応

- 限定的な自然言語パーサ
- `DataRequest` 生成補助

## 10. 技術的リスク

- 統計表ごとに軸構造が異なる
- 自然言語の「人口」が複数統計表に対応しうる
- `年` と `年度` の違いを誤る可能性がある
- 地域コード体系の扱いが表ごとに揺れる可能性がある
- 欠損値や秘匿記号の正規化ルールが必要
- `getStatsData` は条件によりレスポンス構造が変わる

## 11. 直近の実施順

1. `DataRequest` の最小必須項目を決める
2. `FetchPlan` の責務を決める
3. `src/` のディレクトリ構造を作る
4. e-Stat schema 4 ファイルを作る
5. provider client と planner の土台を実装する

