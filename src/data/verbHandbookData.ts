export interface TwelveFormRule {
  id: string;
  num: number;
  title: string;
  japaneseName: string;
  usage: string;
  group1Rule: string;
  group1Examples: string[];
  group2Rule: string;
  group2Examples: string[];
  group3Examples: string[];
  extraTable?: {
    headers: string[];
    rows: string[][];
  };
  exceptionNote?: string;
  structures?: string[];
  exampleSentence?: {
    jp: string;
    vi: string;
  };
  tip?: string;
}

export const GODAN_VOWEL_SHIFT = [
  { row: 'あ', form: '書か', note: 'Thể ない, bị động, sai khiến' },
  { row: 'い', form: '書き', note: 'Thể ます' },
  { row: 'う', form: '書く', note: 'Thể từ điển, cấm đoán' },
  { row: 'え', form: '書け', note: 'Thể khả năng, điều kiện ば, mệnh lệnh' },
  { row: 'お', form: '書こ', note: 'Thể ý chí' },
];

export const TWELVE_FORM_RULES: TwelveFormRule[] = [
  {
    id: 'masu',
    num: 1,
    title: 'Thể ます',
    japaneseName: '丁寧形（ていねいけい）',
    usage: 'Dùng trong giao tiếp lịch sự, văn phong thông thường với người không quá thân thiết.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng い + ます.',
    group1Examples: ['書く → 書きます', '飲む → 飲みます', '話す → 話します', '買う → 買います'],
    group2Rule: 'Bỏ る + ます.',
    group2Examples: ['食べる → 食べます', '見る → 見ます'],
    group3Examples: ['する → します', '来る → 来ます（きます）'],
    extraTable: {
      headers: ['Dạng', 'Cách chia', 'Ví dụ'],
      rows: [
        ['ます', 'Thể lịch sự', '書きます'],
        ['ません', 'Phủ định', '書きません'],
        ['ました', 'Quá khứ', '書きました'],
        ['ませんでした', 'Quá khứ phủ định', '書きませんでした'],
      ],
    },
  },
  {
    id: 'dict',
    num: 2,
    title: 'Thể từ điển',
    japaneseName: '辞書形（じしょけい）',
    usage: 'Dạng nguyên thể dùng để tra từ điển, kết thúc bằng âm hàng う.',
    group1Rule: 'Giữ nguyên dạng gốc (hoặc đưa từ cột い về cột う).',
    group1Examples: ['書きます → 書く', '飲みます → 飲む', '話します → 話す'],
    group2Rule: 'Thêm る vào phần gốc.',
    group2Examples: ['食べます → 食べる', '見ます → 見る'],
    group3Examples: ['します → する', '来ます → 来る（くる）'],
    structures: [
      'Vることができます: có thể làm việc gì',
      'Vる前に: trước khi làm',
      'Vること: việc làm gì',
      'Vると: hễ/khi làm thì...',
    ],
  },
  {
    id: 'nai',
    num: 3,
    title: 'Thể ない',
    japaneseName: 'ない形（ないけい）',
    usage: 'Dùng để diễn tả phủ định thông thường.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng あ + ない.',
    group1Examples: [
      '書く → 書かない',
      '飲む → 飲まない',
      '話す → 話さない',
      '待つ → 待たない',
      '遊ぶ → 遊ばない',
      '帰る → 帰らない',
    ],
    group2Rule: 'Bỏ る + ない.',
    group2Examples: ['食べる → 食べない', '見る → 見ない'],
    group3Examples: ['する → しない', '来る → 来ない（こない）'],
    exceptionNote: 'Ngoại lệ đặc biệt: 買う → 買わない (Không chia 買あない). Với ある → ない.',
    structures: [
      'Vないでください: xin đừng làm',
      'Vなければなりません: phải làm',
      'Vなくてもいいです: không làm cũng được',
      'Vないで: không làm mà...',
    ],
  },
  {
    id: 'te',
    num: 4,
    title: 'Thể て',
    japaneseName: 'て形（てけい）',
    usage: 'Dùng để nối hành động, yêu cầu, diễn tả trạng thái hoặc kết hợp với nhiều cấu trúc ngữ pháp.',
    group1Rule: 'Chia biến âm theo âm cuối (xem bảng quy tắc bên dưới).',
    group1Examples: [
      '買う → 買って',
      '飲む → 飲んで',
      '書く → 書いて',
      '泳ぐ → 泳いで',
      '話す → 話して',
    ],
    group2Rule: 'Bỏ る + て.',
    group2Examples: ['食べる → 食べて', '見る → 見て'],
    group3Examples: ['する → して', '来る → 来て（きて）'],
    extraTable: {
      headers: ['Âm cuối (Nhóm I)', 'Chuyển thành', 'Ví dụ'],
      rows: [
        ['う・つ・る', 'って', '買う → 買って'],
        ['む・ぶ・ぬ', 'んで', '飲む → 飲んで'],
        ['く', 'いて', '書く → 書いて'],
        ['ぐ', 'いで', '泳ぐ → 泳いで'],
        ['す', 'して', '話す → 話して'],
      ],
    },
    exceptionNote: 'Ngoại lệ: 行く → 行って (Không phải 行いて).',
    structures: [
      'Vてください: hãy làm',
      'Vています: đang làm / đang ở trạng thái',
      'Vてもいいです: được phép làm',
      'Vてはいけません: không được làm',
      'Vてから: sau khi làm',
      'Vてみます: thử làm',
    ],
  },
  {
    id: 'ta',
    num: 5,
    title: 'Thể た',
    japaneseName: 'た形（たけい）',
    usage: 'Dạng quá khứ thông thường; quy tắc chia giống hệt thể て, chỉ đổi て → た và で → だ.',
    group1Rule: 'Đổi đuôi thể て → た / で → だ.',
    group1Examples: [
      '買って → 買った',
      '飲んで → 飲んだ',
      '書いて → 書いた',
      '泳いで → 泳いだ',
      '話して → 話した',
      '行って → 行った',
    ],
    group2Rule: 'Bỏ る + た.',
    group2Examples: ['食べて → 食べた', '見て → 見た'],
    group3Examples: ['して → した', '来て → 来た（きた）'],
    structures: [
      'Vたことがあります: đã từng làm',
      'Vた後で: sau khi làm',
      'Vたり、Vたりします: lúc thì làm việc này, lúc thì làm việc kia',
      'Vたほうがいいです: nên làm',
    ],
  },
  {
    id: 'potential',
    num: 6,
    title: 'Thể khả năng',
    japaneseName: '可能形（かのうけい）',
    usage: 'Diễn tả khả năng hoặc điều kiện có thể thực hiện hành động.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng え + る.',
    group1Examples: [
      '書く → 書ける',
      '飲む → 飲める',
      '話す → 話せる',
      '買う → 買える',
      '待つ → 待てる',
    ],
    group2Rule: 'Bỏ る + られる.',
    group2Examples: ['食べる → 食べられる', '見る → 見られる'],
    group3Examples: ['する → できる', '来る → 来られる（こられる）'],
    exampleSentence: {
      jp: '日本語を話すことができます。 / 日本語が話せます。',
      vi: 'Tôi có thể nói tiếng Nhật.',
    },
    tip: 'Trong giao tiếp có dạng rút gọn 食べれる, 見れる (ら抜き), nhưng thi JLPT nên dùng dạng chuẩn. Trợ từ を thường chuyển thành が.',
  },
  {
    id: 'volitional',
    num: 7,
    title: 'Thể ý chí',
    japaneseName: '意向形（いこうけい）',
    usage: 'Diễn tả ý định, quyết tâm hoặc lời rủ rê thân mật tùy ngữ cảnh.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng お + う.',
    group1Examples: ['書く → 書こう', '飲む → 飲もう', '話す → 話そう', '買う → 買おう'],
    group2Rule: 'Bỏ る + よう.',
    group2Examples: ['食べる → 食べよう', '見る → 見よう'],
    group3Examples: ['する → しよう', '来る → 来よう（こよう）'],
    exampleSentence: {
      jp: '一緒に勉強しよう。',
      vi: 'Cùng học nhé.',
    },
    structures: [
      'Vようと思います: dự định làm',
      'Vようと思っています: đang có dự định làm',
      'Vよう: hãy cùng làm / để tôi làm (tùy ngữ cảnh)',
    ],
  },
  {
    id: 'imperative',
    num: 8,
    title: 'Thể mệnh lệnh',
    japaneseName: '命令形（めいれいけい）',
    usage: 'Dùng để ra lệnh trực tiếp. Sắc thái rất mạnh, cần chú ý ngữ cảnh.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng え.',
    group1Examples: ['書く → 書け', '飲む → 飲め', '話す → 話せ', '買う → 買え'],
    group2Rule: 'Bỏ る + ろ.',
    group2Examples: ['食べる → 食べろ', '見る → 見ろ'],
    group3Examples: ['する → しろ', '来る → 来い（こい）'],
    exampleSentence: {
      jp: '早く行け。',
      vi: 'Đi nhanh lên!',
    },
    tip: 'Không nên sử dụng tùy tiện với người lớn tuổi, cấp trên hoặc trong giao tiếp lịch sự.',
  },
  {
    id: 'prohibitive',
    num: 9,
    title: 'Thể cấm đoán',
    japaneseName: '禁止形（きんしけい）',
    usage: 'Dùng để cấm hoặc yêu cầu không được làm một hành động.',
    group1Rule: 'Quy tắc chung cho cả 3 nhóm: Thể từ điển + な.',
    group1Examples: ['書く → 書くな', '飲む → 飲むな'],
    group2Rule: 'Thể từ điển + な.',
    group2Examples: ['食べる → 食べるな', '見る → 見るな'],
    group3Examples: ['する → するな', '来る → 来るな'],
    exampleSentence: {
      jp: 'ここで写真を撮るな。',
      vi: 'Không được chụp ảnh ở đây.',
    },
    tip: 'Đây là cách nói rất mạnh. Khi giao tiếp lịch sự, thường dùng Vないでください hoặc Vてはいけません.',
  },
  {
    id: 'conditional',
    num: 10,
    title: 'Thể điều kiện ば',
    japaneseName: '条件形（じょうけんけい）',
    usage: 'Diễn tả điều kiện: nếu... thì...',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng え + ば.',
    group1Examples: ['書く → 書けば', '飲む → 飲めば', '話す → 話せば', '買う → 買えば'],
    group2Rule: 'Bỏ る + れば.',
    group2Examples: ['食べる → 食べれば', '見る → 見れば'],
    group3Examples: ['する → すれば', '来る → 来れば（くれば）'],
    exampleSentence: {
      jp: '時間があれば、勉強します。',
      vi: 'Nếu có thời gian, tôi sẽ học.',
    },
    structures: [
      'Phủ định: 書かない → 書かなければ / 食べない → 食べなければ / しない → しなければ / 来ない → 来なければ（こなければ）',
    ],
  },
  {
    id: 'passive',
    num: 11,
    title: 'Thể bị động',
    japaneseName: '受身形（うけみけい）',
    usage: 'Diễn tả hành động bị/được tác động bởi người hoặc sự vật khác.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng あ + れる.',
    group1Examples: [
      '書く → 書かれる',
      '飲む → 飲まれる',
      '話す → 話される',
      '買う → 買われる',
      '待つ → 待たれる',
    ],
    group2Rule: 'Bỏ る + られる.',
    group2Examples: ['食べる → 食べられる', '見る → 見られる'],
    group3Examples: ['する → される', '来る → 来られる（こられる）'],
    exceptionNote: 'Lưu ý: 買う → 買われる (không phải 買あれる).',
    exampleSentence: {
      jp: '私は先生に褒められました。',
      vi: 'Tôi được giáo viên khen.',
    },
    structures: ['Người bị tác động は Người thực hiện に Hành động bị động'],
    tip: 'Một số động từ bị động có hình thức giống thể khả năng (食べられる, 来られる). Phải dựa vào ngữ cảnh để phân biệt.',
  },
  {
    id: 'causative',
    num: 12,
    title: 'Thể sai khiến',
    japaneseName: '使役形（しえきけい）',
    usage: 'Diễn tả việc bắt, yêu cầu hoặc cho phép người khác thực hiện hành động.',
    group1Rule: 'Chuyển âm cuối hàng う sang hàng あ + せる.',
    group1Examples: [
      '書く → 書かせる',
      '飲む → 飲ませる',
      '話す → 話させる',
      '買う → 買わせる',
      '待つ → 待たせる',
    ],
    group2Rule: 'Bỏ る + させる.',
    group2Examples: ['食べる → 食べさせる', '見る → 見させる'],
    group3Examples: ['する → させる', '来る → 来させる（こさせる）'],
    exceptionNote: 'Lưu ý: 買う → 買わせる.',
    exampleSentence: {
      jp: '先生は学生に本を読ませました。',
      vi: 'Giáo viên bắt/cho phép học sinh đọc sách.',
    },
    tip: 'Tùy ngữ cảnh, 使役 có thể mang nghĩa bắt buộc hoặc cho phép. Kết hợp thêm bị động tạo thành thể sai khiến bị động (〜させられる / 〜される).',
  },
];

export const KAKU_12_SUMMARY = [
  { num: 1, form: 'ます', value: '書きます' },
  { num: 2, form: 'Từ điển', value: '書く' },
  { num: 3, form: 'ない', value: '書かない' },
  { num: 4, form: 'て', value: '書いて' },
  { num: 5, form: 'た', value: '書いた' },
  { num: 6, form: 'Khả năng', value: '書ける' },
  { num: 7, form: 'Ý chí', value: '書こう' },
  { num: 8, form: 'Mệnh lệnh', value: '書け' },
  { num: 9, form: 'Cấm đoán', value: '書くな' },
  { num: 10, form: 'Điều kiện ば', value: '書けば' },
  { num: 11, form: 'Bị động', value: '書かれる' },
  { num: 12, form: 'Sai khiến', value: '書かせる' },
];

export const MUST_KNOW_EXCEPTIONS = [
  { verb: '行く', rule: '行って・行った' },
  { verb: '買う', rule: '買わない・買われる・買わせる' },
  { verb: 'ある', rule: 'ない' },
  { verb: 'する', rule: 'しない・して・した・できる' },
  { verb: '来る', rule: '来ない（こない）・来て（きて）・来られる（こられる）' },
  { verb: '帰る', rule: '帰らない・帰って・帰った' },
  { verb: '入る', rule: '入らない・入って・入った' },
  { verb: '走る', rule: '走らない・走って・走った' },
  { verb: '切る', rule: '切らない・切って・切った' },
  { verb: '知る', rule: '知らない・知って・知った' },
];

export const GROUP1_IRU_ERU_EXCEPTIONS = [
  '帰る（かえる）',
  '入る（はいる）',
  '走る（はしる）',
  '切る（きる）',
  '知る（しる）',
];

export const CONFUSING_FORMS_GUIDE = [
  {
    title: '1. Khả năng và Bị động',
    headers: ['Khả năng', 'Bị động'],
    rows: [
      ['食べられる', '食べられる'],
      ['見られる', '見られる'],
      ['来られる', '来られる'],
    ],
    note: 'Hình thức có thể giống nhau. Phải nhìn chủ thể, trợ từ và ý nghĩa câu để phân biệt.',
  },
  {
    title: '2. Thể て và Thể た',
    headers: ['Thể て', 'Thể た'],
    rows: [
      ['飲んで', '飲んだ'],
      ['書いて', '書いた'],
      ['食べて', '食べた'],
    ],
    note: 'Chỉ cần nhớ quy tắc chuyển đuôi: て → た và で → だ.',
  },
  {
    title: '3. Thể ない và Thể sai khiến',
    headers: ['Thể ない', 'Thể sai khiến'],
    rows: [
      ['書かない', '書かせる'],
      ['飲まない', '飲ませる'],
      ['話さない', '話させる'],
    ],
    note: 'Cả hai đều có thể xuất hiện âm あ, nhưng phần đuôi (ない vs せる) hoàn toàn khác nhau.',
  },
  {
    title: '4. Thể ý chí và Thể mệnh lệnh',
    headers: ['Ý chí', 'Mệnh lệnh'],
    rows: [
      ['書こう', '書け'],
      ['飲もう', '飲め'],
      ['食べよう', '食べろ'],
      ['しよう', 'しろ'],
    ],
    note: 'Ý chí thể hiện ý định/rủ rê; mệnh lệnh thể hiện yêu cầu trực tiếp.',
  },
];

export const DRILL_CHAIN_EXAMPLES = [
  '書く → 書きます → 書かない → 書いて → 書いた → 書ける → 書こう → 書け → 書くな → 書けば → 書かれる → 書かせる',
];

export const DRILL_PRACTICE_VERBS = ['飲む', '話す', '買う', '食べる', '見る', 'する', '来る'];
