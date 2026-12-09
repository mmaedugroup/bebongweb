export type EnglishTheme = 'princess' | 'animals' | 'food' | 'chat';

export interface EnglishSpeakItem {
  id: string;
  text: string;
  viMeaning: string;
  emoji: string;
  level: 1 | 2;
  theme: EnglishTheme;
  cardGradient: string;
  phoneticAliases?: Record<string, string[]>;
}

export const ENGLISH_SPEAK_ITEMS: EnglishSpeakItem[] = [
  // ================= CẤP 1: 48 TỪ NGẮN =================
  // Công chúa & Đồ chơi (10)
  { id: 'en-w1', text: 'Princess', viMeaning: 'Công chúa', emoji: '👑', level: 1, theme: 'princess', cardGradient: 'from-pink-100 to-purple-100', phoneticAliases: { princess: ['princes', 'prince'] } },
  { id: 'en-w2', text: 'Crown', viMeaning: 'Vương miện', emoji: '👸', level: 1, theme: 'princess', cardGradient: 'from-amber-100 to-pink-100', phoneticAliases: { crown: ['clown', 'ground'] } },
  { id: 'en-w3', text: 'Castle', viMeaning: 'Lâu đài', emoji: '🏰', level: 1, theme: 'princess', cardGradient: 'from-purple-100 to-indigo-100', phoneticAliases: { castle: ['cassel', 'cattle'] } },
  { id: 'en-w4', text: 'Mermaid', viMeaning: 'Nàng tiên cá', emoji: '🧜‍♀️', level: 1, theme: 'princess', cardGradient: 'from-teal-100 to-sky-100', phoneticAliases: { mermaid: ['made', 'mermaids'] } },
  { id: 'en-w5', text: 'Unicorn', viMeaning: 'Bạn kỳ lân', emoji: '🦄', level: 1, theme: 'princess', cardGradient: 'from-violet-100 to-fuchsia-100', phoneticAliases: { unicorn: ['uniform', 'corn'] } },
  { id: 'en-w6', text: 'Magic', viMeaning: 'Phép thuật', emoji: '🪄', level: 1, theme: 'princess', cardGradient: 'from-fuchsia-100 to-purple-100' },
  { id: 'en-w7', text: 'Fairy', viMeaning: 'Nàng tiên nhỏ', emoji: '🧚‍♀️', level: 1, theme: 'princess', cardGradient: 'from-sky-100 to-pink-100', phoneticAliases: { fairy: ['ferry', 'very'] } },
  { id: 'en-w8', text: 'Dress', viMeaning: 'Chiếc váy', emoji: '👗', level: 1, theme: 'princess', cardGradient: 'from-rose-100 to-pink-100' },
  { id: 'en-w9', text: 'Ribbon', viMeaning: 'Chiếc nơ xinh', emoji: '🎀', level: 1, theme: 'princess', cardGradient: 'from-pink-100 to-rose-100' },
  { id: 'en-w10', text: 'Doll', viMeaning: 'Em búp bê', emoji: '🪆', level: 1, theme: 'princess', cardGradient: 'from-amber-100 to-rose-100', phoneticAliases: { doll: ['door', 'tall'] } },

  // Con vật dễ thương (12)
  { id: 'en-w11', text: 'Bunny', viMeaning: 'Bạn thỏ con', emoji: '🐰', level: 1, theme: 'animals', cardGradient: 'from-pink-100 to-purple-100', phoneticAliases: { bunny: ['bonnie', 'banny', 'money'] } },
  { id: 'en-w12', text: 'Cat', viMeaning: 'Chú mèo', emoji: '🐱', level: 1, theme: 'animals', cardGradient: 'from-sky-100 to-cyan-100', phoneticAliases: { cat: ['kat', 'cap', 'cut'] } },
  { id: 'en-w13', text: 'Dog', viMeaning: 'Chú cún', emoji: '🐶', level: 1, theme: 'animals', cardGradient: 'from-amber-100 to-orange-100', phoneticAliases: { dog: ['dock', 'dark'] } },
  { id: 'en-w14', text: 'Butterfly', viMeaning: 'Bạn bươm bướm', emoji: '🦋', level: 1, theme: 'animals', cardGradient: 'from-fuchsia-100 to-sky-100', phoneticAliases: { butterfly: ['butter', 'fly'] } },
  { id: 'en-w15', text: 'Fish', viMeaning: 'Bạn cá nhỏ', emoji: '🐠', level: 1, theme: 'animals', cardGradient: 'from-cyan-100 to-sky-100' },
  { id: 'en-w16', text: 'Duck', viMeaning: 'Chú vịt vàng', emoji: '🐥', level: 1, theme: 'animals', cardGradient: 'from-yellow-100 to-amber-100', phoneticAliases: { duck: ['dark', 'luck'] } },
  { id: 'en-w17', text: 'Bear', viMeaning: 'Chú gấu bông', emoji: '🧸', level: 1, theme: 'animals', cardGradient: 'from-orange-100 to-amber-100', phoneticAliases: { bear: ['pear', 'pair'] } },
  { id: 'en-w18', text: 'Panda', viMeaning: 'Gấu trúc', emoji: '🐼', level: 1, theme: 'animals', cardGradient: 'from-slate-100 to-emerald-100' },
  { id: 'en-w19', text: 'Dolphin', viMeaning: 'Cá heo', emoji: '🐬', level: 1, theme: 'animals', cardGradient: 'from-sky-100 to-blue-100' },
  { id: 'en-w20', text: 'Puppy', viMeaning: 'Cún con', emoji: '🐕', level: 1, theme: 'animals', cardGradient: 'from-amber-100 to-pink-100', phoneticAliases: { puppy: ['happy', 'poppy'] } },
  { id: 'en-w21', text: 'Kitten', viMeaning: 'Mèo con', emoji: '🐈', level: 1, theme: 'animals', cardGradient: 'from-pink-100 to-sky-100' },
  { id: 'en-w22', text: 'Bird', viMeaning: 'Chú chim nhỏ', emoji: '🐦', level: 1, theme: 'animals', cardGradient: 'from-emerald-100 to-sky-100', phoneticAliases: { bird: ['birth', 'bert'] } },

  // Trái cây, Món ngon & Màu sắc (22)
  { id: 'en-w23', text: 'Apple', viMeaning: 'Quả táo', emoji: '🍎', level: 1, theme: 'food', cardGradient: 'from-rose-100 to-pink-100', phoneticAliases: { apple: ['able', 'april'] } },
  { id: 'en-w24', text: 'Banana', viMeaning: 'Quả chuối', emoji: '🍌', level: 1, theme: 'food', cardGradient: 'from-yellow-100 to-amber-100' },
  { id: 'en-w25', text: 'Strawberry', viMeaning: 'Quả dâu tây', emoji: '🍓', level: 1, theme: 'food', cardGradient: 'from-rose-100 to-red-100' },
  { id: 'en-w26', text: 'Cake', viMeaning: 'Bánh kem', emoji: '🎂', level: 1, theme: 'food', cardGradient: 'from-pink-100 to-amber-100', phoneticAliases: { cake: ['take', 'make', 'kick'] } },
  { id: 'en-w27', text: 'Ice cream', viMeaning: 'Cây kem ngọt', emoji: '🍦', level: 1, theme: 'food', cardGradient: 'from-pink-100 to-sky-100', phoneticAliases: { ice: ['eyes', 'i'], cream: ['clean', 'green'] } },
  { id: 'en-w28', text: 'Milk', viMeaning: 'Ly sữa thơm', emoji: '🥛', level: 1, theme: 'food', cardGradient: 'from-sky-100 to-slate-100' },
  { id: 'en-w29', text: 'Candy', viMeaning: 'Viên kẹo ngọt', emoji: '🍬', level: 1, theme: 'food', cardGradient: 'from-pink-100 to-fuchsia-100' },
  { id: 'en-w30', text: 'Cookie', viMeaning: 'Bánh quy', emoji: '🍪', level: 1, theme: 'food', cardGradient: 'from-amber-100 to-orange-100' },
  { id: 'en-w31', text: 'Watermelon', viMeaning: 'Quả dưa hấu', emoji: '🍉', level: 1, theme: 'food', cardGradient: 'from-emerald-100 to-rose-100' },
  { id: 'en-w32', text: 'Grape', viMeaning: 'Chùm nho tím', emoji: '🍇', level: 1, theme: 'food', cardGradient: 'from-purple-100 to-violet-100', phoneticAliases: { grape: ['great', 'grapes'] } },
  { id: 'en-w33', text: 'Orange', viMeaning: 'Quả cam', emoji: '🍊', level: 1, theme: 'food', cardGradient: 'from-orange-100 to-amber-100' },
  { id: 'en-w34', text: 'Cupcake', viMeaning: 'Bánh cupcake', emoji: '🧁', level: 1, theme: 'food', cardGradient: 'from-pink-100 to-rose-100' },
  { id: 'en-w35', text: 'Pink', viMeaning: 'Màu hồng', emoji: '🩷', level: 1, theme: 'food', cardGradient: 'from-fuchsia-100 to-pink-100', phoneticAliases: { pink: ['ping', 'ink'] } },
  { id: 'en-w36', text: 'Purple', viMeaning: 'Màu tím', emoji: '💜', level: 1, theme: 'food', cardGradient: 'from-purple-100 to-violet-100' },
  { id: 'en-w37', text: 'Yellow', viMeaning: 'Màu vàng', emoji: '💛', level: 1, theme: 'food', cardGradient: 'from-yellow-100 to-amber-100', phoneticAliases: { yellow: ['hello'] } },
  { id: 'en-w38', text: 'Blue', viMeaning: 'Màu xanh dương', emoji: '💙', level: 1, theme: 'food', cardGradient: 'from-sky-100 to-blue-100' },
  { id: 'en-w39', text: 'Red', viMeaning: 'Màu đỏ', emoji: '❤️', level: 1, theme: 'food', cardGradient: 'from-rose-100 to-red-100', phoneticAliases: { red: ['read'] } },
  { id: 'en-w40', text: 'Rainbow', viMeaning: 'Cầu vồng', emoji: '🌈', level: 1, theme: 'food', cardGradient: 'from-sky-100 to-pink-100', phoneticAliases: { rainbow: ['rambo'] } },
  { id: 'en-w41', text: 'Star', viMeaning: 'Ngôi sao', emoji: '⭐', level: 1, theme: 'food', cardGradient: 'from-amber-100 to-yellow-100', phoneticAliases: { star: ['start'] } },
  { id: 'en-w42', text: 'Moon', viMeaning: 'Mặt trăng', emoji: '🌙', level: 1, theme: 'food', cardGradient: 'from-indigo-100 to-amber-100' },
  { id: 'en-w43', text: 'Sun', viMeaning: 'Ông mặt trời', emoji: '🌞', level: 1, theme: 'food', cardGradient: 'from-yellow-100 to-orange-100', phoneticAliases: { sun: ['son'] } },
  { id: 'en-w44', text: 'Flower', viMeaning: 'Bông hoa', emoji: '🌸', level: 1, theme: 'food', cardGradient: 'from-rose-100 to-fuchsia-100', phoneticAliases: { flower: ['flour'] } },

  // Giao tiếp & Cảm xúc (4)
  { id: 'en-w45', text: 'Hello', viMeaning: 'Xin chào', emoji: '👋', level: 1, theme: 'chat', cardGradient: 'from-emerald-100 to-teal-100', phoneticAliases: { hello: ['halo', 'helo'] } },
  { id: 'en-w46', text: 'Happy', viMeaning: 'Vui vẻ', emoji: '😄', level: 1, theme: 'chat', cardGradient: 'from-yellow-100 to-orange-100' },
  { id: 'en-w47', text: 'Thank you', viMeaning: 'Cảm ơn', emoji: '💖', level: 1, theme: 'chat', cardGradient: 'from-rose-100 to-pink-100', phoneticAliases: { thank: ['thanks', 'tank'], you: ['u'] } },
  { id: 'en-w48', text: 'Bye bye', viMeaning: 'Tạm biệt', emoji: '🫶', level: 1, theme: 'chat', cardGradient: 'from-sky-100 to-purple-100', phoneticAliases: { bye: ['buy', 'by'] } },

  // ================= CẤP 2: 44 CÂU NGẮN TỰ NHIÊN =================
  // Giao tiếp & Lễ phép (12)
  { id: 'en-s1', text: 'Hello Mommy!', viMeaning: 'Chào mẹ yêu!', emoji: '👩', level: 2, theme: 'chat', cardGradient: 'from-pink-100 to-rose-100', phoneticAliases: { mommy: ['mummy', 'mom'] } },
  { id: 'en-s2', text: 'Hello Daddy!', viMeaning: 'Chào ba yêu!', emoji: '👨', level: 2, theme: 'chat', cardGradient: 'from-sky-100 to-indigo-100', phoneticAliases: { daddy: ['dad', 'dadi'] } },
  { id: 'en-s3', text: 'I love you!', viMeaning: 'Con yêu ba mẹ!', emoji: '🥰', level: 2, theme: 'chat', cardGradient: 'from-rose-100 to-pink-100' },
  { id: 'en-s4', text: 'Thank you so much!', viMeaning: 'Cảm ơn thật nhiều!', emoji: '💖', level: 2, theme: 'chat', cardGradient: 'from-pink-100 to-fuchsia-100', phoneticAliases: { thank: ['thanks'] } },
  { id: 'en-s5', text: 'Good morning!', viMeaning: 'Chào buổi sáng!', emoji: '🌞', level: 2, theme: 'chat', cardGradient: 'from-amber-100 to-yellow-100' },
  { id: 'en-s6', text: 'Good night!', viMeaning: 'Chúc ngủ ngon!', emoji: '✨', level: 2, theme: 'chat', cardGradient: 'from-purple-100 to-indigo-100' },
  { id: 'en-s7', text: 'Sweet dreams!', viMeaning: 'Mơ đẹp nhé!', emoji: '🌙', level: 2, theme: 'chat', cardGradient: 'from-indigo-100 to-purple-100' },
  { id: 'en-s8', text: 'You are welcome!', viMeaning: 'Không có chi đâu ạ!', emoji: '🤗', level: 2, theme: 'chat', cardGradient: 'from-emerald-100 to-teal-100' },
  { id: 'en-s9', text: 'See you soon!', viMeaning: 'Hẹn gặp lại nhé!', emoji: '👋', level: 2, theme: 'chat', cardGradient: 'from-sky-100 to-cyan-100' },
  { id: 'en-s10', text: 'Big warm hug!', viMeaning: 'Ôm một cái thật ấm áp!', emoji: '🫂', level: 2, theme: 'chat', cardGradient: 'from-amber-100 to-pink-100' },
  { id: 'en-s11', text: 'I am happy!', viMeaning: 'Tớ đang rất vui!', emoji: '😄', level: 2, theme: 'chat', cardGradient: 'from-yellow-100 to-pink-100', phoneticAliases: { am: ['m'] } },
  { id: 'en-s12', text: 'So much fun!', viMeaning: 'Vui quá đi thôi!', emoji: '🥳', level: 2, theme: 'chat', cardGradient: 'from-pink-100 to-purple-100' },

  // Công chúa & Đồ chơi (10)
  { id: 'en-s13', text: 'I am a princess!', viMeaning: 'Tớ là một nàng công chúa!', emoji: '👸', level: 2, theme: 'princess', cardGradient: 'from-pink-100 to-purple-100', phoneticAliases: { princess: ['princes'] } },
  { id: 'en-s14', text: 'Pretty pink dress!', viMeaning: 'Chiếc váy hồng xinh quá!', emoji: '👗', level: 2, theme: 'princess', cardGradient: 'from-pink-100 to-fuchsia-100', phoneticAliases: { pink: ['ping'] } },
  { id: 'en-s15', text: 'Look at my crown!', viMeaning: 'Nhìn vương miện của tớ nè!', emoji: '👑', level: 2, theme: 'princess', cardGradient: 'from-amber-100 to-pink-100' },
  { id: 'en-s16', text: 'Magic castle!', viMeaning: 'Lâu đài phép thuật!', emoji: '🏰', level: 2, theme: 'princess', cardGradient: 'from-violet-100 to-pink-100' },
  { id: 'en-s17', text: 'Hello little mermaid!', viMeaning: 'Chào nàng tiên cá nhỏ!', emoji: '🧜‍♀️', level: 2, theme: 'princess', cardGradient: 'from-teal-100 to-sky-100' },
  { id: 'en-s18', text: 'Cute pink unicorn!', viMeaning: 'Bạn kỳ lân hồng dễ thương!', emoji: '🦄', level: 2, theme: 'princess', cardGradient: 'from-purple-100 to-pink-100' },
  { id: 'en-s19', text: "Let's play together!", viMeaning: 'Chúng mình cùng chơi nhé!', emoji: '🎈', level: 2, theme: 'princess', cardGradient: 'from-sky-100 to-purple-100', phoneticAliases: { lets: ['let', "let's"] } },
  { id: 'en-s20', text: 'Look at my doll!', viMeaning: 'Nhìn búp bê của tớ kìa!', emoji: '🪆', level: 2, theme: 'princess', cardGradient: 'from-rose-100 to-amber-100' },
  { id: 'en-s21', text: 'Open the gift!', viMeaning: 'Mở hộp quà nào!', emoji: '🎁', level: 2, theme: 'princess', cardGradient: 'from-pink-100 to-orange-100' },
  { id: 'en-s22', text: 'Wow so pretty!', viMeaning: 'Chao ôi đẹp quá đi!', emoji: '✨', level: 2, theme: 'princess', cardGradient: 'from-fuchsia-100 to-pink-100' },

  // Món ngon & Màu sắc (10)
  { id: 'en-s23', text: 'I love pink!', viMeaning: 'Tớ thích màu hồng!', emoji: '🎀', level: 2, theme: 'food', cardGradient: 'from-fuchsia-100 to-pink-100', phoneticAliases: { pink: ['ping'] } },
  { id: 'en-s24', text: 'I love purple!', viMeaning: 'Tớ thích màu tím!', emoji: '💜', level: 2, theme: 'food', cardGradient: 'from-purple-100 to-violet-100' },
  { id: 'en-s25', text: 'Yummy red apple!', viMeaning: 'Quả táo đỏ ngon quá!', emoji: '🍎', level: 2, theme: 'food', cardGradient: 'from-rose-100 to-orange-100', phoneticAliases: { yummy: ['yami'] } },
  { id: 'en-s26', text: 'Sweet ice cream!', viMeaning: 'Kem ngọt ngon tuyệt!', emoji: '🍦', level: 2, theme: 'food', cardGradient: 'from-pink-100 to-sky-100' },
  { id: 'en-s27', text: 'Yummy pink cake!', viMeaning: 'Bánh kem hồng ngon quá!', emoji: '🎂', level: 2, theme: 'food', cardGradient: 'from-pink-100 to-amber-100' },
  { id: 'en-s28', text: 'Happy birthday!', viMeaning: 'Chúc mừng sinh nhật!', emoji: '🧁', level: 2, theme: 'food', cardGradient: 'from-rose-100 to-yellow-100' },
  { id: 'en-s29', text: 'Sweet yellow banana!', viMeaning: 'Quả chuối vàng ngọt!', emoji: '🍌', level: 2, theme: 'food', cardGradient: 'from-yellow-100 to-amber-100' },
  { id: 'en-s30', text: 'I want some milk!', viMeaning: 'Con muốn uống sữa ạ!', emoji: '🥛', level: 2, theme: 'food', cardGradient: 'from-sky-100 to-slate-100' },
  { id: 'en-s31', text: 'Pretty rainbow!', viMeaning: 'Cầu vồng đẹp quá!', emoji: '🌈', level: 2, theme: 'food', cardGradient: 'from-sky-100 to-pink-100' },
  { id: 'en-s32', text: 'Look a yellow star!', viMeaning: 'Kìa một ngôi sao vàng!', emoji: '⭐', level: 2, theme: 'food', cardGradient: 'from-amber-100 to-yellow-100' },

  // Con vật & Vận động (12)
  { id: 'en-s33', text: 'Cute little bunny!', viMeaning: 'Bạn thỏ con dễ thương!', emoji: '🐰', level: 2, theme: 'animals', cardGradient: 'from-pink-100 to-purple-100', phoneticAliases: { bunny: ['bonnie', 'banny'] } },
  { id: 'en-s34', text: 'Look a cute cat!', viMeaning: 'Nhìn chú mèo dễ thương kìa!', emoji: '🐱', level: 2, theme: 'animals', cardGradient: 'from-sky-100 to-cyan-100', phoneticAliases: { cat: ['kat'] } },
  { id: 'en-s35', text: 'Happy little puppy!', viMeaning: 'Cún con vui vẻ quá!', emoji: '🐶', level: 2, theme: 'animals', cardGradient: 'from-amber-100 to-orange-100' },
  { id: 'en-s36', text: 'Fly pink butterfly!', viMeaning: 'Bay lên nào bươm bướm hồng!', emoji: '🦋', level: 2, theme: 'animals', cardGradient: 'from-fuchsia-100 to-sky-100' },
  { id: 'en-s37', text: 'Swim little fish!', viMeaning: 'Bơi đi nào bạn cá nhỏ!', emoji: '🐠', level: 2, theme: 'animals', cardGradient: 'from-cyan-100 to-teal-100' },
  { id: 'en-s38', text: 'One two three!', viMeaning: 'Một hai ba nào!', emoji: '1️⃣', level: 2, theme: 'animals', cardGradient: 'from-emerald-100 to-sky-100', phoneticAliases: { one: ['1', 'won'], two: ['2', 'to', 'too'], three: ['3', 'tree'] } },
  { id: 'en-s39', text: 'Jump up high!', viMeaning: 'Nhảy thật cao lên nào!', emoji: '🤸‍♀️', level: 2, theme: 'animals', cardGradient: 'from-emerald-100 to-amber-100' },
  { id: 'en-s40', text: "Let's dance!", viMeaning: 'Cùng nhảy múa nào!', emoji: '💃', level: 2, theme: 'animals', cardGradient: 'from-pink-100 to-rose-100', phoneticAliases: { lets: ['let', "let's"] } },
  { id: 'en-s41', text: "Let's sing a song!", viMeaning: 'Cùng hát một bài nhé!', emoji: '🎵', level: 2, theme: 'animals', cardGradient: 'from-purple-100 to-sky-100', phoneticAliases: { lets: ['let', "let's"] } },
  { id: 'en-s42', text: 'Peek a boo!', viMeaning: 'Ú òa nè!', emoji: '🙈', level: 2, theme: 'animals', cardGradient: 'from-amber-100 to-pink-100' },
  { id: 'en-s43', text: 'Clap your hands!', viMeaning: 'Vỗ tay hoan hô nào!', emoji: '👏', level: 2, theme: 'animals', cardGradient: 'from-yellow-100 to-pink-100' },
  { id: 'en-s44', text: 'Look a cute bear!', viMeaning: 'Kìa một chú gấu dễ thương!', emoji: '🧸', level: 2, theme: 'animals', cardGradient: 'from-orange-100 to-amber-100' },
];
