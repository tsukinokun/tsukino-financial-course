# つきの。金融講座

お金を学んだことのない人が、FP技能検定3級・2級・1級へ一歩ずつ進むための講座サイト（Next.js + MDX）。
「つきの。法律講座」の姉妹サイトで、構成と考え方を引き継いでいる。

```
npm install
npm run dev     # http://localhost:3000
npm run check   # 本文・テスト・カード・数字の対応と、計算問題の答えを点検
npm run build
```

## いまの状態

全317回を公開している（https://tsukino-financial-course.vercel.app ）。

| 部 | 回数 | 制度の基準日 | 対応する試験 |
| --- | --- | --- | --- |
| 第0部 お金の入門 | 8 | 2026年4月1日 | 共通 |
| 第1部 3級 | 84 | 2026年4月1日 | 2027年5月22日まで |
| 第2部 2級 | 108 | 2026年4月1日 | 2027年5月22日まで |
| 第3部 1級 | 117 | 2026年10月1日 | 学科：2027年1月24日。5月23日も例年の並びなら同じ基準日（発表待ち） |

`main` に push すると、Vercel が自動で公開する（1〜2分）。

## どこに何があるか

| 場所 | 中身 |
| --- | --- |
| `content/curriculum.ts` | 目次（部、科目、章、回） |
| `content/lessons/` `content/quizzes/` | 本文とテスト |
| `content/cards.ts` | 公式カード |
| `content/figures.ts` | 数字の台帳（値、出典、3級・2級と1級の基準日） |
| `content/glossary.ts` | 振り仮名の辞書 |
| `components/visual/` `components/scenes/` | グラフ・図の部品と、場面の挿絵（SVG） |
| `scripts/check-content.mjs` | `npm run check` の中身 |
| `docs/issue-maps/` | 試験の細目と目次の対応 |
| `docs/visual-map.md` | 入門・3級で、どの回に何の図を入れたか |
| `docs/update.md` | 更新の手順、次に変わる数字、確かめきれていない数字 |

## 大切にしていること

- 先に地図、あとで細部。各級は6分野の全体像から始める
- 結論より理由。丸暗記より、自分で計算できること
- 数字は公的機関の資料で確かめたものだけを書く。確認できない数字は書かない
- 図は「何がわかる図か」を一言で言えるものだけ入れる。形だけの図には「イメージ」と書く
- まだ書いていない回は、目次に「準備中」と出る（本文のファイルがあるかで決まる）

## レッスンを追加するとき

1. `content/curriculum.ts` にある slug を使う（公開後は変えない。進捗の保存キーになる）
2. `content/lessons/<slug>.mdx` に本文を書く。frontmatter は次の3つ
   - `asOf`：制度の基準日（必須。`fp1-` の回は `AS_OF_1`、ほかは `AS_OF` と同じ日）
   - `card`：合格でもらえる公式カードの id（`content/cards.ts`）
   - `figures`：使った「変わりうる数字」の id（`content/figures.ts`）。1級で使うには、1級の基準日での確認も要る
3. `content/quizzes/<slug>.json` に5問（4問正解で合格）。2級・1級の選択肢は4つ。○×問題は `["○", "×"]` の順に書く。計算問題には `calc` に式を書くと、答えが検算される
4. 新しい用語は `content/glossary.ts` に読みを足す
5. `npm run check` と `npm run build`

### 本文で使える部品

- 文章：`<Talk who="tsukino|you">`、`<Article law no>`（根拠の法令）、`<Formula name>`（公式）、`<Calc title>`（電卓の手順）、`<Term word reading>`、`<Point>`、`<Caution>`、`<Update>`（基準日の前後で変わった制度）、`<Summary>`
- 応用編・論述：`<Practice q="問題">解答例</Practice>`（自分で書いてから開く）
- しくみの図：`<Parties>` `<Timeline>` `<Flow>` `<Compare>` `<FamilyTree>` `<Plot>` `<Layers>` `<Sheet>` `<Scene>`
- グラフ：`<LineChart>` `<BarChart>` `<Waterfall>` `<Balance>` `<Bands>` `<StepChart>` `<LoanChart>`

図の属性はすべて文字列で、要素は半角の「,」、名前と値は「:」で分ける。使える属性の一覧は `scripts/check-content.mjs` の `VISUALS` にある。**「,」のすぐあとに3桁の数を置くと、数の桁区切りとみなされて切れない**（「800万円まで:15,800万円超:23」ではなく「年800万円まで:15,年800万円超:23」と書く）。属性の中では太字（`**`）は使えない。

過去問：日本FP協会が実施した試験の問題は、出典を明記し、加工したらその旨も書けば申請なしで使える（[利用について](https://www.jafp.or.jp/exam/mohan/files/exam_riyou.pdf)）。金融財政事情研究会だけが実施する科目の問題は、条件を確認するまで使わない。1級のきんざいの実技は、設例も問題もすべて自作。

## 毎年の更新（4月以降）

試験は「法令基準日に施行されている制度」で出題される。級によって、直す時期が違う。

- **3級・2級・入門**：2027年6月の試験から、基準日が2027年4月1日に変わる。4月から5月に更新する
- **1級**：学科は年3回あり、基準日が回ごとに動く。2027年5月23日の試験が終わってから更新する

手順は [docs/update.md](docs/update.md) にまとめてある。

## ログインと学習記録（Supabase）

法律講座と**同じ Supabase プロジェクト**を使い、記録は別のテーブル `fp_progress` に保存する。法律講座の `progress` には触らない。環境変数がなければログインは表示されず、記録はブラウザにだけ保存される。

1. SQL Editor で `supabase/schema.sql` を実行する
2. Authentication → URL Configuration の Redirect URLs に、このサイトの `https://<公開URL>/**` を足す（Site URL は法律講座のまま）
3. `.env.example` を `.env.local` にコピーして、法律講座と同じ URL と Publishable key を入れる。公開先の環境変数にも入れる

アカウントは共通だが、ログインの操作はサイトごとに必要。
