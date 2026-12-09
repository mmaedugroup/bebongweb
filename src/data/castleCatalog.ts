import { EquippedOutfit } from '../types/app';

export interface DressUpItem {
  id: string;
  slot: keyof EquippedOutfit;
  name: string;
  emoji: string;
  costGems: number;
  previewColor: string;
  description: string;
}

export interface GardenStickerItem {
  id: string;
  name: string;
  emoji: string;
  costGems: number;
  chatterVi: string;
  chatterEn: string;
}

export const DRESS_UP_CATALOG: DressUpItem[] = [
  // Crowns
  { id: 'crown_none', slot: 'crown', name: 'Tóc Xõa Tự Nhiên', emoji: '🎀', costGems: 0, previewColor: '#fbcfe8', description: 'Mái tóc mượt mà buộc nơ hồng' },
  { id: 'crown_flower', slot: 'crown', name: 'Vòng Hoa Mùa Xuân', emoji: '🌸', costGems: 0, previewColor: '#f9a8d4', description: 'Vòng hoa anh đào dịu dàng' },
  { id: 'crown_tiara', slot: 'crown', name: 'Vương Miện Pha Lê', emoji: '👑', costGems: 4, previewColor: '#fde047', description: 'Vương miện công chúa lấp lánh' },
  { id: 'crown_bunny', slot: 'crown', name: 'Bờm Tai Thỏ Bông', emoji: '🐰', costGems: 5, previewColor: '#f5d0fe', description: 'Tai thỏ trắng hồng siêu cưng' },
  { id: 'crown_mermaid', slot: 'crown', name: 'Vương Miện Vỏ Sò', emoji: '🐚', costGems: 6, previewColor: '#99f6e4', description: 'Vương miện ngọc trai đại dương' },

  // Dresses
  { id: 'dress_pink', slot: 'dress', name: 'Váy Công Chúa Hồng', emoji: '👗', costGems: 0, previewColor: '#f472b6', description: 'Chiếc váy xòe hồng pastel ngọt ngào' },
  { id: 'dress_lavender', slot: 'dress', name: 'Váy Tiên Tím Mộng Mơ', emoji: '🪻', costGems: 5, previewColor: '#c084fc', description: 'Váy tím oải hương lung linh sao' },
  { id: 'dress_mermaid', slot: 'dress', name: 'Đuôi Nàng Tiên Cá', emoji: '🧜‍♀️', costGems: 8, previewColor: '#2dd4bf', description: 'Đuôi cá ngọc lam óng ánh biển xanh' },
  { id: 'dress_rainbow', slot: 'dress', name: 'Váy Cầu Vồng Diệu Kỳ', emoji: '🌈', costGems: 10, previewColor: '#fb7185', description: 'Váy cầu vồng bảy sắc phép thuật' },

  // Wings
  { id: 'wings_none', slot: 'wings', name: 'Không Đeo Cánh', emoji: '✨', costGems: 0, previewColor: '#e2e8f0', description: 'Gọn gàng thoải mái' },
  { id: 'wings_butterfly', slot: 'wings', name: 'Cánh Bướm Hồng', emoji: '🦋', costGems: 5, previewColor: '#f9a8d4', description: 'Đôi cánh bướm nhẹ nhàng bay lượn' },
  { id: 'wings_fairy', slot: 'wings', name: 'Cánh Tiên Pha Lê', emoji: '🧚‍♀️', costGems: 7, previewColor: '#a5f3fc', description: 'Đôi cánh tiên trong suốt lấp lánh' },

  // Wands
  { id: 'wand_star', slot: 'wand', name: 'Đũa Phép Ngôi Sao', emoji: '🪄', costGems: 0, previewColor: '#fde047', description: 'Đũa phép tỏa sáng ngôi sao vàng' },
  { id: 'wand_heart', slot: 'wand', name: 'Quyền Trượng Trái Tim', emoji: '💖', costGems: 4, previewColor: '#fb7185', description: 'Quyền trượng trái tim hồng yêu thương' },
  { id: 'wand_bubble', slot: 'wand', name: 'Đũa Phép Kỳ Lân', emoji: '🦄', costGems: 6, previewColor: '#d8b4fe', description: 'Đũa phép cầu vồng kỳ lân' },

  // Pets
  { id: 'pet_bunny', slot: 'pet', name: 'Thỏ Bông', emoji: '🐰', costGems: 0, previewColor: '#fce7f3', description: 'Bạn Thỏ Bông thân thiết của bé' },
  { id: 'pet_robocat', slot: 'pet', name: 'Mèo Máy Xanh', emoji: '🐱', costGems: 6, previewColor: '#bae6fd', description: 'Chú mèo máy xanh có chuông vàng dễ thương!' },
  { id: 'pet_unicorn', slot: 'pet', name: 'Kỳ Lân Hồng', emoji: '🦄', costGems: 8, previewColor: '#f5d0fe', description: 'Bạn kỳ lân bé xíu biết bay' },
  { id: 'pet_mermaid_fish', slot: 'pet', name: 'Cá Ngọc Trai', emoji: '🐠', costGems: 5, previewColor: '#99f6e4', description: 'Bạn cá nhỏ của nàng tiên cá' },
];

export const GARDEN_STICKERS: GardenStickerItem[] = [
  { id: 'sticker_castle', name: 'Lâu Đài Hồng', emoji: '🏰', costGems: 0, chatterVi: 'Chào mừng về lâu đài phép thuật!', chatterEn: 'Welcome to the magic castle!' },
  { id: 'sticker_bunny', name: 'Thỏ Bông', emoji: '🐰', costGems: 0, chatterVi: 'Bé Bông ơi, cùng nhảy nào!', chatterEn: 'Let us jump together!' },
  { id: 'sticker_rainbow', name: 'Cầu Vồng', emoji: '🌈', costGems: 0, chatterVi: 'Cầu vồng bảy sắc rực rỡ quá!', chatterEn: 'Pretty rainbow colors!' },
  { id: 'sticker_flower', name: 'Hoa Anh Đào', emoji: '🌸', costGems: 0, chatterVi: 'Bông hoa thơm ngát!', chatterEn: 'Smells so sweet!' },
  { id: 'sticker_robocat', name: 'Mèo Máy Xanh', emoji: '🤖', costGems: 4, chatterVi: 'Tớ là mèo máy xanh thích bánh rán!', chatterEn: 'Hello! I love sweet snacks!' },
  { id: 'sticker_mermaid', name: 'Nàng Tiên Cá', emoji: '🧜‍♀️', costGems: 5, chatterVi: 'Cùng bơi lội dưới biển xanh nhé!', chatterEn: 'Swim like a little mermaid!' },
  { id: 'sticker_princess', name: 'Công Chúa Nhỏ', emoji: '👸', costGems: 5, chatterVi: 'Công chúa Bông thật duyên dáng!', chatterEn: 'Hello, Princess Bong!' },
  { id: 'sticker_unicorn', name: 'Kỳ Lân Hồng', emoji: '🦄', costGems: 6, chatterVi: 'Kỳ lân mang phép màu tới đây!', chatterEn: 'Magic unicorn power!' },
  { id: 'sticker_butterfly', name: 'Bươm Bướm', emoji: '🦋', costGems: 3, chatterVi: 'Bướm xinh bay dập dờn!', chatterEn: 'Fly high, butterfly!' },
  { id: 'sticker_cupcake', name: 'Bánh Cupcake', emoji: '🧁', costGems: 3, chatterVi: 'Bánh dâu tây ngon tuyệt!', chatterEn: 'Yummy strawberry cupcake!' },
  { id: 'sticker_icecream', name: 'Kem Cầu Vồng', emoji: '🍦', costGems: 3, chatterVi: 'Măm măm! Kem mát lạnh!', chatterEn: 'I love pink ice cream!' },
  { id: 'sticker_balloon', name: 'Bóng Bay', emoji: '🎈', costGems: 2, chatterVi: 'Bóng bay bay lên trời cao!', chatterEn: 'Up, up, and away!' },
  { id: 'sticker_star', name: 'Sao Lấp Lánh', emoji: '🌟', costGems: 3, chatterVi: 'Bé Bông tỏa sáng như ngôi sao!', chatterEn: 'You are a superstar!' },
  { id: 'sticker_moon', name: 'Trăng Lưỡi Liềm', emoji: '🌙', costGems: 4, chatterVi: 'Trăng dịu dàng ngắm Bé Bông!', chatterEn: 'Sweet dreams!' },
  { id: 'sticker_teddy', name: 'Gấu Bông', emoji: '🧸', costGems: 4, chatterVi: 'Ôm gấu bông thật ấm áp!', chatterEn: 'Big warm hug!' },
  { id: 'sticker_gift', name: 'Hộp Quà Bí Mật', emoji: '🎁', costGems: 4, chatterVi: 'Mở quà bất ngờ thôi nào!', chatterEn: 'Surprise gift for you!' },
];
