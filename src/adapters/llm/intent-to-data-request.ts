import type { DataRequest } from "../../core/models/data-request.js";

const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県",
  "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
];

function detectFormat(input: string): DataRequest["format"] {
  return /csv/i.test(input) ? "csv" : "json";
}

function detectYears(input: string): DataRequest["time"] | undefined {
  const rangeMatch = input.match(/(\d{4})年.*?(\d{4})年/);
  if (rangeMatch?.[1] && rangeMatch?.[2]) {
    return {
      mode: "range",
      from: rangeMatch[1],
      to: rangeMatch[2]
    };
  }

  const years = [...input.matchAll(/(\d{4})年/g)]
    .map((match) => match[1])
    .filter((year): year is string => Boolean(year));
  if (years.length > 0) {
    return {
      mode: "year",
      values: years
    };
  }

  return undefined;
}

function detectPrefectures(input: string): string[] {
  return PREFECTURES.filter((prefecture) => input.includes(prefecture));
}

export function intentToDataRequest(input: string): DataRequest {
  const prefectures = detectPrefectures(input);
  const indicator = input.includes("65歳以上") ? "65歳以上人口" : input.includes("人口") ? "人口" : input.trim();
  const request: DataRequest = {
    provider: "estat",
    indicator,
    format: detectFormat(input),
    includeMetadata: true,
    strict: true
  };

  if (prefectures.length > 0) {
    request.geography = {
      level: "prefecture",
      names: prefectures
    };
  } else if (input.includes("都道府県別")) {
    request.geography = {
      level: "prefecture"
    };
  }

  const time = detectYears(input);
  if (time) {
    request.time = time;
  }

  return request;
}
