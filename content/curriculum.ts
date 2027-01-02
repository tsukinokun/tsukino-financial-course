// 講座全体の設計図。「部 → 科目 → 章 → レッスン」の4階層。
// slug を明示したレッスンだけが本文を持てる。本文 (content/lessons/<slug>.mdx) があるものが「公開中」になり、
// それ以外は目次に「準備中」として表示される。
// 公開したレッスンの slug は進捗の保存キーになるので、あとから変えないこと。
// slug は「級-分野-内容」（例：fp3-life-factors）。必ず明示する（位置から作ると、差し込んだときに後ろがずれるため）。
// 2級は日本FP協会、1級は金融財政事情研究会の細目に沿う（対応は docs/issue-maps/）。

export type LessonEntry = {
  slug: string;
  emoji: string;
  title: string;
  subtitle?: string;
};

export type ChapterEntry = {
  id: string;
  title: string;
  description: string;
  lessons: LessonEntry[];
};

export type SubjectEntry = {
  id: string;
  title: string;
  emoji: string;
  chapters: ChapterEntry[];
};

export type PartEntry = {
  id: string;
  no: number;
  grade?: 1 | 2 | 3; // 級の入口に出す部
  title: string;
  description: string;
  subjects: SubjectEntry[];
};

type RawLesson = [emoji: string, title: string, subtitle: string, slug: string];
type RawChapter = { title: string; description: string; lessons: RawLesson[] };
type RawSubject = { id: string; title: string; emoji: string; chapters: RawChapter[] };

function subject(raw: RawSubject): SubjectEntry {
  return {
    id: raw.id,
    title: raw.title,
    emoji: raw.emoji,
    chapters: raw.chapters.map((c, ci) => ({
      id: `${raw.id}-${ci + 1}`,
      title: c.title,
      description: c.description,
      lessons: c.lessons.map(([emoji, title, subtitle, slug]) => ({
        emoji,
        title,
        subtitle,
        slug,
      })),
    })),
  };
}

export const PARTS: PartEntry[] = [
  {
    id: "intro",
    no: 0,
    title: "お金の入門",
    description: "お金の勉強がはじめてでも大丈夫。FPの仕事、試験のしくみ、計算の道具から始めます。",
    subjects: [
      subject({
        id: "intro",
        title: "お金の入門",
        emoji: "🌱",
        chapters: [
          {
            title: "FPと試験を知る",
            description: "FPは何をする人で、試験では何が問われるのか。",
            lessons: [
              ["🧭", "FPとは何をする人か", "お金の専門家ではなく、「くらしの計画」の専門家。", "what-is-fp"],
              ["🗂️", "お金の6分野", "年金も保険も相続も、ぜんぶつながっている。", "six-fields"],
              ["🎓", "FP技能検定のしくみ", "3級・2級・1級と、二つの試験団体。", "fp-exam"],
              ["📅", "法令基準日", "試験の答えは「いつの制度か」で決まる。", "base-date"],
            ],
          },
          {
            title: "計算の道具をそろえる",
            description: "電卓と、パーセントと、時間。この3つで試験の計算はほとんど解けます。",
            lessons: [
              ["🧮", "電卓と％の使いかた", "「3割引」と「3％の利息」は同じ計算。", "calculator"],
              ["🌱", "単利と複利", "利息にも利息がつく、とはどういうこと？", "compound"],
              ["👛", "家計を見る3つの数字", "収入・可処分所得・貯蓄。使えるお金はいくら？", "household"],
              ["🗺️", "この講座の歩き方", "3級から1級まで、迷わず進むために。", "how-to-use"],
            ],
          },
        ],
      }),
    ],
  },
  {
    id: "fp3",
    no: 1,
    grade: 3,
    title: "3級",
    description: "くらしのお金の基本。6分野の地図を手に入れてから、一つずつ学びます。",
    subjects: [
      subject({
        id: "fp3-map",
        title: "3級の地図",
        emoji: "🗺️",
        chapters: [
          {
            title: "6分野を見渡す",
            description: "細かい数字の前に、それぞれの分野が何の話なのかをつかみます。",
            lessons: [
              ["📖", "ライフプランニングの地図", "人生の予定表に、お金を書き込む。", "fp3-map-life"],
              ["☂️", "リスク管理の地図", "保険は「めったにないが、起きたら困る」に備える道具。", "fp3-map-risk"],
              ["📈", "金融資産運用の地図", "増やす前に、減るしくみを知る。", "fp3-map-asset"],
              ["🧾", "タックスプランニングの地図", "税金は「もうけ」にかかる。では、もうけとは？", "fp3-map-tax"],
              ["🏠", "不動産の地図", "買う・持つ・貸す・売る。場面ごとに法律と税金がある。", "fp3-map-estate"],
              ["👪", "相続・事業承継の地図", "誰が、何を、どれだけ受け継ぐのか。", "fp3-map-inherit"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-life",
        title: "A ライフプランニングと資金計画",
        emoji: "📖",
        chapters: [
          {
            title: "FPの基本とライフプラン",
            description: "相談の受け方と、将来のお金の見通しの立て方。",
            lessons: [
              ["🤝", "FPの倫理と関連法規", "無料でも、してはいけない相談がある。", "fp3-life-ethics"],
              ["📆", "ライフイベント表とキャッシュフロー表", "10年後の貯蓄残高を、いま計算してみる。", "fp3-life-cashflow"],
              ["⚖️", "個人バランスシート", "持ち家の人は、本当にお金持ち？", "fp3-life-balance"],
              ["🔢", "6つの係数", "「毎年いくら」「いま、いくら」を一発で出す道具。", "fp3-life-factors"],
              ["🏡", "住宅ローン", "元利均等と元金均等。総返済額が少ないのはどっち？", "fp3-life-loan"],
              ["🎒", "教育資金とローン・カード", "子どもの進学は、時期が決まっている支出。", "fp3-life-education"],
            ],
          },
          {
            title: "社会保険",
            description: "病気・介護・仕事のけが・失業。国の保険がどこまで守ってくれるか。",
            lessons: [
              ["🏥", "公的医療保険", "窓口で3割。残りの7割は誰が払っている？", "fp3-life-health"],
              ["🧓", "公的介護保険", "40歳から払い、65歳から頼れる。", "fp3-life-care"],
              ["🦺", "労災保険と雇用保険", "仕事のけが、そして仕事を失ったとき。", "fp3-life-labor"],
            ],
          },
          {
            title: "公的年金と企業年金",
            description: "年金は老後だけのものではありません。",
            lessons: [
              ["🏛️", "公的年金の全体像", "2階建ての年金と、3種類の加入者。", "fp3-life-pension"],
              ["🌅", "老齢基礎年金", "満額はいくら？　早くもらう？　遅くもらう？", "fp3-life-rourei-kiso"],
              ["💼", "老齢厚生年金", "働いた期間と給料が、年金額に映る。", "fp3-life-rourei-kousei"],
              ["🕊️", "障害年金と遺族年金", "現役世代を守る、もう一つの年金。", "fp3-life-shougai-izoku"],
              ["🪙", "企業年金・iDeCoと年金の税金", "自分で上乗せする3階部分。", "fp3-life-ideco"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-risk",
        title: "B リスク管理",
        emoji: "☂️",
        chapters: [
          {
            title: "保険のしくみと生命保険",
            description: "保険料はどう決まるのか。どの保険が、何の役に立つのか。",
            lessons: [
              ["🛡️", "保険の基本と契約者保護", "保険会社がつぶれたら、契約はどうなる？", "fp3-risk-basic"],
              ["🧩", "保険料のしくみ", "予定死亡率・予定利率・予定事業費率。", "fp3-risk-premium"],
              ["📜", "定期・終身・養老", "「いつまで」と「貯まるか」で3つに分かれる。", "fp3-risk-life"],
              ["🎁", "個人年金保険と特約", "本体につける、小さな保険たち。", "fp3-risk-annuity"],
              ["✍️", "契約の手続きと見直し", "告知、失効、払済。解約の前に知っておくこと。", "fp3-risk-contract"],
              ["💴", "生命保険と税金", "誰が払い、誰が受け取るかで税金が変わる。", "fp3-risk-tax"],
            ],
          },
          {
            title: "損害保険と第三分野",
            description: "家・車・賠償・病気に備える。",
            lessons: [
              ["🔥", "火災保険と地震保険", "地震の火事は、火災保険では払われない。", "fp3-risk-fire"],
              ["🚗", "自動車保険・傷害保険・賠償責任保険", "人にけがをさせたときが、いちばん重い。", "fp3-risk-car"],
              ["🩺", "医療・がん保険と損害保険の税金", "公的保険で足りない分だけ備える。", "fp3-risk-third"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-asset",
        title: "C 金融資産運用",
        emoji: "📈",
        chapters: [
          {
            title: "市場と預貯金・債券",
            description: "景気と金利を読み、いちばん堅い商品から学びます。",
            lessons: [
              ["🌡️", "景気と物価の指標", "GDP、短観、物価指数。ニュースの数字の読み方。", "fp3-asset-economy"],
              ["🏦", "金利と金融政策", "日銀が動くと、預金も株も円も動く。", "fp3-asset-policy"],
              ["💰", "預貯金と利息の計算", "固定と変動、単利と複利を選び分ける。", "fp3-asset-deposit"],
              ["📃", "債券のしくみとリスク", "国や会社にお金を貸す、ということ。", "fp3-asset-bond"],
              ["🧮", "債券の利回り計算", "利率と利回りは、別のもの。", "fp3-asset-yield"],
            ],
          },
          {
            title: "株式・投資信託・外貨",
            description: "値段が動く商品のしくみと、割安・割高の見方。",
            lessons: [
              ["📊", "株式のしくみと取引", "成行と指値、日経平均とTOPIX。", "fp3-asset-stock"],
              ["🔍", "株式の投資指標", "PER・PBR・ROE・配当利回りを計算する。", "fp3-asset-per"],
              ["🧺", "投資信託", "少額で分散。そのかわり手数料がかかる。", "fp3-asset-fund"],
              ["💱", "外貨建て商品", "TTSで買ってTTBで売る。円安はうれしい？", "fp3-asset-fx"],
            ],
          },
          {
            title: "税金と守りのしくみ",
            description: "非課税制度と、もしもの時の保護。",
            lessons: [
              ["🌱", "NISA", "つみたてと成長。二つの枠を使い分ける。", "fp3-asset-nisa"],
              ["🧾", "金融商品と税金", "利子・配当・売却益。それぞれの税金のかかり方。", "fp3-asset-tax"],
              ["🎯", "ポートフォリオとデリバティブ", "値動きの違うものを組み合わせる意味。", "fp3-asset-portfolio"],
              ["🔒", "セーフティネットと関連法規", "預金は1,000万円まで。では投資信託は？", "fp3-asset-safety"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-tax",
        title: "D タックスプランニング",
        emoji: "🧾",
        chapters: [
          {
            title: "所得税のしくみ",
            description: "収入から税額まで、4つのステップで計算します。",
            lessons: [
              ["🏛️", "税金の種類と所得税の流れ", "直接税と間接税、総合課税と分離課税。", "fp3-tax-flow"],
              ["💼", "10種類の所得①　働いて得る所得", "給与・事業・退職。経費の代わりに引けるもの。", "fp3-tax-income1"],
              ["🏘️", "10種類の所得②　財産から得る所得", "利子・配当・不動産・譲渡・一時・雑ほか。", "fp3-tax-income2"],
              ["🔀", "損益通算と繰越控除", "赤字を、ほかの黒字から引けるのは4つだけ。", "fp3-tax-loss"],
            ],
          },
          {
            title: "控除と申告",
            description: "人それぞれの事情を、税額に反映させる。",
            lessons: [
              ["👨‍👩‍👧", "所得控除①　人に関する控除", "基礎・配偶者・扶養。家族で税金が変わる。", "fp3-tax-deduct1"],
              ["🧾", "所得控除②　支出に関する控除", "医療費・社会保険料・生命保険料。", "fp3-tax-deduct2"],
              ["➗", "税額の計算と速算表", "税率10％の人は、全部に10％ではない。", "fp3-tax-rate"],
              ["🏠", "税額控除と住宅ローン控除", "税額そのものから引ける、いちばん強い控除。", "fp3-tax-credit"],
              ["📮", "確定申告と源泉徴収", "会社員が確定申告をするのは、どんなとき？", "fp3-tax-return"],
              ["🔷", "青色申告", "きちんと帳簿をつけた人へのごほうび。", "fp3-tax-blue"],
              ["🏙️", "個人住民税と個人事業税", "去年の所得に、今年かかる税金。", "fp3-tax-local"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-estate",
        title: "E 不動産",
        emoji: "🏠",
        chapters: [
          {
            title: "調べる・契約する",
            description: "買う前に登記と価格を調べ、契約のルールを知る。",
            lessons: [
              ["🔎", "登記と土地の価格", "同じ土地に、4つの公的な値段がある。", "fp3-estate-price"],
              ["🤝", "宅地建物取引業と媒介契約", "仲介手数料の上限を計算する。", "fp3-estate-agent"],
              ["🖋️", "売買契約のルール", "手付金、契約不適合、危険負担。", "fp3-estate-sale"],
              ["🔑", "借地借家法", "借りる人を守る普通契約、必ず終わる定期契約。", "fp3-estate-lease"],
              ["🏢", "区分所有法", "マンションの多数決。建替えは何分のいくつ？", "fp3-estate-condo"],
            ],
          },
          {
            title: "法令上の制限",
            description: "どこに、どれだけの大きさの建物を建てられるか。",
            lessons: [
              ["🗺️", "都市計画法と農地法", "街をつくる場所と、農地を守る場所。", "fp3-estate-city"],
              ["📐", "建築基準法と建蔽率・容積率", "この土地に、何平米まで建てられる？", "fp3-estate-building"],
            ],
          },
          {
            title: "不動産の税金と活用",
            description: "取得・保有・譲渡。場面ごとに違う税金がかかります。",
            lessons: [
              ["🧾", "取得と保有の税金", "買った年の税金と、毎年の税金。", "fp3-estate-tax-hold"],
              ["💴", "譲渡所得の計算", "5年を超えると税率が下がる。いつ時点で5年？", "fp3-estate-tax-sale"],
              ["🏡", "マイホームを売ったときの特例", "3,000万円の特別控除と、10年超の軽減税率。", "fp3-estate-tax-home"],
              ["🏗️", "土地の有効活用と利回り", "自分で建てるか、貸すか、交換するか。", "fp3-estate-use"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-inherit",
        title: "F 相続・事業承継",
        emoji: "👪",
        chapters: [
          {
            title: "贈与",
            description: "生きているうちに渡す。その契約と税金。",
            lessons: [
              ["🎁", "贈与のしくみ", "「あげる」「もらう」がそろって、はじめて契約。", "fp3-inherit-gift"],
              ["🧮", "贈与税の計算", "年110万円までは、かからない。", "fp3-inherit-gift-tax"],
              ["💝", "贈与税の特例", "夫婦、マイホーム、そして相続時精算課税。", "fp3-inherit-gift-special"],
            ],
          },
          {
            title: "相続の法律",
            description: "誰が、どれだけ、どうやって受け継ぐのか。",
            lessons: [
              ["🌳", "相続人と相続分", "配偶者はいつも相続人。では、その次は？", "fp3-inherit-heirs"],
              ["🚪", "承認・放棄と遺産分割", "借金も受け継ぐ。断るなら3か月以内。", "fp3-inherit-accept"],
              ["📜", "遺言と遺留分", "全財産を他人に、と書かれていたら？", "fp3-inherit-will"],
            ],
          },
          {
            title: "相続税と財産評価",
            description: "税金がかかる人、かからない人の分かれ目。",
            lessons: [
              ["🧾", "相続税①　かかる財産と基礎控除", "3,000万円＋600万円×人数。", "fp3-inherit-tax1"],
              ["➗", "相続税②　税額の計算", "いったん法定相続分で分けて計算する理由。", "fp3-inherit-tax2"],
              ["📮", "相続税の申告と納付", "10か月以内、現金で。払えないときは？", "fp3-inherit-return"],
              ["🏘️", "宅地と建物の評価", "同じ土地でも、人に貸すと評価が下がる。", "fp3-inherit-land"],
              ["📊", "小規模宅地等の特例と金融資産の評価", "自宅の土地が、8割引きになる。", "fp3-inherit-asset"],
            ],
          },
        ],
      }),
      subject({
        id: "fp3-practice",
        title: "3級の実技と総仕上げ",
        emoji: "🎯",
        chapters: [
          {
            title: "実技試験",
            description: "二つの団体、三つの科目。自分が受ける科目を中心に。",
            lessons: [
              ["🧭", "実技試験の選び方", "FP協会ときんざい、どこが違う？", "fp3-practice-choose"],
              ["📋", "資産設計提案業務①", "表とグラフを読み取って計算する。", "fp3-practice-plan1"],
              ["📋", "資産設計提案業務②", "一つの家族を、6分野から見る。", "fp3-practice-plan2"],
              ["👤", "個人資産相談業務", "年金・運用・税・不動産・相続の事例5題。", "fp3-practice-kojin"],
              ["☂️", "保険顧客資産相談業務", "保険証券を読み、必要保障額を出す。", "fp3-practice-hoken"],
            ],
          },
          {
            title: "総仕上げ",
            description: "本番と同じ形式で、弱点を見つけて埋める。",
            lessons: [
              ["✏️", "学科の総復習①　A・B・C", "○×と三択で、前半3分野を一気に。", "fp3-final-abc"],
              ["✏️", "学科の総復習②　D・E・F", "○×と三択で、後半3分野を一気に。", "fp3-final-def"],
              ["🔢", "数字の総まとめ", "直前に見直す数字を、理由とセットで。", "fp3-final-numbers"],
              ["🌸", "直前期と当日の過ごし方", "CBT試験の画面と時間配分。", "fp3-final-day"],
            ],
          },
        ],
      }),
    ],
  },
  {
    id: "fp2",
    no: 2,
    grade: 2,
    title: "2級",
    description: "人に説明できる力をつけます。会社と事業のお金まで範囲が広がります。",
    subjects: [
      subject({
        id: "fp2-map",
        title: "2級の地図",
        emoji: "🗺️",
        chapters: [
          {
            title: "3級から2級へ",
            description: "何が増え、何が深くなるのか。",
            lessons: [
              ["🗺️", "2級の全体像", "3級と同じ6分野。増えるのは「会社」の話。", "fp2-map-overview"],
              ["🏢", "個人と法人のお金の違い", "社長個人と会社は、別の人。", "fp2-map-company"],
              ["✍️", "2級の実技と記述式", "計算の答えを、自分で書く。", "fp2-map-practice"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-life",
        title: "A ライフプランニングと資金計画",
        emoji: "📖",
        chapters: [
          {
            title: "ライフプランと資金計画",
            description: "提案書を書けるところまで。",
            lessons: [
              ["🤝", "倫理と関連法規の境界事例", "どこからが税理士・弁護士の仕事？", "fp2-life-ethics"],
              ["🔢", "係数を組み合わせる", "退職までに貯め、退職後に取り崩す。", "fp2-life-factors"],
              ["🏡", "住宅取得と諸費用", "物件価格のほかに、いくらかかる？", "fp2-life-house"],
              ["🔁", "借換えと繰上げ返済", "期間短縮型と返済額軽減型。", "fp2-life-refinance"],
              ["🎒", "教育ローンと奨学金", "親が借りるか、子が借りるか。", "fp2-life-education"],
              ["🌇", "リタイアメントプランニング", "老後資金とリバースモーゲージ。", "fp2-life-retire"],
              ["🏭", "中小法人の資金計画", "銀行融資、社債、増資。", "fp2-life-corporate"],
            ],
          },
          {
            title: "社会保険と年金",
            description: "細かい要件まで正確に。",
            lessons: [
              ["🏥", "健康保険の給付", "傷病手当金、高額療養費、出産の給付。", "fp2-life-health"],
              ["🧾", "国保・後期高齢者医療・任意継続", "退職後の三つの選択肢。", "fp2-life-kokuho"],
              ["🧓", "介護保険", "要介護認定と自己負担。", "fp2-life-care"],
              ["🦺", "労災保険", "業務災害と通勤災害、特別加入。", "fp2-life-rousai"],
              ["🔍", "雇用保険と育児・介護休業", "基本手当から給付金まで。", "fp2-life-koyou"],
              ["🏛️", "国民年金の保険料と免除", "免除と猶予は、年金額への効き方が違う。", "fp2-life-kokunen"],
              ["🌅", "老齢給付の計算", "報酬比例部分、加給年金、経過的加算。", "fp2-life-rourei"],
              ["💼", "在職老齢年金と繰上げ・繰下げ", "働きながらもらうと、どうなる？", "fp2-life-zairou"],
              ["🕊️", "障害給付と遺族給付", "誰が、いつまで受け取れるのか。", "fp2-life-izoku"],
              ["⚖️", "併給調整・離婚分割・年金の税金", "一人一年金の原則。", "fp2-life-heikyu"],
              ["🪙", "確定拠出年金と企業年金", "企業型と個人型、DBとDC。", "fp2-life-dc"],
              ["🛠️", "自営業者と小企業の年金", "小規模企業共済、国民年金基金、中退共。", "fp2-life-kyousai"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-risk",
        title: "B リスク管理",
        emoji: "☂️",
        chapters: [
          {
            title: "保険制度と生命保険",
            description: "契約のルールと商品の細部。",
            lessons: [
              ["🛡️", "保険法と保険業法", "クーリング・オフと募集のルール。", "fp2-risk-law"],
              ["🧩", "保険料と剰余金", "三利源と配当金のしくみ。", "fp2-risk-premium"],
              ["📜", "生命保険の商品", "収入保障、低解約返戻金型、変額。", "fp2-risk-products"],
              ["✍️", "契約の継続と見直し", "復活、転換、契約者貸付。", "fp2-risk-contract"],
              ["🧮", "必要保障額と保険証券", "証券を読んで、足りない額を出す。", "fp2-risk-need"],
              ["💴", "個人の生命保険と税金", "所得税・相続税・贈与税の分かれ目。", "fp2-risk-tax"],
            ],
          },
          {
            title: "法人の保険と損害保険",
            description: "会社を守る保険と経理処理。",
            lessons: [
              ["🏢", "法人契約の生命保険", "役員保険とハーフタックスプラン。", "fp2-risk-corporate"],
              ["📒", "法人保険の経理処理", "資産計上か、損金か。", "fp2-risk-accounting"],
              ["🔥", "火災保険と地震保険", "比例てん補の計算。", "fp2-risk-fire"],
              ["🚗", "自動車保険と賠償責任", "自賠責と任意保険の役割分担。", "fp2-risk-car"],
              ["🏭", "事業活動のリスクと保険", "PL保険、施設、休業。", "fp2-risk-business"],
              ["🧾", "損害保険と税金", "個人と法人で、どう違う？", "fp2-risk-sontax"],
              ["🩺", "第三分野の保険", "医療、がん、介護、就業不能。", "fp2-risk-third"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-asset",
        title: "C 金融資産運用",
        emoji: "📈",
        chapters: [
          {
            title: "市場・預貯金・債券",
            description: "変動要因と利回りを、計算と言葉の両方で。",
            lessons: [
              ["🌡️", "経済指標と景気循環", "景気動向指数と日銀短観。", "fp2-asset-economy"],
              ["🏦", "金融政策と為替・金利", "市場どうしのつながり。", "fp2-asset-policy"],
              ["💰", "預貯金・信託・金", "金融類似商品を見分ける。", "fp2-asset-deposit"],
              ["📃", "債券のリスクと格付け", "信用リスクと利回りの差。", "fp2-asset-bond"],
              ["🧮", "債券の利回りとデュレーション", "金利が1％動いたら、価格は？", "fp2-asset-duration"],
            ],
          },
          {
            title: "株式・投信・外貨・派生商品",
            description: "商品ごとの特徴を比べる。",
            lessons: [
              ["📊", "株式市場と信用取引", "制度信用と一般信用。", "fp2-asset-stock"],
              ["🔍", "投資指標と財務の見方", "配当性向、自己資本比率、サスティナブル成長率。", "fp2-asset-index"],
              ["🧺", "投資信託の分類と運用スタイル", "パッシブとアクティブ、ETFとREIT。", "fp2-asset-fund"],
              ["💱", "外貨建て商品と利回り", "為替の損益まで含めて計算する。", "fp2-asset-fx"],
              ["🧲", "仕組債と保険商品", "高い利回りには、理由がある。", "fp2-asset-structured"],
              ["🎲", "先物・オプション・スワップ", "買う権利と、売る権利。", "fp2-asset-derivative"],
            ],
          },
          {
            title: "理論・税金・法規",
            description: "組み合わせの効果と、守るべきルール。",
            lessons: [
              ["🎯", "ポートフォリオ理論", "期待収益率、標準偏差、相関係数。", "fp2-asset-portfolio"],
              ["📏", "パフォーマンス評価", "シャープ・レシオで比べる。", "fp2-asset-sharpe"],
              ["🌱", "NISAの細かなルール", "枠の復活、口座の変更、損益通算。", "fp2-asset-nisa"],
              ["🧾", "金融商品の課税", "申告不要・総合・申告分離を選ぶ。", "fp2-asset-tax"],
              ["🔒", "セーフティネット", "決済用預金、分別管理。", "fp2-asset-safety"],
              ["⚖️", "金融商品取引法など", "適合性の原則と説明義務。", "fp2-asset-law"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-tax",
        title: "D タックスプランニング",
        emoji: "🧾",
        chapters: [
          {
            title: "個人の税金",
            description: "要件の細部と、申告の選択。",
            lessons: [
              ["💼", "各種所得の計算①", "給与、退職、事業と減価償却。", "fp2-tax-income1"],
              ["🏘️", "各種所得の計算②", "不動産、譲渡、一時、雑。", "fp2-tax-income2"],
              ["🔀", "損益通算の順序と例外", "土地の借入金利子は、通算できない。", "fp2-tax-loss"],
              ["👨‍👩‍👧", "所得控除のすべて", "15種類の要件を整理する。", "fp2-tax-deduct"],
              ["🏠", "住宅ローン控除と税額控除", "入居の年と住宅の種類で変わる。", "fp2-tax-credit"],
              ["📮", "申告・納付と青色申告", "期限、延納、更正の請求。", "fp2-tax-return"],
              ["🏙️", "個人住民税と個人事業税", "所得税との違いを比べる。", "fp2-tax-local"],
            ],
          },
          {
            title: "会社の税金",
            description: "2級ではじめて登場する、法人の世界。",
            lessons: [
              ["🏢", "法人税のしくみ", "会計の利益と、税金の所得は違う。", "fp2-tax-corp"],
              ["➕", "益金と損金", "役員給与、交際費、寄附金。", "fp2-tax-loss-corp"],
              ["📉", "減価償却と引当金", "買った年に、全部は経費にできない。", "fp2-tax-depreciation"],
              ["📑", "法人住民税・法人事業税", "赤字でもかかる税金がある。", "fp2-tax-corplocal"],
              ["🛒", "消費税", "原則課税と簡易課税、インボイス。", "fp2-tax-consumption"],
              ["🤝", "会社と役員の取引", "安く売っても、高く売っても課税。", "fp2-tax-officer"],
              ["📒", "決算書と法人税申告書", "別表四を読む。", "fp2-tax-statement"],
              ["📈", "決算書の分析", "安全性と収益性、損益分岐点。", "fp2-tax-analysis"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-estate",
        title: "E 不動産",
        emoji: "🏠",
        chapters: [
          {
            title: "調査・取引・規制",
            description: "条文の例外まで押さえる。",
            lessons: [
              ["🔎", "登記・地図と鑑定評価", "三つの鑑定方式。", "fp2-estate-survey"],
              ["🤝", "宅建業法と重要事項説明", "8種制限と35条書面。", "fp2-estate-agent"],
              ["🖋️", "売買契約の留意点", "共有、公簿取引、担保責任。", "fp2-estate-sale"],
              ["🔑", "借地権と借家権", "定期借地権の3種類。", "fp2-estate-lease"],
              ["🏢", "区分所有法", "規約、集会、建替え決議。", "fp2-estate-condo"],
              ["🗺️", "都市計画法と開発許可", "許可がいらない開発とは。", "fp2-estate-city"],
              ["📐", "建築基準法①　道路と用途", "セットバックと用途制限。", "fp2-estate-building1"],
              ["📏", "建築基準法②　面積と高さ", "緩和、またがる敷地、日影規制。", "fp2-estate-building2"],
              ["🌾", "農地法・生産緑地・国土法", "届出と許可を区別する。", "fp2-estate-farm"],
            ],
          },
          {
            title: "税金・活用・証券化",
            description: "数字で投資を判断する。",
            lessons: [
              ["🧾", "取得と保有の税金", "課税標準の特例と税額の軽減。", "fp2-estate-tax-hold"],
              ["💴", "譲渡の税金と特例", "併用できるもの、できないもの。", "fp2-estate-tax-sale"],
              ["🔁", "買換え・交換の特例", "課税を先に送るしくみ。", "fp2-estate-tax-exchange"],
              ["🏗️", "有効活用の手法", "等価交換、建設協力金、事業受託。", "fp2-estate-use"],
              ["🧮", "投資判断", "NOI利回り、DSCR、DCF、IRR。", "fp2-estate-dcf"],
              ["🏙️", "不動産の証券化", "J-REITと不動産特定共同事業。", "fp2-estate-reit"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-inherit",
        title: "F 相続・事業承継",
        emoji: "👪",
        chapters: [
          {
            title: "贈与と相続の法律",
            description: "もめないための法律知識。",
            lessons: [
              ["🎁", "贈与の種類と贈与税の対象", "みなし贈与と非課税財産。", "fp2-inherit-gift"],
              ["🧮", "贈与税の計算と特例", "二つの速算表を使い分ける。", "fp2-inherit-gift-tax"],
              ["🌳", "親族・養子・相続分", "代襲、半血、特別受益と寄与分。", "fp2-inherit-heirs"],
              ["🚪", "承認・放棄と遺産分割", "協議、調停、代償分割。", "fp2-inherit-split"],
              ["📜", "遺言・遺留分・配偶者居住権", "自筆証書遺言の保管制度。", "fp2-inherit-will"],
              ["🧑‍⚕️", "成年後見と任意後見", "判断できなくなる前に。", "fp2-inherit-guardian"],
            ],
          },
          {
            title: "相続税と財産評価",
            description: "評価で税額が変わる。",
            lessons: [
              ["🧾", "課税価格の計算", "みなし相続財産と債務控除。", "fp2-inherit-tax1"],
              ["➗", "税額の計算と加算・控除", "2割加算と6つの税額控除。", "fp2-inherit-tax2"],
              ["📮", "申告・延納・物納", "物納には順位がある。", "fp2-inherit-return"],
              ["📈", "株式の評価", "上場株式と取引相場のない株式。", "fp2-inherit-stock"],
              ["🏘️", "宅地の評価", "路線価図と補正率。", "fp2-inherit-land"],
              ["🏢", "貸地・貸家・小規模宅地等", "評価減の組み合わせ。", "fp2-inherit-small"],
            ],
          },
          {
            title: "相続対策と事業承継",
            description: "会社を次の世代へ。",
            lessons: [
              ["🏠", "不動産を使った相続対策", "節税だけで決めてはいけない。", "fp2-inherit-estate"],
              ["☂️", "生命保険を使った相続対策", "分割・納税・節税の三つの役目。", "fp2-inherit-insurance"],
              ["🏭", "自社株の評価と対策", "類似業種比準と純資産。", "fp2-inherit-company"],
              ["🔄", "事業承継税制とM&A", "納税猶予と民法の特例。", "fp2-inherit-succession"],
            ],
          },
        ],
      }),
      subject({
        id: "fp2-practice",
        title: "2級の実技と総仕上げ",
        emoji: "🎯",
        chapters: [
          {
            title: "実技と総仕上げ",
            description: "受ける科目を選び、本番の形式に慣れる。",
            lessons: [
              ["🧭", "実技科目の選び方", "FP協会は1科目、きんざいは4科目。", "fp2-practice-choose"],
              ["📋", "資産設計提案業務①", "資料の読み取りと計算。", "fp2-practice-plan1"],
              ["📋", "資産設計提案業務②", "家族の事例を総合的に解く。", "fp2-practice-plan2"],
              ["👤", "個人資産相談業務", "年金から相続までの5題。", "fp2-practice-kojin"],
              ["🏭", "中小事業主資産相談業務", "社長の相談に答える。", "fp2-practice-jigyou"],
              ["☂️", "生保顧客資産相談業務", "個人と法人の保険提案。", "fp2-practice-seiho"],
              ["🚗", "損保顧客資産相談業務", "家庭と事業のリスク診断。", "fp2-practice-sonpo"],
              ["✏️", "学科の総復習①　A・B・C", "四択で前半3分野を。", "fp2-final-abc"],
              ["✏️", "学科の総復習②　D・E・F", "四択で後半3分野を。", "fp2-final-def"],
              ["🔢", "数字の総まとめ", "2級で増えた数字を中心に。", "fp2-final-numbers"],
            ],
          },
        ],
      }),
    ],
  },
  {
    id: "fp1",
    no: 3,
    grade: 1,
    title: "1級",
    description: "複雑な相談を解く力を仕上げます。基礎編・応用編・実技の三段構えです。",
    subjects: [
      subject({
        id: "fp1-map",
        title: "1級の地図",
        emoji: "🗺️",
        chapters: [
          {
            title: "1級を知る",
            description: "受検資格と試験の形式、勉強の順番。",
            lessons: [
              ["🏔️", "1級の全体像と受検資格", "学科はきんざい、実技は二つの団体。", "fp1-map-overview"],
              ["🧱", "基礎編の考え方", "四択50問。正確な知識が問われる。", "fp1-map-kiso"],
              ["🖊️", "応用編の考え方", "計算の過程を書く。配点の大きい5題。", "fp1-map-ouyou"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-life",
        title: "A ライフプランニングと資金計画",
        emoji: "📖",
        chapters: [
          {
            title: "資金計画と社会保険",
            description: "例外と経過措置まで。",
            lessons: [
              ["🤝", "関連法規の判断", "複数の専門家と組む。", "fp1-life-ethics"],
              ["🔢", "係数の応用", "条件が途中で変わる資金計画。", "fp1-life-factors"],
              ["🏡", "住宅ローンの比較", "フラット35と団信、返済計画。", "fp1-life-loan"],
              ["🎓", "教育資金とカード・ローン", "奨学金と教育ローン、無担保ローン。", "fp1-life-education"],
              ["🏭", "中小企業の資金調達", "信用保証、制度融資、私募債。", "fp1-life-corporate"],
              ["🏥", "健康保険と国民健康保険の細部", "被扶養者の認定、短時間労働者、国民健康保険。", "fp1-life-health"],
              ["🧓", "後期高齢者医療と介護", "高額介護合算まで。", "fp1-life-care"],
              ["🦺", "労災保険の給付", "年金と一時金、社会保険との調整。", "fp1-life-rousai"],
              ["🔍", "雇用保険の給付", "高年齢雇用継続、教育訓練、育児・介護休業。", "fp1-life-koyou"],
            ],
          },
          {
            title: "年金と退職給付",
            description: "年金額を自分で計算する。",
            lessons: [
              ["🏛️", "被保険者と標準報酬", "国民年金の種別、適用拡大と等級。", "fp1-life-hihoken"],
              ["🌅", "老齢厚生年金の計算", "平均標準報酬額から組み立てる。", "fp1-life-rourei"],
              ["💼", "在職老齢年金と雇用保険の調整", "二つの給付がぶつかるとき。", "fp1-life-zairou"],
              ["♿", "障害給付の要件", "初診日、認定日、事後重症。", "fp1-life-shougai"],
              ["🕊️", "遺族給付の計算", "中高齢寡婦加算と有期給付。", "fp1-life-izoku"],
              ["🔀", "併給調整と離婚時の年金分割", "選ぶ年金、分ける年金、請求の手続き。", "fp1-life-heikyu"],
              ["🏢", "企業年金・財形年金と年金の税金", "確定給付企業年金と退職給付会計。", "fp1-life-kigyou"],
              ["🪙", "確定拠出年金の制度設計", "拠出限度額とマッチング。", "fp1-life-dc"],
              ["🛠️", "小規模企業共済・中退共・基金", "掛金と給付、税務。", "fp1-life-kyousai"],
              ["🌇", "高齢期の就労と年金設計", "70歳までの働き方とリバースモーゲージ。", "fp1-life-senior"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-risk",
        title: "B リスク管理",
        emoji: "☂️",
        chapters: [
          {
            title: "生命保険",
            description: "商品・約款・税務を正確に。",
            lessons: [
              ["⚖️", "保険法・保険業法", "告知義務と募集規制の細部。", "fp1-risk-law"],
              ["🏦", "保険会社の健全性と保護", "ソルベンシー、契約者保護機構、共済。", "fp1-risk-solvency"],
              ["🧮", "保険料のしくみと保険設計", "剰余金、必要保障額、家庭と会社の設計。", "fp1-risk-design"],
              ["📜", "商品と約款", "団体保険、財形、変額、外貨建て。", "fp1-risk-products"],
              ["💴", "個人の保険と税務", "年金受給権と二重課税の調整。", "fp1-risk-tax"],
              ["📒", "法人の定期保険の経理", "最高解約返戻率で区分する。", "fp1-risk-accounting"],
              ["🎖️", "役員退職金と保険", "準備から支給まで。", "fp1-risk-retire"],
            ],
          },
          {
            title: "損害保険と企業リスク",
            description: "事業の損失にどう備えるか。",
            lessons: [
              ["🔥", "火災保険と失火責任", "特約と支払いの計算。", "fp1-risk-fire"],
              ["🏚️", "地震保険", "限度額、区分、割引。", "fp1-risk-quake"],
              ["🚗", "自動車保険と損害賠償", "過失割合と逸失利益。", "fp1-risk-car"],
              ["🏭", "企業向けの損害保険", "賠償、費用、利益の保険。", "fp1-risk-business"],
              ["📒", "損害保険の税務", "圧縮記帳と保険差益。", "fp1-risk-sontax"],
              ["🩺", "第三分野の保険", "約款の違いを読み比べる。", "fp1-risk-third"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-asset",
        title: "C 金融資産運用",
        emoji: "📈",
        chapters: [
          {
            title: "市場と商品",
            description: "数字で判断するための道具。",
            lessons: [
              ["🌡️", "経済指標を読み解く", "GDP統計と物価、国際収支。", "fp1-asset-economy"],
              ["🏦", "短期・長期の金融市場", "政策と金利の期間構造。", "fp1-asset-market"],
              ["🪙", "預貯金・信託と金融類似商品", "貴金属、リース、利回りの計算。", "fp1-asset-deposit"],
              ["📃", "債券の計算", "スポットレートとフォワードレート。", "fp1-asset-bond"],
              ["⏳", "デュレーションとコンベクシティ", "金利変動への強さを測る。", "fp1-asset-duration"],
              ["🧩", "仕組債・証券化商品・代替投資", "転換社債、レポ取引、私募ファンド。", "fp1-asset-structured"],
              ["📊", "株式市場と取引制度", "信用取引の計算。", "fp1-asset-stock"],
              ["🔍", "株式の評価モデル", "配当割引とROEの分解。", "fp1-asset-valuation"],
              ["🧺", "投資信託の実務", "個別元本と分配金。", "fp1-asset-fund"],
              ["💱", "外貨建て商品と為替予約", "直先スプレッドと金利差。", "fp1-asset-fx"],
            ],
          },
          {
            title: "理論・税制・法規",
            description: "理論を提案につなげる。",
            lessons: [
              ["🎲", "オプション", "損益図とプレミアムの要因。", "fp1-asset-option"],
              ["🔄", "先物とスワップ", "ヘッジと裁定。", "fp1-asset-futures"],
              ["🎯", "ポートフォリオの計算", "共分散からリスクを出す。", "fp1-asset-portfolio"],
              ["📏", "CAPMとパフォーマンス評価", "トレイナー、ジェンセン、情報比。", "fp1-asset-capm"],
              ["🧾", "証券税制", "損益通算と繰越控除、NISA。", "fp1-asset-tax"],
              ["⚖️", "金融関連法規とセーフティネット", "金商法、金融サービス提供法、預金保険。", "fp1-asset-law"],
              ["🖊️", "応用編　財務分析と株式投資", "有価証券報告書から計算する。", "fp1-asset-ouyou"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-tax",
        title: "D タックスプランニング",
        emoji: "🧾",
        chapters: [
          {
            title: "所得税",
            description: "特例と選択の判断。",
            lessons: [
              ["🌐", "納税義務者と非課税所得", "居住者と非居住者。", "fp1-tax-resident"],
              ["🗂️", "給与・譲渡・一時・雑所得", "山林所得まで、所得の区分と計算。", "fp1-tax-income"],
              ["💼", "事業所得と減価償却", "少額資産と特別償却。", "fp1-tax-business"],
              ["🎖️", "退職所得", "短期勤続と役員、重複期間。", "fp1-tax-retire"],
              ["🔀", "損益通算と純損失", "繰越しと繰戻し。", "fp1-tax-loss"],
              ["👨‍👩‍👧", "所得控除の判定", "年の途中で家族が変わったら。", "fp1-tax-deduct"],
              ["🏠", "住宅関係の税額控除", "取得、改修、認定住宅。", "fp1-tax-credit"],
              ["📮", "申告と税務手続き", "源泉徴収、修正申告、不服申立て。", "fp1-tax-return"],
              ["🏙️", "個人住民税と個人事業税", "個人の住民税と事業税の計算。", "fp1-tax-local"],
            ],
          },
          {
            title: "法人税と消費税",
            description: "申告書を作れるところまで。",
            lessons: [
              ["🏢", "法人の所得計算", "別表四の加算と減算、資産と費用の細部。", "fp1-tax-corp"],
              ["🧑‍💼", "役員・同族会社の税務", "役員の給与と、会社との取引。", "fp1-tax-officer"],
              ["🍽️", "交際費・寄附金・貸倒れ", "限度額を計算する。", "fp1-tax-limit"],
              ["💡", "法人の税額控除と欠損金", "賃上げと中小企業の特例。", "fp1-tax-corpcredit"],
              ["🔗", "グループ通算と組織再編", "会社をまたぐ取引。", "fp1-tax-group"],
              ["🏙️", "法人の地方税と諸外国の税制", "均等割、外形標準課税、分割法人。", "fp1-tax-corplocal"],
              ["🛒", "消費税の判定と計算", "納税義務と控除税額。", "fp1-tax-consumption"],
              ["📊", "決算書の読み方と分析", "収益性、安全性、生産性、資金の動き。", "fp1-tax-statement"],
              ["🖊️", "応用編　法人税申告書", "別表四と別表一を完成させる。", "fp1-tax-ouyou"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-estate",
        title: "E 不動産",
        emoji: "🏠",
        chapters: [
          {
            title: "取引と規制",
            description: "条文を図にして考える。",
            lessons: [
              ["🔎", "登記と調査", "仮登記、共有、筆界。", "fp1-estate-survey"],
              ["💹", "不動産の価格と鑑定評価", "四つの公的価格と三つの評価方式。", "fp1-estate-price"],
              ["🖋️", "宅建業法と契約", "自ら売主の制限、担保責任、PL法。", "fp1-estate-contract"],
              ["🔑", "借地借家法", "更新、対抗力、造作買取。", "fp1-estate-lease"],
              ["🏢", "区分所有法と建替え", "決議要件と近年の改正。", "fp1-estate-condo"],
              ["🗺️", "都市計画法・土地区画整理法", "開発許可と換地、再開発、土地収用。", "fp1-estate-city"],
              ["📐", "建蔽率と容積率の計算", "特定道路と地下室の緩和。", "fp1-estate-building"],
              ["📏", "高さ制限と防火", "斜線、日影、天空率。", "fp1-estate-height"],
              ["🌾", "農地法・生産緑地法・国土法", "特定生産緑地と届出。", "fp1-estate-farm"],
            ],
          },
          {
            title: "税金と投資",
            description: "特例の選択で手取りが変わる。",
            lessons: [
              ["🧾", "取得・保有の税金", "住宅用地と新築住宅の特例。", "fp1-estate-tax-hold"],
              ["💴", "居住用財産の譲渡特例", "控除、軽減、買換え、譲渡損失。", "fp1-estate-tax-home"],
              ["🔁", "事業用資産の買換えと交換", "圧縮記帳、立体買換え、収用の特例。", "fp1-estate-tax-exchange"],
              ["🏚️", "空き家・相続財産の譲渡", "取得費加算との選択。", "fp1-estate-tax-akiya"],
              ["🏗️", "有効活用と借地権の税務", "権利金と相当の地代。", "fp1-estate-use"],
              ["🧮", "DCF法と投資分析", "正味現在価値と内部収益率。", "fp1-estate-dcf"],
              ["🏙️", "不動産の証券化", "特定目的会社、投資法人、共同事業。", "fp1-estate-reit"],
              ["🖊️", "応用編　建築面積と譲渡税", "図面から最大延べ面積を出す。", "fp1-estate-ouyou"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-inherit",
        title: "F 相続・事業承継",
        emoji: "👪",
        chapters: [
          {
            title: "相続・贈与の法律と税金",
            description: "家族の形ごとに解く。",
            lessons: [
              ["🤲", "贈与の契約と課税財産", "みなし贈与、非課税財産、納税義務者。", "fp1-inherit-gift-law"],
              ["🎁", "贈与税の課税方式の選択", "暦年課税と相続時精算課税。", "fp1-inherit-gift"],
              ["🏠", "住宅資金などの贈与の特例", "要件と申告。", "fp1-inherit-gift-special"],
              ["🌳", "相続人と相続分の計算", "特別受益と寄与分、後見の制度。", "fp1-inherit-heirs"],
              ["🧩", "承認・放棄と遺産分割", "限定承認、代償分割、特別縁故者。", "fp1-inherit-split"],
              ["📜", "遺言と遺留分侵害額", "基礎財産から計算する。", "fp1-inherit-will"],
              ["🏡", "配偶者居住権と特別の寄与", "権利の中身と評価。", "fp1-inherit-spouse"],
              ["🧾", "相続税の課税価格", "納税義務者、生前贈与加算と債務控除。", "fp1-inherit-tax1"],
              ["➗", "相続税額の計算", "二次相続まで見通す。", "fp1-inherit-tax2"],
              ["📮", "延納・物納・納税猶予", "要件と利子税、農地と災害の特例。", "fp1-inherit-return"],
            ],
          },
          {
            title: "評価と事業承継",
            description: "会社の値段を計算する。",
            lessons: [
              ["🗺️", "宅地の評価", "補正率と不整形地。", "fp1-inherit-land"],
              ["🌲", "借地権・農地・山林・家屋の評価", "定期借地権と無償返還届、生産緑地。", "fp1-inherit-rights"],
              ["🏘️", "小規模宅地等の特例", "限度面積の併用計算。", "fp1-inherit-small"],
              ["💰", "金融資産・動産・出資の評価", "上場株式、ゴルフ会員権、医療法人。", "fp1-inherit-assets"],
              ["🛡️", "不動産と保険の相続対策", "移転、評価、納税、分割の四つで考える。", "fp1-inherit-plan"],
              ["📊", "会社規模と評価方式", "大会社、中会社、小会社。", "fp1-inherit-size"],
              ["🏭", "類似業種比準と純資産価額", "特定の評価会社の判定。", "fp1-inherit-stock"],
              ["📉", "自社株の対策と納税資金", "配当・利益・純資産を下げ、株を移す。", "fp1-inherit-company"],
              ["📜", "事業承継税制と会社法", "種類株式と自己株式、株式公開。", "fp1-inherit-succession"],
              ["🤝", "M&Aと信託の活用", "会社の売却、再編、清算。", "fp1-inherit-ma"],
              ["🖊️", "応用編　自社株と相続税", "評価から税額まで通しで解く。", "fp1-inherit-ouyou"],
            ],
          },
        ],
      }),
      subject({
        id: "fp1-practice",
        title: "1級の実技と総仕上げ",
        emoji: "🎯",
        chapters: [
          {
            title: "実技と総仕上げ",
            description: "知識を、人に届く提案にする。",
            lessons: [
              ["🧭", "実技試験の選び方", "口頭試問のきんざい、筆記のFP協会。", "fp1-practice-choose"],
              ["🗣️", "きんざい実技①　設例の読み方", "限られた時間で論点を拾う。", "fp1-practice-read"],
              ["🏘️", "きんざい実技②　不動産の相談", "調査、専門家、提案の順に話す。", "fp1-practice-estate"],
              ["🏭", "きんざい実技③　事業承継の相談", "社長の悩みを整理する。", "fp1-practice-succession"],
              ["📋", "FP協会実技①　資産設計の筆記", "計算と空欄記入。", "fp1-practice-plan1"],
              ["🖊️", "FP協会実技②　論述", "根拠のある助言を短く書く。", "fp1-practice-plan2"],
              ["✏️", "基礎編の総復習", "50問を150分で。", "fp1-final-kiso"],
              ["🖊️", "応用編の総復習", "5題を150分で。", "fp1-final-ouyou"],
              ["🌸", "1級のその先", "学び続けるFPになる。", "fp1-final-after"],
            ],
          },
        ],
      }),
    ],
  },
];

export type FlatLesson = LessonEntry & {
  number: number; // 講座全体での通し番号（第N回）
  part: PartEntry;
  subject: SubjectEntry;
  chapter: ChapterEntry;
  chapterNo: number; // 科目の中での章番号
  lessonNo: number; // 章の中での番号
};

export const ALL_LESSONS: FlatLesson[] = (() => {
  const out: FlatLesson[] = [];
  let n = 0;
  for (const part of PARTS) {
    for (const subject of part.subjects) {
      subject.chapters.forEach((chapter, ci) => {
        chapter.lessons.forEach((lesson, li) => {
          n += 1;
          out.push({ ...lesson, number: n, part, subject, chapter, chapterNo: ci + 1, lessonNo: li + 1 });
        });
      });
    }
  }
  return out;
})();

export function findLesson(slug: string): FlatLesson | undefined {
  return ALL_LESSONS.find((l) => l.slug === slug);
}
