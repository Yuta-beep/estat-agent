# statfetch

AIエージェント向けの公的統計データ取得ライブラリ。

- 対象: まずは e-Stat
- 目的: 正しい条件で、再現可能な形で、統計データを取得する
- 非目的: 分析、可視化、予測、示唆出し

詳細な計画は [docs/project-plan.md](/Users/malmalon/Developer/yuta/estat-agent/docs/project-plan.md) を参照。

現状の実装:

- `DataRequest` / `FetchPlan` / `FetchResult` の正準モデル
- `PartialDataRequest` / `ResolutionResult` / `TableInspection` の対話向けモデル
- e-Stat schema 4 ファイル
- e-Stat API client の骨格
- `searchTables` / `inspectTable` / `resolveRequest` / `fetchStructured`
- JSON / CSV exporter
- Skill 定義と簡易自然言語 parser

今の制約:

- candidate ranking は MVP レベル
- metadata-driven ではあるが、候補表の選び方は今後さらに一般化の余地がある

推奨フロー:

1. Skill がユーザーに要件を確認する
2. Skill が `searchTables` で候補表を探す
3. Skill が `inspectTable` で metadata を確認する
4. Skill が `resolveRequest` を呼び、未解決条件があれば再質問する
5. 条件が揃ったら `fetchStructured` を呼ぶ

使用例:

```ts
import { createStatfetch } from "statfetch";

const client = createStatfetch({
  providers: {
    estat: {
      appId: process.env.ESTAT_APP_ID!
    }
  }
});

const resolution = await client.resolveRequest({
  indicator: "都道府県別人口",
  geography: { level: "prefecture" },
  time: { mode: "range", from: "2020", to: "2024" },
  format: "json"
});

if (resolution.status === "resolved") {
  const result = await client.execute(resolution.plan);
  console.log(result.records.length);
}
```
