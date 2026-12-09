export interface VietnameseLetter {
  letter: string;
  speakCue: string;
  exampleWord: string;
  emoji: string;
  cardBg: string;
  group: 'basic' | 'plus';
}

export interface VietnameseTone {
  id: 'sac' | 'huyen' | 'hoi' | 'nga' | 'nang';
  symbol: string;
  name: string;
  speakName: string;
}

export interface VietnameseSpellingWord {
  id: string;
  word: string;
  parts: [string, string]; // [âm đầu, vần]
  tone?: VietnameseTone['id'];
  spellingAudio: string;
  meaning: string;
  emoji: string;
  level: 1 | 2 | 3;
}

export const VIETNAMESE_TONES: VietnameseTone[] = [
  { id: 'sac', symbol: '´', name: 'Sắc', speakName: 'Dấu sắc' },
  { id: 'huyen', symbol: '`', name: 'Huyền', speakName: 'Dấu huyền' },
  { id: 'hoi', symbol: '?', name: 'Hỏi', speakName: 'Dấu hỏi' },
  { id: 'nga', symbol: '~', name: 'Ngã', speakName: 'Dấu ngã' },
  { id: 'nang', symbol: '.', name: 'Nặng', speakName: 'Dấu nặng' },
];

export const PHONICS_SPEAK_MAP: Record<string, string> = {
  // Âm đầu
  B: 'bờ',
  C: 'cờ',
  CH: 'chờ',
  D: 'dờ',
  Đ: 'đờ',
  G: 'gờ',
  GH: 'gờ',
  H: 'hờ',
  K: 'ca',
  KH: 'khờ',
  L: 'lờ',
  M: 'mờ',
  N: 'nờ',
  NG: 'ngờ',
  NH: 'nhờ',
  P: 'pờ',
  PH: 'phờ',
  Q: 'cu',
  R: 'rờ',
  S: 'sờ',
  T: 'tờ',
  TH: 'thờ',
  TR: 'trờ',
  V: 'vờ',
  X: 'xờ',
  // Nguyên âm & Vần
  A: 'a',
  Ă: 'á',
  Â: 'ớ',
  E: 'e',
  Ê: 'ê',
  I: 'i',
  O: 'o',
  Ô: 'ô',
  Ơ: 'ơ',
  U: 'u',
  Ư: 'ư',
  Y: 'i dài',
  ÔNG: 'ông',
  EO: 'eo',
  OA: 'oa',
  AO: 'ao',
  AY: 'ay',
  EM: 'em',
  ÂY: 'ây',
  UA: 'ua',
  ƯA: 'ưa',
  ÂU: 'âu',
  ƯƠM: 'ươm',
  IT: 'ít',
  IM: 'im',
  OI: 'oi',
  ONG: 'ong',
  ANH: 'anh',
  ĂNG: 'ăng',
  ACH: 'ách',
};

export const VIETNAMESE_LETTERS: VietnameseLetter[] = [
  { letter: 'A', speakCue: 'Chữ A. Quả táo đỏ', exampleWord: 'Quả táo', emoji: '🍎', cardBg: 'bg-rose-100', group: 'basic' },
  { letter: 'Ă', speakCue: 'Chữ Ă. Mặt trăng tròn', exampleWord: 'Mặt trăng', emoji: '🌙', cardBg: 'bg-amber-100', group: 'plus' },
  { letter: 'Â', speakCue: 'Chữ Â. Con gấu bông', exampleWord: 'Gấu bông', emoji: '🧸', cardBg: 'bg-orange-100', group: 'plus' },
  { letter: 'B', speakCue: 'Chữ Bờ. Bé Bông xinh', exampleWord: 'Bé Bông', emoji: '👧', cardBg: 'bg-pink-100', group: 'basic' },
  { letter: 'C', speakCue: 'Chữ Cờ. Con cá vàng', exampleWord: 'Con cá', emoji: '🐠', cardBg: 'bg-sky-100', group: 'basic' },
  { letter: 'D', speakCue: 'Chữ Dờ. Quả dâu tây', exampleWord: 'Dâu tây', emoji: '🍓', cardBg: 'bg-rose-100', group: 'basic' },
  { letter: 'Đ', speakCue: 'Chữ Đờ. Chiếc đèn lồng', exampleWord: 'Đèn lồng', emoji: '🏮', cardBg: 'bg-red-100', group: 'plus' },
  { letter: 'E', speakCue: 'Chữ E. Em bé cười', exampleWord: 'Em bé', emoji: '👶', cardBg: 'bg-pink-100', group: 'basic' },
  { letter: 'Ê', speakCue: 'Chữ Ê. Con ếch xanh', exampleWord: 'Con ếch', emoji: '🐸', cardBg: 'bg-emerald-100', group: 'plus' },
  { letter: 'G', speakCue: 'Chữ Gờ. Chú gà con', exampleWord: 'Gà con', emoji: '🐤', cardBg: 'bg-yellow-100', group: 'basic' },
  { letter: 'H', speakCue: 'Chữ Hờ. Bông hoa hồng', exampleWord: 'Hoa hồng', emoji: '🌸', cardBg: 'bg-pink-100', group: 'basic' },
  { letter: 'I', speakCue: 'Chữ I. Trái tim hồng', exampleWord: 'Trái tim', emoji: '💖', cardBg: 'bg-fuchsia-100', group: 'basic' },
  { letter: 'K', speakCue: 'Chữ Ca. Cây kem ngọt', exampleWord: 'Cây kem', emoji: '🍦', cardBg: 'bg-purple-100', group: 'basic' },
  { letter: 'L', speakCue: 'Chữ Lờ. Chiếc lá xanh', exampleWord: 'Chiếc lá', emoji: '🍃', cardBg: 'bg-green-100', group: 'basic' },
  { letter: 'M', speakCue: 'Chữ Mờ. Chú mèo con', exampleWord: 'Mèo con', emoji: '🐱', cardBg: 'bg-sky-100', group: 'basic' },
  { letter: 'N', speakCue: 'Chữ Nờ. Chiếc nơ xinh', exampleWord: 'Cái nơ', emoji: '🎀', cardBg: 'bg-rose-100', group: 'basic' },
  { letter: 'O', speakCue: 'Chữ O. Chú ong vàng', exampleWord: 'Ong vàng', emoji: '🐝', cardBg: 'bg-amber-100', group: 'basic' },
  { letter: 'Ô', speakCue: 'Chữ Ô. Chiếc ô che mưa', exampleWord: 'Cái ô', emoji: '☂️', cardBg: 'bg-violet-100', group: 'plus' },
  { letter: 'Ơ', speakCue: 'Chữ Ơ. Quả bơ xanh', exampleWord: 'Quả bơ', emoji: '🥑', cardBg: 'bg-lime-100', group: 'plus' },
  { letter: 'P', speakCue: 'Chữ Pờ. Đèn pin sáng', exampleWord: 'Đèn pin', emoji: '🔦', cardBg: 'bg-yellow-100', group: 'plus' },
  { letter: 'Q', speakCue: 'Chữ Cu. Hộp quà xinh', exampleWord: 'Hộp quà', emoji: '🎁', cardBg: 'bg-pink-100', group: 'plus' },
  { letter: 'R', speakCue: 'Chữ Rờ. Chú rùa nhỏ', exampleWord: 'Con rùa', emoji: '🐢', cardBg: 'bg-teal-100', group: 'basic' },
  { letter: 'S', speakCue: 'Chữ Sờ. Ngôi sao lấp lánh', exampleWord: 'Ngôi sao', emoji: '⭐', cardBg: 'bg-amber-100', group: 'basic' },
  { letter: 'T', speakCue: 'Chữ Tờ. Bạn thỏ trắng', exampleWord: 'Con thỏ', emoji: '🐰', cardBg: 'bg-purple-100', group: 'basic' },
  { letter: 'U', speakCue: 'Chữ U. Đám mây xù', exampleWord: 'Đám mây', emoji: '☁️', cardBg: 'bg-sky-100', group: 'basic' },
  { letter: 'Ư', speakCue: 'Chữ Ư. Bức thư tay', exampleWord: 'Lá thư', emoji: '💌', cardBg: 'bg-rose-100', group: 'plus' },
  { letter: 'V', speakCue: 'Chữ Vờ. Chiếc váy công chúa', exampleWord: 'Chiếc váy', emoji: '👗', cardBg: 'bg-fuchsia-100', group: 'basic' },
  { letter: 'X', speakCue: 'Chữ Xờ. Xe đạp hồng', exampleWord: 'Xe đạp', emoji: '🚲', cardBg: 'bg-cyan-100', group: 'plus' },
  { letter: 'Y', speakCue: 'Chữ Y. Cô y tá hiền', exampleWord: 'Yêu thương', emoji: '🦄', cardBg: 'bg-purple-100', group: 'plus' },
];

export const VIETNAMESE_SPELLING_WORDS: VietnameseSpellingWord[] = [
  // ================= CẤP 1: 25 TỪ KHÔNG DẤU =================
  { id: 'vn-1', word: 'BA', parts: ['B', 'A'], spellingAudio: 'Bờ, a, ba! Ba yêu Bé Bông!', meaning: 'Ba của bé', emoji: '👨', level: 1 },
  { id: 'vn-2', word: 'CA', parts: ['C', 'A'], spellingAudio: 'Cờ, a, ca! Cái ca uống nước!', meaning: 'Cái ca', emoji: '🥤', level: 1 },
  { id: 'vn-3', word: 'ME', parts: ['M', 'E'], spellingAudio: 'Mờ, e, me! Quả me chua ngọt!', meaning: 'Quả me', emoji: '🫛', level: 1 },
  { id: 'vn-4', word: 'BƠ', parts: ['B', 'Ơ'], spellingAudio: 'Bờ, ơ, bơ! Quả bơ xanh!', meaning: 'Quả bơ', emoji: '🥑', level: 1 },
  { id: 'vn-5', word: 'NƠ', parts: ['N', 'Ơ'], spellingAudio: 'Nờ, ơ, nơ! Chiếc nơ hồng xinh!', meaning: 'Chiếc nơ', emoji: '🎀', level: 1 },
  { id: 'vn-6', word: 'CÔ', parts: ['C', 'Ô'], spellingAudio: 'Cờ, ô, cô! Cô giáo hiền!', meaning: 'Cô giáo', emoji: '👩‍🏫', level: 1 },
  { id: 'vn-7', word: 'XE', parts: ['X', 'E'], spellingAudio: 'Xờ, e, xe! Xe chạy bon bon!', meaning: 'Chiếc xe', emoji: '🚗', level: 1 },
  { id: 'vn-8', word: 'BÊ', parts: ['B', 'Ê'], spellingAudio: 'Bờ, ê, bê! Chú bê con!', meaning: 'Chú bê con', emoji: '🐮', level: 1 },
  { id: 'vn-9', word: 'LÊ', parts: ['L', 'Ê'], spellingAudio: 'Lờ, ê, lê! Quả lê ngọt!', meaning: 'Quả lê', emoji: '🍐', level: 1 },
  { id: 'vn-10', word: 'NA', parts: ['N', 'A'], spellingAudio: 'Nờ, a, na! Quả na thơm!', meaning: 'Quả na', emoji: '🍈', level: 1 },
  { id: 'vn-11', word: 'GA', parts: ['G', 'A'], spellingAudio: 'Gờ, a, ga! Nhà ga xe lửa!', meaning: 'Nhà ga', emoji: '🚂', level: 1 },
  { id: 'vn-12', word: 'BI', parts: ['B', 'I'], spellingAudio: 'Bờ, i, bi! Viên bi tròn!', meaning: 'Viên bi', emoji: '🔮', level: 1 },
  { id: 'vn-13', word: 'DÊ', parts: ['D', 'Ê'], spellingAudio: 'Dờ, ê, dê! Chú dê con!', meaning: 'Con dê', emoji: '🐐', level: 1 },
  { id: 'vn-14', word: 'XÔ', parts: ['X', 'Ô'], spellingAudio: 'Xờ, ô, xô! Cái xô nước!', meaning: 'Cái xô', emoji: '🪣', level: 1 },
  { id: 'vn-15', word: 'TÔ', parts: ['T', 'Ô'], spellingAudio: 'Tờ, ô, tô! Tô màu đẹp!', meaning: 'Cái tô / Tô màu', emoji: '🥣', level: 1 },
  { id: 'vn-16', word: 'MƠ', parts: ['M', 'Ơ'], spellingAudio: 'Mờ, ơ, mơ! Quả mơ vàng!', meaning: 'Quả mơ', emoji: '🍑', level: 1 },
  { id: 'vn-17', word: 'ĐU', parts: ['Đ', 'U'], spellingAudio: 'Đờ, u, đu! Chơi xích đu!', meaning: 'Xích đu', emoji: '🛝', level: 1 },
  { id: 'vn-18', word: 'SU', parts: ['S', 'U'], spellingAudio: 'Sờ, u, su! Bánh su kem!', meaning: 'Bánh su kem', emoji: '🥐', level: 1 },
  { id: 'vn-19', word: 'THU', parts: ['TH', 'U'], spellingAudio: 'Thờ, u, thu! Mùa thu dịu mát!', meaning: 'Mùa thu', emoji: '🍂', level: 1 },
  { id: 'vn-20', word: 'THƠ', parts: ['TH', 'Ơ'], spellingAudio: 'Thờ, ơ, thơ! Bé đọc thơ hay!', meaning: 'Bài thơ', emoji: '📜', level: 1 },
  { id: 'vn-21', word: 'NGÔ', parts: ['NG', 'Ô'], spellingAudio: 'Ngờ, ô, ngô! Bắp ngô vàng!', meaning: 'Bắp ngô', emoji: '🌽', level: 1 },
  { id: 'vn-22', word: 'NHO', parts: ['NH', 'O'], spellingAudio: 'Nhờ, o, nho! Chùm nho tím!', meaning: 'Quả nho', emoji: '🍇', level: 1 },
  { id: 'vn-23', word: 'TRE', parts: ['TR', 'E'], spellingAudio: 'Trờ, e, tre! Cây tre xanh!', meaning: 'Cây tre', emoji: '🎋', level: 1 },
  { id: 'vn-24', word: 'CHE', parts: ['CH', 'E'], spellingAudio: 'Chờ, e, che! Ô che nắng mưa!', meaning: 'Che nắng', emoji: '☂️', level: 1 },
  { id: 'vn-25', word: 'GHE', parts: ['GH', 'E'], spellingAudio: 'Gờ, e, ghe! Chiếc ghe bơi trên sông!', meaning: 'Chiếc ghe', emoji: '🛶', level: 1 },

  // ================= CẤP 2: 25 TỪ CÓ DẤU THANH =================
  { id: 'vn-26', word: 'BÉ', parts: ['B', 'E'], tone: 'sac', spellingAudio: 'Bờ, e, be, sắc, bé! Em bé cười!', meaning: 'Em bé', emoji: '👶', level: 2 },
  { id: 'vn-27', word: 'CÁ', parts: ['C', 'A'], tone: 'sac', spellingAudio: 'Cờ, a, ca, sắc, cá! Con cá vàng!', meaning: 'Con cá', emoji: '🐠', level: 2 },
  { id: 'vn-28', word: 'MẸ', parts: ['M', 'E'], tone: 'nang', spellingAudio: 'Mờ, e, me, nặng, mẹ! Mẹ yêu Bé Bông!', meaning: 'Mẹ hiền', emoji: '👩', level: 2 },
  { id: 'vn-29', word: 'BÒ', parts: ['B', 'O'], tone: 'huyen', spellingAudio: 'Bờ, o, bo, huyền, bò! Con bò sữa!', meaning: 'Bò sữa', emoji: '🐄', level: 2 },
  { id: 'vn-30', word: 'GÀ', parts: ['G', 'A'], tone: 'huyen', spellingAudio: 'Gờ, a, ga, huyền, gà! Chú gà con!', meaning: 'Gà con', emoji: '🐥', level: 2 },
  { id: 'vn-31', word: 'LÁ', parts: ['L', 'A'], tone: 'sac', spellingAudio: 'Lờ, a, la, sắc, lá! Chiếc lá xanh!', meaning: 'Chiếc lá', emoji: '🍃', level: 2 },
  { id: 'vn-32', word: 'CỎ', parts: ['C', 'O'], tone: 'hoi', spellingAudio: 'Cờ, o, co, hỏi, cỏ! Bãi cỏ xanh!', meaning: 'Cỏ xanh', emoji: '🌿', level: 2 },
  { id: 'vn-33', word: 'BỐ', parts: ['B', 'Ô'], tone: 'sac', spellingAudio: 'Bờ, ô, bô, sắc, bố! Bố yêu Bông!', meaning: 'Bố của bé', emoji: '👨‍👧', level: 2 },
  { id: 'vn-34', word: 'VỞ', parts: ['V', 'Ơ'], tone: 'hoi', spellingAudio: 'Vờ, ơ, vơ, hỏi, vở! Quyển vở đẹp!', meaning: 'Quyển vở', emoji: '📓', level: 2 },
  { id: 'vn-35', word: 'MŨ', parts: ['M', 'U'], tone: 'nga', spellingAudio: 'Mờ, u, mu, ngã, mũ! Chiếc mũ xinh!', meaning: 'Chiếc mũ', emoji: '👒', level: 2 },
  { id: 'vn-36', word: 'BÀ', parts: ['B', 'A'], tone: 'huyen', spellingAudio: 'Bờ, a, ba, huyền, bà! Bà nội hiền!', meaning: 'Bà của bé', emoji: '👵', level: 2 },
  { id: 'vn-37', word: 'CỜ', parts: ['C', 'Ơ'], tone: 'huyen', spellingAudio: 'Cờ, ơ, cơ, huyền, cờ! Lá cờ đỏ!', meaning: 'Lá cờ', emoji: '🚩', level: 2 },
  { id: 'vn-38', word: 'HỒ', parts: ['H', 'Ô'], tone: 'huyen', spellingAudio: 'Hờ, ô, hô, huyền, hồ! Hồ nước trong!', meaning: 'Hồ nước', emoji: '🏞️', level: 2 },
  { id: 'vn-39', word: 'CHÚ', parts: ['CH', 'U'], tone: 'sac', spellingAudio: 'Chờ, u, chu, sắc, chú! Chú gấu nhỏ!', meaning: 'Chú của bé', emoji: '🧑', level: 2 },
  { id: 'vn-40', word: 'CHÓ', parts: ['CH', 'O'], tone: 'sac', spellingAudio: 'Chờ, o, cho, sắc, chó! Chú chó sủa gâu gâu!', meaning: 'Chú chó', emoji: '🐶', level: 2 },
  { id: 'vn-41', word: 'THỎ', parts: ['TH', 'O'], tone: 'hoi', spellingAudio: 'Thờ, o, tho, hỏi, thỏ! Bạn Thỏ Bông!', meaning: 'Bạn Thỏ Bông', emoji: '🐰', level: 2 },
  { id: 'vn-42', word: 'NHÀ', parts: ['NH', 'A'], tone: 'huyen', spellingAudio: 'Nhờ, a, nha, huyền, nhà! Ngôi nhà ấm áp!', meaning: 'Ngôi nhà', emoji: '🏠', level: 2 },
  { id: 'vn-43', word: 'CÀ', parts: ['C', 'A'], tone: 'huyen', spellingAudio: 'Cờ, a, ca, huyền, cà! Quả cà chua!', meaning: 'Cà chua', emoji: '🍅', level: 2 },
  { id: 'vn-44', word: 'ĐỎ', parts: ['Đ', 'O'], tone: 'hoi', spellingAudio: 'Đờ, o, đo, hỏi, đỏ! Màu đỏ rực rỡ!', meaning: 'Màu đỏ', emoji: '❤️', level: 2 },
  { id: 'vn-45', word: 'VẼ', parts: ['V', 'E'], tone: 'nga', spellingAudio: 'Vờ, e, ve, ngã, vẽ! Bé tập vẽ tranh!', meaning: 'Vẽ tranh', emoji: '🎨', level: 2 },
  { id: 'vn-46', word: 'HỔ', parts: ['H', 'Ô'], tone: 'hoi', spellingAudio: 'Hờ, ô, hô, hỏi, hổ! Chú hổ con!', meaning: 'Con hổ', emoji: '🐯', level: 2 },
  { id: 'vn-47', word: 'CÚ', parts: ['C', 'U'], tone: 'sac', spellingAudio: 'Cờ, u, cu, sắc, cú! Chú chim cú mèo!', meaning: 'Chim cú', emoji: '🦉', level: 2 },
  { id: 'vn-48', word: 'CHỊ', parts: ['CH', 'I'], tone: 'nang', spellingAudio: 'Chờ, i, chi, nặng, chị! Chị gái yêu!', meaning: 'Chị gái', emoji: '👧', level: 2 },
  { id: 'vn-49', word: 'GHẾ', parts: ['GH', 'Ê'], tone: 'sac', spellingAudio: 'Gờ, ê, ghê, sắc, ghế! Chiếc ghế nhỏ!', meaning: 'Cái ghế', emoji: '🪑', level: 2 },
  { id: 'vn-50', word: 'KHỈ', parts: ['KH', 'I'], tone: 'hoi', spellingAudio: 'Khờ, i, khi, hỏi, khỉ! Chú khỉ tinh nghịch!', meaning: 'Con khỉ', emoji: '🐵', level: 2 },

  // ================= CẤP 3: 28 TỪ GHÉP VẦN PHONG PHÚ =================
  { id: 'vn-51', word: 'BÔNG', parts: ['B', 'ÔNG'], spellingAudio: 'Bờ, ông, bông! Bé Bông ngoan!', meaning: 'Bé Bông', emoji: '👧', level: 3 },
  { id: 'vn-52', word: 'MÈO', parts: ['M', 'EO'], tone: 'huyen', spellingAudio: 'Mờ, eo, meo, huyền, mèo! Chú mèo con!', meaning: 'Mèo con', emoji: '🐱', level: 3 },
  { id: 'vn-53', word: 'HOA', parts: ['H', 'OA'], spellingAudio: 'Hờ, oa, hoa! Bông hoa hồng!', meaning: 'Bông hoa', emoji: '🌸', level: 3 },
  { id: 'vn-54', word: 'TÁO', parts: ['T', 'AO'], tone: 'sac', spellingAudio: 'Tờ, ao, tao, sắc, táo! Quả táo đỏ!', meaning: 'Quả táo', emoji: '🍎', level: 3 },
  { id: 'vn-55', word: 'VÁY', parts: ['V', 'AY'], tone: 'sac', spellingAudio: 'Vờ, ay, vay, sắc, váy! Chiếc váy hồng!', meaning: 'Chiếc váy', emoji: '👗', level: 3 },
  { id: 'vn-56', word: 'SAO', parts: ['S', 'AO'], spellingAudio: 'Sờ, ao, sao! Ngôi sao vàng!', meaning: 'Ngôi sao', emoji: '⭐', level: 3 },
  { id: 'vn-57', word: 'KEM', parts: ['K', 'EM'], spellingAudio: 'Ca, em, kem! Cây kem mát lạnh!', meaning: 'Cây kem', emoji: '🍦', level: 3 },
  { id: 'vn-58', word: 'MÂY', parts: ['M', 'ÂY'], spellingAudio: 'Mờ, ây, mây! Đám mây trắng!', meaning: 'Đám mây', emoji: '☁️', level: 3 },
  { id: 'vn-59', word: 'CUA', parts: ['C', 'UA'], spellingAudio: 'Cờ, ua, cua! Chú cua biển!', meaning: 'Con cua', emoji: '🦀', level: 3 },
  { id: 'vn-60', word: 'RÙA', parts: ['R', 'UA'], tone: 'huyen', spellingAudio: 'Rờ, ua, rua, huyền, rùa! Chú rùa nhỏ!', meaning: 'Con rùa', emoji: '🐢', level: 3 },
  { id: 'vn-61', word: 'SỮA', parts: ['S', 'ƯA'], tone: 'nga', spellingAudio: 'Sờ, ưa, sưa, ngã, sữa! Ly sữa thơm!', meaning: 'Ly sữa', emoji: '🥛', level: 3 },
  { id: 'vn-62', word: 'DỪA', parts: ['D', 'ƯA'], tone: 'huyen', spellingAudio: 'Dờ, ưa, dưa, huyền, dừa! Quả dừa tươi!', meaning: 'Quả dừa', emoji: '🥥', level: 3 },
  { id: 'vn-63', word: 'DÂU', parts: ['D', 'ÂU'], spellingAudio: 'Dờ, âu, dâu! Quả dâu tây đỏ!', meaning: 'Dâu tây', emoji: '🍓', level: 3 },
  { id: 'vn-64', word: 'GẤU', parts: ['G', 'ÂU'], tone: 'sac', spellingAudio: 'Gờ, âu, gâu, sắc, gấu! Chú gấu bông!', meaning: 'Gấu bông', emoji: '🧸', level: 3 },
  { id: 'vn-65', word: 'BƯỚM', parts: ['B', 'ƯƠM'], tone: 'sac', spellingAudio: 'Bờ, ươm, bươm, sắc, bướm! Bươm bướm xinh!', meaning: 'Con bướm', emoji: '🦋', level: 3 },
  { id: 'vn-66', word: 'CÁO', parts: ['C', 'AO'], tone: 'sac', spellingAudio: 'Cờ, ao, cao, sắc, cáo! Bạn cáo nhỏ!', meaning: 'Con cáo', emoji: '🦊', level: 3 },
  { id: 'vn-67', word: 'VỊT', parts: ['V', 'IT'], tone: 'nang', spellingAudio: 'Vờ, ít, vit, nặng, vịt! Chú vịt vàng!', meaning: 'Con vịt', emoji: '🐥', level: 3 },
  { id: 'vn-68', word: 'CHIM', parts: ['CH', 'IM'], spellingAudio: 'Chờ, im, chim! Chú chim hót líu lo!', meaning: 'Con chim', emoji: '🐦', level: 3 },
  { id: 'vn-69', word: 'VOI', parts: ['V', 'OI'], spellingAudio: 'Vờ, oi, voi! Chú voi con!', meaning: 'Con voi', emoji: '🐘', level: 3 },
  { id: 'vn-70', word: 'ONG', parts: ['O', 'NG'], spellingAudio: 'O, ngờ, ong! Chú ong chăm chỉ!', meaning: 'Con ong', emoji: '🐝', level: 3 },
  { id: 'vn-71', word: 'BÓNG', parts: ['B', 'ONG'], tone: 'sac', spellingAudio: 'Bờ, ong, bong, sắc, bóng! Quả bóng bay!', meaning: 'Quả bóng', emoji: '🎈', level: 3 },
  { id: 'vn-72', word: 'BÁNH', parts: ['B', 'ANH'], tone: 'sac', spellingAudio: 'Bờ, anh, banh, sắc, bánh! Chiếc bánh ngọt!', meaning: 'Cái bánh', emoji: '🧁', level: 3 },
  { id: 'vn-73', word: 'KẸO', parts: ['K', 'EO'], tone: 'nang', spellingAudio: 'Ca, eo, keo, nặng, kẹo! Viên kẹo ngọt!', meaning: 'Cái kẹo', emoji: '🍬', level: 3 },
  { id: 'vn-74', word: 'MƯA', parts: ['M', 'ƯA'], spellingAudio: 'Mờ, ưa, mưa! Hạt mưa rơi tí tách!', meaning: 'Cơn mưa', emoji: '🌧️', level: 3 },
  { id: 'vn-75', word: 'NẮNG', parts: ['N', 'ĂNG'], tone: 'sac', spellingAudio: 'Nờ, ăng, năng, sắc, nắng! Ánh nắng vàng!', meaning: 'Ánh nắng', emoji: '🌞', level: 3 },
  { id: 'vn-76', word: 'TRĂNG', parts: ['TR', 'ĂNG'], spellingAudio: 'Trờ, ăng, trăng! Vầng trăng tròn!', meaning: 'Mặt trăng', emoji: '🌙', level: 3 },
  { id: 'vn-77', word: 'CÂY', parts: ['C', 'ÂY'], spellingAudio: 'Cờ, ây, cây! Cây xanh mát!', meaning: 'Cây xanh', emoji: '🌳', level: 3 },
  { id: 'vn-78', word: 'SÁCH', parts: ['S', 'ACH'], tone: 'sac', spellingAudio: 'Sờ, ách, sach, sắc, sách! Quyển sách hay!', meaning: 'Quyển sách', emoji: '📖', level: 3 },
];
