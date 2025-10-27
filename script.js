// --- グローバル変数 ---
let jijoResultAction = null; // 自助のアクションテキストを保存
let currentKyojoQuestionIndex = 0; // 共助の現在の質問番号
let kyojoScores = [0, 0, 0, 0]; // [救助, 情報, 指揮, 支援]
let selectedKyojoScores = null; // 一時的に選択されたスコア (例: [5, 0, 0, 0])

// DOM要素の取得
const quizContainer = document.getElementById('quiz-container');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const resultContainer = document.getElementById('result-container');
const mainTitle = document.getElementById('main-title');


// --- 1. 自助診断データ ---
// (変更なし：前回のコードと同じ)
const jijoData = {
    'start': {
        type: 'question',
        text: 'Q1. あなたが地震に遭遇する可能性が最も高いのは、次のうちどの場所ですか？',
        options: [
            { text: '家', next: 'q_A' },
            { text: 'アルバイト先', next: 'q_B' },
            { text: '大学', next: 'q_C' },
            { text: '街（買い物・遊び）', next: 'q_D' },
            { text: '地下街（地下鉄含む）', next: 'q_E' },
            { text: '車（運転・同乗）', next: 'q_F' },
        ]
    },
    'q_A': {
        type: 'question', text: 'Q2：暮らしかたは？',
        options: [
            { text: '一人暮らし', next: 'q_A1' },
            { text: '実家暮らし', next: 'q_A2' }
        ]
    },
    'q_A1': {
        type: 'question', text: 'Q3：建物の種類は？',
        options: [ { text: 'アパート / 学生寮', next: 'q_A1a' } ]
    },
    'q_A1a': {
        type: 'question', text: 'Q4：家の中で、よく過ごすのは？',
        options: [
            { text: '居間（リビング）', next: 'act_A_living' },
            { text: 'キッチン', next: 'act_A_kitchen' },
            { text: '寝室', next: 'act_A_bedroom' }
        ]
    },
    'q_A2': {
        type: 'question', text: 'Q3：建物の種類は？',
        options: [ { text: 'マンション / 一戸建て', next: 'q_A2a' } ]
    },
    'q_A2a': {
        type: 'question', text: 'Q4：家の中で、よく過ごすのは？',
        options: [
            { text: '居間（リビング）', next: 'act_A_living' },
            { text: 'キッチン', next: 'act_A_kitchen' },
            { text: '寝室', next: 'act_A_bedroom' }
        ]
    },
    'act_A_living': { type: 'action', text: '【居間（リビング）】<br>テレビ・本棚・窓から離れ、テーブルの下へ。固定していない家具は倒れる前提で動く。' },
    'act_A_kitchen': { type: 'action', text: '【キッチン】<br>火の元から即座に離れる。食器棚が開き中身が飛び出すため、テーブル下などに隠れる。' },
    'act_A_bedroom': { type: 'action', text: '【寝室】<br>枕や布団で頭を守り、ベッドの上で体を丸める。枕元の懐中電灯とスリッパが、その後の生死を分ける。' },
    'q_B': {
        type: 'question', text: 'Q2：職種は？',
        options: [
            { text: '小売（コンビニ・スーパー・アパレルなど）', next: 'q_B1' },
            { text: '塾講師', next: 'q_B2' },
            { text: '飲食（カフェ・レストラン・居酒屋など）', next: 'q_B3' }
        ]
    },
    'q_B1': {
        type: 'question', text: 'Q3：主な担当業務は？',
        options: [
            { text: 'レジ / 接客', next: 'q_B1a' },
            { text: '品出し・バックヤード', next: 'q_B1b' }
        ]
    },
    'q_B1a': {
        type: 'question', text: 'Q4：よく仕事を行う場所は？',
        options: [
            { text: 'レジカウンター', next: 'act_B1a_counter' },
            { text: '棚や通路', next: 'act_B1a_aisle' }
        ]
    },
    'act_B1a_counter': { type: 'action', text: '【レジカウンター】<br>レジ後ろの商品が倒れてくるかも。頭を守りながら、その場にしゃがみ込み、カウンターの足などにしっかりつかまる。' },
    'act_B1a_aisle': { type: 'action', text: '【棚や通路】<br>買い物かごで頭を守り、棚から離れる。柱や、壁際、踊り場など比較的安全な場所に移動する。' },
    'q_B1b': {
        type: 'question', text: 'Q4：よく仕事を行う場所は？',
        options: [
            { text: '商品棚の通路', next: 'act_B1b_aisle' },
            { text: 'バックヤード', next: 'act_B1b_backyard' }
        ]
    },
    'act_B1b_aisle': { type: 'action', text: '【商品棚の通路】<br>買い物かごで頭を守り、棚から離れる。柱や、壁際、踊り場など比較的安全な場所に移動する。' },
    'act_B1b_backyard': { type: 'action', text: '【バックヤード】<br>通路が狭くなりがち。出口を確保。大きなラックから離れ、頑丈な作業台の下に身を隠す。近くに隠れる場所がない場合は、段ボールやかごを頭に被せる。' },
    'q_B2': {
        type: 'question', text: 'Q3：指導形態は？',
        options: [
            { text: '集団指導', next: 'act_B2a' },
            { text: '個人指導', next: 'act_B2b' }
        ]
    },
    'act_B2a': { type: 'action', text: '【塾講師（集団指導）】<br>ドアを開け、避難経路を確保。窓ガラスや本棚から離れ、机の下に隠れる。まずは自分が机の下へ。同時に生徒全員に「机の下に入って！」と大声で指示を出す。' },
    'act_B2b': { type: 'action', text: '【塾講師（個人指導）】<br>ドアを開け、避難経路を確保。窓ガラスや本棚から離れ、机の下に隠れる。' },
    'q_B3': {
        type: 'question', text: 'Q3：主な担当業務は？',
        options: [
            { text: 'ホール', next: 'act_B3a' },
            { text: 'キッチン', next: 'act_B3b' }
        ]
    },
    'act_B3a': { type: 'action', text: '【飲食（ホール）】<br>手に持っている料理は床に置いて、テーブルの脚を掴み頭を守るか、通路の真ん中でしゃがむ。' },
    'act_B3b': { type: 'action', text: '【飲食（キッチン）】<br>身の安全を最優先し、火元から離れる。食品棚や冷蔵庫から離れ、頑丈なテーブルの下へ隠れる。揺れが収まったら火を消す。' },
    'q_C': {
        type: 'question', text: 'Q2：よくいる場所は？',
        options: [
            { text: '大教室', next: 'q_C1' },
            { text: '研究室（小教室）', next: 'q_C2' },
            { text: '図書館', next: 'q_C3' },
            { text: '体育館', next: 'q_C4' },
            { text: '食堂 / 生協', next: 'q_C5' }
        ]
    },
    'q_C1': {
        type: 'question', text: 'Q3：よく座る場所は？',
        options: [
            { text: '出入口付近の席', next: 'act_C1a' },
            { text: '窓側の席', next: 'act_C1b' },
            { text: '中央の席', next: 'act_C1c' }
        ]
    },
    'act_C1a': { type: 'action', text: '【大教室（出入口付近）】<br>机の下に隠れる。避難経路を確保するため、ドアを開ける。出口に殺到すると圧死の危険。揺れが収まるまで絶対に動かない。' },
    'act_C1b': { type: 'action', text: '【大教室（窓側）】<br>机の下に隠れる。窓ガラスが割れると危険。できるだけ離れ、カーテンを閉める。' },
    'act_C1c': { type: 'action', text: '【大教室（中央）】<br>焦って、急に動くと危険。机の下に隠れ、頭を守る。' },
    'q_C2': {
        type: 'question', text: 'Q3：何をしていることが多い？',
        options: [
            { text: '実験', next: 'act_C2a' },
            { text: 'PC作業', next: 'act_C2b' }
        ]
    },
    'act_C2a': { type: 'action', text: '【研究室（実験）】<br>火の元、薬品棚、ボンベから即座に離れる！頑丈な机の下に隠れる。' },
    'act_C2b': { type: 'action', text: '【研究室（PC作業）】<br>本棚やロッカーから離れ、机の下に隠れる。' },
    'q_C3': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: '本棚と本棚の間', next: 'act_C3a' },
            { text: '閲覧（自習）スペース', next: 'act_C3b' }
        ]
    },
    'act_C3a': { type: 'action', text: '【図書館（本棚の間）】<br>最も危険！急いで、本棚から離れる。広いスペースでしゃがむか、閲覧席の下に隠れる。' },
    'act_C3b': { type: 'action', text: '【図書館（閲覧席）】<br>閲覧席の下に隠れて、頭を守る。本棚からできるだけ離れた机を選ぶ。' },
    'q_C4': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: 'アリーナ中央', next: 'act_C4a' },
            { text: '壁際', next: 'act_C4b' }
        ]
    },
    'act_C4a': { type: 'action', text: '【体育館（中央）】<br>その場で動きを止め、中央でしゃがみ、頭を守る。天井の照明や部材の落下に注意。' },
    'act_C4b': { type: 'action', text: '【体育館（壁際）】<br>倒れてくる器具や、壁自体から離れ、アリーナの中央部へ移動する。' },
    'q_C5': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: '座席（食事中）', next: 'act_C5a' },
            { text: 'レジ / 注文の列', next: 'act_C5b' }
        ]
    },
    'act_C5a': { type: 'action', text: '【食堂（座席）】<br>丈夫なテーブルの下に隠れる。食器の破片に注意。' },
    'act_C5b': { type: 'action', text: '【食堂（レジ列）】<br>列から離れ、近くの柱のそばや、何もない壁際で姿勢を低くし、頭を守る。' },
    'q_D': {
        type: 'question', text: 'Q2：よくいる場所は？',
        options: [
            { text: 'ビルが多い街', next: 'q_D1' },
            { text: 'ショッピングセンター', next: 'q_D2' },
            { text: '公園', next: 'q_D3' }
        ]
    },
    'q_D1': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: 'ビル沿いの歩道', next: 'act_D1a' },
            { text: '横断歩道', next: 'act_D1b' },
            { text: 'ビルの中（低層階）', next: 'act_D1c' }
        ]
    },
    'act_D1a': { type: 'action', text: '【ビル街（ビル沿い）】<br>最も危険！カバンで頭を守り、即座に建物から離れ、車道側へ（ただし車に注意）。' },
    'act_D1b': { type: 'action', text: '【ビル街（横断歩道）】<br>立ち止まらず、広い歩道（公園側など、建物から離れた場所）へ渡り切り、頭を守る。' },
    'act_D1c': { type: 'action', text: '【ビル街（ビルの中）】<br>ショーウィンドウや出入口のガラスから離れ、店の奥の柱のそばや壁際でしゃがむ。' },
    'q_D2': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: 'アパレル・雑貨店', next: 'act_D2a' },
            { text: 'エスカレーター', next: 'act_D2b' },
            { text: 'エレベーター', next: 'act_D2c' },
            { text: '通路', next: 'act_D2d' },
            { text: '飲食店街', next: 'act_D2e' }
        ]
    },
    'act_D2a': { type: 'action', text: '【SC（アパレル店）】<br>商品棚から離れ、倒れてくるものがない通路の中央や、太い柱のそばでしゃがむ。' },
    'act_D2b': { type: 'action', text: '【SC（エスカレーター）】<br>エスカレーターは緊急停止し危険。手すりにしっかり掴まる。揺れが収まったら歩いて降りる。通路では壁際へ。' },
    'act_D2c': { type: 'action', text: '【SC（エレベーター）】<br>全ての中階ボタンを押して最寄り階で降りる。閉じ込められた場合は非常電話を使う。' },
    'act_D2d': { type: 'action', text: '【SC（通路）】<br>天井からの落下物、ガラスに気を付けながら、バックなどで頭を守り、身を低くする。' },
    'act_D2e': { type: 'action', text: '【SC（飲食店街）】<br>丈夫なテーブルの下に隠れる。' },
    'q_D3': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: '広場の中央', next: 'act_D3a' },
            { text: '遊具・木のそば', next: 'act_D3b' },
            { text: '河・池・崖のそば', next: 'act_D3c' }
        ]
    },
    'act_D3a': { type: 'action', text: '【公園（中央）】<br>最も安全。その場でしゃがみ、揺れが収まるのを待つ。' },
    'act_D3b': { type: 'action', text: '【公園（遊具・木）】<br>倒壊・倒木の危険。すぐにその場から離れ、広場の中央へ。' },
    'act_D3c': { type: 'action', text: '【公園（水辺・崖）】<br>揺れが収まったら、すぐにその場から離れる。液状化や津波、崖崩れのリスク。' },
    'q_E': {
        type: 'question', text: 'Q2：よくいる場所は？',
        options: [
            { text: 'サカエチカや名駅などの地下街', next: 'q_E1' },
            { text: '地下鉄', next: 'q_E2' }
        ]
    },
    'q_E1': {
        type: 'question', text: 'Q3：主にどこにいる？',
        options: [
            { text: '通路', next: 'act_E1a' },
            { text: '店舗', next: 'act_E1b' }
        ]
    },
    'act_E1a': { type: 'action', text: '【地下街（通路）】<br>その場で立ち止まらず、壁際に寄り、姿勢を低くする。最大の敵は停電とパニック。' },
    'act_E1b': { type: 'action', text: '【地下街（店舗）】<br>店の奥に入り、商品棚から離れ、柱のそばなどで頭を守る。' },
    'q_E2': {
        type: 'question', text: 'Q3：主にどこにいる？', 
        options: [
            { text: 'ホーム', next: 'act_E2a' },
            { text: '電車内', next: 'act_E2b' }
        ]
    },
    'act_E2a': { type: 'action', text: '【地下鉄（ホーム）】<br>柱のそばでしゃがむ。絶対に線路に下りない。落下物と、パニックによる転落が危険。' },
    'act_E2b': { type: 'action', text: '【地下鉄（電車内）】<br>緊急停止に備え、手すりやつり革にしっかり掴まり、姿勢を低くする。勝手に外に出ない。' },
    'q_F': {
        type: 'question', text: 'Q2：主にどこに乗る？',
        options: [
            { text: '運転席', next: 'q_F1' },
            { text: '助手席 / 後部座席', next: 'q_F2' }
        ]
    },
    'q_F1': {
        type: 'question', text: 'Q3：主にどこに行く？',
        options: [
            { text: '市街地', next: 'act_F1a' },
            { text: '交通量の少ない道', next: 'act_F1b' },
            { text: '有料道路 / 高速道路', next: 'act_F1c' },
            { text: '山道', next: 'act_F1d' }
        ]
    },
    'act_F1a': { type: 'action', text: '【運転（市街地）】<br>慌ててブレーキを踏まない。ハザードを焚き、ゆっくりと左に寄せ、交差点を避けて停車する。' },
    'act_F1b': { type: 'action', text: '【運転（少ない道）】<br>ハザードを焚き、ゆっくりと左に寄せる。電柱やブロック塀から離れた場所に停車する。' },
    'act_F1c': { type: 'action', text: '【運転（高速道路）】<br>急ブレーキは厳禁。ハザードを焚き、ゆっくり減速して左車線に寄せ、停車する。' },
    'act_F1d': { type: 'action', text: '【運転（山道）】<br>揺れを感じたら、絶対にトンネルや橋、崖のそばを避け、できるだけ開けた場所を探して停車する。' },
    'q_F2': {
        type: 'question', text: 'Q3：主にどこに行く？',
        options: [
            { text: '市街地', next: 'act_F2a' },
            { text: '交通量の少ない道', next: 'act_F2b' },
            { text: '有料道路 / 高速道路', next: 'act_F2c' },
            { text: '山道', next: 'act_F2d' }
        ]
    },
    'act_F2a': { type: 'action', text: '【同乗（市街地）】<br>パニックにならず、運転手に「ハザードを焚いて！」「ゆっくり左に寄せて！」と冷静に伝える。急ブレーキを踏ませないことが重要。シートベルトを締め直し、ダッシュボードや前の座席に掴まり、身構える。' },
    'act_F2b': { type: 'action', text: '【同乗（少ない道）】<br>パニックにならず、運転手に「ハザードを焚いて！」「ゆっくり左に寄せて！」と冷静に伝える。急ブレーキを踏ませないことが重要。シートベルトを締め直し、ダッシュボードや前の座席に掴まり、身構える。' },
    'act_F2c': { type: 'action', text: '【同乗（高速道路）】<br>パニックにならず、運転手に「ハザードを焚いて！」「ゆっくり左に寄せて！」と冷静に伝える。急ブレーキを踏ませないことが重要。シートベルトを締め直し、ダッシュボードや前の座席に掴まり、身構える。' },
    'act_F2d': { type: 'action', text: '【同乗（山道）】<br>パニックにならず、運転手に「ハザードを焚いて！」「ゆっくり左に寄せて！」と冷静に伝える。急ブレーキを踏ませないことが重要。シートベルトを締め直し、ダッシュボードや前の座席に掴まり、身構える。' },
};


// --- 2. 共助診断データ ---
// (変更なし：前回のコードと同じ)
const kyojoData = [
    {
        question: "Q1. 緊急時の自分の行動として当てはまるものは？",
        options: [
            { text: "考えるより先に行動する", scores: [5, 0, 0, 0] },
            { text: "何が起こっているのか、状況を確認する", scores: [0, 5, 0, 0] },
            { text: "周囲が混乱しているので統率をとる", scores: [0, 0, 5, 0] },
            { text: "周囲の困っている人に声をかける", scores: [0, 0, 0, 5] }
        ]
    },
    {
        question: "Q2. 困っている人を見つけたとき、どのように動く？",
        options: [
            { text: "すぐ声をかけて助ける", scores: [5, 0, 0, 3] },
            { text: "周囲に助けを求める", scores: [2, 1, 3, 5] },
            { text: "安全を確認してから行動する", scores: [1, 5, 3, 2] },
            { text: "他の人の動きを見て判断する", scores: [0, 1, 5, 3] }
        ]
    },
    {
        question: "Q3. 周囲の意見が割れたとき、どう対応する？",
        options: [
            { text: "自分の判断で行動する", scores: [5, 1, 4, 0] },
            { text: "全員の意見をまとめようとする", scores: [0, 2, 5, 4] },
            { text: "多数派に合わせる", scores: [1, 1, 0, 1] },
            { text: "まず静観して様子を見る", scores: [0, 4, 1, 0] }
        ]
    },
    {
        question: "Q4. チームで活動するとき、意見が対立したら？",
        options: [
            { text: "自分の考えを主張する", scores: [3, 2, 3, 0] },
            { text: "全員の合意を目指す", scores: [0, 2, 5, 4] },
            { text: "一旦中立に回る", scores: [2, 3, 2, 3] },
            { text: "リーダーに従う", scores: [2, 3, 0, 3] }
        ]
    },
    {
        question: "Q5. 体力・技術が劣る仲間がいた場合、あなたはどうする？",
        options: [
            { text: "サポートに回る", scores: [1, 2, 1, 5] },
            { text: "代わりに作業を引き受ける", scores: [5, 0, 0, 2] },
            { text: "役割分担を見直す提案をする", scores: [2, 2, 5, 2] },
            { text: "自分の担当を優先する", scores: [5, 2, 2, 2] }
        ]
    },
    {
        question: "Q6. SNSで誤情報が拡散しているのを見たら？",
        options: [
            { text: "正しい情報をSNSに投稿する", scores: [1, 5, 1, 1] },
            { text: "静観する", scores: [0, 0, 0, 0] },
            { text: "公式情報を友人に共有する", scores: [2, 5, 2, 3] },
            { text: "拡散を止めようと呼びかける", scores: [1, 2, 5, 3] }
        ]
    },
    {
        question: "Q7. 地図を読む・状況を整理するのが得意か？",
        options: [
            { text: "はい", scores: [2, 5, 3, 0] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q8. イベント運営やチームリーダーの経験があるか？",
        options: [
            { text: "はい", scores: [3, 3, 5, 2] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q9. 複数の作業を同時に進めるのが得意か？",
        options: [
            { text: "はい", scores: [1, 4, 4, 2] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q10. 子どもや高齢者と接する機会が多いか？",
        options: [
            { text: "はい", scores: [1, 0, 0, 5] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q11. 強い緊張や恐怖を感じたとき、深呼吸して冷静さを取り戻せるか？",
        options: [
            { text: "はい", scores: [3, 5, 5, 2] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q12. 自分より年上の人にも臆せず意見を伝えられるか？",
        options: [
            { text: "はい", scores: [2, 1, 5, 3] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q13. 体力や運動能力に自信はあるか",
        options: [
            { text: "はい", scores: [5, 0, 0, 0] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q14. 応急処置やAEDの使い方を学び、今でも覚えているか",
        options: [
            { text: "はい", scores: [5, 4, 1, 1] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q15. 語学が得意か",
        options: [
            { text: "はい", scores: [0, 3, 0, 5] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q16. SNSや情報発信が得意か",
        options: [
            { text: "はい", scores: [2, 5, 2, 2] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q17. 人前で話すのが得意か？",
        options: [
            { text: "はい", scores: [3, 1, 5, 4] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q18. 登山やキャンプなど、屋外活動の経験があるか？",
        options: [
            { text: "はい", scores: [5, 3, 3, 0] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    },
    {
        question: "Q19. 非常食の調理や簡易的な炊き出しができるか？",
        options: [
            { text: "はい", scores: [3, 0, 2, 5] },
            { text: "いいえ", scores: [0, 0, 0, 0] }
        ]
    }
];

// --- 3. 共助診断の結果データ ---
// (変更なし：前回のコードと同じ)
const kyojoResultData = {
    rescue: {
        type: "救助実行タイプ",
        description: "あなたは体力と行動力に優れ、災害現場での実践的な支援が得意なタイプです。瓦礫の撤去、負傷者の搬送、避難誘導など、あなたの力と勇気が多くの人を直接救います。混乱した状況でも、まず体を動かして貢献しようとする姿は、周囲に安心感を与えるでしょう。",
        imageFile: "rescue.png" 
    },
    info: {
        type: "情報伝達タイプ",
        description: "あなたは冷静で分析力に優れ、正確な情報の収集・発信が得意なタイプです。デマに惑わされず、SNSや避難所の掲示板を通じて安否情報や必要な物資の情報を発信・連携することで、多くの人の不安を取り除き、効率的な救助活動を支えます。",
        imageFile: "info.png" 
    },
    leader: {
        type: "指揮統率タイプ",
        description: "あなたは判断力と指導力があり、人をまとめるのが得意なタイプです。混乱した状況でも全体を見渡し、避難班のリーダーとして役割分担を決めたり、支援活動の調整役を担ったりと、あなたのリーダーシップがコミュニティの力を最大化します。",
        imageFile: "leader.png" 
    },
    multi: { // 内部ID 'multi'、表示名 '支援タイプ'
        type: "支援タイプ",
        description: "あなたは高い共感力とコミュニケーション能力を持ち、人々の心に寄り添うのが得意なタイプです。不安を抱える人や、子ども・高齢者など特別な配慮が必要な人々の話を聞き、安心感を与えます。避難所での生活支援や心のケアなど、コミュニティの結束を支える重要な存在です。",
        imageFile: "multi.png"
    }
};


// --- 4. 診断ロジック ---

/**
 * 自助診断の質問を表示する
 * @param {string} nodeKey jijoDataのキー
 */
function displayJijoQuestion(nodeKey) {
    const node = jijoData[nodeKey];
    mainTitle.innerText = 'Step 1: 自助アクション診断';

    let html = `<div class="question">${node.text}</div>`;
    html += '<div class="options-container">';
    node.options.forEach(option => {
        html += `<div class="option" onclick="handleJijoAnswer('${option.next}')">
                    ${option.text}
                 </div>`;
    });
    html += '</div>';

    quizContainer.innerHTML = html;
    nextBtn.style.display = 'none';
    submitBtn.style.display = 'none';
}

/**
 * 自助診断の回答を処理する
 * @param {string} nextNodeKey 選択された次のノードキー
 */
function handleJijoAnswer(nextNodeKey) {
    const nextNode = jijoData[nextNodeKey];
    if (nextNode.type === 'question') {
        displayJijoQuestion(nextNodeKey);
    } else if (nextNode.type === 'action') {
        jijoResultAction = nextNode.text;
        startKyojoQuiz();
    }
}

/**
 * 共助診断を開始する
 */
function startKyojoQuiz() {
    mainTitle.innerText = 'Step 2: 共助タイプ診断';
    quizContainer.innerHTML = `
        <div class="intro-text">
            <p>自助のアクションが確認できました！次に、あなたの「共助（きょうじょ）」の適性を診断します。</p>
            <p>災害時、あなたは他の人とどのように協力できるでしょうか？<br>
            全${kyojoData.length}問の質問にお答えください。</p>
            <button onclick="displayKyojoQuestion()">共助診断をはじめる</button>
        </div>
    `;
    
    currentKyojoQuestionIndex = 0;
    kyojoScores = [0, 0, 0, 0];
    selectedKyojoScores = null;
    nextBtn.style.display = 'none';
    submitBtn.style.display = 'none';
}

/**
 * 共助診断の質問を表示する
 */
function displayKyojoQuestion() {
    selectedKyojoScores = null; 
    const currentQuiz = kyojoData[currentKyojoQuestionIndex];
    
    const questionTitle = currentQuiz.question.split('.')[0];
    const questionText = currentQuiz.question.substring(questionTitle.length + 1).trim();

    quizContainer.innerHTML = `
        <div class="question">
            <strong>${questionTitle} / ${kyojoData.length}</strong><br>
            ${questionText}
        </div>
        <div class="options-container">
            ${currentQuiz.options.map((option) => `
                <div class="option" onclick='selectKyojoOption(this, ${JSON.stringify(option.scores)})'>
                    ${option.text}
                </div>
            `).join('')}
        </div>
    `; // ★修正点: [${option.scores}] -> ${JSON.stringify(option.scores)} (シングルクォートで囲む)

    if (currentKyojoQuestionIndex < kyojoData.length - 1) {
        nextBtn.style.display = 'block';
        submitBtn.style.display = 'none';
    } else {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'block';
    }
}

/**
 * 共助の選択肢を選ぶ
 */
function selectKyojoOption(element, scoresArray) { // scoresArray は [5,0,0,0] という配列
    const allOptions = document.querySelectorAll('.option');
    allOptions.forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    
    selectedKyojoScores = scoresArray; // ★修正点: [0] を削除。配列全体を保存
}

/**
 * 共助の次の質問へ進む
 */
function nextKyojoQuestion() {
    if (selectedKyojoScores === null) {
        alert("回答を選択してください。");
        return;
    }
    
    for (let i = 0; i < kyojoScores.length; i++) {
        kyojoScores[i] += selectedKyojoScores[i];
    }
    
    currentKyojoQuestionIndex++;
    displayKyojoQuestion();
}

/**
 * 最終結果を表示する
 */
function showFinalResult() {
    // 最後の質問で選択肢が選ばれているか確認
    if (selectedKyojoScores === null) {
        alert("最後の質問に回答してください。");
        return;
    }

    // 最後の質問のスコアを加算
    for (let i = 0; i < kyojoScores.length; i++) {
        kyojoScores[i] += selectedKyojoScores[i];
    }

    // --- 共助タイプを決定 ---
    const typeNames = ['rescue', 'info', 'leader', 'multi']; 
    const maxScore = Math.max(...kyojoScores);
    
    // ★★★ 修正点: scores -> kyojoScores ★★★
    const resultIndex = kyojoScores.indexOf(maxScore); 
    const resultKey = typeNames[resultIndex];
    const result = kyojoResultData[resultKey];

    // --- 表示を切り替え ---
    mainTitle.style.display = 'none';
    quizContainer.style.display = 'none';
    submitBtn.style.display = 'none';
    nextBtn.style.display = 'none';
    resultContainer.style.display = 'block';

    // 1. 自助アクションを表示
    const jijoArea = document.getElementById('jijo-result-area');
    jijoArea.innerHTML = `
        <h2>あなたの自助アクション</h2>
        <p style="font-size: 1.2rem; line-height: 1.8; font-weight: bold;">
            ${jijoResultAction}
        </p>
    `;

    // 2. 共助タイプを表示
    const kyojoArea = document.getElementById('kyojo-result-area');
    kyojoArea.innerHTML = `
        <h2>あなたの共助タイプ</h2>
        <img src="${result.imageFile}" alt="${result.type}" />
        <h3>あなたは【${result.type}】です！</h3>
        <p>${result.description}</p>
        <h4>あなたの特性スコア</h4>
        <ul id="score-list">
            <li>${kyojoResultData.rescue.type}: ${kyojoScores[0]}点</li>
            <li>${kyojoResultData.info.type}: ${kyojoScores[1]}点</li>
            <li>${kyojoResultData.leader.type}: ${kyojoScores[2]}点</li>
            <li>${kyojoResultData.multi.type}: ${kyojoScores[3]}点</li>
        </ul>
    `;
}

/**
 * 診断をリスタートする
 */
function restartQuiz() {
    jijoResultAction = null;
    currentKyojoQuestionIndex = 0;
    kyojoScores = [0, 0, 0, 0];
    selectedKyojoScores = null;

    resultContainer.style.display = 'none';
    quizContainer.style.display = 'block';
    mainTitle.style.display = 'block';
    
    displayJijoQuestion('start');
}

// --- 診断の開始 ---
displayJijoQuestion('start');

