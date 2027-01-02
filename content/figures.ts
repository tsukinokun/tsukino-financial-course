// 数字の台帳。毎年変わりうる数字は、ここに出典つきでまとめる。
//
// ・value は本文に書くときの表記そのまま（npm run check が、使っている回の本文かテストにこの表記があるかを照合する）
// ・asOf は「この値が、いつ時点の制度か」。試験の基準日と同じ日にそろえる
// ・later は、基準日のあとに変わる（変わった）値。本文では <Update> で「今の制度では」と添える
// ・レッスンで使うときは、frontmatter の figures に id を並べる
//
// 値を直したら npm run check を実行すると、書き直しが必要な回がわかる。

export type Figure = {
  id: string;
  name: string;
  value: string;
  asOf: string;
  source: string;
  later?: { value: string; from: string };
  /** 1級の基準日（AS_OF_1）の値。確かめて同じなら "same"。書いていない数字は1級の回で使えない */
  grade1?: string;
};

/** いまの講座の基準日。変えると npm run check が、書き直しの必要な回とカードを一覧にする */
export const AS_OF = "2026年4月1日";
/** 1級の基準日（2027年1月の学科試験）。5月の学科試験も、例年の並びなら同じ日 */
export const AS_OF_1 = "2026年10月1日";
const NTA = "https://www.nta.go.jp/taxes/shiraberu/taxanswer";
const NENKIN_KISO = "https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html";
const NENKIN_GUIDE = "https://www.nenkin.go.jp/service/pamphlet/kyufu.files/LK03.pdf";
const NENKIN_SHIORI = "https://www.nenkin.go.jp/service/pamphlet/seido-shikumi.files/shiori.pdf";
const NISA = "https://www.fsa.go.jp/policy/nisa2/know/index.html";

const f = (id: string, name: string, value: string, source: string, later?: Figure["later"]): Figure => ({
  id,
  name,
  value,
  asOf: AS_OF,
  source,
  later,
});

export const FIGURES: Figure[] = [
  // ---- 年金 ----
  f("nenkin-kiso-full", "老齢基礎年金の満額（年額）", "847,300円", NENKIN_KISO),
  f("nenkin-kokunen-premium", "国民年金の保険料（月額）", "17,920円", NENKIN_SHIORI),
  f("nenkin-qualify", "老齢基礎年金の受給資格期間", "10年", NENKIN_KISO),
  f("nenkin-kuriage", "繰上げの減額率（1か月あたり）", "0.4％", NENKIN_GUIDE),
  f("nenkin-kurisage", "繰下げの増額率（1か月あたり）", "0.7％", NENKIN_GUIDE),
  f("nenkin-zairou", "在職老齢年金の支給停止調整額（月額）", "65万円", NENKIN_GUIDE),
  f("nenkin-child", "遺族・障害基礎年金の子の加算（2人目まで、年額）", "243,800円", NENKIN_SHIORI),

  f("nenkin-kousei-rate", "厚生年金の保険料率", "18.3％", "https://www.nenkin.go.jp/service/kounen/hokenryo/ryogaku/ryogakuhyo/index.html"),
  f("nenkin-kakyu", "配偶者の加給年金（特別加算を含む、年額）", "423,700円", NENKIN_GUIDE),
  f("nenkin-shougai1", "障害基礎年金の1級（年額）", "1,059,125円", NENKIN_SHIORI),

  f("nenkin-kafu-kasan", "中高齢寡婦加算（年額）", "635,500円", "https://www.nenkin.go.jp/service/jukyu/seido/izokunenkin/jukyu-yoken/20150424.html"),
  f("nenkin-teigaku", "経過的加算の計算に使う定額単価", "1,766円", NENKIN_GUIDE),
  f("kenpo-rate", "協会けんぽの平均保険料率", "9.9％", "https://www.kyoukaikenpo.or.jp/LP/2026hokenryou/"),
  f("kaigo-rate", "協会けんぽの介護保険料率", "1.62％", "https://www.kyoukaikenpo.or.jp/LP/2026hokenryou/"),
  f("kyouiku-senmon", "専門実践教育訓練給付の最大の割合", "80％", "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/jinzaikaihatsu/kyouiku.html"),

  // ---- 医療 ----
  f("iryou-kogaku", "高額療養費の自己負担限度額（年収 約370万〜770万円）", "80,100円＋（医療費－267,000円）×1％", "https://www.kyoukaikenpo.or.jp/g3/cat320/sb3170/sbb31709/1945-268/", { value: "85,800円＋（医療費－286,000円）×1％", from: "2026年8月" }),
  f("iryou-shussan", "出産育児一時金", "50万円", "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/shussan/index.html"),

  // ---- ローン・共済 ----
  f("loan-flat35-max", "フラット35の借入額の上限", "1億2,000万円", "https://www.jhf.go.jp/loan/yushi/info/flat35.html"),
  f("loan-flat35-area", "フラット35の床面積（一戸建て）", "50㎡以上", "https://www.jhf.go.jp/loan/yushi/info/flat35.html"),
  f("loan-kyouiku", "教育一般貸付の上限（原則）", "350万円", "https://www.jfc.go.jp/n/finance/search/ippan.html"),
  f("loan-souryou", "貸金業の総量規制", "3分の1", "https://www.fsa.go.jp/policy/kashikin/kihon.html"),
  f("shoukibo-max", "小規模企業共済の掛金の上限（月額）", "7万円", "https://laws.e-gov.go.jp/law/340AC0000000102"),

  // ---- 雇用保険 ----
  f("koyou-rate-worker", "雇用保険料率（一般の事業・労働者負担）", "1,000分の5", "https://www.mhlw.go.jp/content/001692566.pdf"),
  f("koyou-rate-employer", "雇用保険料率（一般の事業・事業主負担）", "1,000分の8.5", "https://www.mhlw.go.jp/content/001692566.pdf"),

  f("koyou-kounenrei", "高年齢雇用継続給付の最大の支給率", "10％", "https://www.hellowork.mhlw.go.jp/insurance/insurance_continue.html"),

  // ---- 所得税：令和8年度改正は2026年12月1日施行。基準日時点で施行済みなのは改正前（令和7年分）の値 ----
  f("tax-kiso-min", "基礎控除（合計所得655万円超2,350万円以下）", "58万円", `${NTA}/shotoku/1199.htm`, { value: "62万円", from: "2026年12月1日施行（令和8年分から）" }),
  f("tax-kiso-max", "基礎控除（合計所得132万円以下）", "95万円", `${NTA}/shotoku/1199.htm`, { value: "104万円", from: "2026年12月1日施行（令和8・9年分）" }),
  f("tax-kyuyo-min", "給与所得控除の最低額", "65万円", `${NTA}/shotoku/1410.htm`, { value: "74万円", from: "2026年12月1日施行（令和8・9年分）" }),
  f("tax-kyuyo-max", "給与所得控除の上限", "195万円", `${NTA}/shotoku/1410.htm`),
  f("tax-fuyou-limit", "扶養親族の合計所得の要件", "58万円以下", `${NTA}/shotoku/1180.htm`, { value: "62万円以下", from: "2026年12月1日施行（令和8年分から）" }),
  f("tax-fuyou-general", "扶養控除（一般、16歳以上）", "38万円", `${NTA}/shotoku/1180.htm`),
  f("tax-fuyou-specific", "扶養控除（特定、19歳以上23歳未満）", "63万円", `${NTA}/shotoku/1180.htm`),
  f("tax-fuyou-elder", "扶養控除（老人、同居老親等以外）", "48万円", `${NTA}/shotoku/1180.htm`),
  f("tax-fuyou-elder-home", "扶養控除（同居老親等）", "58万円", `${NTA}/shotoku/1180.htm`),
  f("tax-spouse", "配偶者控除（本人の所得900万円以下）", "38万円", `${NTA}/shotoku/1191.htm`),
  f("tax-hitorioya", "ひとり親控除", "35万円", `${NTA}/shotoku/1171.htm`),
  f("tax-kafu", "寡婦控除", "27万円", `${NTA}/shotoku/1170.htm`),
  f("tax-seiho", "生命保険料控除（新契約・区分ごと）の上限", "4万円", `${NTA}/shotoku/1140.htm`),
  f("tax-seiho-total", "生命保険料控除の合計の上限", "12万円", `${NTA}/shotoku/1140.htm`),
  f("tax-jishin", "地震保険料控除の上限", "5万円", `${NTA}/shotoku/1145.htm`),
  f("tax-iryou-base", "医療費控除で差し引く額（総所得200万円以上）", "10万円", `${NTA}/shotoku/1120.htm`),
  f("tax-iryou-max", "医療費控除の上限", "200万円", `${NTA}/shotoku/1120.htm`),
  f("loan-credit-rate", "住宅ローン控除の控除率", "0.7％", `${NTA}/shotoku/1211-1.htm`),
  f("loan-credit-income", "住宅ローン控除の合計所得の要件", "2,000万円以下", `${NTA}/shotoku/1211-1.htm`),

  // ---- 金融 ----
  f("nisa-tsumitate", "NISA つみたて投資枠（年間）", "120万円", NISA),
  f("nisa-growth", "NISA 成長投資枠（年間）", "240万円", NISA),
  f("nisa-total", "NISA 非課税保有限度額", "1,800万円", NISA),
  f("nisa-age", "NISA を使える年齢", "18歳以上", NISA, { value: "つみたて投資枠は0歳から", from: "2027年1月" }),
  f("ideco-no1", "iDeCo の限度額（自営業者など、月額）", "6万8,000円", "https://www.mhlw.go.jp/content/10600000/001690086.pdf", { value: "7万5,000円", from: "2026年12月1日" }),
  f("ideco-no2", "iDeCo の限度額（企業年金のない会社員、月額）", "2万3,000円", "https://www.mhlw.go.jp/content/10600000/001690086.pdf", { value: "6万2,000円", from: "2026年12月1日" }),

  f("kokusai-floor", "個人向け国債の金利の下限（年率）", "0.05％", "https://www.mof.go.jp/jgbs/individual/kojinmuke/main/outline/index.html"),
  f("yokin-hogo", "預金保険で保護される元本", "1,000万円", "https://www.fsa.go.jp/policy/payoff/index.html"),
  f("seiho-hogo", "生命保険契約者保護機構の補償（責任準備金等に対する割合）", "90％", "https://laws.e-gov.go.jp/law/410M50000040124"),
  f("shinyou-hosho", "信用取引の委託保証金率", "30％以上", "https://laws.e-gov.go.jp/law/328M50000040075"),
  f("toushi-hogo", "投資者保護基金の補償の上限", "1,000万円", "https://laws.e-gov.go.jp/law/340CO0000000321"),

  // ---- 不動産 ----
  f("takken-low", "低い価格の売買で仲介手数料の特例が使える上限", "800万円以下", "https://www.mlit.go.jp/totikensangyo/const/1_6_bf_000013.html"),
  f("kubun-tatekae", "マンションの建替え決議の割合（原則）", "5分の4以上", "https://laws.e-gov.go.jp/law/337AC0000000069"),
  f("kotei-rate", "固定資産税の標準税率", "1.4％", "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/149767_08.html"),
  f("sale-long", "長期譲渡所得の税率（所得税）", "15％", `${NTA}/joto/3208.htm`),
  f("sale-short", "短期譲渡所得の税率（所得税）", "30％", `${NTA}/joto/3211.htm`),
  f("sale-home", "居住用財産の特別控除", "3,000万円", `${NTA}/joto/3302.htm`),

  // ---- 相続・贈与 ----
  f("gift-basic", "贈与税の基礎控除（年間）", "110万円", `${NTA}/zoyo/4402.htm`),
  f("gift-spouse", "贈与税の配偶者控除", "2,000万円", `${NTA}/zoyo/4452.htm`),
  f("gift-seisan", "相続時精算課税の特別控除", "2,500万円", `${NTA}/zoyo/4402.htm`),
  f("inherit-basic", "相続税の基礎控除", "3,000万円＋600万円×法定相続人の数", `${NTA}/sozoku/4152.htm`),
  f("inherit-insurance", "死亡保険金の非課税限度額", "500万円×法定相続人の数", `${NTA}/sozoku/4114.htm`),
  f("inherit-spouse", "配偶者の税額軽減", "1億6,000万円", `${NTA}/sozoku/4158.htm`),
  f("inherit-return", "相続税の申告期限", "10か月以内", `${NTA}/sozoku/4205.htm`),
  f("shoukibo-home", "小規模宅地等の特例の面積（特定居住用）", "330㎡", `${NTA}/sozoku/4124.htm`),
  f("shoukibo-business", "小規模宅地等の特例の面積（特定事業用）", "400㎡", `${NTA}/sozoku/4124.htm`),
  f("shoukibo-rental", "小規模宅地等の特例の面積（貸付事業用）", "200㎡", `${NTA}/sozoku/4124.htm`),
];

// 1級の基準日（AS_OF_1）の値。確かめた数字だけを、分野ごとに並べる
const GRADE1_SAME = [
  // A ライフ（2027年1月2日に確認）
  "nenkin-kiso-full", "nenkin-kokunen-premium", "nenkin-qualify", "nenkin-kuriage", "nenkin-kurisage", "nenkin-zairou",
  "nenkin-child", "nenkin-kousei-rate", "nenkin-kakyu", "nenkin-shougai1", "nenkin-kafu-kasan", "nenkin-teigaku",
  "kenpo-rate", "kaigo-rate", "kyouiku-senmon", "iryou-shussan", "loan-flat35-max", "loan-flat35-area",
  "loan-kyouiku", "loan-souryou", "shoukibo-max", "koyou-rate-worker", "koyou-rate-employer", "koyou-kounenrei",
  "ideco-no1", "ideco-no2",
  // B リスク
  "seiho-hogo", "tax-seiho", "tax-seiho-total", "tax-jishin", "inherit-insurance",
  // C 金融
  "shinyou-hosho", "nisa-tsumitate", "nisa-growth", "nisa-total", "nisa-age", "yokin-hogo", "toushi-hogo",
  // D タックス
  "tax-kiso-min", "tax-kiso-max", "tax-kyuyo-min", "tax-kyuyo-max", "tax-fuyou-limit", "tax-fuyou-general", "tax-fuyou-specific", "tax-fuyou-elder", "tax-fuyou-elder-home", "tax-spouse", "tax-hitorioya", "tax-kafu", "tax-iryou-base", "tax-iryou-max", "loan-credit-rate", "loan-credit-income",
  // E 不動産
  "kubun-tatekae", "takken-low", "kotei-rate", "sale-long", "sale-short", "sale-home",
  // F 相続
  "gift-basic", "gift-spouse", "gift-seisan", "inherit-basic", "inherit-spouse", "inherit-return", "shoukibo-home", "shoukibo-business", "shoukibo-rental",
];
const GRADE1_CHANGED: Record<string, string> = {
  "iryou-kogaku": "85,800円＋（医療費－286,000円）×1％",
};
for (const x of FIGURES) {
  if (GRADE1_SAME.includes(x.id)) x.grade1 = "same";
  else if (GRADE1_CHANGED[x.id]) x.grade1 = GRADE1_CHANGED[x.id];
}

const TICKER_IDS = [
  "nenkin-kiso-full",
  "nenkin-kokunen-premium",
  "nisa-total",
  "gift-basic",
  "nenkin-kurisage",
  "sale-home",
  "inherit-basic",
  "tax-kyuyo-max",
  "inherit-return",
];

/** ヘッダー下の帯に流す数字 */
export const TICKER_FIGURES = TICKER_IDS.map((id) => FIGURES.find((x) => x.id === id)!);
