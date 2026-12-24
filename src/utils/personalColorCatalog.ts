export type SeasonId = "spring" | "summer" | "autumn" | "winter";

export type SubtypeId =
  | "spring-light"
  | "spring-warm"
  | "spring-bright"
  | "summer-light"
  | "summer-cool"
  | "summer-mute"
  | "autumn-mute"
  | "autumn-warm"
  | "autumn-deep"
  | "winter-deep"
  | "winter-cool"
  | "winter-bright";

export interface SubtypeMeta {
  id: SubtypeId;
  season: SeasonId;
  nameKo: string;
  nameEn: string;
  tagKo: string;
  tagEn: string;
  axisKo: string;
  axisEn: string;
  summaryKo: string;
  summaryEn: string;
}

export interface SubtypeProductPick {
  id: string;
  categoryKo: string;
  categoryEn: string;
  nameKo: string;
  nameEn: string;
  hex: string;
  shadeKo: string;
  shadeEn: string;
  reasonKo: string;
  reasonEn: string;
  searchQueryKo: string;
  searchQueryEn: string;
  coupangUrl?: string;
}

export const SUBTYPE_META: Record<SubtypeId, SubtypeMeta> = {
  "spring-light": {
    id: "spring-light",
    season: "spring",
    nameKo: "봄 라이트",
    nameEn: "Light Spring",
    tagKo: "고명도 · 맑은 파스텔 피치",
    tagEn: "High Value · Milky Peach Pastel",
    axisKo: "높은 명도(L*) · 맑은 살구빛 옐로우 베이스",
    axisEn: "High Lightness (L*) · Delicate Warm Peach",
    summaryKo: "복숭아 속살처럼 뽀얗고 투명한 피부 톤으로, 어두운 그늘 없이 가볍고 화사한 파스텔 웜 컬러에서 빛이 납니다.",
    summaryEn: "Bright, translucent peach undertones that shine brightest in airy pastel warm hues without heavy shadow.",
  },
  "spring-warm": {
    id: "spring-warm",
    season: "spring",
    nameKo: "봄 트루 / 웜",
    nameEn: "Warm Spring",
    tagKo: "정통 황금빛 웜 · 생기 코랄",
    tagEn: "True Golden Warm · Sunny Coral",
    axisKo: "높은 황색도(b*) · 따뜻하고 맑은 생동감",
    axisEn: "Golden Dominance (b*) · Luminous Warmth",
    summaryKo: "따스한 황금빛 베이스가 가장 도드라지는 정통 봄 웜톤으로, 촉촉한 코랄·망고·바닐라 크림 배색이 얼굴을 살립니다.",
    summaryEn: "Classic golden undertone balance calibrated for juicy coral, honey apricot, and warm vanilla cream palettes.",
  },
  "spring-bright": {
    id: "spring-bright",
    season: "spring",
    nameKo: "봄 브라이트",
    nameEn: "Bright Spring",
    tagKo: "고채도 · 맑고 쨍한 과즙미",
    tagEn: "High Chroma · Vivid Clear Coral",
    axisKo: "높은 채도(C*) · 선명한 이목구비 대비",
    axisEn: "High Chroma (C*) · Crisp Contrast Clarity",
    summaryKo: "회색기 없는 맑고 선명한 고채도 톤으로, 다홍빛 오렌지레드·선명한 코랄 핑크와 글로시한 질감이 베스트입니다.",
    summaryEn: "Unmuted high-saturation warmth glowing in glossy tangerine red, clear coral pink, and crisp sunlit brights.",
  },
  "summer-light": {
    id: "summer-light",
    season: "summer",
    nameKo: "여름 라이트",
    nameEn: "Light Summer",
    tagKo: "고명도 · 투명한 파스텔 라벤더",
    tagEn: "High Value · Airy Rose Lavender",
    axisKo: "높은 명도(L*) · 맑은 쿨 로즈·블루 베이스",
    axisEn: "High Lightness (L*) · Delicate Cool Rose",
    summaryKo: "이슬 머금은 꽃잎처럼 청초하고 맑은 파스텔 쿨톤으로, 페일 라벤더·딸기우유 핑크·스노우 화이트가 잘 받습니다.",
    summaryEn: "Airy, cool rose-petal luminosity elevated by milky pinks, pale lilac, and soft sky-blue separates.",
  },
  "summer-cool": {
    id: "summer-cool",
    season: "summer",
    nameKo: "여름 트루 / 쿨",
    nameEn: "Cool Summer",
    tagKo: "정통 블루 베이스 · 청량 로즈",
    tagEn: "True Blue Base · Crisp Berry Rose",
    axisKo: "낮은 b*(쿨 편향) · 맑고 시원한 수채화 톤",
    axisEn: "Cool Blue Bias (-b*) · Clear Hydrangea Tone",
    summaryKo: "푸른 기가 선명하게 피부 열감과 노란 기를 정돈해 주는 정통 여름 쿨톤으로, 쿨 베리·스틸 블루·실버가 베스트입니다.",
    summaryEn: "True cool blue undertones neutralized for clear berry rose, sky periwinkle, and platinum-silver accents.",
  },
  "summer-mute": {
    id: "summer-mute",
    season: "summer",
    nameKo: "여름 뮤트",
    nameEn: "Soft Summer Mute",
    tagKo: "저채도 · 그레이시 말린 장미",
    tagEn: "Low Chroma · Smoky Dusty Mauve",
    axisKo: "낮은 채도(C*) · 우아한 애쉬·모브 밸런스",
    axisEn: "Muted Chroma (C*) · Refined Ash Mauve",
    summaryKo: "차분한 애쉬 기운과 보송한 질감이 고급스럽게 스며드는 톤으로, 말린 장미(MLBB)·모브 토프·실키 매트가 잘 어울립니다.",
    summaryEn: "Softly desaturated ash undertones balanced in smoky rose MLBB, heather mauve, and velvety matte finishes.",
  },
  "autumn-mute": {
    id: "autumn-mute",
    season: "autumn",
    nameKo: "가을 뮤트",
    nameEn: "Soft Autumn Mute",
    tagKo: "저채도 · 포근한 애쉬 베이지",
    tagEn: "Low Chroma · Velvety Cashmere Beige",
    axisKo: "부드러운 채도(C*) · 따뜻한 뉴트럴 어스톤",
    axisEn: "Soft Chroma (C*) · Warm Neutral Earth",
    summaryKo: "자극 없이 부드러운 오트밀·진저·누드 로즈가 자연스럽게 동화되며, 파우더리한 매트 텍스처로 지적이고 차분한 인상을 줍니다.",
    summaryEn: "Softly muted oatmeal, ginger beige, and muted rosewood harmonies best paired with matte tactile fabrics.",
  },
  "autumn-warm": {
    id: "autumn-warm",
    season: "autumn",
    nameKo: "가을 트루 / 웜",
    nameEn: "Warm Autumn",
    tagKo: "정통 웜 어스 · 호박 테라코타",
    tagEn: "True Golden Earth · Amber Terracotta",
    axisKo: "풍부한 황색도(b*) · 중명도 클래식 음영",
    axisEn: "Rich Warmth (b*) · Classic Spiced Amber",
    summaryKo: "가을 단풍처럼 깊고 풍성한 황금빛 베이스가 강점이며, 칠리 브릭·카멜·올리브 카키와 앤틱 골드 매치가 돋보입니다.",
    summaryEn: "Deep sunlit earth undertones shining in terracotta, warm camel tailoring, olive khaki, and brushed bronze.",
  },
  "autumn-deep": {
    id: "autumn-deep",
    season: "autumn",
    nameKo: "가을 딥",
    nameEn: "Deep Autumn",
    tagKo: "저명도 · 고혹적 브릭 버건디",
    tagEn: "Deep Value · Rich Espresso & Chili",
    axisKo: "낮은 명도(L*) · 높은 음영 대비감",
    axisEn: "Low Lightness (L*) · Bold Shadow Depth",
    summaryKo: "깊고 묵직한 에스프레소·다크 초콜릿·칠리 마룬이 얼굴 윤곽을 조각처럼 살려주는 고혹적인 다크 웜톤입니다.",
    summaryEn: "Rich dark earth values accented with spiced chili red, dark espresso wool, and deep burnished gold.",
  },
  "winter-deep": {
    id: "winter-deep",
    season: "winter",
    nameKo: "겨울 딥",
    nameEn: "Deep Winter",
    tagKo: "저명도 고대비 · 블랙 & 버건디",
    tagEn: "Deep Value · Obsidian & Wine Berry",
    axisKo: "낮은 명도(L*) · 냉철하고 선명한 흑백 대비",
    axisEn: "Low Lightness (L*) · Striking Dark Clarity",
    summaryKo: "칠흑 같은 블랙·딥 네이비·플럼 버건디처럼 짙고 차가운 컬러가 이목구비를 또렷하고 도시적으로 완성합니다.",
    summaryEn: "Dark, cool intensity shining in obsidian black, midnight navy, plum wine lips, and crisp platinum metals.",
  },
  "winter-cool": {
    id: "winter-cool",
    season: "winter",
    nameKo: "겨울 트루 / 쿨",
    nameEn: "Cool Winter",
    tagKo: "정통 아이시 블루 · 쿨 체리",
    tagEn: "True Icy Blue · Jewel Cherry Contrast",
    axisKo: "강한 쿨 편향(-b*) · 선명한 모던 대비",
    axisEn: "Pure Cool Bias (-b*) · Sharp Jewel Contrast",
    summaryKo: "노란 기 없이 맑고 차가운 블루 베이스로, 옵틱 화이트·제트 블랙 대비 위에 쿨 체리 레드·로얄 블루 포인트가 완벽합니다.",
    summaryEn: "Pure cool contrast calibrated for crisp optical white, jet black tailoring, royal indigo, and cool ruby accents.",
  },
  "winter-bright": {
    id: "winter-bright",
    season: "winter",
    nameKo: "겨울 브라이트",
    nameEn: "Bright Winter",
    tagKo: "고채도 고대비 · 네온 마젠타 루비",
    tagEn: "High Chroma · Electric Fuchsia & Ruby",
    axisKo: "높은 채도(C*) · 극명한 명도·색상 대비",
    axisEn: "High Chroma (C*) · Electric Crisp Clarity",
    summaryKo: "원색에 가까운 선명한 루비 레드·푸시아 마젠타·시안 블루와 극단적 흑백 대비를 찰떡으로 소화하는 카리스마 톤입니다.",
    summaryEn: "Brilliant icy contrast thriving in vivid cherry ruby, neon magenta, glossy black leather, and diamond shimmer.",
  },
};

export const SUBTYPE_AFFILIATE_CURATION: Record<SubtypeId, SubtypeProductPick[]> = {
  "spring-light": [
    {
      id: "sl-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "어뮤즈 듀 틴트 10호 복숭아",
      nameEn: "Amuse Dew Tint 10 Boksoonga",
      hex: "#F29C7E",
      shadeKo: "투명 물복숭아 · 수분 글로우",
      shadeEn: "Sheer Water Peach · Dew Glow",
      reasonKo: "고명도 봄 라이트 피부에 텁텁함 없이 투명한 복숭아빛 생기를 얹어줍니다.",
      reasonEn: "Sheer watery peach gloss adds effortless clarity to high-value light skin.",
      searchQueryKo: "어뮤즈 듀틴트 복숭아",
      searchQueryEn: "amuse dew tint peach",
    },
    {
      id: "sl-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "페리페라 맑게 물든 선샤인 치크 (살구·피치)",
      nameEn: "Peripera Pure Blushed Sunshine Cheek",
      hex: "#FFB699",
      shadeKo: "수채화 살구 피치 · 파우더 치크",
      shadeEn: "Watercolor Apricot Peach · Powder Blush",
      reasonKo: "수채화처럼 맑고 뽀얗게 발색되어 봄 라이트 특유의 여린 혈색을 극대화합니다.",
      reasonEn: "Translucent apricot-peach cheek color keeps pastel brightness clear and fresh.",
      searchQueryKo: "페리페라 선샤인치크",
      searchQueryEn: "peripera pure blushed sunshine cheek",
    },
    {
      id: "sl-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "바닐라 크림 · 페일 피치 시폰/리넨 블라우스",
      nameEn: "Vanilla Cream & Pale Peach Linen Blouse",
      hex: "#FFF3DC",
      shadeKo: "밀키 바닐라 · 라이트 살구",
      shadeEn: "Milky Vanilla · Light Apricot",
      reasonKo: "가볍고 통기성 좋은 파스텔 상의가 얼굴 아래 반사판 역할을 해 줍니다.",
      reasonEn: "Airy ivory-peach tops act as a soft natural reflector near the jawline.",
      searchQueryKo: "아이보리 바닐라 크림 린넨 블라우스 가디건",
      searchQueryEn: "cream ivory linen blouse pastel",
    },
  ],
  "spring-warm": [
    {
      id: "sw-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "롬앤 더 쥬시 래스팅 틴트 01호 포멜로 스킨",
      nameEn: "Rom&nd The Juicy Lasting Tint 01 Pomelo Skin",
      hex: "#E56D58",
      shadeKo: "누드 피치 베이지 · 더블 글로우",
      shadeEn: "Warm Nude Peach · Double Glow",
      reasonKo: "황금빛 옐로우 베이스를 맑고 촉촉하게 살려주는 정통 봄 트루 데일리 립입니다.",
      reasonEn: "True warm peach-beige harmonizes seamlessly with golden spring skin.",
      searchQueryKo: "롬앤 포멜로스킨",
      searchQueryEn: "romand pomelo skin juicy tint",
    },
    {
      id: "sw-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "데이지크 섀도우 팔레트 12호 웜 블렌딩",
      nameEn: "Dasique Shadow Palette 12 Warm Blending",
      hex: "#F59E56",
      shadeKo: "웜 베이지 · 올매트 음영 팔레트",
      shadeEn: "Warm Beige · Matte Blending Palette",
      reasonKo: "붉거나 회색기 없는 순수한 웜 베이지 음영이 눈매를 부드럽게 트여줍니다.",
      reasonEn: "Ash-free warm honey browns illuminate warm eye contours cleanly.",
      searchQueryKo: "데이지크 웜블렌딩",
      searchQueryEn: "dasique shadow palette 12 warm blending",
    },
    {
      id: "sw-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "크림 아이보리 니트 & 카멜 · 망고 포인트 아우터",
      nameEn: "Cream Ivory Knit & Warm Camel Cardigan",
      hex: "#F3C382",
      shadeKo: "버터 크림 · 라이트 카멜",
      shadeEn: "Butter Cream · Light Honey Camel",
      reasonKo: "따스한 톤온톤 니트와 골드 주얼리 조합이 건강하고 온화한 생기를 더해줍니다.",
      reasonEn: "Honey camel knitwear paired with yellow gold hardware brightens complexion.",
      searchQueryKo: "카멜 봄 니트 가디건 크림 아이보리 자켓",
      searchQueryEn: "camel knit cardigan ivory spring",
    },
  ],
  "spring-bright": [
    {
      id: "sb-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "토니모리 겟잇 틴트 워터풀 시럽",
      nameEn: "Tonymoly Get It Tint Waterful Syrup",
      hex: "#F24C3D",
      shadeKo: "생기 오렌지 코랄 · 시럽 글로우",
      shadeEn: "Vivid Coral Red · Syrup Gloss",
      reasonKo: "선명한 고채도 시럽 광택과 코랄 레드가 봄 브라이트의 또렷한 이목구비를 살립니다.",
      reasonEn: "High-chroma glossy coral pops against bright, clear golden undertones.",
      searchQueryKo: "토니모리 겟잇틴트 워터풀",
      searchQueryEn: "tonymoly get it tint waterful syrup",
    },
    {
      id: "sb-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "미샤 코튼 블러셔 (캐롯 버터크림)",
      nameEn: "Missha Cotton Blush Carrot Buttercream",
      hex: "#FF7F5B",
      shadeKo: "맑은 코랄 피치 · 보송 파우더",
      shadeEn: "Clear Coral Peach · Soft Cotton",
      reasonKo: "보송하고 맑게 올라오는 피치 코랄 치크가 과즙미 생기를 극대화합니다.",
      reasonEn: "Clear luminous coral-peach blush brightens the entire complexion.",
      searchQueryKo: "미샤 코튼블러셔",
      searchQueryEn: "missha cotton blush",
    },
    {
      id: "sb-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "크림 화이트 실크 셔츠 & 비비드 코랄·라임 포인트",
      nameEn: "Silky Cream Shirt & Vivid Coral Accent",
      hex: "#FF7E55",
      shadeKo: "글로시 크림 · 선명한 탠저린",
      shadeEn: "Glossy Cream · Vivid Tangerine",
      reasonKo: "매트보다 가벼운 광택이 있는 실크·새틴 소재에 화사한 포인트 컬러가 잘 어울립니다.",
      reasonEn: "Subtle satin sheen and vivid warm accent hues highlight natural clarity.",
      searchQueryKo: "크림 새틴 실크 블라우스 비비드 코랄 가디건",
      searchQueryEn: "satin cream blouse bright coral cardigan",
    },
  ],
  "summer-light": [
    {
      id: "sul-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "페리페라 잉크 무드 글로이 틴트 06호 갓기천사",
      nameEn: "Peripera Ink Mood Glowy Tint 06",
      hex: "#E48FA9",
      shadeKo: "여리여리 물먹 쿨 핑크 · 로즈 글로우",
      shadeEn: "Watery Milky Cool Pink · Glow Tint",
      reasonKo: "과하지 않게 입술에 물빛 투명감을 입혀 여름 라이트의 청초한 인상을 살립니다.",
      reasonEn: "Dewy sheer cool pink keeps light summer features delicate and luminous.",
      searchQueryKo: "페리페라 잉크무드글로이틴트",
      searchQueryEn: "peripera ink mood glowy tint",
    },
    {
      id: "sul-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "어퓨 파스텔 블러셔 VL03",
      nameEn: "A'pieu Pastel Blusher VL03",
      hex: "#D3B6E8",
      shadeKo: "뽀얀 라벤더 · 파스텔 라일락",
      shadeEn: "Milky Lavender · Pastel Lilac",
      reasonKo: "노란 기를 화사하게 지워주는 맑은 연보라 치크의 대표 가성비 아이템입니다.",
      reasonEn: "Pastel lavender blush cancels warm dullness for luminous clarity.",
      searchQueryKo: "어퓨 파스텔블러셔",
      searchQueryEn: "apieu pastel blusher vl03",
    },
    {
      id: "sul-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "파우더 블루 · 스노우 화이트 옥스포드/시폰 셔츠",
      nameEn: "Powder Blue & Snow White Poplin Shirt",
      hex: "#B3CEE5",
      shadeKo: "아이스 소라 · 그레이시 화이트",
      shadeEn: "Ice Powder Blue · Soft White",
      reasonKo: "차갑고 투명한 파스텔 소라빛이 피부 톤을 한 단계 더 맑고 뽀얗게 정돈합니다.",
      reasonEn: "Crisp cool sky blue boosts luminous fair clarity across the face.",
      searchQueryKo: "파우더 블루 소라색 셔츠 화이트 쿨톤 가디건",
      searchQueryEn: "powder blue cotton shirt cool summer",
    },
  ],
  "summer-cool": [
    {
      id: "suc-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "릴리바이레드 앙큼 라이어 코팅 틴트 (쿨 베리)",
      nameEn: "Lilybyred Bloody Liar Coating Tint",
      hex: "#C9527B",
      shadeKo: "청량 쿨 베리 · 유리알 코팅",
      shadeEn: "Cool Berry Rose · Glossy Coating",
      reasonKo: "맑은 블루 베이스 베리 컬러가 여름 쿨 피부의 투명도와 깨끗함을 극대화합니다.",
      reasonEn: "True blue-based berry shade brings instant crisp contrast to cool skin.",
      searchQueryKo: "릴리바이레드 코팅틴트",
      searchQueryEn: "lilybyred bloody liar coating tint",
    },
    {
      id: "suc-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "웨이크메이크 소프트 블러링 아이 팔레트 02호 생기 블러링",
      nameEn: "Wakemake Soft Blurring Eye Palette 02 Lively Blurring",
      hex: "#BA8EC9",
      shadeKo: "쿨 핑크 라벤더 · 16구 팔레트",
      shadeEn: "Cool Pink Lavender · 16-Pan Palette",
      reasonKo: "노란 기 없는 쿨 핑크·모브 그라데이션으로 세련되고 시원한 쿨톤 아이를 완성합니다.",
      reasonEn: "Pure cool pink-lavender shadow tones create clean editorial definition.",
      searchQueryKo: "웨이크메이크 생기블러링",
      searchQueryEn: "wakemake soft blurring eye palette 02 lively blurring",
    },
    {
      id: "suc-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "스틸 블루 · 페리윙클 코튼 셔츠 & 실버 액세서리",
      nameEn: "Steel Blue Cotton Shirt & Minimal Silver",
      hex: "#7C9ED9",
      shadeKo: "스틸 블루 · 페리윙클",
      shadeEn: "Steel Blue · Crisp Periwinkle",
      reasonKo: "시원한 스틸 블루 상의와 화이트 골드/실버 주얼리가 가장 도시적인 여름 쿨 무드를 냅니다.",
      reasonEn: "Cool slate-blue tailoring with silver hardware elevates cool purity.",
      searchQueryKo: "스틸블루 페리윙클 셔츠 여름쿨톤 블라우스",
      searchQueryEn: "steel blue oxford shirt periwinkle top",
    },
  ],
  "summer-mute": [
    {
      id: "sum-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "에뛰드 픽싱 틴트 05호 미드나잇 모브",
      nameEn: "Etude Fixing Tint 05 Midnight Mauve",
      hex: "#B57384",
      shadeKo: "말린 장미 모브 · 묻어남 없는 매트",
      shadeEn: "Dusty Mauve MLBB · Transfer-Proof Matte",
      reasonKo: "채도를 한 톤 낮춘 보송한 모브 로즈가 차분하고 우아한 분위기를 완벽하게 살립니다.",
      reasonEn: "Velvety muted mauve blends seamlessly with low-chroma ash undertones.",
      searchQueryKo: "에뛰드 픽싱틴트 미드나잇모브",
      searchQueryEn: "etude fixing tint midnight mauve",
    },
    {
      id: "sum-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "클리오 프로 아이 팔레트 에어 03호 뮤트 라이브러리",
      nameEn: "Clio Pro Eye Palette Air 03 Mute Library",
      hex: "#AC8E9E",
      shadeKo: "모브 그레이 · 올매트 뮤트 음영",
      shadeEn: "Mauve Grey · All-Matte Muted Contour",
      reasonKo: "펄 없이 차분한 모브·애쉬 브라운 음영 구성으로 지적이고 입체적인 눈매를 연출합니다.",
      reasonEn: "Soft all-matte taupe and muted mauve sculpt subtle shadow naturally.",
      searchQueryKo: "클리오 뮤트라이브러리",
      searchQueryEn: "clio pro eye palette air 03 mute library",
    },
    {
      id: "sum-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "모브 그레이 · 코코아 애쉬 실키 니트/가디건",
      nameEn: "Mauve Grey & Ash Cocoa Fine Knitwear",
      hex: "#9B8D98",
      shadeKo: "스모키 모브 · 쿨 차콜 그레이",
      shadeEn: "Smoky Mauve · Soft Cool Charcoal",
      reasonKo: "광택이 절제된 부드러운 울·실크 혼방 니트가 여름 뮤트 특유의 차분한 감성을 돋보이게 합니다.",
      reasonEn: "Low-luster matte wool knits in dusty mauve echo soft cool elegance.",
      searchQueryKo: "인디핑크 모브 그레이 라운드 니트 여름뮤트",
      searchQueryEn: "dusty mauve grey fine knit cardigan",
    },
  ],
  "autumn-mute": [
    {
      id: "am-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "힌스 무드 인핸서 워터 리퀴드 글로우",
      nameEn: "hince Mood Enhancer Water Liquid Glow",
      hex: "#BA7365",
      shadeKo: "뮤트 로즈 베이지 · 수분 광택",
      shadeEn: "Muted Rose Beige · Water Gloss",
      reasonKo: "부드럽고 은은한 로즈 베이지 광택이 가을 뮤트 특유의 고급스러운 품격을 살립니다.",
      reasonEn: "Sheer muted rosewood softly warms low-chroma beige undertones.",
      searchQueryKo: "힌스 워터리퀴드글로우",
      searchQueryEn: "hince mood enhancer water liquid glow",
    },
    {
      id: "am-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "투쿨포스쿨 아트클래스 바이로댕 블러셔",
      nameEn: "Too Cool For School Artclass By Rodin Blusher",
      hex: "#C89578",
      shadeKo: "드뮤어 진저 베이지 · 3색 그라데이션",
      shadeEn: "Demure Ginger Beige · 3-Shade Mix",
      reasonKo: "붉은기와 노란기가 과하지 않은 3색 베이지 발색이 가을 뮤트 피부에 자연스럽게 녹아듭니다.",
      reasonEn: "Balanced ginger-beige blush mix creates effortless soft-focus warmth.",
      searchQueryKo: "투쿨포스쿨 블러셔",
      searchQueryEn: "too cool for school artclass blusher",
    },
    {
      id: "am-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "오트밀 · 카키 베이지 리넨 자켓 & 니트",
      nameEn: "Oatmeal Taupe & Soft Olive Tailored Jacket",
      hex: "#CBB59B",
      shadeKo: "오트밀 베이지 · 올리브 카키",
      shadeEn: "Oatmeal Beige · Soft Olive",
      reasonKo: "리넨·캐시미어 등 내추럴 질감의 부드러운 뉴트럴 배색이 고급스러운 아우라를 만듭니다.",
      reasonEn: "Tactile oatmeal and olive neutrals bring effortless quiet-luxury calm.",
      searchQueryKo: "오트밀 베이지 캐시미어 니트 올리브 자켓 가을뮤트",
      searchQueryEn: "oatmeal beige cashmere knit olive blazer",
    },
  ],
  "autumn-warm": [
    {
      id: "aw-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "삐아 라스트 벨벳 틴트 (다정보스 · 브릭)",
      nameEn: "Bbia Last Velvet Tint",
      hex: "#B5442A",
      shadeKo: "오렌지 브릭 레드 · 벨벳 밀착",
      shadeEn: "Spiced Brick Red · Velvet Matte",
      reasonKo: "풍성한 옐로우 베이스를 감싸는 따뜻한 벽돌빛 컬러가 혈색을 환히 살립니다.",
      reasonEn: "Rich spiced brick pigment amplifies classic warm golden complexions.",
      searchQueryKo: "삐아 라스트벨벳틴트",
      searchQueryEn: "bbia last velvet tint",
    },
    {
      id: "aw-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "3CE 멀티 아이 컬러 팔레트 #오버테이크",
      nameEn: "3CE Multi Eye Color Palette Overtake",
      hex: "#BD7A50",
      shadeKo: "단풍 브릭 · 9구 웜 음영 팔레트",
      shadeEn: "Maple Brick · 9-Pan Warm Palette",
      reasonKo: "고소한 아몬드 브라운과 따뜻한 로즈 브릭 음영 조합이 성숙한 눈매를 완성합니다.",
      reasonEn: "Toasted amber and warm brick shadows add polished seasonal depth.",
      searchQueryKo: "3CE 오버테이크",
      searchQueryEn: "3ce multi eye color palette overtake",
    },
    {
      id: "aw-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "카멜 · 테라코타 울 트렌치 코트 & 코듀로이",
      nameEn: "Camel Wool Trench & Terracotta Corduroy",
      hex: "#B97A45",
      shadeKo: "리치 카멜 · 번트 오렌지",
      shadeEn: "Rich Camel · Burnt Terracotta",
      reasonKo: "스웨이드·울·트렌치처럼 따뜻한 질감의 카멜 코트가 가을 트루의 클래식한 매력을 배가합니다.",
      reasonEn: "Warm camel wool and suede silhouettes anchor seasonal earth harmony.",
      searchQueryKo: "카멜 울 트렌치코트 가을웜톤 스웨이드 자켓",
      searchQueryEn: "camel wool trench coat suede jacket",
    },
  ],
  "autumn-deep": [
    {
      id: "ad-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "롬앤 제로 벨벳 틴트 06호 딥소울",
      nameEn: "Rom&nd Zero Velvet Tint 06 Deep Soul",
      hex: "#7D231B",
      shadeKo: "딥 브라운 레드 · 벨벳 매트",
      shadeEn: "Deep Brick Red · Soft Velvet",
      reasonKo: "깊이 있는 다크 벽돌 레드가 가을 딥의 고혹적이고 뚜렷한 존재감을 완성합니다.",
      reasonEn: "Deep roasted brick-red commands striking warmth for dark autumn values.",
      searchQueryKo: "롬앤 딥소울",
      searchQueryEn: "romand zero velvet tint 06 deep soul",
    },
    {
      id: "ad-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "에뛰드 플레이 컬러 아이즈 (까사 무화과)",
      nameEn: "Etude Play Color Eyes Casa Fig",
      hex: "#955336",
      shadeKo: "딥 에스프레소 · 무화과 브라운",
      shadeEn: "Deep Espresso · Fig Brown Palette",
      reasonKo: "그윽한 무화과·에스프레소 브라운 음영이 가을 딥의 깊은 눈매 윤곽을 완성합니다.",
      reasonEn: "Rich fig and espresso shadows elevate deep warm contrast.",
      searchQueryKo: "에뛰드 플레이컬러아이즈",
      searchQueryEn: "etude play color eyes",
    },
    {
      id: "ad-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "다크 초콜릿 · 버건디 헤링본 코트 & 앤틱 골드",
      nameEn: "Dark Chocolate Herringbone Coat & Antique Gold",
      hex: "#4F2B19",
      shadeKo: "에스프레소 브라운 · 딥 카키",
      shadeEn: "Espresso Brown · Dark Forest Olive",
      reasonKo: "무게감 있는 트위드·헤링본 모직 아우터에 앤틱 골드 포인트가 럭셔리한 깊이감을 줍니다.",
      reasonEn: "Heavy herringbone wool in dark cocoa paired with antique gold feels timeless.",
      searchQueryKo: "다크브라운 헤링본 코트 버건디 니트 가을딥",
      searchQueryEn: "dark chocolate wool coat burgundy knit",
    },
  ],
  "winter-deep": [
    {
      id: "wd-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "에스쁘아 꾸뛰르 립 틴트 글레이즈 (다크 베리)",
      nameEn: "Espoir Couture Lip Tint Glaze",
      hex: "#6B122E",
      shadeKo: "도톰 시럽 플럼 · 다크 체리",
      shadeEn: "Deep Plum Berry · Syrup Glaze",
      reasonKo: "푸른 기 감도는 딥 베리 시럽 광택이 겨울 딥 특유의 우아한 깊이감을 살립니다.",
      reasonEn: "Cool glossy plum-berry tones sharpen deep winter definition cleanly.",
      searchQueryKo: "에스쁘아 꾸뛰르 립틴트",
      searchQueryEn: "espoir couture lip tint glaze",
    },
    {
      id: "wd-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "데이지크 섀도우 팔레트 18호 베리 스무디",
      nameEn: "Dasique Shadow Palette 18 Berry Smoothie",
      hex: "#674A6B",
      shadeKo: "쿨 베리 라벤더 · 18구 쿨 팔레트",
      shadeEn: "Cool Berry Lavender · 18-Pan Palette",
      reasonKo: "노란 기 없는 쿨 핑크·베리 음영 구성으로 시크하고 선명한 눈매 결을 정돈합니다.",
      reasonEn: "Cool berry and violet eye shadows refine high-contrast winter depth.",
      searchQueryKo: "데이지크 베리스무디",
      searchQueryEn: "dasique shadow palette 18 berry smoothie",
    },
    {
      id: "wd-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "옵시디언 블랙 울 코트 & 딥 네이비 터틀넥",
      nameEn: "Obsidian Black Wool Coat & Deep Navy Knit",
      hex: "#191C24",
      shadeKo: "리얼 블랙 · 미드나잇 네이비",
      shadeEn: "Obsidian Black · Midnight Navy",
      reasonKo: "힘 있게 떨어지는 블랙·딥 네이비 수트 실루엣에 와이드 실버 주얼리가 완벽히 어울립니다.",
      reasonEn: "Structured obsidian black outerwear accented with crisp platinum shines.",
      searchQueryKo: "블랙 울 코트 미드나잇 네이비 터틀넥 니트",
      searchQueryEn: "black wool coat midnight navy turtleneck",
    },
  ],
  "winter-cool": [
    {
      id: "wc-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "클리오 크리스탈 글램 틴트 (쿨 체리 레드)",
      nameEn: "Clio Crystal Glam Tint",
      hex: "#A80E34",
      shadeKo: "유리알 체리 레드 · 블루 베이스",
      shadeEn: "Blue-Based Cherry Red · Crystal Gloss",
      reasonKo: "노란 기를 뺀 선명한 체리 레드 광택이 치아와 피부를 한층 맑고 하얗게 살립니다.",
      reasonEn: "Clear blue-red crystal shine creates sharp clarity and brightens complexion.",
      searchQueryKo: "클리오 크리스탈글램틴트",
      searchQueryEn: "clio crystal glam tint",
    },
    {
      id: "wc-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "홀리카홀리카 마이페이브 아이 팔레트 (쿨 핑크)",
      nameEn: "Holika Holika My Fave Mood Eye Palette",
      hex: "#9B4E7E",
      shadeKo: "쿨 라벤더 플럼 · 데일리 음영",
      shadeEn: "Cool Lavender Plum · Daily Palette",
      reasonKo: "맑고 투명하게 쌓이는 쿨 플럼·라일락 음영이 겨울 쿨의 선명한 대비를 살립니다.",
      reasonEn: "Transparent cool plum-lilac shadows balance high winter contrast cleanly.",
      searchQueryKo: "홀리카홀리카 마이페이브",
      searchQueryEn: "holika holika my fave eye palette",
    },
    {
      id: "wc-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "옵틱 화이트 셔츠 & 로얄 네이비 블레이저",
      nameEn: "Optic White Poplin Shirt & Royal Navy Blazer",
      hex: "#1E3A8A",
      shadeKo: "퓨어 화이트 · 로얄 인디고",
      shadeEn: "Optic White · Royal Indigo",
      reasonKo: "베이지 대신 순백의 화이트와 선명한 네이비·블랙 대비가 얼굴 윤곽을 조각처럼 살립니다.",
      reasonEn: "Pure optical white paired with structured indigo tailoring maximizes sharpness.",
      searchQueryKo: "옵틱 화이트 포플린 셔츠 네이비 테일러드 자켓",
      searchQueryEn: "crisp white poplin shirt navy blazer",
    },
  ],
  "winter-bright": [
    {
      id: "wb-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "3CE 벨벳 립 틴트 (쿨 로즈 · 체리)",
      nameEn: "3CE Velvet Lip Tint",
      hex: "#D60B68",
      shadeKo: "쿨 체리 푸시아 · 보송 벨벳",
      shadeEn: "Vibrant Cool Cherry · Soft Velvet",
      reasonKo: "탁함 없이 선명하게 밀착되는 쿨 체리 컬러가 겨울 브라이트 특유의 화려함을 살립니다.",
      reasonEn: "Crisp cool cherry pigment mirrors bright winter clarity without dullness.",
      searchQueryKo: "3CE 벨벳립틴트",
      searchQueryEn: "3ce velvet lip tint",
    },
    {
      id: "wb-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "롬앤 베러 댄 치크 W02 스트로베리 밀크",
      nameEn: "Rom&nd Better Than Cheek W02 Strawberry Milk",
      hex: "#C769B0",
      shadeKo: "뽀얀 베이비 핑크 · 블러 치크",
      shadeEn: "Milky Cool Baby Pink · Blur Blush",
      reasonKo: "텁텁함 없는 뽀얀 쿨 베이비 핑크가 선명한 립 컬러와 완벽한 대비 조화를 이룹니다.",
      reasonEn: "Clean milky cool pink balances high-chroma bright winter lip color.",
      searchQueryKo: "롬앤 스트로베리밀크",
      searchQueryEn: "romand better than cheek w02 strawberry milk",
    },
    {
      id: "wb-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "퓨어 화이트 · 제트 블랙 대비 레더/새틴 룩",
      nameEn: "Optic White & Glossy Black Tailored Look",
      hex: "#14161D",
      shadeKo: "하이 컨트라스트 블랙&화이트",
      shadeEn: "High-Contrast Monochrome",
      reasonKo: "매끈한 레더나 새틴 텍스처로 명도 대비를 최대로 살리고 마젠타·시안 포인트 백을 매치하세요.",
      reasonEn: "Sleek satin or leather monochrome styled with vivid magenta accents.",
      searchQueryKo: "블랙 레더 자켓 퓨어 화이트 셔츠 겨울브라이트",
      searchQueryEn: "sleek black leather jacket optic white shirt",
    },
  ],
};

export function getDefaultSubtypeForSeason(season: string): SubtypeId {
  if (season === "spring") return "spring-warm";
  if (season === "summer") return "summer-cool";
  if (season === "autumn") return "autumn-warm";
  return "winter-cool";
}

export function buildAffiliateUrl(
  item: SubtypeProductPick,
  subtypeId: string,
  lang: "ko" | "en"
): string {
  const query = encodeURIComponent(lang === "ko" ? item.searchQueryKo : item.searchQueryEn);
  const base = item.coupangUrl || `https://www.coupang.com/np/search?q=${query}`;
  const lpTag = (import.meta as any).env?.VITE_COUPANG_LP_TAG?.trim();
  const subId = (import.meta as any).env?.VITE_COUPANG_SUB_ID?.trim() || "inselfcolor";
  const sep = base.includes("?") ? "&" : "?";
  const lpParam = lpTag ? `&lptag=${encodeURIComponent(lpTag)}&subid=${encodeURIComponent(subId)}` : "";
  return `${base}${sep}channel=user&utm_source=inselfcolor&utm_campaign=${encodeURIComponent(subtypeId)}${lpParam}`;
}

export interface DiagnosisResult {
  season: SeasonId;
  subtype: SubtypeId;
  scores: Record<SeasonId, number>;
  skinCount?: number;
  warmScore?: number;
  brightness?: number;
  wbApplied?: boolean;
  wbMode?: "warm_neutralized" | "cool_neutralized" | "balanced";
  metrics?: {
    L: number;
    a: number;
    b: number;
    chroma: number;
    contrast: number;
  };
  sharedView?: boolean;
  sharedName?: string;
  error?: boolean;
}

export function buildShareResultUrl(result: DiagnosisResult, userName?: string): string {
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://inselfcolor.pages.dev";

  const params = new URLSearchParams();
  params.set("s", result.season);
  params.set("sub", result.subtype || getDefaultSubtypeForSeason(result.season));
  params.set("sp", String(Math.round(result.scores.spring ?? 25)));
  params.set("su", String(Math.round(result.scores.summer ?? 25)));
  params.set("au", String(Math.round(result.scores.autumn ?? 25)));
  params.set("wi", String(Math.round(result.scores.winter ?? 25)));
  if (result.wbApplied !== undefined) {
    params.set("wb", result.wbApplied ? "1" : "0");
  }
  if (result.metrics) {
    params.set("lab", `${result.metrics.L},${result.metrics.a},${result.metrics.b},${result.metrics.chroma}`);
  }
  const cleanName = userName?.trim();
  if (cleanName) {
    params.set("n", cleanName.slice(0, 24));
  }
  return `${origin}/results?${params.toString()}`;
}

export function parseResultFromUrl(searchStr?: string): DiagnosisResult | null {
  if (typeof window === "undefined" && !searchStr) return null;
  const rawSearch = searchStr ?? window.location.search;
  if (!rawSearch) return null;

  const params = new URLSearchParams(rawSearch);
  const rawSeason = params.get("s") as SeasonId | null;
  if (!rawSeason || !["spring", "summer", "autumn", "winter"].includes(rawSeason)) {
    return null;
  }

  const clampPct = (v: string | null, fallback: number) => {
    const num = Number(v);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(0, Math.min(100, Math.round(num)));
  };

  let sp = clampPct(params.get("sp"), rawSeason === "spring" ? 46 : 18);
  let su = clampPct(params.get("su"), rawSeason === "summer" ? 46 : 18);
  let au = clampPct(params.get("au"), rawSeason === "autumn" ? 46 : 18);
  let wi = clampPct(params.get("wi"), rawSeason === "winter" ? 46 : 18);
  const total = sp + su + au + wi;
  if (total <= 0) {
    sp = rawSeason === "spring" ? 46 : 18;
    su = rawSeason === "summer" ? 46 : 18;
    au = rawSeason === "autumn" ? 46 : 18;
    wi = rawSeason === "winter" ? 46 : 18;
  } else if (total !== 100) {
    const scale = 100 / total;
    sp = Math.round(sp * scale);
    su = Math.round(su * scale);
    au = Math.round(au * scale);
    wi = Math.max(0, 100 - sp - su - au);
  }

  const rawSub = params.get("sub") as SubtypeId | null;
  const subtype: SubtypeId =
    rawSub && rawSub in SUBTYPE_META ? rawSub : getDefaultSubtypeForSeason(rawSeason);

  let metrics: DiagnosisResult["metrics"] | undefined;
  const rawLab = params.get("lab");
  if (rawLab) {
    const parts = rawLab.split(",").map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      metrics = {
        L: Number(parts[0].toFixed(1)),
        a: Number(parts[1].toFixed(1)),
        b: Number(parts[2].toFixed(1)),
        chroma: Number(parts[3].toFixed(1)),
        contrast: 0.42,
      };
    }
  }

  return {
    season: rawSeason,
    subtype,
    scores: { spring: sp, summer: su, autumn: au, winter: wi },
    wbApplied: params.get("wb") !== "0",
    wbMode: "balanced",
    metrics,
    sharedView: true,
    sharedName: params.get("n") || undefined,
  };
}
