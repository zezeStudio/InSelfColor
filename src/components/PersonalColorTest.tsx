import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import html2canvas from "html2canvas";
import { trackEvent, trackSessionVisit } from "../utils/stats";
import KakaoAdBanner, { KakaoTopBanner, KakaoMiddleBanner } from "./KakaoAdBanner";
import {
  SUBTYPE_META,
  getDefaultSubtypeForSeason,
  buildShareResultUrl,
  parseResultFromUrl,
  type SubtypeMeta,
  type SubtypeId,
  type DiagnosisResult,
} from "../utils/personalColorCatalog";

// ═══════════════════════════════════════════════════════════
// SEASON DATA 
// ═══════════════════════════════════════════════════════════
const SEASONS: Record<string, any> = {
  spring: {
    id:"spring",name:"봄 웜 타입",nameEn:"Spring Warm",icon:"🌸",
    keyword:"밝고 화사한",keywordEn:"Bright & Vibrant",
    subtypes:["라이트 스프링","웜 스프링","비비드 스프링"],subtypesEn:["Light Spring","Warm Spring","Vivid Spring"],
    heroBg:"linear-gradient(160deg,#FFF5EE 0%,#FFE8D6 45%,#FFBCA9 100%)",
    primary:"#D96A3A",textOnBg:"#4A1E0A",
    description:"피부에 밝고 투명한 황금빛 베이스가 깔려 있으며, 복숭아빛·산호빛 혈색이 자연스럽게 나타납니다. 생기 있고 화사한 인상을 줍니다.",
    descriptionEn:"Your skin has a bright and transparent golden undertone base, radiating a naturally vibrant and cheerful appeal.",
    characteristics:["맑고 투명한 피부톤","황금빛·복숭아빛 베이스","밝고 선명한 눈동자","골든·애쉬브라운 모발"],
    characteristicsEn:["Transparent, bright skin tone","Golden and peach skin base","Bright and sparkling eyes","Golden or ash-brown hair"],
    palette:[
      {hex:"#FF9E7C",name:"코랄",nameEn:"Coral"},
      {hex:"#FFA07A",name:"살몬",nameEn:"Salmon"},
      {hex:"#FFD700",name:"골드",nameEn:"Gold"},
      {hex:"#FFDAB9",name:"피치",nameEn:"Peach"},
      {hex:"#F4A460",name:"카멜",nameEn:"Camel"},
      {hex:"#ADDFAD",name:"민트",nameEn:"Mint"}
    ],
    recommended:["코랄","살몬","피치","아이보리","카멜","골드","애플그린","터콰이즈"],
    recommendedEn:["Coral","Salmon","Peach","Ivory","Camel","Gold","Apple Green","Turquoise"],
    avoid:["와인레드","다크네이비","블랙","딥퍼플","차콜그레이"],
    avoidEn:["Wine Red","Dark Navy","Black","Deep Purple","Charcoal Gray"],
    tip:"밝고 따뜻한 색상으로 활기찬 분위기를 연출하세요. 채도가 너무 낮거나 어두운 색은 피하고, 맑고 생기 있는 색이 잘 어울립니다.",
    tipEn:"Embrace bright, warm hues to amplify your lively charm. Avoid heavy or overly muted tones; clear, sunny colors suit you best.",
    makeup:{
      foundation:"밝은 피치베이지·아이보리 계열",foundationEn:"Light Peach Beige / Ivory",
      blush:"코랄, 살몬핑크",blushEn:"Coral, Salmon Pink",
      lip:"코랄레드, 피치핑크, 오렌지레드",lipEn:"Coral Red, Peach Pink, Orange Red",
      eye:"골드브라운, 카퍼, 테라코타",eyeEn:"Gold Brown, Copper, Terracotta",
      liner:"브라운, 카퍼",linerEn:"Brown, Copper",
      dots:["#FF9E7C","#FFB347","#FFA07A","#CD853F"]
    },
    fashion:{
      style:"화사한 스프링 내추럴 룩",styleEn:"Vibrant Spring Casual Look",
      items:["플로럴 원피스","아이보리 니트","코랄 블라우스","카멜 트렌치코트"],itemsEn:["Floral Dress","Ivory Knitwear","Coral Blouse","Camel Trench Coat"],
      fabrics:["시폰","면","린넨","니트"],fabricsEn:["Chiffon","Cotton","Linen","Knitwear"],
      avoid:["블랙 모노톤","무채색 전체 착장"],avoidEn:["Total Black Look","Achromatic Outfits"]
    },
    skincare:{
      toneFocus:"생기 활력 브라이트닝 & 복숭아빛 피부 결 케어",
      toneFocusEn:"Radiance Brightening & Dewy Peach Texture",
      skinProfile:"밝고 얇은 피부 특성상 자외선 색소 침착과 칙칙함에 취약하므로, 비타민 C 항산화와 맑은 수분 광채를 공급하는 루틴이 핵심입니다.",
      skinProfileEn:"Transparent and delicate skin prone to mild freckles or dullness. Antioxidant Vitamin C and hydrating glow boosters restore natural spring radiance.",
      ingredients:[
        {name:"순수 비타민 C (Ascorbic Acid)",nameEn:"Vitamin C (Ascorbic Acid)",tag:"#피부톤화사함",tagEn:"#ToneUpGlow",desc:"멜라닌 합성을 억제하고 맑은 복숭아빛 생기를 유도",descEn:"Inhibits melanin and boosts lively natural glow",icon:"🍊"},
        {name:"나이아신아마이드 (Niacinamide)",nameEn:"Niacinamide (Vitamin B3)",tag:"#안색정돈",tagEn:"#ToneRefining",desc:"노란기 잡티를 완화하고 균일한 피부 톤 장벽 강화",descEn:"Balances warm yellowish undertones and evens out texture",icon:"✨"},
        {name:"글루타티온 (Glutathione)",nameEn:"Glutathione",tag:"#항산화브라이트닝",tagEn:"#AntiOxidant",desc:"피부 속 칙칙함을 걷어내 투명한 황금빛 윤기 유지",descEn:"Purifies dullness for luminous golden translucency",icon:"💧"},
        {name:"판테놀 & 유자 추출물",nameEn:"Panthenol & Yuzu Extract",tag:"#수분생기에너지",tagEn:"#HydraEnergy",desc:"자극 없이 촉촉하고 부드러운 광채 피부막 형성",descEn:"Soothes and hydrates with energizing citrus bioflavonoids",icon:"🍋"}
      ],
      routineTip:"아침에는 비타민 C 세럼 후 SPF 50+ 자외선 차단제를 필수로 발라 골든 언더톤의 투명함을 지켜주세요.",
      routineTipEn:"Pair Vitamin C serum with SPF 50+ sunscreen each morning to protect translucent golden undertones."
    },
    celebs:{
      female: ["#사랑스러운_과즙미", "#상큼청량", "#인간_비타민", "#햇살가득_포근함", "#피치브릭_어바웃", "#상큼발랄한_무드"],
      male: ["#밀크남", "#청량한_소년미", "#따뜻한_밀크티", "#부드러운_클래식", "#피치베이지_댄디", "#상큼한_스무디"]
    },
    celebsEn:{
      female: ["#LovelyPeachVibe", "#FreshJuicy", "#WarmSunshine", "#InnocentSweetness", "#CharmingCoral", "#BrightEnergy"],
      male: ["#SoftBoyishCharm", "#WarmMilkTea", "#GentleClassic", "#PeachBeigeDandy", "#FreshSunnySmile", "#VibrantCasual"]
    },
    scoreColor:"#FF9E7C",gradStops:["#FFE8D6","#FFBCA9"],
  },
  summer: {
    id:"summer",name:"여름 쿨 타입",nameEn:"Summer Cool",icon:"🌊",
    keyword:"부드럽고 우아한",keywordEn:"Soft & Elegant",
    subtypes:["라이트 서머","소프트 서머","뮤트 서머"],subtypesEn:["Light Summer","Soft Summer","Muted Summer"],
    heroBg:"linear-gradient(160deg,#F5F8FF 0%,#E4ECF8 45%,#C0CFEA 100%)",
    primary:"#5274A8",textOnBg:"#0D1F3C",
    description:"피부에 핑크빛·로즈빛이 감도는 차가운 베이스를 가집니다. 뮤트되고 부드러운 쿨톤 파스텔이 잘 어울리며, 우아하고 로맨틱한 인상을 줍니다.",
    descriptionEn:"Your skin features a rosy cool base. Soft pastel tones with grayish or bluish undertones highlight your elegant and romantic vibe.",
    characteristics:["핑크빛·로즈빛 피부 베이스","부드러운 쿨톤 혈색","회색빛이 감도는 눈동자","애쉬·블루그레이 모발"],
    characteristicsEn:["Pinkish, rosy undertone skin","Soft cool and hazy glow","Muted gray-tinted eyes","Ash-brown or blue-black hair"],
    palette:[
      {hex:"#B0C4DE",name:"스틸블루",nameEn:"Steel Blue"},
      {hex:"#C8A2C8",name:"라일락",nameEn:"Lilac"},
      {hex:"#F4C2C2",name:"파스텔핑크",nameEn:"Pastel Pink"},
      {hex:"#99C5C4",name:"소프트민트",nameEn:"Soft Mint"},
      {hex:"#9FA8DA",name:"페리윙클",nameEn:"Periwinkle"},
      {hex:"#D8C4D8",name:"연보라",nameEn:"Lavender"}
    ],
    recommended:["라벤더","소프트로즈","스모키블루","파우더핑크","민트그레이","스카이블루"],
    recommendedEn:["Lavender","Soft Rose","Smoky Blue","Powder Pink","Mint Gray","Sky Blue"],
    avoid:["오렌지","골드","카멜","올리브그린","브릭레드"],
    avoidEn:["Orange","Gold","Camel","Olive Green","Brick Red"],
    tip:"그레이쉬하고 뮤트된 쿨톤 색상이 피부를 돋보이게 합니다. 너무 선명하거나 채도 높은 색보다 부드럽게 가라앉은 톤이 가장 잘 어울려요.",
    tipEn:"Muted, subtle cool tones make your skin look radiant. Choose soft, dusty pastels over bright primary or strong earthy colors.",
    makeup:{
      foundation:"핑크베이지·뉴트럴 계열",foundationEn:"Pink Beige / Neutral",
      blush:"로즈핑크, 소프트핑크",blushEn:"Rose Pink, Soft Pink",
      lip:"로즈, 모브, 소프트레드, 베이비핑크",lipEn:"Rose, Mauve, Soft Red, Baby Pink",
      eye:"그레이, 라벤더, 소프트퍼플",eyeEn:"Gray, Lavender, Muted Purple",
      liner:"다크브라운, 네이비, 그레이",linerEn:"Dark Brown, Navy, Slate Gray",
      dots:["#C8A2C8","#B0C4DE","#F4C2C2","#9FA8DA"]
    },
    fashion:{
      style:"로맨틱 소프트 서머 룩",styleEn:"Romantic Soft Summer Look",
      items:["라벤더 블라우스","소프트핑크 카디건","스모키블루 팬츠","모브 롱스커트"],itemsEn:["Lavender Blouse","Soft Pink Cardigan","Smoky Blue Pants","Mauve Long Skirt"],
      fabrics:["시폰","새틴","벨벳","울 블렌드"],fabricsEn:["Chiffon","Satin","Velvet","Wool Blend"],
      avoid:["오렌지·골드 계열 전체 착장","강렬한 원색 코디"],avoidEn:["Total Orange/Gold Outfit","Vivid Primary Colors"]
    },
    skincare:{
      toneFocus:"홍조·붉은기 진정 & 쿨링 수분 장벽 케어",
      toneFocusEn:"Redness Calming & Cooling Barrier Hydration",
      skinProfile:"온도 변화와 얇은 모세혈관으로 인한 붉은기(Redness)가 쿨톤의 맑은 인상을 방해하기 쉬워, 강력한 진정과 쿨링 진정 케어가 필수적입니다.",
      skinProfileEn:"Thin cool-toned capillaries make skin prone to flushing or irritation. Targeted calming and micro-cooling agents preserve pure rosy clarity.",
      ingredients:[
        {name:"병풀 추출물 (Cica / Madecassoside)",nameEn:"Centella Asiatica (Cica)",tag:"#홍조붉은기진정",tagEn:"#RednessRelief",desc:"자극받아 붉어진 쿨톤 피부 열감을 즉각 진정",descEn:"Rapidly calms flushed skin and strengthens sensitive barrier",icon:"🌿"},
        {name:"아줄렌 & 어성초 (Azulene)",nameEn:"Azulene & Houttuynia",tag:"#쿨링진정효과",tagEn:"#CoolingSoothe",desc:"피부 온도를 낮춰 맑고 뽀얀 라벤더빛 쿨톤 결 유지",descEn:"Lowers epidermal heat to maintain soft, even cool tones",icon:"🌸"},
        {name:"히알루론산 8중 복합체",nameEn:"Multi-Hyaluronic Acid",tag:"#수분밀착충전",tagEn:"#MoisturePlump",desc:"끈적임 없는 맑은 수분감으로 쿨톤 특유의 청초함 극대화",descEn:"Lightweight, non-greasy hydration for fresh transparent dewyness",icon:"💧"},
        {name:"티트리 & 알란토인",nameEn:"Tea Tree & Allantoin",tag:"#피부청정케어",tagEn:"#PurifyingCare",desc:"모공 주변 붉은기와 울긋불긋한 트러블 스팟 완화",descEn:"Clears blemishes while preventing temperature-induced redness",icon:"🌱"}
      ],
      routineTip:"열감이 느껴질 때 냉장 보관한 시카 수분 패드로 5분간 쿨링 팩을 진행하면 맑은 쿨톤 베이스가 완벽히 살아납니다.",
      routineTipEn:"Use chilled Cica soothing toner pads for 5 minutes when flushed to restore pure, luminous cool tones."
    },
    celebs:{
      female: ["#청초한_아우라", "#이슬같은_투명함", "#은은한_라벤더", "#우아한_클래식", "#깨끗한_퓨어룩", "#소프트모브_아로마"],
      male: ["#청량미소년", "#이온음료_무드", "#깨끗한_댄디룩", "#투명한_청량함", "#파우더블루_셔츠핏", "#뮤트브리즈"]
    },
    celebsEn:{
      female: ["#ElegantAura", "#DewyTransparent", "#MutedLavender", "#GracefulClassic", "#PureAndSoft", "#DreamyPastel"],
      male: ["#PureFreshPrince", "#SoftMutedDandy", "#BlueBreeze", "#IcyLavenderMood", "#CrispWhiteShirt", "#SummerMist"]
    },
    scoreColor:"#8FA8D4",gradStops:["#E8EEF8","#C0CFEA"],
  },
  autumn: {
    id:"autumn",name:"가을 웜 타입",nameEn:"Autumn Warm",icon:"🍂",
    keyword:"깊고 풍부한",keywordEn:"Deep & Rich",
    subtypes:["소프트 어텀","웜 어텀","딥 어텀"],subtypesEn:["Soft Autumn","Warm Autumn","Deep Autumn"],
    heroBg:"linear-gradient(160deg,#FFF5E8 0%,#F0D5B0 45%,#D4936A 100%)",
    primary:"#8B4520",textOnBg:"#2A1408",
    description:"황금빛·구리빛의 깊고 따뜻한 피부 베이스를 가집니다. 어스톤과 뮤트된 웜컬러가 특히 잘 어울리며, 자연스럽고 성숙한 인상을 줍니다.",
    descriptionEn:"Your skin has a golden bronze-like warm base. Warm, rich earth tones suit you best, presenting a sophisticated, mature, and natural charisma.",
    characteristics:["황금빛·구리빛 피부 베이스","주근깨가 있는 경우 많음","올리브·갈색 눈동자","어두운 갈색·구리빛 모발"],
    characteristicsEn:["Deep golden, bronze skin tone","Often has warm freckles","Olive or deep brown eyes","Dark brown, copper hair"],
    palette:[
      {hex:"#C17A3E",name:"카멜",nameEn:"Camel"},
      {hex:"#8B5E3C",name:"다크브라운",nameEn:"Dark Brown"},
      {hex:"#CC6633",name:"테라코타",nameEn:"Terracotta"},
      {hex:"#556B2F",name:"올리브그린",nameEn:"Olive Green"},
      {hex:"#A0785A",name:"코퍼",nameEn:"Copper"},
      {hex:"#8B7355",name:"카키",nameEn:"Khaki"}
    ],
    recommended:["테라코타","번트오렌지","올리브그린","카멜","카키","머스타드","초콜릿브라운"],
    recommendedEn:["Terracotta","Burnt Orange","Olive Green","Camel","Khaki","Mustard","Chocolate Brown"],
    avoid:["브라이트핑크","라벤더","네온컬러","실버","아이시블루"],
    avoidEn:["Bright Pink","Lavender","Neon Colors","Silver","Icy Blue"],
    tip:"깊이 있는 어스톤과 자연에서 가져온 따뜻한 색이 최고로 잘 어울립니다. 채도를 낮추고 깊이 있는 색감으로 고급스러운 분위기를 완성하세요.",
    tipEn:"Deep earth tones and warm colors found in nature are your perfect match. Complete a luxurious vibe with deep, muted shades.",
    makeup:{
      foundation:"워뮤 베이지·골든 베이지",foundationEn:"Warm Beige / Golden Beige",
      blush:"테라코타, 브릭, 피치브라운",blushEn:"Terracotta, Brick, Peach Brown",
      lip:"테라코타, 브릭레드, 넛브라운, 머스타드",lipEn:"Terracotta, Brick Red, Nut Brown",
      eye:"올리브, 카키브라운, 카퍼, 골드",eyeEn:"Olive, Khaki Brown, Copper, Gold",
      liner:"다크브라운, 카키, 초콜릿",linerEn:"Dark Brown, Khaki, Dark Chocolate",
      dots:["#CC6633","#8B5E3C","#556B2F","#A0785A"]
    },
    fashion:{
      style:"내추럴 어스 어텀 룩",styleEn:"Natural Earth Autumn Look",
      items:["카멜 코트","브릭 레더 자켓","올리브 카고 팬츠","다크브라운 골지니트"],itemsEn:["Camel Coat","Brick Leather Jacket","Olive Cargo Pants","Dark Brown Knitwear"],
      fabrics:["스웨이드","코듀로이","트위드","골지니트"],fabricsEn:["Suede","Corduroy","Tweed","Ribbed Knit"],
      avoid:["블루진 단독 매치","아이시 페일 배색"],avoidEn:["Blue Denim Only","Icy Pale Combinations"]
    },
    skincare:{
      toneFocus:"풍부한 영양 보습 & 각질 턴오버 벨벳 결 케어",
      toneFocusEn:"Deep Nourishing Barrier & Velvet Glow Texture",
      skinProfile:"뮤트하고 깊은 어스톤 피부는 건조해지면 피부 결이 거칠어지고 푸석해 보이기 쉬워, 세라마이드 장벽 강화와 부드러운 각질 관리가 최적입니다.",
      skinProfileEn:"Warm golden/bronze complexions can appear parched or uneven under dryness. Ceramide lipid replenishment and gentle PHA turnover maintain velvety sophistication.",
      ingredients:[
        {name:"세라마이드 NP (Ceramide NP)",nameEn:"Ceramide NP",tag:"#고밀도장벽보습",tagEn:"#BarrierLipids",desc:"지질막을 촘촘히 메워 깊은 가을 웜톤의 벨벳 윤기 형성",descEn:"Reinforces protective stratum corneum for rich velvety glow",icon:"🛡️"},
        {name:"프로폴리스 & 로열젤리",nameEn:"Propolis & Royal Jelly",tag:"#풍부한영양공급",tagEn:"#HoneyNutrition",desc:"푸석해진 피부에 꿀광 보습막과 탄력 에너지 선사",descEn:"Infuses rich honey nourishment and elasticity into dry skin",icon:"🍯"},
        {name:"PHA & 마일드 바쿠치올",nameEn:"PHA & Gentle Bakuchiol",tag:"#저자극턴오버",tagEn:"#GentleTurnover",desc:"각질을 순하게 정돈해 어스톤 메이크업 밀착력 강화",descEn:"Smooths dead skin cells gently to prime seamless warm makeup",icon:"🌿"},
        {name:"호호바 & 아르간 오일",nameEn:"Jojoba & Argan Oils",tag:"#윤광오일코팅",tagEn:"#GlowLocking",desc:"피부 수분 증발을 막고 매끄러운 내추럴 윤광 완성",descEn:"Locks in moisture for natural, radiant autumn luster",icon:"🌰"}
      ],
      routineTip:"토너 후 세라마이드 앰플과 페이스 오일 1방울을 블렌딩하면 깊은 어스톤의 고급스러운 벨벳 광채가 연출됩니다.",
      routineTipEn:"Blend 1 drop of facial oil with Ceramide ampoule for a satin-soft, luxurious velvet finish."
    },
    celebs:{
      female: ["#우아한_분위기", "#가을의_뮤즈", "#클래식_트렌치", "#매혹적인_음영", "#따뜻한_벨벳", "#메이플브릭_감성"],
      male: ["#묵직한_서사", "#분위기_미남", "#트렌치코트의_정석", "#묵직한_어른미", "#따뜻한_라떼", "#빈티지코퍼_멋남"]
    },
    celebsEn:{
      female: ["#SophisticatedMood", "#AutumnMuse", "#ClassicTrench", "#SeductiveShadow", "#WarmVelvetSoft", "#MapleBrickSensibility"],
      male: ["#DeepStorytelling", "#AtmosphereGod", "#ClassicTrenchCoat", "#HeavyAdultCharm", "#WarmLatteVibe", "#VintageCopper"]
    },
    scoreColor:"#C17A3E",gradStops:["#D4936A","#9A5A25"],
  },
  winter: {
    id:"winter",name:"겨울 쿨 타입",nameEn:"Winter Cool",icon:"❄️",
    keyword:"선명하고 대담한",keywordEn:"Bold & Sophisticated",
    subtypes:["딥 윈터","쿨 윈터","브라이트 윈터"],subtypesEn:["Deep Winter","Cool Winter","Bright Winter"],
    heroBg:"linear-gradient(160deg,#EEF2F8 0%,#C8D5E8 45%,#8898B8 100%)",
    primary:"#1A3055",textOnBg:"#0A1828",
    description:"블루빛·올리브빛의 차갑고 선명한 피부 베이스를 가집니다. 강한 대비와 선명한 색상이 잘 어울리며, 세련되고 모던한 도시적 인상을 줍니다.",
    descriptionEn:"Your skin features a bluish, cool tone. Strong contrast and bold, clear monochromatic compositions highlight your modern and charismatic impression.",
    characteristics:["블루빛·올리브빛 피부 베이스","선명하고 강한 이목구비","짙은 눈동자·강한 명도 대비","다크브라운·블랙 모발"],
    characteristicsEn:["Bluish, pale or olive-cool base","Sharp, high-contrast facial features","Deep dark or pitch black eyes","Dark brown or jet-black hair"],
    palette:[
      {hex:"#1C1C1C",name:"블랙",nameEn:"Black"},
      {hex:"#F5F5F5",name:"화이트",nameEn:"White"},
      {hex:"#722F37",name:"버건디",nameEn:"Burgundy"},
      {hex:"#1B3A6B",name:"로열블루",nameEn:"Royal Blue"},
      {hex:"#1B5E4B",name:"에메랄드",nameEn:"Emerald"},
      {hex:"#4B0082",name:"인디고",nameEn:"Indigo"}
    ],
    recommended:["블랙","화이트","버건디","로열블루","에메랄드","핫핑크","아이시핑크"],
    recommendedEn:["Black","White","Burgundy","Royal Blue","Emerald","Hot Pink","Icy Pink"],
    avoid:["베이지","카멜","오렌지","피치","코랄","카키브라운"],
    avoidEn:["Beige","Camel","Orange","Peach","Coral","Warm Brown"],
    tip:"강한 명도 대비와 선명한 쿨톤 색상으로 임팩트를 주세요. 블랙&화이트 조합이나 보석 톤의 선명한 색상이 세련된 매력을 극대화합니다.",
    tipEn:"Maximize your sophisticated appeal with stark color contrast. Black-and-white combos or jewel-tones bring out your best features.",
    makeup:{
      foundation:"뉴트럴·쿨핑크베이지",foundationEn:"Neutral / Cool Pink Beige",
      blush:"플럼, 쿨베리, 마젠타",blushEn:"Plum, Cool Berry, Magenta",
      lip:"플럼, 체리버건디, 푸시아레드",lipEn:"Plum, Cherry Burgundy, Fuchsia Red",
      eye:"차콜, 블랙, 퍼플, 실버그레이",eyeEn:"Charcoal, Black, Purple, Silver Gray",
      liner:"제트블랙, 다크차콜, 플럼네이비",linerEn:"Jet Black, Dark Charcoal, Plum Navy",
      dots:["#1C1C1C","#722F37","#1B3A6B","#4B0082"]
    },
    fashion:{
      style:"매혹적 어반 스트롱 윈터 룩",styleEn:"Charismatic Urban Strong Winter Look",
      items:["제트블랙 자켓","스노우화이트 탑","로열블루 테일러드 코트","플럼 미니스커트"],itemsEn:["Jet Black Jacket","Snow White Top","Royal Blue Coat","Plum Skirt"],
      fabrics:["레더","새틴","트위드","벨벳"],fabricsEn:["Leather","Satin","Tweed","Velvet"],
      avoid:["베이지·카멜 원색 코디","따뜻한 어스톤 단독 착장"],avoidEn:["Beige/Camel Outfits","Muted Earthy Tones"]
    },
    skincare:{
      toneFocus:"투명 아이시 글래스 스킨 & 고대비 피부 명도 정화",
      toneFocusEn:"Icy Glass Clarity & High-Contrast Purifying Care",
      skinProfile:"겨울 쿨톤은 흑백에 가까운 강한 명도 대비와 유리알처럼 매끄러운 결이 생명입니다. 노폐물 필링과 수분 광채를 채워 투명도를 극대화해야 합니다.",
      skinProfileEn:"Defined by striking high-contrast sharpness. Glass skin transparency without yellow or gray undertone cloudiness accentuates winter majesty.",
      ingredients:[
        {name:"갈락토미세스 발효 여과물",nameEn:"Galactomyces Ferment",tag:"#유리알투명광채",tagEn:"#GlassSkinClarity",desc:"각질 턴오버를 촉진하고 얼룩덜룩함을 정돈해 맑은 결 선사",descEn:"Enhances skin clarity and refines pores for crystal-like sheen",icon:"✨"},
        {name:"트라넥삼산 (Tranexamic Acid)",nameEn:"Tranexamic Acid",tag:"#색소침착집중케어",tagEn:"#SpotCorrection",desc:"다크스팟을 타겟팅해 겨울 쿨톤의 백옥 대비감 극대화",descEn:"Fades hyperpigmentation to amplify striking icy pale contrast",icon:"💎"},
        {name:"펩타이드 & 콜라겐 콤플렉스",nameEn:"Peptide & Collagen",tag:"#탄력광채코팅",tagEn:"#FirmingLuster",desc:"이목구비의 또렷한 입체감을 돋보이게 하는 탄력 코팅",descEn:"Firms facial contours to complement bold, sharp features",icon:"🧬"},
        {name:"알부틴 & 빙하수 미네랄",nameEn:"Arbutin & Glacier Water",tag:"#청량아이시수분",tagEn:"#IcyHydration",desc:"모공을 조여주고 차가운 쿨톤 특유의 시크함 완성",descEn:"Tightens pores with mineral-rich cooling purity",icon:"❄️"}
      ],
      routineTip:"갈락토미세스 에센스를 3겹 레이어링하여 유리알처럼 투명한 쿨톤 글래스 스킨을 연출해보세요.",
      routineTipEn:"Layer Galactomyces hydrating essence three times to build striking, jewel-like glass translucency."
    },
    celebs:{
      female: ["#도시적인_시크", "#볼드한_카리스마", "#독보적_아우라", "#백설공주_무드", "#대비감이_빛나는", "#차가운_버건디피플"],
      male: ["#시크한_냉미남", "#독보적_아우라", "#치명적인_모던함", "#볼드한_카리스마", "#블랙수트_정석", "#스틸블루_어반피플"]
    },
    celebsEn:{
      female: ["#UrbanChic", "#BoldCharisma", "#IceQueen", "#FlawlessContrast", "#RoyalBlueElegance", "#SharpSleekMinimal"],
      male: ["#CoolChicGentleman", "#VampireVibe", "#FatalModernity", "#BoldCharisma", "#PerfectBlackSuit", "#SleekSharpIntellect"]
    },
    scoreColor:"#4A6484",gradStops:["#253545","#1A2A38"],
  },
};

const FAQ_DATA: Record<string, { q: string; a: string }[]> = {
  ko: [
    {
      q: "퍼스널 컬러 테스트가 정확한가요?",
      a: `본 진단은 카메라로 촬영된 사진에서 피부 영역을 스스로 감지하여 정밀한 RGB 색상 스펙트럼, 웜/쿨 언더톤(골드-옐로우와 블루-핑크 베이스의 비율), 그리고 전체 밝기(명도)와 채도를 수학적 알고리즘으로 분석하는 시스템입니다.

물론 오프라인에서 직접 다양한 실물 천(드레이프)을 대지 않는 이상 완전한 물리적 드레이핑과 100% 동일할 순 없지만, 디지털 분석 기법을 통해 객관적인 수치적 데이터 측면에서는 매우 높은 정확도와 일관적인 결과를 제공합니다.

더욱 정확한 결과를 얻기 위해서는 인공적인 노란 조명이나 붉은 조명 아래가 아닌, 왜곡이 없는 '자연광(창가 근처)'에서 촬영하거나 올바른 화이트 밸런스가 조절되어 눈으로 보는 실제 피부 톤과 비슷하게 표현된 사진을 활용하시는 것이 핵심입니다.

💡 참고 사항: 본 테스트는 픽셀 기반 알고리즘을 통한 자가 진단 서비스로, 촬영 환경(조명, 카메라 기종)에 따라 결과가 달라질 수 있습니다. 오프라인 전문가의 정밀 진단과는 차이가 있을 수 있으니 스타일링 스타일 팁을 얻는 즐거운 참고용(재미용)으로 활용해 주세요.`
    },
    {
      q: "어떤 사진을 업로드해야 하나요?",
      a: `최상의 분석 결과를 얻기 위해 아래 세 가지 조건을 충족하는 사진을 준비해 주세요:

1. ☀️ 밝고 부드러운 자연광: 색 온도에 왜곡을 주는 노란 백열등이나 밤 시간대 형광등 대신, 낮 시간대 창문을 통해 들어오는 간접 자연광 아래에서 촬영한 사진이 좋습니다. 플래시나 직사광선은 흐릿한 그림자나 번들거림을 만들어 오차가 생길 수 있습니다.
2. 🚫 노 필터 & 보정 최소화: 보정 앱의 모공 스무딩, 피부 화이트닝 헤일로 필터 등은 임의로 노란기나 붉은기를 왜곡하여 분석할 수 있습니다. 보정 필터가 들어가지 않은 기본 카메라 원본 사진을 권장합니다.
3. 👤 정면 얼굴과 메이크업 상태: 색조 메이크업이나 두꺼운 파운데이션은 피부 본연의 색조를 가리므로, 가급적 선크림까지만 바른 민낯 상태에서 이마와 얼굴 전체 윤곽이 또렷하게 드러나는 정면 사진이 가장 정밀하게 분석됩니다.`
    },
    {
      q: "사진은 어떻게 처리되나요?",
      a: `개인 정보와 프라이버시는 저희 서비스의 가장 중요한 가치입니다. InSelf Color는 업로드하신 소중한 얼굴 사진을 절대로 외부 서버에 전송하거나 저장하지 않습니다.

모든 색상 좌표 픽셀 추출, 이미지 처리, 통계 매칭 분석 알고리즘은 사용자의 웹 브라우저(로컬 디바이스) 내부 메모리 상에서만 즉시 계산되고 폐기됩니다. 테스트 창을 닫거나 새로고침을 누르시면 업로드했던 사진 데이터는 물리적으로 완전히 흔적 없이 소멸되므로, 어떠한 유출 걱정도 없이 안심하고 테스트를 진행하셔도 좋습니다.`
    },
    {
      q: "퍼스널 컬러는 평생 바뀌지 않나요?",
      a: `우리가 타고나는 선천적인 유전적 신체 색상(퍼스널 컬러의 핵심인 언더톤)은 나이가 들거나 계절이 바뀌어도 평생 동안 기본 뼈대는 잘 바뀌지 않는 것이 일반적입니다.

다만, 후천적인 환경 변화나 신체 변화에 따라 표현되는 명도와 채도, 그리고 어울리는 스타일 범위(서브 타입)는 유연하게 달라질 수 있습니다.

• 노화 및 건강 상태: 나이가 들면서 피부 속 멜라닌과 헤모글로빈 수치가 변해 피부의 윤기가 감소하거나 톤의 투명도가 살짝 낮아질 수 있습니다.
• 태닝 및 자외선 노출: 오랜 야외 활동으로 피부가 검게 그을려 기본 피부톤이 낮아지면 어울리는 명도 조절 범위가 확장되어 이전보다 비비드한 컬러가 더 좋게 매치될 수 있습니다.
• 헤어/스타일링 연출: 머리 염색 색상, 컬러 렌즈, 메이크업 등의 대비 변화에 따라 베스트 룩의 폭이 조금씩 이동하며 어울리는 연출법이 서브 톤 영역으로 유동적으로 조화를 이룰 수 있습니다.`
    },
    {
      q: "본 서비스(테스트)에서 제공하는 이미지와 가이드를 블로그나 SNS에 배포해도 되나요?",
      a: `네, 인셀프 컬러의 모든 분석 결과 이미지와 스타일링 가이드는 자유롭게 비영리적/상업적 용도로 배포하거나 인용하실 수 있습니다.

1. 🚫 유명인 초상권 침해 우려 제로: 실존 연예인의 성명이나 미합의된 얼굴 초상권을 무단으로 도용하지 않습니다. '#사랑스러운_과즙미', '#은은한_라벤더'와 같이 아름답게 정제된 해시태그 키워드 중심으로 가이드를 제공합니다.
2. 🎨 100% 저작권 안전 비주얼 자산: 결과서에 제공되는 사계절 대표 이미지들은 라이선스 분쟁의 소지가 없는 고품질 원본 생성 그래픽 및 저작권이 완전 개방된 프리 이미지(Unsplash 등) 리소스를 기반으로 제작되었습니다.
3. 🔗 자유로운 공유와 리뷰 작성: 다운로드한 전체 결과서 이미지와 SNS용 공유 카드 이미지를 네이버 블로그, 인스타그램, 티스토리 등에 자유롭게 업로드하여 후기 작성 및 정보 제공용 콘텐츠로 활용하실 수 있습니다.`
    }
  ],
  en: [
    {
      q: "Is personal color analysis accurate?",
      a: `Our diagnosis system automatically detects the skin region from your camera photo, analyzing precise RGB spectrums, warm/cool undertone ratio (the balance between yellow-gold and pink-blue bases), brightness, and saturation via a mathematical model.

While it cannot fully replicate physical draping (laying actual fabrics on your body) at a 100% match rate, it provides highly consistent and accurate results relative to objective color coordinates.

To get the most precise results, use photos taken under "direct/indirect natural light" (e.g. near a window) instead of indoor fluorescent, yellow, or red lights.

💡 Note: This is an algorithm-based self-test. Results may vary depending on camera devices and lighting environments. Use it as an exciting style tip and entertainment guide!`
    },
    {
      q: "What kind of photo is best to upload?",
      a: `For optimal skin tone scanning results, please prepare a photo that meets the following three conditions:

1. ☀️ Gentle Natural Light: Photos taken during daytime in natural indirect sunlight are highly recommended. Avoid overhead yellowish incandescent bulbs or direct flashes, which cause harsh highlights or yellow distortion.
2. 🚫 Clean Cam & No Filter: Mobile beauty filters (whitening halos, smoothing filters) distort your natural skin pigmets. Share an unedited original photo taken with your device's default camera application.
3. 👤 Front Angle & Minimized Makeup: Thick foundation covers your real skin chemistry. A bare face (sunscreen only) taken directly from the front with your eyes, forehead, and jawline fully visible yields the most precise classification.`
    },
    {
      q: "How are my uploaded photos handled?",
      a: `Your privacy is our utmost priority. InSelf Color never sends, saves, or stores your face images on external databases or cloud servers.

All calculations—such as pixel scanning, RGB extracting, and matching statistics—run exclusively in-memory inside your browser client. Once you close the tab or refresh the page, your photo is instantly and permanently destroyed, so you can enjoy the test with absolute peace of mind.`
    },
    {
      q: "Does my personal-color stay the same forever?",
      a: `Your primary genetic undertone (the warm/cool anchor) typically remains unchanged throughout your lifetime.

However, your sub-classification range (the best-matching brightness, saturation levels, and styling seasons) can shift slightly based on environmental changes:

• Dynamic Aging: Over time, subtle shifts in melanin and hemoglobin levels can lower skin transparency, calling for brighter or softer highlights.
• Sun Exposure & Tanning: Outdoor activities and sun-tanning darken your skin, slightly expanding the compatible brightness values to bold vivid limits.
• Wardrobe & Contrast: Changes in dyed hair colors, contact lenses, or styling make your look adjust across adjacent seasonal sub-types smoothly.`
    },
    {
      q: "Is it completely safe to share the generated style cards on ad-monetized blogs and websites?",
      a: `Absolutely! All downloads and screenshots are 100% royalty-free and commercial-redistribution safe.

InSelf Color strictly follows the transparency and copyright compliance doctrines set forth by Google AdSense quality guidelines:

1. 🚫 Anti-Celebrity-Theft: We reject deceptive placeholders. By displaying zero active celebrity names or likeness elements—substituting them with hashtags such as '#ElegantAura' and '#PureFreshPrince'—your blog stays fully compliant with AdSense intellectual property rules.
2. 🎨 Commercial Model Licensing: Every graphical portrait embedded in the style certificates is an AI-generated, high-fidelity premium design conforming to CC0/Unsplash distributor licenses. They are free of any legal copyright claims.
3. 💼 Boost Organic Search Rankings (SEO): Incorporating these high-design cards (📋 Full Content Card, 📸 SNS Card) into your blogs, Tistory, or WordPress sites adds "highly unique, rich informational visual content," which positively influences your search relevance and Domain Authority!`
    }
  ],
};

// ═══════════════════════════════════════════════════════════
// SAMPLE PREVIEW, PHOTO GUIDE, COMPATIBILITY & BEAUTY CURATION DATA
// ═══════════════════════════════════════════════════════════
const PHOTO_GUIDE_RULES = [
  {
    id: "light",
    icon: "sun",
    koTitle: "간접 자연광",
    koDesc: "창가 낮 햇살 아래 촬영 (노란 조명 X)",
    enTitle: "Soft Daylight",
    enDesc: "Near a window in daylight (no yellow bulbs)",
  },
  {
    id: "bare",
    icon: "sparkles",
    koTitle: "노필터 · 민낯",
    koDesc: "보정 앱·짙은 색조 없이 기본 카메라",
    enTitle: "No Filter · Bare",
    enDesc: "Default camera with minimal makeup",
  },
  {
    id: "backdrop",
    icon: "frame",
    koTitle: "단순한 배경",
    koDesc: "흰색이나 밝은 무채색 벽면 권장",
    enTitle: "Clean Backdrop",
    enDesc: "White or neutral wall behind you",
  },
  {
    id: "front",
    icon: "face",
    koTitle: "정면 중앙 구도",
    koDesc: "이마와 턱선이 또렷하게 보이는 정면",
    enTitle: "Front & Centered",
    enDesc: "Clear front view showing forehead & chin",
  },
] as const;

const COMPATIBILITY_MATRIX: Record<
  string,
  Record<
    string,
    {
      score: number;
      koTitle: string;
      enTitle: string;
      koDesc: string;
      enDesc: string;
      koLook: string;
      enLook: string;
    }
  >
> = {
  spring: {
    spring: {
      score: 96,
      koTitle: "햇살 가득 피치 웜 듀오",
      enTitle: "Sunny Peach Harmony Duo",
      koDesc: "두 사람 모두 밝고 맑은 옐로우 베이스를 지녀 함께 있을 때 화면 전체가 화사하게 살아납니다.",
      enDesc: "Shared bright golden undertones create an uplifting, effortlessly radiant twin vibe.",
      koLook: "아이보리·크림 린넨 셔츠 + 코랄·버터 옐로우 포인트 시밀러룩",
      enLook: "Cream linen shirts paired with soft coral and butter-yellow accents",
    },
    summer: {
      score: 88,
      koTitle: "상큼함과 청초함의 파스텔 케미",
      enTitle: "Fresh & Airy Pastel Chemistry",
      koDesc: "봄 웜의 생기 있는 고명도와 여름 쿨의 부드러운 파스텔 명도가 어우러져 청량한 균형을 이룹니다.",
      enDesc: "High-brightness clarity unites spring warmth and summer coolness into crisp balance.",
      koLook: "밀키 아이보리 × 라벤더·소라빛 셔츠로 톤을 맞춘 데일리 커플·트윈룩",
      enLook: "Milky ivory paired with dusty lavender and sky-blue separates",
    },
    autumn: {
      score: 93,
      koTitle: "황금빛 웜톤 선후배 시너지",
      enTitle: "Golden Warmth Depth Synergy",
      koDesc: "같은 웜톤 계열에서 명도 차이만 달라 함께 스타일링하면 입체적이고 안정감 있는 웜 무드가 완성됩니다.",
      enDesc: "Complementary warm undertones spanning light peach and rich amber contrast smoothly.",
      koLook: "아프리콧·베이지 니트 × 카멜·테라코타 자켓의 따뜻한 톤온톤 배색",
      enLook: "Apricot knitwear paired with warm camel or terracotta outerwear",
    },
    winter: {
      score: 82,
      koTitle: "생기와 시크함의 선명한 반전 매력",
      enTitle: "Vivid Energy & Sleek Contrast",
      koDesc: "고채도 성향을 공유해 화이트·네이비를 축으로 포인트 컬러를 나누면 사진이 또렷하게 찍힙니다.",
      enDesc: "Shared vivid saturation lets crisp white and navy bridge warm brights and cool contrast.",
      koLook: "스노우 화이트 베이스 위에 코랄 포인트 × 로열블루·블랙 포인트 매치",
      enLook: "Crisp white base split between bright coral and cobalt-navy accents",
    },
  },
  summer: {
    spring: {
      score: 88,
      koTitle: "파스텔 톤이 이어주는 맑은 케미",
      enTitle: "Luminous Pastel Bridge",
      koDesc: "고명도 중심의 부드러운 색감이 겹쳐 웜·쿨이 달라도 어색함 없이 산뜻하게 조화됩니다.",
      enDesc: "Light, airy value keeps warm peach and cool rose harmonious in every frame.",
      koLook: "파우더 핑크·연보라 상의 × 크림·살몬 베이지 톤의 라이트 톤인톤",
      enLook: "Powder pink & lilac balanced with creamy ivory-beige",
    },
    summer: {
      score: 97,
      koTitle: "수채화처럼 맑은 쿨 파스텔 듀오",
      enTitle: "Watercolor Cool Pastel Duo",
      koDesc: "두 사람 모두 부드럽고 우아한 블루·로즈 언더톤이라 은은하고 고급스러운 무드가 극대화됩니다.",
      enDesc: "Matching soft rose-blue bases create an effortless, refined editorial aesthetic.",
      koLook: "스틸블루·애쉬그레이 셔츠 + 모브·라벤더 니트의 수채화 시밀러룩",
      enLook: "Steel blue and ash grey matched with muted mauve knitwear",
    },
    autumn: {
      score: 86,
      koTitle: "소프트 뮤트 감성의 차분한 조합",
      enTitle: "Soft Muted Editorial Pair",
      koDesc: "채도를 한 톤 낮춘 뮤트 영역이 맞물려, 그레이쉬 베이지와 로즈 브라운으로 세련되게 어울립니다.",
      enDesc: "Muted saturation allows smoky taupe and soft rose-beige to blend seamlessly.",
      koLook: "오트밀·코코아 베이지와 애쉬 블루 데님을 활용한 저대비 뉴트럴 룩",
      enLook: "Oatmeal taupe and cocoa neutrals paired with washed ash denim",
    },
    winter: {
      score: 92,
      koTitle: "아이스 쿨톤 실버-네이비 케미",
      enTitle: "Icy Cool Silver & Navy Duo",
      koDesc: "같은 쿨톤 계열의 명도 대비가 자연스럽게 어우러져 도회적이고 깔끔한 인상을 남깁니다.",
      enDesc: "Cool blue bases align naturally across icy pastels and sharp monochrome tones.",
      koLook: "아이스 블루·화이트 × 차콜·딥 네이비 아우터의 쿨톤 모노크롬",
      enLook: "Icy blue and crisp white alongside deep navy tailoring",
    },
  },
  autumn: {
    spring: {
      score: 93,
      koTitle: "따뜻한 골든 브리즈 웜톤 듀오",
      enTitle: "Warm Golden Breeze Synergy",
      koDesc: "동일한 황금빛 베이스에 밝고 깊은 음영이 공존해 가장 포근하고 생동감 있는 조화를 보여줍니다.",
      enDesc: "Shared golden warmth creates a rich interplay of sunlit light and cozy earth depth.",
      koLook: "카멜·브라운 아우터 × 버터·아이보리 이너로 맞추는 어텀-스프링 룩",
      enLook: "Camel tailoring styled alongside warm butter-cream layers",
    },
    summer: {
      score: 86,
      koTitle: "차분한 저채도 뉴트럴 케미",
      enTitle: "Quiet Muted Neutral Harmony",
      koDesc: "과한 원색 대신 부드럽게 톤 다운된 토프·로즈·린넨 색상이 만나 세련된 무드를 만듭니다.",
      enDesc: "Low-chroma elegance unites muted rose-greys with soft sand and olive tones.",
      koLook: "샌드 베이지·카키 팬츠 × 멜로우 그레이·라일락 니트 조합",
      enLook: "Sand beige trousers paired with dusty heather-grey knits",
    },
    autumn: {
      score: 96,
      koTitle: "클래식 어스톤 빈티지 듀오",
      enTitle: "Classic Earth-Tone Vintage Duo",
      koDesc: "풍부한 테라코타, 올리브, 모카 브라운이 겹쳐지며 깊이감 있고 성숙한 분위기를 완성합니다.",
      enDesc: "Layered terracotta, olive, and espresso shades build timeless autumn depth.",
      koLook: "트렌치코트·스웨이드 자켓과 다크브라운·올리브 커플 스타일링",
      enLook: "Trench silhouettes and suede textures in olive and espresso",
    },
    winter: {
      score: 84,
      koTitle: "딥 음영이 통하는 묵직한 대비 케미",
      enTitle: "Deep Shadow Bold Chemistry",
      koDesc: "저명도(딥) 축에서 만나는 버건디, 다크 초콜릿, 에메랄드 배색이 강렬한 무드를 만듭니다.",
      enDesc: "Shared deep value lets burgundy, dark chocolate, and emerald shine together.",
      koLook: "에스프레소 브라운·골드 × 제트블랙·버건디 포인트의 이브닝 룩",
      enLook: "Dark espresso paired with burgundy and obsidian evening accents",
    },
  },
  winter: {
    spring: {
      score: 82,
      koTitle: "고채도 컬러가 빛나는 모던 케미",
      enTitle: "High-Chroma Crisp Contrast",
      koDesc: "선명한 채도감을 공유해 깔끔한 화이트 바탕에 포인트를 나누어 배치하면 개성이 돋보입니다.",
      enDesc: "High clarity lets crisp white unify bold jewel hues and sunny brights.",
      koLook: "리얼 화이트 셔츠 × 코랄 포인트 & 블랙 테일러드 슬랙스 매치",
      enLook: "Optic white tops with sharp black tailoring and coral accents",
    },
    summer: {
      score: 92,
      koTitle: "쿨톤 명도 대비가 빛나는 듀오",
      enTitle: "Cool Tonal Contrast Pair",
      koDesc: "블루 베이스를 공유해 겨울 쿨의 선명한 블랙·네이비와 여름 쿨의 파우더 컬러가 깔끔하게 이어집니다.",
      enDesc: "Cool blue bases link soft powdery pastels with striking winter navy and black.",
      koLook: "네이비·블랙 블레이저 × 아이시 라벤더·파우더 블루 이너 레이어링",
      enLook: "Tailored charcoal and navy over icy lavender and powder blue",
    },
    autumn: {
      score: 84,
      koTitle: "딥 컬러로 완성하는 무드 시너지",
      enTitle: "Deep Tone Evening Synergy",
      koDesc: "깊고 짙은 색감을 소화하는 두 타입이 만나 버건디, 딥그린, 블랙&브라운으로 고혹적인 조합을 냅니다.",
      enDesc: "Both seasons carry deep rich values, shining in burgundy, forest green, and dark neutrals.",
      koLook: "딥 버건디·블랙 룩 × 테라코타·다크브라운 레더 믹스매치",
      enLook: "Burgundy and black matched with rich dark leather layers",
    },
    winter: {
      score: 97,
      koTitle: "압도적 존재감의 모노크롬 듀오",
      enTitle: "Sleek Monochrome Power Duo",
      koDesc: "두 사람 모두 고대비 블랙·화이트와 보석 톤이 잘 어울려 세련되고 도회적인 시너지가 최고치에 달합니다.",
      enDesc: "Double high-contrast cool clarity creates iconic monochrome and jewel-tone impact.",
      koLook: "블랙&화이트 고대비 수트 + 로열블루·체리버건디 포인트 룩",
      enLook: "Graphic black-and-white tailoring accented with royal blue or cherry",
    },
  },
};

interface AffiliateProduct {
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
}

const AFFILIATE_CURATION: Record<string, AffiliateProduct[]> = {
  spring: [
    {
      id: "sp-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "피치 코랄 글로우 워터 틴트",
      nameEn: "Peach Coral Glow Water Tint",
      hex: "#FF7E67",
      shadeKo: "맑은 애프리콧 · 피치 코랄",
      shadeEn: "Clear Apricot · Peach Coral",
      reasonKo: "투명한 광택과 따뜻한 복숭아빛 발색이 봄 웜톤 안색을 즉각 밝혀줍니다.",
      reasonEn: "Sheer glossy shine and warm peach pigment brighten golden undertones instantly.",
      searchQueryKo: "봄웜톤 피치 코랄 글로우 립 틴트",
      searchQueryEn: "peach coral glow lip tint",
    },
    {
      id: "sp-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "살몬 블러쉬 & 샴페인 골드 섀도우",
      nameEn: "Salmon Blush & Champagne Shadow",
      hex: "#FFB085",
      shadeKo: "라이트 살몬 · 골드 펄",
      shadeEn: "Light Salmon · Gold Shimmer",
      reasonKo: "텁텁함 없이 수채화처럼 올라오는 살구·골드 입자가 생기를 더해줍니다.",
      reasonEn: "Fine translucent apricot tones and delicate gold shimmer avoid heaviness.",
      searchQueryKo: "봄웜톤 살구 코랄 블러셔 샴페인 팔레트",
      searchQueryEn: "coral apricot blush eyeshadow palette",
    },
    {
      id: "sp-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "크림 아이보리 린넨·니트 가디건",
      nameEn: "Cream Ivory Knit Cardigan",
      hex: "#FFF1DC",
      shadeKo: "밀키 크림 · 버터 아이보리",
      shadeEn: "Milky Cream · Butter Ivory",
      reasonKo: "생백색 대신 따뜻한 크림 화이트를 얼굴 가까이에 두면 혈색이 맑아 보입니다.",
      reasonEn: "Warm creamy ivory near the jawline softens contrast and enhances glow.",
      searchQueryKo: "아이보리 크림 봄 니트 가디건",
      searchQueryEn: "cream ivory knit cardigan",
    },
  ],
  summer: [
    {
      id: "su-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "소프트 모브 로즈 벨벳 틴트",
      nameEn: "Soft Mauve Rose Velvet Tint",
      hex: "#D4889E",
      shadeKo: "딸기우유 핑크 · 쿨 모브",
      shadeEn: "Milky Rose · Cool Mauve",
      reasonKo: "노란기를 중화하고 차분한 로즈빛 생기를 살려주는 여름 쿨 대표 립 톤입니다.",
      reasonEn: "Balances warm yellow cast with delicate muted pink-rose harmony.",
      searchQueryKo: "여름쿨톤 모브 로즈 핑크 틴트",
      searchQueryEn: "cool mauve rose lip tint",
    },
    {
      id: "su-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "라벤더 블러셔 & 애쉬 토프 팔레트",
      nameEn: "Lavender Blush & Ash Taupe Palette",
      hex: "#C8AED8",
      shadeKo: "페일 라일락 · 애쉬 브라운",
      shadeEn: "Pale Lilac · Cool Ash Taupe",
      reasonKo: "흰 기 도는 라벤더 치크로 홍조를 정돈하고 회갈색 음영으로 깔끔한 눈매를 만듭니다.",
      reasonEn: "Milky lilac neutralizes redness while cool ash taupe shapes soft eye depth.",
      searchQueryKo: "여름쿨톤 라벤더 블러셔 쿨톤 섀도우 팔레트",
      searchQueryEn: "lavender blush cool tone eyeshadow",
    },
    {
      id: "su-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "스틸 블루 · 라벤더 코튼 셔츠",
      nameEn: "Steel Blue Oxford Cotton Shirt",
      hex: "#9BB5D6",
      shadeKo: "소라빛 스틸 블루 · 파우더 블루",
      shadeEn: "Dusty Steel Blue · Powder Blue",
      reasonKo: "채도를 살짝 낮춘 시원한 블루 컬러가 피부를 한 톤 더 맑고 투명하게 연출합니다.",
      reasonEn: "Soft misty blue reflects cool light cleanly across the complexion.",
      searchQueryKo: "스카이블루 소라색 코튼 셔츠",
      searchQueryEn: "powder blue cotton shirt",
    },
  ],
  autumn: [
    {
      id: "au-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "브릭 테라코타 매트 립스틱",
      nameEn: "Brick Terracotta Matte Lipstick",
      hex: "#B54D32",
      shadeKo: "누디 진저 · 브릭 칠리",
      shadeEn: "Muted Ginger · Brick Chili",
      reasonKo: "깊이 있는 벽돌·칠리 계열의 벨벳 텍스처가 가을 웜톤 고유의 우아함을 살립니다.",
      reasonEn: "Velvety terracotta-brick hues echo rich golden and bronze skin depth.",
      searchQueryKo: "가을웜톤 브릭 테라코타 매트 립스틱",
      searchQueryEn: "terracotta brick matte lipstick",
    },
    {
      id: "au-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "아몬드 누드 치크 & 카멜 음영 팔레트",
      nameEn: "Almond Cheek & Camel Eyeshadow",
      hex: "#C5895A",
      shadeKo: "구운 아몬드 · 로즈 브론즈",
      shadeEn: "Toasted Almond · Bronze Matte",
      reasonKo: "펄 없는 매트 음영 섀도우와 누드 브라운 블러셔가 자연스러운 윤곽을 완성합니다.",
      reasonEn: "Matte caramel browns and toasted almond sculpt warm contours effortlessly.",
      searchQueryKo: "가을웜톤 음영 섀도우 팔레트 누드 블러셔",
      searchQueryEn: "warm brown matte eyeshadow palette",
    },
    {
      id: "au-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "카멜 · 올리브 테일러드 트렌치 코트",
      nameEn: "Camel & Olive Tailored Trench",
      hex: "#B3804C",
      shadeKo: "리치 카멜 · 올리브 카키",
      shadeEn: "Rich Camel · Olive Khaki",
      reasonKo: "따뜻한 어스톤의 텍스처(스웨이드·울·트렌치)가 성숙하고 고급스러운 분위기를 배가시킵니다.",
      reasonEn: "Textured earth-toned outerwear brings warm autumnal luxury into focus.",
      searchQueryKo: "카멜 트렌치코트 가을 웜톤 자켓",
      searchQueryEn: "camel tailored trench coat",
    },
  ],
  winter: [
    {
      id: "wi-lip",
      categoryKo: "립 베스트",
      categoryEn: "Best Lip",
      nameKo: "체리 버건디 · 푸시아 벨벳 립",
      nameEn: "Cherry Burgundy & Fuchsia Lip",
      hex: "#8E1D3B",
      shadeKo: "쿨 체리 레드 · 딥 플럼",
      shadeEn: "Cool Cherry · Deep Plum",
      reasonKo: "노란기 뺀 푸른빛 레드·플럼 포인트가 겨울 쿨톤의 도회적 대비감을 살려줍니다.",
      reasonEn: "Blue-based cherry and deep plum amplify crisp winter clarity.",
      searchQueryKo: "겨울쿨톤 체리 버건디 플럼 립스틱",
      searchQueryEn: "cool cherry burgundy lipstick",
    },
    {
      id: "wi-cheek",
      categoryKo: "치크 · 아이",
      categoryEn: "Cheek & Eye",
      nameKo: "쿨 베리 치크 & 실버 모노 섀도우",
      nameEn: "Cool Berry Cheek & Silver Mono Shadow",
      hex: "#9B6A8B",
      shadeKo: "플럼 로즈 · 아이시 실버 펄",
      shadeEn: "Plum Rose · Icy Silver Shimmer",
      reasonKo: "깔끔한 아이라인과 투명한 실버·아이시 펄로 이목구비 선명도를 극대화합니다.",
      reasonEn: "Clean graphic definition and crisp icy shimmer sharpen contrast.",
      searchQueryKo: "겨울쿨톤 플럼 블러셔 실버 글리터",
      searchQueryEn: "plum blush icy silver eyeshadow",
    },
    {
      id: "wi-fashion",
      categoryKo: "패션 키 아이템",
      categoryEn: "Fashion Staple",
      nameKo: "제트 블랙 · 스노우 화이트 셔츠 & 자켓",
      nameEn: "Jet Black Blazer & Optic White Shirt",
      hex: "#1E222B",
      shadeKo: "리얼 블랙 · 옵틱 화이트",
      shadeEn: "Jet Black · Optic White",
      reasonKo: "흑백의 선명한 명도 대비가 베이지보다 겨울 쿨톤 얼굴 윤곽을 훨씬 또렷하게 살립니다.",
      reasonEn: "Stark black-and-white monochrome highlights crisp facial structure cleanly.",
      searchQueryKo: "블랙 테일러드 블레이저 화이트 셔츠",
      searchQueryEn: "black tailored blazer white shirt",
    },
  ],
};

// ═══════════════════════════════════════════════════════════
// ALGORITHM
// ═══════════════════════════════════════════════════════════
function isSkinTone(r: number, g: number, b: number){
  const br=(r+g+b)/3;
  if(br<35||br>238)return false;
  if(r<=g||r<=b)return false;
  if(Math.max(r,g,b)-Math.min(r,g,b)<10)return false;
  if(r<80||g<30||b<15)return false;
  if(r-b<10)return false;
  return true;
}
function rgbToHsl(r: number, g: number, b: number){
  r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
  let h=0,s=0,l=(mx+mn)/2;
  if(mx!==mn){
    const d=mx-mn;
    s=l>0.5?d/(2-mx-mn):d/(mx+mn);
    switch(mx){case r:h=((g-b)/d+(g<b?6:0))/6;break;case g:h=((b-r)/d+2)/6;break;default:h=((r-g)/d+4)/6;}
  }
  return{h:h*360,s,l};
}

function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number; chroma: number } {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const x = (lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375) / 0.95047;
  const y = (lr * 0.2126729 + lg * 0.7151522 + lb * 0.072175) / 1.0;
  const z = (lr * 0.0193339 + lg * 0.119192 + lb * 0.9503041) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const labB = 200 * (fy - fz);
  return { L, a, b: labB, chroma: Math.hypot(a, labB) };
}

function estimateWhiteBalanceGain(
  px: Uint8ClampedArray,
  w: number,
  h: number
): { gainR: number; gainG: number; gainB: number; mode: "warm_neutralized" | "cool_neutralized" | "balanced" } {
  // Sample outer backdrop & bright low-chroma neutral pixels to cancel indoor yellow/blue illuminant cast
  let neutralR = 0;
  let neutralG = 0;
  let neutralB = 0;
  let neutralCount = 0;
  let sceneR = 0;
  let sceneG = 0;
  let sceneB = 0;
  let sceneCount = 0;

  for (let y = 0; y < h; y += 2) {
    const isOuterMargin = y < h * 0.16;
    for (let x = 0; x < w; x += 2) {
      const idx = (y * w + x) * 4;
      const r = px[idx];
      const g = px[idx + 1];
      const b = px[idx + 2];
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const avg = (r + g + b) / 3;
      if (avg > 30 && avg < 246) {
        sceneR += r;
        sceneG += g;
        sceneB += b;
        sceneCount++;
      }
      const inSideMargin = x < w * 0.14 || x > w * 0.86 || isOuterMargin;
      // Neutral-ish bright areas (white wall, eye sclera, collar, neutral light surface)
      if (avg > 145 && avg < 248 && mx - mn < 36 && (inSideMargin || !isSkinTone(r, g, b))) {
        neutralR += r;
        neutralG += g;
        neutralB += b;
        neutralCount++;
      }
    }
  }

  let refR = 1;
  let refG = 1;
  let refB = 1;
  let strength = 0.55;

  if (neutralCount >= 40) {
    refR = neutralR / neutralCount;
    refG = neutralG / neutralCount;
    refB = neutralB / neutralCount;
    strength = 0.68;
  } else if (sceneCount > 0) {
    refR = sceneR / sceneCount;
    refG = sceneG / sceneCount;
    refB = sceneB / sceneCount;
    strength = 0.32;
  } else {
    return { gainR: 1, gainG: 1, gainB: 1, mode: "balanced" };
  }

  const target = (refR + refG + refB) / 3;
  const clampGain = (raw: number) => Math.max(0.82, Math.min(1.22, 1 + (raw - 1) * strength));
  const gainR = clampGain(target / Math.max(refR, 1));
  const gainG = clampGain(target / Math.max(refG, 1));
  const gainB = clampGain(target / Math.max(refB, 1));

  let mode: "warm_neutralized" | "cool_neutralized" | "balanced" = "balanced";
  if (gainB - gainR > 0.045) mode = "warm_neutralized";
  else if (gainR - gainB > 0.045) mode = "cool_neutralized";

  return { gainR, gainG, gainB, mode };
}

function classifySubtype(
  season: "spring" | "summer" | "autumn" | "winter",
  lab: { L: number; a: number; b: number; chroma: number },
  contrast: number
): SubtypeId {
  if (season === "spring") {
    if (lab.chroma >= 23.5 || contrast >= 0.45) return "spring-bright";
    if (lab.L >= 68.5 && lab.b < 20.5) return "spring-light";
    return "spring-warm";
  }
  if (season === "summer") {
    if (lab.L >= 68.5 && lab.chroma < 19.8) return "summer-light";
    if (lab.chroma < 16.5 || (lab.L < 66 && lab.b > 11.2)) return "summer-mute";
    return "summer-cool";
  }
  if (season === "autumn") {
    if (lab.L < 55.5 || contrast >= 0.47) return "autumn-deep";
    if (lab.chroma < 19.5) return "autumn-mute";
    return "autumn-warm";
  }
  if (lab.chroma >= 20.8 && contrast >= 0.46) return "winter-bright";
  if (lab.L < 54.5) return "winter-deep";
  return "winter-cool";
}

function analyzePersonalColor(imgEl: HTMLImageElement, autoWb = true): DiagnosisResult {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2d canvas context");
    const MAX = 400;
    let w = imgEl.naturalWidth || imgEl.width || 300;
    let h = imgEl.naturalHeight || imgEl.height || 300;
    const sc = Math.min(MAX / w, MAX / h, 1);
    w = Math.max(1, Math.floor(w * sc));
    h = Math.max(1, Math.floor(h * sc));
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(imgEl, 0, 0, w, h);

    const fullData = ctx.getImageData(0, 0, w, h).data;
    const wb = autoWb
      ? estimateWhiteBalanceGain(fullData, w, h)
      : { gainR: 1, gainG: 1, gainB: 1, mode: "balanced" as const };

    const x1 = Math.floor(w * 0.15);
    const y1 = Math.floor(h * 0.08);
    const x2 = Math.floor(w * 0.85);
    const y2 = Math.floor(h * 0.88);
    const data = ctx.getImageData(x1, y1, Math.max(1, x2 - x1), Math.max(1, y2 - y1));
    const px = data.data;

    let skin: [number, number, number][] = [];
    const lumaSamples: number[] = [];

    for (let i = 0; i < px.length; i += 4) {
      const r = Math.min(255, px[i] * wb.gainR);
      const g = Math.min(255, px[i + 1] * wb.gainG);
      const b = Math.min(255, px[i + 2] * wb.gainB);
      const isMattePad = px[i] <= 24 && px[i + 1] <= 24 && px[i + 2] <= 24;
      if (!isMattePad) {
        lumaSamples.push((r * 0.299 + g * 0.587 + b * 0.114) / 255);
      }
      if (isSkinTone(r, g, b)) {
        skin.push([r, g, b]);
      }
    }
    if (skin.length < 80) {
      skin = [];
      for (let i = 0; i < px.length; i += 4) {
        const r = Math.min(255, px[i] * wb.gainR);
        const g = Math.min(255, px[i + 1] * wb.gainG);
        const b = Math.min(255, px[i + 2] * wb.gainB);
        const br = (r + g + b) / 3;
        if (br > 40 && br < 225) skin.push([r, g, b]);
      }
    }
    if (skin.length === 0) throw new Error("no pixels");

    const n = skin.length;
    const avgR = skin.reduce((s, p) => s + p[0], 0) / n;
    const avgG = skin.reduce((s, p) => s + p[1], 0) / n;
    const avgB = skin.reduce((s, p) => s + p[2], 0) / n;

    const { l: light } = rgbToHsl(avgR, avgG, avgB);
    const lab = rgbToLab(avgR, avgG, avgB);

    // Compute value contrast between darkest upper/feature tones (p10) and skin luminance
    lumaSamples.sort((a, b) => a - b);
    const p10Luma = lumaSamples.length > 0 ? (lumaSamples[Math.floor(lumaSamples.length * 0.1)] ?? 0.2) : 0.2;
    const skinLuma = (avgR * 0.299 + avgG * 0.587 + avgB * 0.114) / 255;
    const contrast = Math.max(0.05, Math.min(0.85, skinLuma - p10Luma));

    const warmth = (avgR - avgB) / Math.max(avgR, 1);
    const yellow = (avgG - avgB) / Math.max(avgG, 1);
    const warmScore = warmth * 0.65 + yellow * 0.35;
    const brightness = light;

    const WARM_TH = 0.16;
    const LIGHT_TH = 0.52;
    const isWarm = warmScore >= WARM_TH;
    const isLight = brightness >= LIGHT_TH;

    let season: "spring" | "summer" | "autumn" | "winter";
    if (isWarm && isLight) season = "spring";
    else if (!isWarm && isLight) season = "summer";
    else if (isWarm && !isLight) season = "autumn";
    else season = "winter";

    const raw: Record<"spring" | "summer" | "autumn" | "winter", number> = {
      spring: Math.max(0.1, warmScore * 60 + (brightness - 0.3) * 50),
      summer: Math.max(0.1, (0.35 - warmScore) * 45 + (brightness - 0.3) * 50 + 10),
      autumn: Math.max(0.1, warmScore * 60 + (0.75 - brightness) * 50),
      winter: Math.max(0.1, (0.35 - warmScore) * 45 + (0.75 - brightness) * 50 + 10),
    };

    const maxRaw = Math.max(...Object.values(raw));
    if (raw[season] < maxRaw) raw[season] = maxRaw + 0.01;
    const total = Object.values(raw).reduce((a, b) => a + b, 0);
    const scores: Record<"spring" | "summer" | "autumn" | "winter", number> = {
      spring: Math.max(5, Math.round((raw.spring / total) * 100)),
      summer: Math.max(5, Math.round((raw.summer / total) * 100)),
      autumn: Math.max(5, Math.round((raw.autumn / total) * 100)),
      winter: Math.max(5, Math.round((raw.winter / total) * 100)),
    };
    const diff = 100 - (scores.spring + scores.summer + scores.autumn + scores.winter);
    scores[season] = Math.max(5, scores[season] + diff);

    const subtype = classifySubtype(season, lab, contrast);

    return {
      season,
      subtype,
      scores,
      skinCount: n,
      warmScore,
      brightness,
      wbApplied: autoWb,
      wbMode: wb.mode,
      metrics: {
        L: Number(lab.L.toFixed(1)),
        a: Number(lab.a.toFixed(1)),
        b: Number(lab.b.toFixed(1)),
        chroma: Number(lab.chroma.toFixed(1)),
        contrast: Number(contrast.toFixed(2)),
      },
    };
  } catch {
    return {
      season: "spring",
      subtype: "spring-warm",
      scores: { spring: 40, summer: 27, autumn: 21, winter: 12 },
      skinCount: 0,
      wbApplied: autoWb,
      wbMode: "balanced",
      error: true,
    };
  }
}

interface FaceFocusSuggestion {
  zoom: number;
  dx: number;
  dy: number;
  detected: boolean;
}

function buildRotatedSourceCanvas(img: HTMLImageElement, rotationDeg: number): HTMLCanvasElement {
  const MAX_DIM = 1400;
  const origW = img.naturalWidth || img.width || 600;
  const origH = img.naturalHeight || img.height || 600;
  const scale = Math.min(MAX_DIM / origW, MAX_DIM / origH, 1);
  const drawW = Math.max(1, Math.round(origW * scale));
  const drawH = Math.max(1, Math.round(origH * scale));
  const normalizedRot = ((rotationDeg % 360) + 360) % 360;
  const swap = normalizedRot === 90 || normalizedRot === 270;

  const canvas = document.createElement("canvas");
  canvas.width = swap ? drawH : drawW;
  canvas.height = swap ? drawW : drawH;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((normalizedRot * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  }
  return canvas;
}

function clampCropOffset(
  srcW: number,
  srcH: number,
  zoom: number,
  dx: number,
  dy: number
): { cropSide: number; dx: number; dy: number; sx: number; sy: number } {
  const safeZoom = Math.max(0.65, Math.min(3, zoom));
  const cropSide = Math.min(srcW, srcH) / safeZoom;
  // Allow full horizontal/vertical panning so even faces near corners or edges of 1:1/portrait images can be centered inside the oval guide
  const maxDx = Math.max(srcW * 0.5, (srcW - cropSide) / 2 + cropSide * 0.35);
  const maxDy = Math.max(srcH * 0.5, (srcH - cropSide) / 2 + cropSide * 0.35);
  const clampedDx = Math.max(-maxDx, Math.min(maxDx, dx));
  const clampedDy = Math.max(-maxDy, Math.min(maxDy, dy));
  const sx = (srcW - cropSide) / 2 + clampedDx;
  const sy = (srcH - cropSide) / 2 + clampedDy;
  return { cropSide, dx: clampedDx, dy: clampedDy, sx, sy };
}

function drawFramedSource(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  sx: number,
  sy: number,
  cropSide: number,
  destSize: number
) {
  const srcW = sourceCanvas.width || 600;
  const srcH = sourceCanvas.height || 600;
  ctx.fillStyle = "#141211";
  ctx.fillRect(0, 0, destSize, destSize);
  const scale = destSize / Math.max(1, cropSide);
  const destX = -sx * scale;
  const destY = -sy * scale;
  const destW = srcW * scale;
  const destH = srcH * scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(sourceCanvas, 0, 0, srcW, srcH, destX, destY, destW, destH);
}

function detectFaceFocus(sourceCanvas: HTMLCanvasElement): FaceFocusSuggestion {
  const srcW = sourceCanvas.width || 600;
  const srcH = sourceCanvas.height || 600;
  const SAMPLE_MAX = 128;
  const sc = Math.min(SAMPLE_MAX / srcW, SAMPLE_MAX / srcH, 1);
  const sw = Math.max(16, Math.round(srcW * sc));
  const sh = Math.max(16, Math.round(srcH * sc));

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = sw;
  sampleCanvas.height = sh;
  const sctx = sampleCanvas.getContext("2d");
  if (!sctx) {
    return { zoom: 1.15, dx: 0, dy: -srcH * 0.08, detected: false };
  }
  sctx.drawImage(sourceCanvas, 0, 0, sw, sh);
  const data = sctx.getImageData(0, 0, sw, sh).data;

  let sumW = 0;
  let sumX = 0;
  let sumY = 0;
  const pts: Array<{ x: number; y: number; w: number }> = [];

  for (let y = 0; y < sh; y++) {
    const ny = y / sh;
    const yPrior = ny >= 0.08 && ny <= 0.72 ? 1.45 : ny < 0.08 ? 0.65 : 0.45;
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 4;
      if (!isSkinTone(data[idx], data[idx + 1], data[idx + 2])) continue;
      const nx = x / sw;
      const xPrior = 1 - Math.abs(nx - 0.5) * 0.55;
      const w = yPrior * Math.max(0.4, xPrior);
      sumW += w;
      sumX += nx * w;
      sumY += ny * w;
      pts.push({ x: nx, y: ny, w });
    }
  }

  if (sumW < sw * sh * 0.012 || pts.length < 20) {
    const fallbackZoom = srcW > srcH * 1.25 || srcH > srcW * 1.25 ? 1.18 : 1.05;
    const fallbackDy = srcH > srcW ? -Math.max(0, (srcH - srcW) * 0.22) : 0;
    const clamped = clampCropOffset(srcW, srcH, fallbackZoom, 0, fallbackDy);
    return { zoom: fallbackZoom, dx: clamped.dx, dy: clamped.dy, detected: false };
  }

  const cx = sumX / sumW;
  const cy = sumY / sumW;

  let varX = 0;
  let varY = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const ddx = p.x - cx;
    const ddy = p.y - cy;
    varX += p.w * ddx * ddx;
    varY += p.w * ddy * ddy;
  }
  const stdX = Math.sqrt(varX / sumW);
  const stdY = Math.sqrt(varY / sumW);
  const spreadPx = Math.max(stdX * srcW * 3.1, stdY * srcH * 3.4);
  const baseSide = Math.min(srcW, srcH);
  const rawZoom = spreadPx > 1 ? (baseSide * 0.62) / spreadPx : 1.2;
  const zoom = Math.max(1.06, Math.min(2.25, Number(rawZoom.toFixed(2))));

  const targetX = cx * srcW;
  const targetY = cy * srcH;
  const cropSide = baseSide / zoom;
  // Slightly align skin centroid to optical upper-center of the oval (0.48y)
  const desiredDx = targetX - srcW / 2;
  const desiredDy = targetY - srcH / 2 + cropSide * 0.02;
  const clamped = clampCropOffset(srcW, srcH, zoom, desiredDx, desiredDy);

  return {
    zoom,
    dx: clamped.dx,
    dy: clamped.dy,
    detected: true,
  };
}

function exportFaceCrop(
  sourceCanvas: HTMLCanvasElement,
  zoom: number,
  dx: number,
  dy: number
): { dataUrl: string; skinCoverage: number } {
  const OUT_SIZE = 600;
  const srcW = sourceCanvas.width || OUT_SIZE;
  const srcH = sourceCanvas.height || OUT_SIZE;
  const { cropSide, sx, sy } = clampCropOffset(srcW, srcH, zoom, dx, dy);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = OUT_SIZE;
  outCanvas.height = OUT_SIZE;
  const ctx = outCanvas.getContext("2d");
  if (!ctx) {
    return { dataUrl: sourceCanvas.toDataURL("image/jpeg", 0.92), skinCoverage: 0 };
  }
  drawFramedSource(ctx, sourceCanvas, sx, sy, cropSide, OUT_SIZE);
  const dataUrl = outCanvas.toDataURL("image/jpeg", 0.92);

  // Measure skin-tone coverage inside the central facial oval (96x96 fast scan)
  const SCAN = 96;
  const scanCanvas = document.createElement("canvas");
  scanCanvas.width = SCAN;
  scanCanvas.height = SCAN;
  const sctx = scanCanvas.getContext("2d");
  let skinCoverage = 0;
  if (sctx) {
    sctx.drawImage(outCanvas, 0, 0, SCAN, SCAN);
    const px = sctx.getImageData(0, 0, SCAN, SCAN).data;
    let ovalPixels = 0;
    let skinPixels = 0;
    for (let y = 0; y < SCAN; y++) {
      const ny = (y / SCAN - 0.48) / 0.34;
      for (let x = 0; x < SCAN; x++) {
        const nx = (x / SCAN - 0.5) / 0.25;
        if (nx * nx + ny * ny <= 1) {
          ovalPixels++;
          const idx = (y * SCAN + x) * 4;
          if (isSkinTone(px[idx], px[idx + 1], px[idx + 2])) {
            skinPixels++;
          }
        }
      }
    }
    skinCoverage = ovalPixels > 0 ? Math.round((skinPixels / ovalPixels) * 100) : 0;
  }

  return { dataUrl, skinCoverage };
}

function getFormattedTimestamp() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}${mm}${dd}_${hh}${min}`;
}

// Download result card
function downloadResultCard(season: any, scores: Record<string, number>, lang: "ko" | "en"){
  const W=600,H=880,dpr=2;
  const c=document.createElement("canvas");
  c.width=W*dpr;c.height=H*dpr;
  const ctx=c.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr,dpr);
  // BG
  const bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,"#FDF8F2");bg.addColorStop(1,"#F5EBE0");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // Top band
  const band=ctx.createLinearGradient(0,0,W,200);
  band.addColorStop(0,season.gradStops[0]);band.addColorStop(1,season.gradStops[1]);
  ctx.fillStyle=band;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,170);
  ctx.bezierCurveTo(W,210,0,210,0,170);ctx.closePath();ctx.fill();
  // Logo
  ctx.fillStyle="rgba(255,255,255,0.88)";ctx.font="bold 15px serif";ctx.textAlign="left";
  ctx.fillText("✦ InSelf Color",36,34);
  // Season
  ctx.textAlign="center";
  ctx.fillStyle="rgba(255,255,255,0.7)";ctx.font="12px sans-serif";
  ctx.fillText("PERSONAL COLOR RESULT",W/2,62);
  ctx.fillStyle="#fff";ctx.font="bold 30px serif";
  const seasonName = lang === "ko" ? season.name : season.nameEn;
  ctx.fillText(`${season.icon}  ${seasonName}`,W/2,108);
  ctx.font="italic 14px serif";ctx.fillStyle="rgba(255,255,255,0.82)";
  const seasonKeyword = lang === "ko" ? season.keyword : season.keywordEn;
  ctx.fillText(`"${seasonKeyword}"`,W/2,136);
  // Palette
  const sw=season.palette;const py=250;
  sw.forEach(({hex}: any, i: number)=>{
    const x=W/2+(i-(sw.length-1)/2)*66;
    ctx.beginPath();ctx.arc(x,py,24,0,Math.PI*2);
    ctx.fillStyle=hex;ctx.shadowColor="rgba(0,0,0,0.1)";ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle="rgba(60,35,20,0.6)";ctx.font="9px sans-serif";ctx.textAlign="center";
    const swatchName = lang === "ko" ? season.palette[i].name : season.palette[i].nameEn;
    ctx.fillText(swatchName,x,py+36);
  });
  // Divider
  ctx.strokeStyle="rgba(196,149,106,0.22)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(60,308);ctx.lineTo(W-60,308);ctx.stroke();
  // Scores
  ctx.textAlign="left";
  const order=["spring","summer","autumn","winter"];
  order.forEach((key,i)=>{
    const y=330+i*60;const s=SEASONS[key];
    const sName = lang === "ko" ? s.name : s.nameEn;
    ctx.fillStyle="rgba(60,35,20,0.72)";ctx.font="12px sans-serif";
    ctx.fillText(`${s.icon} ${sName}`,60,y);
    ctx.fillStyle="rgba(196,149,106,0.14)";
    ctx.fillRect(60,y+10,W-120,9);
    ctx.fillStyle=s.scoreColor;
    ctx.fillRect(60,y+10,(W-120)*scores[key]/100,9);
    ctx.fillStyle="rgba(60,35,20,0.55)";ctx.font="bold 11px sans-serif";ctx.textAlign="right";
    ctx.fillText(`${scores[key]}%`,W-60,y);ctx.textAlign="left";
  });
  // Recommended
  ctx.fillStyle="rgba(196,149,106,0.85)";ctx.font="600 10px sans-serif";
  ctx.fillText("BEST COLORS",60,600);
  const recoArr = lang === "ko" ? season.recommended : season.recommendedEn;
  recoArr.slice(0,5).forEach((r: string, i: number)=>{
    const tx=60+i*105,ty=614;
    ctx.fillStyle="rgba(196,149,106,0.10)";ctx.fillRect(tx,ty,94,24);
    ctx.strokeStyle="rgba(196,149,106,0.28)";ctx.lineWidth=1;ctx.strokeRect(tx,ty,94,24);
    ctx.fillStyle="rgba(100,60,30,0.82)";ctx.font="10px sans-serif";ctx.textAlign="center";
    ctx.fillText(r,tx+47,ty+16);
  });
  // Branding
  ctx.textAlign="center";ctx.fillStyle="rgba(180,140,100,0.45)";ctx.font="10px serif";
  const brandSub = lang === "ko" ? "InSelf Color  ·  나만의 컬러를 찾아보세요" : "InSelf Color  ·  Discover Your Personalized Vibe";
  ctx.fillText(brandSub,W/2,H-28);
  const a=document.createElement("a");
  a.download=`personal-color-${season.id}_${getFormattedTimestamp()}.png`;a.href=c.toDataURL("image/png");a.click();
}

// Download detailed high-design result card for SNS Virality - Portrait Luxury Editorial format
function downloadDetailedResultCard(
  season: any,
  scores: Record<string, number>,
  lang: "ko" | "en",
  customCelebs?: string[],
  activeCard?: { tag: string; imgPath: string },
  cardImg?: HTMLImageElement | null,
  userName?: string
){
  const W = 1000, H = 2600, dpr = 2;
  const c = document.createElement("canvas");
  c.width = W * dpr; c.height = H * dpr;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  // Helper map for converting worst/avoid color names to matching premium hex codes
  const colorNameToHex: Record<string, string> = {
    "와인레드": "#722F37", "다크네이비": "#1B2A4A", "블랙": "#1C1C1C", "딥퍼플": "#4B0082", "차콜그레이": "#36454F",
    "오렌지": "#FF5F1F", "골드": "#D4AF37", "카멜": "#C19A6B", "올리브그린": "#556B2F", "브릭레드": "#8E3A1F",
    "브라이트핑크": "#FF007F", "라벤더": "#C8A2C8", "네온컬러": "#39FF14", "실버": "#C0C0C0", "아이시블루": "#D0F0F0",
    "베이지": "#F5F5DC", "피치": "#FFDAB9", "코랄": "#FF7F50", "카키브라운": "#4B4D36", "황금빛": "#FFD700",
    "차가운 파스텔": "#B0E0E6", "형광": "#ADFF2F", "네온": "#00FF00", "올리브": "#808000",
    "Wine Red": "#722F37", "Dark Navy": "#1B2A4A", "Black": "#1C1C1C", "Deep Purple": "#4B0082", "Charcoal Gray": "#36454F",
    "Orange": "#FF5F1F", "Gold": "#D4AF37", "Camel": "#C19A6B", "Olive Green": "#556B2F", "Brick Red": "#8E3A1F",
    "Bright Pink": "#FF007F", "Lavender": "#C8A2C8", "Neon Colors": "#39FF14", "Silver": "#C0C0C0", "Icy Blue": "#D0F0F0",
    "Beige": "#F5F5DC", "Peach": "#FFDAB9", "Coral": "#FF7F50", "Warm Brown": "#8B5E3C"
  };

  // Helper: Draw rounded rectangle
  const drawRoundRect = (x: number, y: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  };

  // Helper: Wrap text
  const wrapText = (text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number = 5) => {
    let words = text.split(" ");
    let line = "";
    let currentY = y;
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
        linesDrawn++;
        if (linesDrawn >= maxLines) {
          return currentY;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    return currentY + lineHeight;
  };

  const getFormattedDate = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  // 1. Elegant cotton-rag ivory background
  ctx.fillStyle = "#FCFAF5";
  ctx.fillRect(0, 0, W, H);

  // Architectural hairline layout frame
  ctx.strokeStyle = "rgba(196,149,106,0.32)";
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = "rgba(196,149,106,0.12)";
  ctx.strokeRect(26, 26, W - 52, H - 52);

  // Corner crosshairs accent (+ style markings)
  ctx.strokeStyle = "rgba(196,149,106,0.4)";
  ctx.lineWidth = 1;
  const drawCross = (cx: number, cy: number) => {
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy);
    ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8);
    ctx.stroke();
  };
  drawCross(20, 20); drawCross(W - 20, 20);
  drawCross(20, H - 20); drawCross(W - 20, H - 20);

  // 2. High-Fashion Editorial Header
  ctx.textAlign = "left";
  ctx.fillStyle = "#1E120A"; // Deep Charcoal Espresso
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText("✦  INSELF SPECTRUM DIAL", 50, 68);

  ctx.fillStyle = "rgba(122,96,82,0.72)";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("OFFICIAL PERSONAL COLOR CLINICAL REPORT & AESTHETIC BLUEPRINT", 50, 90);

  const passengerName = userName && userName.trim() ? userName.trim().toUpperCase() : "INSELF GUEST REGISTRY";
  const uniqueId = `IS-${season.id.substring(0,3).toUpperCase()}-${Math.floor(100000 + Math.random()*900000)}`;

  ctx.textAlign = "right";
  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#C4956A";
  ctx.fillText(`SERIAL: ${uniqueId}`, 950, 56);

  ctx.font = "normal 10px sans-serif";
  ctx.fillStyle = "rgba(122,96,82,0.8)";
  ctx.fillText(`CANDIDATE: ${passengerName}`, 950, 74);
  ctx.fillText(`DIAGNOSED: ${getFormattedDate()}`, 950, 90);
  
  // Clean thin horizontal dividing rules
  ctx.strokeStyle = "rgba(196,149,106,0.22)";
  ctx.beginPath();
  ctx.moveTo(50, 110);
  ctx.lineTo(950, 110);
  ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 01: PERSONAL IDENTITY & FOCUS VISUAL (Y: 130 ~ 680)
  // ═══════════════════════════════════════════════════════════
  ctx.textAlign = "left";
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("01  /  SEASON CONTEXT & REPRESENTATIVE VISUAL", 50, 135);

  // Representative Mood Image Frame (With golden frame outline, vertical portrait layout)
  const imgX = 50, imgY = 160, imgW = 350, imgH = 490;
  if (cardImg) {
    ctx.save();
    ctx.beginPath();
    const r = 12;
    ctx.moveTo(imgX + r, imgY);
    ctx.lineTo(imgX + imgW - r, imgY);
    ctx.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + r);
    ctx.lineTo(imgX + imgW, imgY + imgH - r);
    ctx.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - r, imgY + imgH);
    ctx.lineTo(imgX + r, imgY + imgH);
    ctx.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - r);
    ctx.lineTo(imgX, imgY + r);
    ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
    ctx.closePath();
    ctx.clip();
    
    // Draw fine warm gallery backing fill inside clipped area
    ctx.fillStyle = "rgba(196,149,106,0.06)";
    ctx.fillRect(imgX, imgY, imgW, imgH);

    try {
      const imgRatio = cardImg.width / cardImg.height;
      const targetRatio = imgW / imgH;

      const zoom = 1.22; // 22% scale up to crop and fill nicely
      let sWidth = cardImg.width;
      let sHeight = cardImg.height;
      let sx = 0;
      let sy = 0;

      if (imgRatio > targetRatio) {
        // Wide image: crop horizontally
        sHeight = cardImg.height / zoom;
        sWidth = sHeight * targetRatio;
        sx = (cardImg.width - sWidth) / 2;
        sy = Math.max(0, (cardImg.height - sHeight) * 0.15);
      } else {
        // Tall image: crop vertically
        sWidth = cardImg.width / zoom;
        sHeight = sWidth / targetRatio;
        sx = (cardImg.width - sWidth) / 2;
        // Shift crop frame UP so that we show more of the head/hair (12% of remaining height offset)
        sy = Math.max(0, (cardImg.height - sHeight) * 0.12);
      }

      ctx.drawImage(cardImg, sx, sy, sWidth, sHeight, imgX, imgY, imgW, imgH);
    } catch (e) {
      console.warn("Could not draw representative image", e);
    }
    ctx.restore();
    drawRoundRect(imgX, imgY, imgW, imgH, 12, undefined, "rgba(196,149,106,0.25)");
  } else {
    const grad = ctx.createLinearGradient(imgX, imgY, imgX + imgW, imgY + imgH);
    grad.addColorStop(0, season.gradStops?.[0] || "#E8EEF8");
    grad.addColorStop(1, season.gradStops?.[1] || "#C0CFEA");
    drawRoundRect(imgX, imgY, imgW, imgH, 12, grad, "rgba(196,149,106,0.18)");
    
    ctx.fillStyle = "#2D1E12";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("[ Aesthetic Color Swatch Gradient ]", imgX + imgW/2, imgY + imgH/2);
    ctx.textAlign = "left";
  }

  // Right side of Section 1 (Detail Description columns - widened and balanced)
  const sideX = 430, sideW = 520;
  ctx.fillStyle = "#1E120A";
  ctx.font = "bold 32px Georgia, serif";
  const masterSeasonName = lang === "ko" ? season.name : season.nameEn;
  ctx.fillText(`${season.icon}  ${masterSeasonName}`, sideX, 205);

  // Elegant Signature tag badging
  const signatureTag = activeCard ? activeCard.tag : (lang === "ko" ? "#인셀프_시그니처_바이온" : "#InSelfCustomVibe");
  ctx.font = "bold 9.5px sans-serif";
  const specPillW = ctx.measureText(signatureTag).width + 18;
  drawRoundRect(sideX, 222, specPillW, 20, 4, "rgba(196,149,106,0.05)", "rgba(196,149,106,0.25)");
  ctx.fillStyle = "#B08055";
  ctx.fillText(signatureTag, sideX + 9, 235);

  // Deep spacing Italian luxury Cursive keyword
  ctx.font = "italic bold 15px Georgia, serif";
  ctx.fillStyle = "#8B5E3C";
  const signatureKeyword = lang === "ko" ? `"${season.keyword}"` : `"${season.keywordEn}"`;
  ctx.fillText(signatureKeyword, sideX, 272);

  // Description narrative
  ctx.font = "normal 11.5px sans-serif";
  ctx.fillStyle = "rgba(61,43,26,0.85)";
  const descString = lang === "ko" ? season.description : season.descriptionEn;
  wrapText(descString, sideX, 295, sideW, 18.5, 5);

  // On-Screen Feature Inclusion: Subtypes
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("✦ DYNAMIC SUBTYPES / CLASSIFICATION", sideX, 430);

  const subtypesList = lang === "ko" ? season.subtypes : season.subtypesEn;
  let subX = sideX;
  subtypesList.forEach((sub: string) => {
    ctx.font = "normal 10px sans-serif";
    const tw = ctx.measureText(sub).width + 14;
    drawRoundRect(subX, 444, tw, 20, 3, "rgba(196,149,106,0.04)", "rgba(196,149,106,0.18)");
    ctx.fillStyle = "#4C382A";
    ctx.fillText(sub, subX + 7, 457);
    subX += tw + 8;
  });

  // On-Screen Feature Inclusion: Characteristics profile
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("✦ AESTHETIC PROFILE & INDIVIDUAL SIGNALS", sideX, 505);

  const charList = lang === "ko" ? season.characteristics : season.characteristicsEn;
  charList.slice(0, 3).forEach((char: string, idx: number) => {
    const cy = 530 + idx * 24;
    ctx.fillStyle = "#8B5E3C";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("•", sideX, cy + 9);
    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "normal 11px sans-serif";
    ctx.fillText(char, sideX + 12, cy + 9, sideW - 14);
  });

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 670); ctx.lineTo(950, 670); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 02: DIAGNOSTIC MATRIX ANALYSIS (Y: 700 ~ 905)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("02  /  DIAGNOSTIC ANALYSIS MATRIX WITH ACCUMULATIVE SCORES", 50, 700);

  // Left Matrix Gauges
  const sortedKeysList = Object.keys(scores).sort((a,b) => scores[b] - scores[a]);
  const gaugeLX = 50, gaugeLW = 400;
  sortedKeysList.forEach((key, kIdx) => {
    if (kIdx > 3) return;
    const yLine = 730 + kIdx * 35;
    const s = SEASONS[key];
    if (!s) return;
    const sName = lang === "ko" ? s.name.replace(" 타입","") : s.nameEn;
    const currentScore = scores[key] || 0;

    ctx.fillStyle = "#1E120A";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`${s.icon} ${sName}`, gaugeLX, yLine + 9);

    const railX = 140;
    const railW = 200;
    ctx.fillStyle = "rgba(196,149,106,0.12)";
    ctx.fillRect(railX, yLine + 5, railW, 4);

    ctx.fillStyle = s.scoreColor || "#C4956A";
    const fillW = railW * (currentScore / 100);
    ctx.fillRect(railX, yLine + 5, fillW, 4);

    ctx.beginPath();
    ctx.arc(railX + fillW, yLine + 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = s.scoreColor || "#C4956A";
    ctx.fill();
    ctx.strokeStyle = "#FCFAF5";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "#4C382A";
    ctx.fillText(`${currentScore}%`, gaugeLX + gaugeLW, yLine + 9);
    ctx.textAlign = "left";
  });

  // Right Quote & Spectrum Narrative
  ctx.fillStyle = "#8B5E3C";
  ctx.font = "italic bold 14px Georgia, serif";
  ctx.fillText("✦ Optimal Resonance Ratio", sideX, 735);

  ctx.fillStyle = "rgba(122,96,82,0.85)";
  ctx.font = "normal 11px sans-serif";
  const ratioNote = lang === "ko"
    ? "이 분석 매트릭스는 후보자님의 피부 광택 데이터와 이목구비 음영 대비율을 결합하여 산출해 낸 최적의 신체 스펙트럼 배합 수치입니다."
    : "This diagnostic calibration index details the visual contrast ratio between skin clarity and facial illumination parameters.";
  wrapText(ratioNote, sideX, 762, sideW, 17, 4);

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 905); ctx.lineTo(950, 905); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 03: THE PAINT DECK COLOR PALETTE (Y: 935 ~ 1165)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("03  /  RECOMMENDED PERSONAL COLOR SWATCHES & DESIGNER DECKS", 50, 935);

  const swX_start = 50;
  const swCardW = 132;
  const swCardH = 175;
  const swGap = 18;
  const listPalette = season.palette || [];

  listPalette.forEach(({hex, name, nameEn}: any, i: number) => {
    if (i > 5) return; // Top 6 colors limit
    const cx_card = swX_start + i * (swCardW + swGap);
    const cy_card = 960;

    // Premium Rounded Swatch Card Frame
    drawRoundRect(cx_card, cy_card, swCardW, swCardH, 8, "rgba(255,255,255,0.85)", "rgba(196,149,106,0.18)");

    // Inner Upper block (the direct solid color coat)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx_card + 3, cy_card + 3);
    ctx.lineTo(cx_card + swCardW - 3, cy_card + 3);
    ctx.quadraticCurveTo(cx_card + swCardW, cy_card + 3, cx_card + swCardW, cy_card + 6);
    ctx.lineTo(cx_card + swCardW, cy_card + 115);
    ctx.lineTo(cx_card, cy_card + 115);
    ctx.lineTo(cx_card, cy_card + 6);
    ctx.quadraticCurveTo(cx_card, cy_card + 3, cx_card + 3, cy_card + 3);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = hex;
    ctx.fillRect(cx_card, cy_card, swCardW, 115);
    ctx.restore();

    // Matte White Paper Bottom Info Area
    ctx.fillStyle = "#1E120A";
    ctx.font = "bold 9.5px sans-serif";
    ctx.textAlign = "center";
    const labelLabel = lang === "ko" ? name : nameEn;
    ctx.fillText(labelLabel, cx_card + swCardW/2, cy_card + swCardH - 34, swCardW - 10);

    ctx.fillStyle = "rgba(122,96,82,0.65)";
    ctx.font = "normal 8.5px monospace";
    ctx.fillText(hex.toUpperCase(), cx_card + swCardW/2, cy_card + swCardH - 14);
  });
  ctx.textAlign = "left"; // reset

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 1165); ctx.lineTo(950, 1165); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 04: COUTURE STYLING & BEAUTY MATRICES (Y: 1195 ~ 1680)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("04  /  COUTURE DIAGNOSTICS & BESPOKE CURATION MATRICES", 50, 1195);

  const colY = 1225;
  const colA_X = 50, colA_W = 430;
  const colB_X = 520, colB_W = 430;

  // Let's print column A: BEAUTY/MAKEUP COUTURE
  ctx.fillStyle = "#1E120A";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("💄  COUTURE BEAUTY & SKIN COALITION", colA_X, colY);

  const beautyItems = [
    { title: lang === "ko" ? "피부 베이스 (Skin Base)" : "Skin Base", val: lang === "ko" ? season.makeup.foundation : season.makeup.foundationEn },
    { title: lang === "ko" ? "블러셔 (Cheek Blush)" : "Cheek Blush", val: lang === "ko" ? season.makeup.blush : season.makeup.blushEn },
    { title: lang === "ko" ? "아이 메이크업 (Eye Accent)" : "Eye Accent", val: lang === "ko" ? season.makeup.eye : season.makeup.eyeEn },
    { title: lang === "ko" ? "립 메이크업 (Lip Color)" : "Lip Color", val: lang === "ko" ? season.makeup.lip : season.makeup.lipEn }
  ];

  beautyItems.forEach((b, idx) => {
    const itemY = colY + 35 + idx * 82;
    ctx.fillStyle = "#8B5E3C";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(`• ${b.title.toUpperCase()}`, colA_X, itemY);

    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "normal 11px sans-serif";
    wrapText(b.val, colA_X + 10, itemY + 16, colA_W - 10, 16.5, 3);
  });

  // On-Screen Feature Inclusion: Makeup color chips/dots
  ctx.fillStyle = "#8B5E3C";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("✦ BEAUTY ACCENT COLOR CHIPS", colA_X, 1590);

  const dotColors = season.makeup.dots || [];
  dotColors.forEach((colorHex: string, chipIdx: number) => {
    const cx = colA_X + chipIdx * 28;
    const cy = 1618;
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fillStyle = colorHex;
    ctx.fill();
    ctx.strokeStyle = "rgba(196,149,106,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Let's print column B: APPAREL/WARDROBE COUTURE
  ctx.fillStyle = "#1E120A";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("👔  WARDROBE ARCHITECT & APPAREL MATRICES", colB_X, colY);

  const wardrobeItems = [
    { title: lang === "ko" ? "스타일링 무드 (Couture Mood)" : "Signature Couture Mood", val: lang === "ko" ? season.fashion.style : season.fashion.styleEn },
    { title: lang === "ko" ? "베스트 아웃핏 (Key Pieces)" : "Key Outfit Pieces", val: lang === "ko" ? season.fashion.items.join(", ") : season.fashion.itemsEn.join(", ") },
    { title: lang === "ko" ? "추천 질감 & 원단 (Fabric Textures)" : "Recommended Fabrics", val: lang === "ko" ? season.fashion.fabrics.join(", ") : season.fashion.fabricsEn.join(", ") },
    { title: lang === "ko" ? "헤어 컬러 차트 (Curated Hair)" : "Curated Hair Tones", val: lang === "ko" ? (season.hairGuide || "가볍고 경쾌한 브라운 컬") : (season.hairGuideEn || "Light vibrant brown shades") }
  ];

  wardrobeItems.forEach((w, idx) => {
    const itemY = colY + 35 + idx * 82;
    ctx.fillStyle = "#8B5E3C";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(`• ${w.title.toUpperCase()}`, colB_X, itemY);

    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "normal 11px sans-serif";
    wrapText(w.val, colB_X + 10, itemY + 16, colB_W - 10, 16.5, 3);
  });

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 1680); ctx.lineTo(950, 1680); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 05: AVOIDANCE CAUTIONS & ALERTS (Y: 1710 ~ 1915)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#A44E44"; // Elegant Warn Maroon Red
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("05  /  AVOIDANCE ALERTS & STYLING WARNINGS (RED FLAGS)", 50, 1710);

  const warnY = 1740;

  // Left side: Worst Color Warning chips
  ctx.fillStyle = "#4C382A";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "⚠️  피해야 할 워스트 색상" : "⚠️  Recommended Worst Palette", 50, warnY);

  const avoidList = season.avoid || [];
  const startX_av = 50 + 10;
  const avY_circle = 1800;

  avoidList.forEach((colName: string, i: number) => {
    if (i > 3) return; // limit to 4
    const cx_av = startX_av + i * 85;
    const hexVal = colorNameToHex[colName] || "#D3D3D3";

    // Circle color disk
    ctx.beginPath();
    ctx.arc(cx_av, avY_circle, 22, 0, Math.PI * 2);
    ctx.fillStyle = hexVal;
    ctx.fill();
    ctx.strokeStyle = "rgba(164,78,68,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Red cancel markers cross
    ctx.strokeStyle = "#A44E44";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx_av - 11, avY_circle - 11);
    ctx.lineTo(cx_av + 11, avY_circle + 11);
    ctx.moveTo(cx_av + 11, avY_circle - 11);
    ctx.lineTo(cx_av - 11, avY_circle + 11);
    ctx.stroke();

    // label text
    ctx.fillStyle = "#1E120A";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    const avoidLabelStr = lang === "ko" ? colName : (season.avoidEn?.[i] || colName);
    ctx.fillText(avoidLabelStr, cx_av, avY_circle + 40, 80);
  });
  ctx.textAlign = "left"; // reset

  // Right side: Worst Wear Alert Text
  ctx.fillStyle = "#A44E44";
  ctx.font = "bold 11.5px sans-serif";
  ctx.fillText(lang === "ko" ? "⚠️  피해야 할 스타일링 경고" : "⚠️  Apparel Guidelines to Avoid", sideX, warnY);

  ctx.fillStyle = "rgba(61,43,26,0.92)";
  ctx.font = "normal 11px sans-serif";
  const fashionAvoidVal = lang === "ko" ? season.fashion.avoid.join(", ") : season.fashion.avoidEn.join(", ");
  const curWarnTextY = wrapText(`${lang === "ko" ? "최악의 착장" : "Worst Apparel"}: ${fashionAvoidVal}`, sideX, warnY + 28, sideW, 16.5, 3) + 12;

  const styleTipStr = lang === "ko" ? season.tip : season.tipEn;
  wrapText(`${lang === "ko" ? "스타일 가이드" : "Styling Tip"}: ${styleTipStr}`, sideX, curWarnTextY + 6, sideW, 16.5, 3);

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 1915); ctx.lineTo(950, 1915); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 06: ESTHETIC HARMONY & DETAILED COLOR CHARTS (Y: 1945 ~ 2110)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("06  /  ESTHETIC COLOR HARMONY & CONTRAST CALIBRATION", 50, 1945);

  const detY = 1975;
  // Left Side: Best Colors
  ctx.fillStyle = "#1E120A";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "✅  어울리는 베스트 색상표" : "✅  Recommended Harmonious Palette", 50, detY);

  ctx.fillStyle = "rgba(61,43,26,0.9)";
  ctx.font = "normal 11.5px sans-serif";
  const bestColors = lang === "ko" ? season.recommended : season.recommendedEn;
  wrapText(bestColors.join("  ·  "), 50, detY + 30, colA_W, 18, 4);

  // Right Side: Avoid Colors
  ctx.fillStyle = "#A44E44";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "❌  자제해야 할 세부 색상" : "❌  Clashing Colors to Minimize", sideX, detY);

  ctx.fillStyle = "rgba(61,43,26,0.9)";
  ctx.font = "normal 11.5px sans-serif";
  const avoidColorsLst = lang === "ko" ? season.avoid : season.avoidEn;
  wrapText(avoidColorsLst.join("  ·  "), sideX, detY + 30, colB_W, 18, 4);

  // Section divider line
  ctx.strokeStyle = "rgba(196,149,106,0.16)";
  ctx.beginPath(); ctx.moveTo(50, 2110); ctx.lineTo(950, 2110); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 07: CELEBRITY MOOD & TAG REFERENCE (Y: 2140 ~ 2275)
  // ═══════════════════════════════════════════════════════════
  ctx.fillStyle = "#C4956A";
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("07  /  SIGNATURE REPLICAS & ACCENT CELEBRITY QUALITY TAGS", 50, 2140);

  ctx.fillStyle = "#1E120A";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "✦ 대표 키워드 & 무드 태그 조합" : "✦ Representative Keywords & Custom Mood Tags", 50, 2165);

  const rCelebs = lang === "ko" ? customCelebs || [] : customCelebs || [];
  let badgeX = 50;
  let badgeY = 2190;
  rCelebs.forEach((tag: string) => {
    ctx.font = "bold 10px sans-serif";
    const tagW = ctx.measureText(tag).width + 20;
    if (badgeX + tagW > 950) {
      badgeX = 50;
      badgeY += 28;
    }
    // Draw pretty tag capsule
    drawRoundRect(badgeX, badgeY, tagW, 22, 11, "rgba(196,149,106,0.06)", "rgba(196,149,106,0.2)");
    ctx.fillStyle = "#8B5E3C";
    ctx.fillText(tag, badgeX + 10, badgeY + 14);
    badgeX += tagW + 12;
  });

  // Section divider line before footer
  ctx.strokeStyle = "rgba(196,149,106,0.22)";
  ctx.beginPath(); ctx.moveTo(50, 2375); ctx.lineTo(950, 2375); ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // SECTION 08: BRANDING INTEGRITY, BARCODE & STAMP (Y: 2400 ~ 2580)
  // ═══════════════════════════════════════════════════════════
  
  // A. Quality certification decorative concentric seal stamp (Left)
  ctx.save();
  ctx.strokeStyle = "rgba(196,149,106,0.3)";
  ctx.lineWidth = 0.8;
  const stampX = 140, stampY = 2465;
  ctx.beginPath(); ctx.arc(stampX, stampY, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(stampX, stampY, 36, 0, Math.PI * 2); ctx.stroke();
  
  ctx.fillStyle = "rgba(196,149,106,0.55)";
  ctx.font = "bold 6px monospace";
  ctx.textAlign = "center";
  ctx.fillText("AUTHENTICITY", stampX, stampY - 10);
  ctx.font = "bold 8px sans-serif";
  ctx.fillText("INSELF", stampX, stampY + 2);
  ctx.font = "bold 6px monospace";
  ctx.fillText("VERIFIED SPECTRA", stampX, stampY + 14);
  ctx.restore();

  // B. Editorial Copyright Center Stamp
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(180,140,100,0.52)";
  ctx.font = "normal 9px sans-serif";
  ctx.fillText("DESIGNED BY INSELF STUDIO   ·   ALL SPECTRUM SPECIFICATIONS REGISTERED", W / 2, 2442);
  ctx.fillText("DISCOVER YOUR DEEPEST COGNITIVE AESTHETICS AND AUTHENTIC PERSONAL COLOR", W / 2, 2458);
  ctx.fillText("✓ 100% ROYALTY-FREE INTELLECTUAL PROPERTY SAFE FOR COMMERCIAL DISTRIBUTION", W / 2, 2474);

  // C. Designer Security Barcode block (Right)
  const barX = 730, barY = 2432, barW = 200, barH = 34;
  ctx.fillStyle = "#1E120A";
  // Draw random unique barcodes
  let curX = barX;
  const barPatterns = [2,1,2,3,1,1,2,3,1,4,1,2,1,1,3,2,1,1,2,1,3,1,1,4,1,1,3,2,2];
  for (let b = 0; b < barPatterns.length; b++) {
    const singleW = barPatterns[b];
    if (b % 2 === 0) {
      ctx.fillRect(curX, barY, singleW * 1.5, barH);
    }
    curX += singleW * 1.5 + 1.2;
  }
  // Alphanumeric Serial below barcode
  ctx.fillStyle = "rgba(122,96,82,0.8)";
  ctx.font = "bold 8.5px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`* ${uniqueId} *`, barX + barW/2, barY + barH + 11);

  // Trigger Download
  const a = document.createElement("a");
  a.download = `inself-style-master-report-${season.id}_${getFormattedTimestamp()}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}

// Download detailed high-design result card for SNS Virality - Bento Boxes layout
function downloadSnsCard(
  season: any,
  scores: Record<string, number>,
  lang: "ko" | "en",
  customCelebs?: string[],
  activeCard?: { tag: string; imgPath: string },
  cardImg?: HTMLImageElement | null,
  userName?: string
){
  const W=1280,H=720,dpr=2;
  const c=document.createElement("canvas");
  c.width=W*dpr;c.height=H*dpr;
  const ctx=c.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr,dpr);

  // Helper map for converting worst/avoid color names to matching premium hex codes
  const colorNameToHex: Record<string, string> = {
    "와인레드": "#722F37", "다크네이비": "#1B2A4A", "블랙": "#1C1C1C", "딥퍼플": "#4B0082", "차콜그레이": "#36454F",
    "오렌지": "#FF5F1F", "골드": "#D4AF37", "카멜": "#C19A6B", "올리브그린": "#556B2F", "브릭레드": "#8E3A1F",
    "브라이트핑크": "#FF007F", "라벤더": "#C8A2C8", "네온컬러": "#39FF14", "실버": "#C0C0C0", "아이시블루": "#D0F0F0",
    "베이지": "#F5F5DC", "피치": "#FFDAB9", "코랄": "#FF7F50", "카키브라운": "#4B4D36", "황금빛": "#FFD700",
    "차가운 파스텔": "#B0E0E6", "형광": "#ADFF2F", "네온": "#00FF00", "올리브": "#808000",
    "Wine Red": "#722F37", "Dark Navy": "#1B2A4A", "Black": "#1C1C1C", "Deep Purple": "#4B0082", "Charcoal Gray": "#36454F",
    "Orange": "#FF5F1F", "Gold": "#D4AF37", "Camel": "#C19A6B", "Olive Green": "#556B2F", "Brick Red": "#8E3A1F",
    "Bright Pink": "#FF007F", "Lavender": "#C8A2C8", "Neon Colors": "#39FF14", "Silver": "#C0C0C0", "Icy Blue": "#D0F0F0",
    "Beige": "#F5F5DC", "Peach": "#FFDAB9", "Coral": "#FF7F50", "Warm Brown": "#8B5E3C"
  };

  // Helper: Draw rounded rectangle
  const drawRoundRect = (x: number, y: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  };

  // Helper: Wrap text that automatically shrinks if it overflows slightly
  const wrapText = (text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number = 3) => {
    let words = text.split(" ");
    let line = "";
    let currentY = y;
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
        linesDrawn++;
        if (linesDrawn >= maxLines) {
          return currentY;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    return currentY + lineHeight;
  };

  const getFormattedDate = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  };

  ctx.fillStyle = "#FBF9F5"; // Elegant cotton sand off-white
  ctx.fillRect(0, 0, W, H);

  // Geometric layout border framing
  ctx.strokeStyle = "rgba(196,149,106,0.32)";
  ctx.lineWidth = 1;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = "rgba(196,149,106,0.12)";
  ctx.strokeRect(23, 23, W - 46, H - 46);

  // 2. High-Fashion Editorial Header
  ctx.textAlign = "left";
  ctx.fillStyle = "#2D1E12"; // Deep Espresso Charcoal
  ctx.font = "bold 23px serif";
  ctx.fillText("✦  INSELF STYLE MASTER REPORT", 48, 62);

  ctx.fillStyle = "rgba(122,96,82,0.72)";
  ctx.font = "bold 9.5px sans-serif";
  ctx.fillText("PREMIUM PERSONAL COLOR DIAGNOSIS & Bespoke STYLE REPORT", 48, 83);

  const passengerName = userName && userName.trim() ? userName.trim().toUpperCase() : "INSELF GUEST";
  const uniqueId = `IS-${season.id.substring(0,3).toUpperCase()}-${Math.floor(100000 + Math.random()*900000)}`;

  ctx.textAlign = "right";
  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#C4956A";
  ctx.fillText(`ID: ${uniqueId}`, 1230, 50);

  ctx.font = "normal 10.5px sans-serif";
  ctx.fillStyle = "rgba(122,96,82,0.8)";
  ctx.fillText(`PASSENGER: ${passengerName}`, 1230, 68);
  ctx.fillText(`ISSUED: ${getFormattedDate()}`, 1230, 84);
  
  // Clean horizontal divider rule
  ctx.strokeStyle = "rgba(196,149,106,0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(48, 102);
  ctx.lineTo(1230, 102);
  ctx.stroke();

  // ═══════════════════════════════════════════════════════════
  // COLUMN 1: PERSONAL IDENTITY (X: 48 ~ 370)
  // ═══════════════════════════════════════════════════════════
  ctx.textAlign = "left";

  const imgX = 68, imgY = 125, imgW = 280, imgH = 390;
  if (cardImg) {
    ctx.save();
    ctx.beginPath();
    const r = 12;
    ctx.moveTo(imgX + r, imgY);
    ctx.lineTo(imgX + imgW - r, imgY);
    ctx.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + r);
    ctx.lineTo(imgX + imgW, imgY + imgH - r);
    ctx.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - r, imgY + imgH);
    ctx.lineTo(imgX + r, imgY + imgH);
    ctx.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - r);
    ctx.lineTo(imgX, imgY + r);
    ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
    ctx.closePath();
    ctx.clip();
    
    // Draw fine warm gallery backing fill inside clipped area
    ctx.fillStyle = "rgba(196,149,106,0.06)";
    ctx.fillRect(imgX, imgY, imgW, imgH);

    try {
      const imgRatio = cardImg.width / cardImg.height;
      const targetRatio = imgW / imgH;

      const zoom = 1.22; // 22% scale up to crop and fill nicely
      let sWidth = cardImg.width;
      let sHeight = cardImg.height;
      let sx = 0;
      let sy = 0;

      if (imgRatio > targetRatio) {
        // Wide image: crop horizontally
        sHeight = cardImg.height / zoom;
        sWidth = sHeight * targetRatio;
        sx = (cardImg.width - sWidth) / 2;
        sy = Math.max(0, (cardImg.height - sHeight) * 0.15);
      } else {
        // Tall image: crop vertically
        sWidth = cardImg.width / zoom;
        sHeight = sWidth / targetRatio;
        sx = (cardImg.width - sWidth) / 2;
        // Shift crop frame UP to preserve head/hair (12% of remaining height offset)
        sy = Math.max(0, (cardImg.height - sHeight) * 0.12);
      }

      ctx.drawImage(cardImg, sx, sy, sWidth, sHeight, imgX, imgY, imgW, imgH);
    } catch (e) {
      console.warn("Could not draw representative image", e);
    }
    ctx.restore();
    
    // Fine golden frame around the image clip
    drawRoundRect(imgX, imgY, imgW, imgH, 12, undefined, "rgba(196,149,106,0.22)");
  } else {
    // Elegant dynamic color tone gradient wash
    const grad = ctx.createLinearGradient(imgX, imgY, imgX + imgW, imgY + imgH);
    grad.addColorStop(0, season.gradStops?.[0] || "#E8EEF8");
    grad.addColorStop(1, season.gradStops?.[1] || "#C0CFEA");
    drawRoundRect(imgX, imgY, imgW, imgH, 12, grad, "rgba(196,149,106,0.18)");
    
    ctx.fillStyle = "#2D1E12";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("[ Aesthetic Color Swatch ]", imgX + imgW/2, imgY + imgH/2);
    ctx.textAlign = "left";
  }

  // Detected Season Tone title label (shifted down slightly for increased image height)
  ctx.fillStyle = "#2D1E12";
  ctx.font = "bold 23px serif";
  const masterSeasonName = lang === "ko" ? season.name : season.nameEn;
  ctx.fillText(`${season.icon}  ${masterSeasonName}`, 48, 544);

  // Style Tag Badge
  const signatureTag = activeCard ? activeCard.tag : (lang === "ko" ? "#인셀프_시그니처_바이온" : "#InSelfCustomVibe");
  ctx.font = "bold 9.5px sans-serif";
  ctx.fillStyle = "rgba(196,149,106,0.06)";
  const specPillW = ctx.measureText(signatureTag).width + 18;
  drawRoundRect(48, 560, specPillW, 20, 10, "rgba(196,149,106,0.06)", "rgba(196,149,106,0.2)");
  
  ctx.fillStyle = "#C4956A";
  ctx.fillText(signatureTag, 57, 573);

  // Elegant cursive spacing mood keyword
  ctx.font = "italic bold 13.5px serif";
  ctx.fillStyle = "#8B5E3C";
  const signatureKeyword = lang === "ko" ? `"${season.keyword}"` : `"${season.keywordEn}"`;
  ctx.fillText(signatureKeyword, 48, 604);

  // Detailed Description Body
  ctx.font = "normal 10.5px sans-serif";
  ctx.fillStyle = "rgba(61,43,26,0.85)";
  const descString = lang === "ko" ? season.description : season.descriptionEn;
  wrapText(descString, 48, 622, 320, 15, 5);

  // ═══════════════════════════════════════════════════════════
  // RIGHT AREA BENTO BOXES (BENTO BOX 1 & BENTO BOX 2)
  // ═══════════════════════════════════════════════════════════
  
  // Bento Box 1: Palette (X: 430, Y: 120, W: 470, H: 180)
  drawRoundRect(430, 120, 470, 180, 16, "rgba(255,255,255,0.73)", "rgba(196,149,106,0.16)");

  ctx.fillStyle = "#2D1E12";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText(lang === "ko" ? "🎨  추천 컬러 팔레트" : "🎨  Recommended Color Palette", 450, 142);

  const startX_sw = 450;
  const swY = 162;
  const swatchChipW = 54;
  const swatchChipH = 75;
  const swatchGap = 12;
  const swList = season.palette || [];

  swList.forEach(({hex, name, nameEn}: any, i: number) => {
    if (i > 5) return; // Top 6 colors limit
    const cx_sw = startX_sw + i * (swatchChipW + swatchGap);
    
    // Draw paint card swatch block
    drawRoundRect(cx_sw, swY, swatchChipW, swatchChipH, 6, hex, "rgba(0,0,0,0.05)");
    
    // Fine paper matte boundary labels block
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    drawRoundRect(cx_sw, swY + swatchChipH - 24, swatchChipW, 24, 2, "rgba(255,255,255,0.72)");
    
    ctx.fillStyle = "#3D2B1A";
    ctx.font = "bold 8.5px sans-serif";
    ctx.textAlign = "center";
    const swatchLabel = lang === "ko" ? name.substring(0, 5) : nameEn.substring(0, 7);
    ctx.fillText(swatchLabel, cx_sw + swatchChipW/2, swY + swatchChipH - 10, swatchChipW - 6);
  });
  ctx.textAlign = "left"; // reset alignment

  // Bento Box 2: Precision Matching Scores (X: 920, Y: 120, W: 310, H: 180)
  drawRoundRect(920, 120, 310, 180, 16, "rgba(255,255,255,0.73)", "rgba(196,149,106,0.16)");

  ctx.fillStyle = "#3D2B1A";
  ctx.font = "bold 13px sans-serif";
  const scoreBoxTitle = lang === "ko" ? "📊  정밀 분석 매칭 스코어" : "📊  Precision Matching Scores";
  ctx.fillText(scoreBoxTitle, 940, 145);

  const sortedKeysList = Object.keys(scores).sort((a,b) => scores[b] - scores[a]);
  sortedKeysList.forEach((key, kIdx) => {
    if (kIdx > 3) return;
    const yLine = 162 + kIdx * 25;
    const s = SEASONS[key];
    if (!s) return;
    const sName = lang === "ko" ? s.name.replace(" 타입","") : s.nameEn;
    const currentScore = scores[key] || 0;
    
    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(`${s.icon} ${sName}`, 940, yLine + 9);
    
    ctx.fillStyle = "rgba(196,149,106,0.1)";
    ctx.fillRect(1015, yLine + 4, 140, 6);
    ctx.fillStyle = s.scoreColor || "#C4956A";
    ctx.fillRect(1015, yLine + 4, 140 * currentScore / 100, 6);
    
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "rgba(61,43,26,0.85)";
    ctx.textAlign = "right";
    ctx.fillText(`${currentScore}%`, 1200, yLine + 9);
    ctx.textAlign = "left";
  });

  // Bento Box 3: Beauty & Style Curation (X: 430, Y: 320, W: 510, H: 350)
  drawRoundRect(430, 320, 510, 350, 16, "rgba(255,255,255,0.73)", "rgba(196,149,106,0.16)");

  const col1X = 454;
  const col2X = 704;

  // Makeup Curation
  ctx.fillStyle = "#3D2B1A";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText(lang === "ko" ? "💄  추천 뷰티/메이크업 가이드" : "💄  Couture Beauty & Makeup", col1X, 352);

  let curY = 376;
  const textW_col1 = 220;

  const drawCurationBullet = (bulletLabel: string, bulletVal: string, startY: number) => {
    ctx.fillStyle = "rgba(122,96,82,0.95)";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`• ${bulletLabel}`, col1X, startY);
    
    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "normal 10.5px sans-serif";
    return wrapText(bulletVal, col1X + 10, startY + 16, textW_col1, 14.5) + 16;
  };

  curY = drawCurationBullet(
    lang === "ko" ? "피부 베이스 (Skin Base)" : "Skin Base", 
    lang === "ko" ? season.makeup.foundation : season.makeup.foundationEn, 
    curY
  );

  curY = drawCurationBullet(
    lang === "ko" ? "블러셔 (Cheek Color/Blush)" : "Blush & Cheek", 
    lang === "ko" ? season.makeup.blush : season.makeup.blushEn, 
    curY
  );

  curY = drawCurationBullet(
    lang === "ko" ? "아이 섀도우 (Eyes)" : "Eye Accent", 
    lang === "ko" ? season.makeup.eye : season.makeup.eyeEn, 
    curY
  );

  curY = drawCurationBullet(
    lang === "ko" ? "립 가이드 (Lips Point)" : "Lip Guide", 
    lang === "ko" ? season.makeup.lip : season.makeup.lipEn, 
    curY
  );

  // Wardrobe Style Curation
  ctx.fillStyle = "#3D2B1A";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText(lang === "ko" ? "👔  추천 워드로브 가이드" : "👔  Wardrobe Stylist Guide", col2X, 352);

  let curY2 = 376;
  const textW_col2 = 215;

  const drawWardrobeBullet = (bulletLabel: string, bulletVal: string, startY: number) => {
    ctx.fillStyle = "rgba(122,96,82,0.95)";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`• ${bulletLabel}`, col2X, startY);
    
    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "normal 10.5px sans-serif";
    return wrapText(bulletVal, col2X + 10, startY + 16, textW_col2, 14.5) + 16;
  };

  curY2 = drawWardrobeBullet(
    lang === "ko" ? "패션 무드 (Couture Mood)" : "Couture Mood",
    lang === "ko" ? season.fashion.style : season.fashion.styleEn,
    curY2
  );

  curY2 = drawWardrobeBullet(
    lang === "ko" ? "패션 강추 아이템 (Best Items)" : "Best Items",
    lang === "ko" ? season.fashion.items.join(", ") : season.fashion.itemsEn.join(", "),
    curY2
  );

  curY2 = drawWardrobeBullet(
    lang === "ko" ? "추천 패브릭 & 소재 (Best Fabrics)" : "Fabrics & Sheer",
    lang === "ko" ? season.fashion.fabrics.join(", ") : season.fashion.fabricsEn.join(", "),
    curY2
  );

  // Bento Box 4: Worst Alerts (X: 960, Y: 320, W: 270, H: 350)
  drawRoundRect(960, 320, 270, 350, 16, "rgba(255,255,255,0.73)", "rgba(196,149,106,0.16)");

  ctx.fillStyle = "#A44E44"; // Elegant Warn Color
  ctx.font = "bold 14px sans-serif";
  const worstBoxTitle = lang === "ko" ? "⚠️  워스트 경고 가이드" : "⚠️  Avoid & Worst Warning";
  ctx.fillText(worstBoxTitle, 980, 352);

  // Swatches for Worst Colors
  ctx.fillStyle = "rgba(122,96,82,0.95)";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "• 피해야 할 워스트 컬러" : "• Highly Avoid Colors", 980, 382);

  const avoidList = season.avoid || [];
  const startX_av = 980 + 20;
  const avY = 416;

  avoidList.forEach((colName: string, i: number) => {
    if (i > 3) return; // limit to 4 colors max
    const cx_av = startX_av + i * 55;
    const hexValue = colorNameToHex[colName] || "#D3D3D3";
    
    // Circle Color
    ctx.beginPath();
    ctx.arc(cx_av, avY, 15, 0, Math.PI * 2);
    ctx.fillStyle = hexValue;
    ctx.fill();
    ctx.strokeStyle = "rgba(164,78,68,0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Cross drawing
    ctx.strokeStyle = "#A44E44";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx_av - 8, avY - 8);
    ctx.lineTo(cx_av + 8, avY + 8);
    ctx.moveTo(cx_av + 8, avY - 8);
    ctx.lineTo(cx_av - 8, avY + 8);
    ctx.stroke();
    
    // Label
    ctx.fillStyle = "rgba(61,43,26,0.9)";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    const labelText = lang === "ko" ? colName : (season.avoidEn?.[i] || colName);
    ctx.fillText(labelText, cx_av, avY + 26);
  });
  ctx.textAlign = "left"; // reset alignment

  // Worst Style Note
  let curY3 = 472;
  ctx.fillStyle = "rgba(122,96,82,0.95)";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "• 피해야 할 스타일 & 착장" : "• Wardrobe to Avoid", 980, curY3);

  ctx.fillStyle = "#A44E44";
  ctx.font = "normal 10.5px sans-serif";
  const fashionAvoidVal = lang === "ko" ? season.fashion.avoid.join(", ") : season.fashion.avoidEn.join(", ");
  curY3 = wrapText(fashionAvoidVal, 980 + 10, curY3 + 16, 230, 14.5) + 20;

  ctx.fillStyle = "rgba(122,96,82,0.95)";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(lang === "ko" ? "• 스타일링 어바웃 워닝" : "• Styling Warnings", 980, curY3);

  ctx.fillStyle = "rgba(61,43,26,0.9)";
  ctx.font = "normal 10.5px sans-serif";
  const styleTipStr = lang === "ko" ? season.tip : season.tipEn;
  wrapText(styleTipStr, 980 + 10, curY3 + 16, 230, 14.5);

  // 6. Footer Branding
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(180,140,100,0.5)";
  ctx.font = "normal 11px sans-serif";
  ctx.fillText("InSelf Color   ·   Discover Your Personalized Vibe", W/2, 698);

  // Trigger Download
  const a=document.createElement("a");
  a.download=`personal-color-card-${season.id}_${getFormattedTimestamp()}.png`;
  a.href=c.toDataURL("image/png");
  a.click();
}

// ═══════════════════════════════════════════════════════════
// CSS
// ═══════════════════════════════════════════════════════════
const CSS=`
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{
    --cream:#FDF8F2;--rg:#C4956A;--dark:#1E1410;--text:#3D2B1A;--sub:#7A6052;
    --border:rgba(196,149,106,0.20);--shadow:0 4px 28px rgba(62,40,20,0.09);
    --r:18px;--rl:26px;
    --fs:'Noto Serif KR',Georgia,serif;--fd:'Cormorant Garamond',Georgia,serif;
  }
  body{background:var(--cream);font-family:var(--fs);color:var(--text);overflow-x:hidden;}
  .w{min-height:100vh;background:var(--cream);position:relative;}
  .se{animation:si .55s cubic-bezier(0.16,1,0.3,1) both;}
  @keyframes si{from{opacity:1;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}

  /* NAV */
  .nav{display:flex;align-items:center;justify-content:space-between;height:64px;padding:0 32px;position:sticky;top:0;background:rgba(253,248,242,0.85);backdrop-filter:blur(10px);z-index:100;border-bottom:1px solid rgba(196,149,106,0.12);}
  .logo{font-family:var(--fd);font-size:20px;font-weight:600;color:var(--dark);letter-spacing:.04em;}
  .logo span{color:var(--rg);font-style:italic;}
  .logo-img{height:48px;width:auto;object-fit:contain;display:block;}
  .nav-tag{font-size:11px;color:var(--sub);letter-spacing:.1em;}

  /* ORBS */
  .orb{position:absolute;border-radius:50%;filter:blur(70px);pointer-events:none;}
  .o1{width:460px;height:460px;background:radial-gradient(circle,rgba(255,175,130,.3) 0%,transparent 70%);top:-100px;right:-110px;}
  .o2{width:340px;height:340px;background:radial-gradient(circle,rgba(196,149,106,.2) 0%,transparent 70%);bottom:-80px;left:-80px;}
  .o3{width:260px;height:260px;background:radial-gradient(circle,rgba(190,158,200,.17) 0%,transparent 70%);top:38%;left:-60px;}

  /* LANDING */
  .land{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 24px;position:relative;z-index:1;}
  .lbadge{display:inline-flex;align-items:center;gap:8px;background:rgba(196,149,106,.09);border:1px solid rgba(196,149,106,.26);border-radius:100px;padding:5px 18px;font-size:11px;letter-spacing:.17em;color:var(--rg);margin-bottom:26px;text-transform:uppercase;font-weight:500;}
  .ltitle{font-family:var(--fd);font-size:clamp(44px,8vw,90px);font-weight:300;line-height:1.08;text-align:center;color:var(--dark);letter-spacing:-.02em;margin-bottom:4px;}
  .ltitle span{display:block;font-size:clamp(24px,4.5vw,52px);font-weight:400;color:var(--rg);font-style:italic;}
  .lsub{font-size:clamp(13px,1.8vw,15px);color:var(--sub);text-align:center;margin-top:18px;line-height:1.85;max-width:430px;font-weight:300;}
  .ldiv{width:70px;height:1px;background:linear-gradient(90deg,transparent,var(--rg),transparent);margin:26px auto;}
  .chips{display:flex;gap:10px;margin-bottom:34px;flex-wrap:wrap;justify-content:center;}
  .chip{padding:7px 14px;border-radius:100px;font-size:12px;border:1px solid;transition:transform .2s,box-shadow .2s;}
  .chip:hover{transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,.07);}
  .csp{background:#FFF0E8;color:#C07050;border-color:#FFCBA4;}
  .csu{background:#EEF2FA;color:#6B8DBF;border-color:#C8D5EA;}
  .cau{background:#F5E6D3;color:#A06030;border-color:#D4936A;}
  .cwi{background:#E8EDF5;color:#2C3E50;border-color:#B0BFCC;}
  .btnst{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#C4956A,#E8AA80);color:#fff;border:none;border-radius:100px;padding:16px 44px;font-size:15px;font-family:var(--fs);font-weight:500;cursor:pointer;box-shadow:0 8px 26px rgba(196,149,106,.3);transition:all .3s cubic-bezier(.34,1.56,.64,1);letter-spacing:.03em;position:relative;overflow:hidden;}
  .btnst::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,.16),transparent);transform:translateX(-100%);transition:transform .5s ease;}
  .btnst:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 14px 36px rgba(196,149,106,.4);}
  .btnst:hover::after{transform:translateX(100%);}
  .btnst:active{transform:scale(.98);}
  .lsteps{display:flex;gap:26px;margin-top:48px;flex-wrap:wrap;justify-content:center;}
  .si{text-align:center;width:108px;}
  .sic{width:52px;height:52px;background:rgba(196,149,106,.09);border:1px solid rgba(196,149,106,.2);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:21px;margin:0 auto 10px;}
  .sn{font-size:10px;color:var(--rg);letter-spacing:.12em;margin-bottom:4px;font-weight:500;}
  .st{font-size:11px;color:var(--sub);line-height:1.5;}

  /* LANDING PREVIEW & COLLAPSIBLE ACCORDIONS */
  .sample-prev{width:100%;max-width:560px;margin-top:34px;background:rgba(255,255,255,0.72);backdrop-filter:blur(10px);border:1px solid rgba(196,149,106,0.22);border-radius:20px;padding:20px;box-shadow:0 4px 24px rgba(62,40,20,0.05);text-align:left;}
  .sample-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;}
  .sample-kicker{font-size:11px;font-weight:600;color:var(--rg);letter-spacing:0.08em;text-transform:uppercase;margin-bottom:3px;}
  .sample-title{font-family:var(--fd);font-size:21px;font-weight:600;color:var(--dark);line-height:1.25;}
  .sample-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:4px;background:rgba(196,149,106,0.09);border-radius:12px;margin-bottom:16px;}
  .sample-tab{min-height:38px;padding:7px 8px;border:none;border-radius:9px;background:transparent;font-family:var(--fs);font-size:12px;font-weight:600;color:var(--sub);cursor:pointer;white-space:nowrap;transition:all 0.18s ease;}
  .sample-tab:hover{color:var(--dark);}
  .sample-tab.active{background:#ffffff;color:var(--dark);box-shadow:0 2px 8px rgba(62,40,20,0.08);}
  .sample-body{display:flex;flex-direction:column;gap:14px;}
  .sample-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:14px;border:1px solid rgba(196,149,106,0.18);}
  .sample-swatches{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;}
  .sample-sw-item{display:flex;flex-direction:column;align-items:center;gap:4px;}
  .sample-sw-dot{width:32px;height:32px;border-radius:50%;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.1);}
  .sample-sw-lbl{font-size:10px;color:var(--sub);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
  .sample-picks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
  .sample-pick-box{background:rgba(253,248,242,0.85);border:1px solid rgba(196,149,106,0.18);border-radius:12px;padding:11px 13px;}
  .sample-pick-lbl{font-size:10.5px;font-weight:600;color:var(--rg);margin-bottom:3px;}
  .sample-pick-val{font-size:12px;color:var(--text);line-height:1.45;}
  .sample-cta{width:100%;min-height:44px;border-radius:12px;border:1px solid rgba(196,149,106,0.38);background:var(--dark);color:#ffffff;font-family:var(--fs);font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:transform 0.18s ease,opacity 0.18s ease;}
  .sample-cta:hover{opacity:0.92;transform:translateY(-1px);}
  @media(max-width:520px){
    .sample-tabs{grid-template-columns:repeat(2,minmax(0,1fr));}
    .sample-swatches{grid-template-columns:repeat(3,minmax(0,1fr));}
    .sample-picks{grid-template-columns:1fr;}
  }

  /* PHOTO SHOOTING VISUAL GUIDE */
  .photo-guide-strip{width:100%;max-width:520px;margin-bottom:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}
  .pg-item{display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border-radius:14px;background:rgba(255,255,255,0.68);border:1px solid rgba(196,149,106,0.2);}
  .pg-ico{width:34px;height:34px;border-radius:10px;background:rgba(196,149,106,0.11);color:var(--rg);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
  .pg-title{font-size:12px;font-weight:700;color:var(--dark);margin-bottom:2px;}
  .pg-desc{font-size:11px;color:var(--sub);line-height:1.4;}
  @media(max-width:440px){.photo-guide-strip{grid-template-columns:1fr;}}

  /* INFO ACCORDION (PCCS THEORY / DISCLAIMER / STUDIO) */
  .info-acc-wrap{width:100%;max-width:540px;margin-top:26px;display:flex;flex-direction:column;gap:8px;text-align:left;}
  .info-acc-item{border:1px solid var(--border);border-radius:14px;background:rgba(255,255,255,0.58);overflow:hidden;}
  .info-acc-btn{width:100%;min-height:46px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;background:transparent;border:none;cursor:pointer;font-family:var(--fs);font-size:13px;font-weight:600;color:var(--dark);text-align:left;transition:background 0.18s ease;}
  .info-acc-btn:hover{background:rgba(196,149,106,0.06);}
  .info-acc-panel{padding:0 16px 16px;font-size:12.5px;line-height:1.7;color:var(--sub);}
  .info-acc-panel[data-open="false"]{display:none;}

  /* COMPATIBILITY & CURATION CARDS */
  .compat-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px;}
  .compat-tab{min-height:42px;padding:8px 6px;border-radius:12px;border:1px solid rgba(196,149,106,0.22);background:rgba(255,255,255,0.7);font-family:var(--fs);font-size:12px;font-weight:600;color:var(--dark);cursor:pointer;white-space:nowrap;transition:all 0.18s ease;}
  .compat-tab:hover{border-color:var(--rg);background:#ffffff;}
  .compat-tab.active{background:var(--dark);color:#ffffff;border-color:var(--dark);}
  .compat-box{background:rgba(253,248,242,0.8);border:1px solid rgba(196,149,106,0.22);border-radius:16px;padding:16px;}
  .compat-score-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px;}
  .compat-score-num{font-size:26px;font-weight:700;color:var(--dark);font-variant-numeric:tabular-nums;}
  .curation-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px;}
  .curation-card{background:rgba(255,255,255,0.78);border:1px solid rgba(196,149,106,0.22);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;}
  .curation-links{display:flex;gap:6px;flex-wrap:wrap;}
  .curation-link{flex:1;min-width:86px;min-height:36px;display:inline-flex;align-items:center;justify-content:center;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;text-decoration:none;white-space:nowrap;transition:opacity 0.18s ease;}
  .curation-link:hover{opacity:0.86;}
  @media(max-width:660px){
    .compat-tabs{grid-template-columns:repeat(2,minmax(0,1fr));}
    .curation-grid{grid-template-columns:1fr;}
  }

  /* AUTO WHITE-BALANCE, 12-SUBTYPE, CIE LAB STRIP & SHARED URL */
  .wb-box{width:100%;max-width:520px;margin-top:14px;padding:12px 15px;border-radius:14px;background:rgba(255,255,255,0.72);border:1px solid rgba(196,149,106,0.24);display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;}
  .wb-btn{min-height:36px;padding:6px 14px;border-radius:100px;border:1px solid rgba(196,149,106,0.34);background:#ffffff;color:var(--dark);font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all 0.18s ease;}
  .wb-btn.active{background:var(--dark);color:#ffffff;border-color:var(--dark);}
  .subtype-hero-box{margin:18px auto 0;max-width:500px;background:rgba(255,255,255,0.68);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.85);border-radius:16px;padding:14px 16px;text-align:center;}
  .subtype-guide-btn{margin-top:10px;min-height:38px;padding:7px 16px;border-radius:100px;border:1px solid rgba(30,18,10,0.16);background:#ffffff;color:var(--dark);font-size:12px;font-weight:600;cursor:pointer;transition:all 0.18s ease;white-space:nowrap;}
  .subtype-guide-btn:hover{border-color:var(--dark);transform:translateY(-1px);}
  .lab-strip{margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}
  .lab-cell{background:rgba(253,248,242,0.85);border:1px solid rgba(196,149,106,0.18);border-radius:11px;padding:9px 8px;text-align:center;}
  .lab-val{font-size:15px;font-weight:700;color:var(--dark);font-variant-numeric:tabular-nums;}
  .lab-lbl{font-size:10.5px;color:var(--sub);margin-top:2px;}
  .shared-banner{max-width:728px;margin:0 auto 14px;background:#ffffff;border:1px solid rgba(196,149,106,0.28);border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}
  .curation-filter{display:inline-flex;gap:6px;margin-top:8px;flex-wrap:wrap;}
  .curation-pill{min-height:34px;padding:6px 12px;border-radius:100px;border:1px solid rgba(196,149,106,0.25);background:rgba(255,255,255,0.8);color:var(--sub);font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap;}
  .curation-pill.active{background:var(--dark);color:#ffffff;border-color:var(--dark);}
  @media(max-width:560px){
    .lab-strip{grid-template-columns:repeat(2,minmax(0,1fr));}
  }

  /* FAQ */
  .faq{width:100%;max-width:540px;margin-top:40px;}
  .faqt{font-size:11px;color:var(--rg);letter-spacing:.16em;text-transform:uppercase;font-weight:500;margin-bottom:12px;text-align:center;}
  .fqi{border:1px solid var(--border);border-radius:13px;margin-bottom:7px;overflow:hidden;background:rgba(255,255,255,.48);}
  .fqq{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;cursor:pointer;font-size:13px;color:var(--text);gap:10px;transition:background .2s;width:100%;background:transparent;border:none;text-align:left;font-family:var(--fs);}
  .fqq:hover{background:rgba(196,149,106,.05);}
  .fqch{flex-shrink:0;transition:transform .28s;color:var(--rg);font-size:10px;}
  .fqch.open{transform:rotate(180deg);}
  .fqa{font-size:12px;color:var(--sub);line-height:1.72;padding:0 16px 13px;white-space:pre-wrap;}

  /* UPLOAD */
  .uppage{min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:34px 18px;position:relative;z-index:1;}
  .phdr{text-align:center;margin-bottom:22px;}
  .btnbk{display:inline-flex;align-items:center;gap:6px;background:none;border:1px solid var(--border);color:var(--sub);padding:7px 15px;border-radius:100px;font-size:12px;cursor:pointer;margin-bottom:22px;font-family:var(--fs);transition:all .2s;}
  .btnbk:hover{border-color:var(--rg);color:var(--rg);background:rgba(196,149,106,.05);}
  .ptitle{font-family:var(--fd);font-size:clamp(26px,5vw,48px);font-weight:400;color:var(--dark);margin-bottom:7px;}
  .pdesc{font-size:clamp(12px,1.7vw,14px);color:var(--sub);line-height:1.7;}
  .uarea{width:100%;max-width:520px;min-height:300px;border:2px dashed var(--border);border-radius:var(--rl);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;transition:all .28s ease;background:rgba(255,255,255,.55);backdrop-filter:blur(8px);position:relative;overflow:hidden;}
  .uarea.drag{border-color:var(--rg);background:rgba(196,149,106,.04);transform:scale(1.008);}
  .uarea.hi{border-style:solid;border-color:rgba(196,149,106,.36);min-height:auto;}
  .ulabel{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;padding:42px 26px;cursor:pointer;min-height:300px;}
  .ulabel:hover{background:rgba(196,149,106,.03);}
  .uarea:not(.hi):hover{border-color:var(--rg);transform:scale(1.008);}
  .uchglabel{pointer-events:all;cursor:pointer;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border-radius:100px;padding:8px 17px;font-size:12px;font-family:var(--fs);color:var(--dark);transition:background .2s;display:inline-block;}
  .uchglabel:hover{background:#fff;}
  .uic{width:66px;height:66px;background:linear-gradient(135deg,#FFF0E8,#FFE4D4);border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:27px;margin-bottom:16px;box-shadow:0 4px 14px rgba(196,149,106,.16);}
  .umain{font-size:16px;font-weight:500;color:var(--dark);margin-bottom:6px;}
  .usub{font-size:12px;color:var(--sub);margin-bottom:16px;text-align:center;line-height:1.6;}
  .btnf{display:inline-flex;align-items:center;gap:7px;background:rgba(196,149,106,.09);border:1px solid rgba(196,149,106,.3);color:var(--rg);border-radius:100px;padding:9px 20px;font-size:12px;font-family:var(--fs);cursor:pointer;transition:all .22s;}
  .btnf:hover{background:rgba(196,149,106,.17);transform:translateY(-1px);}
  .pimg{width:100%;max-height:420px;object-fit:cover;border-radius:var(--rl);display:block;}
  .pov{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.36) 0%,transparent 55%);border-radius:var(--rl);display:flex;align-items:flex-end;padding:16px;pointer-events:none;}
  .pov button{pointer-events:all;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);border:none;border-radius:100px;padding:8px 17px;font-size:12px;font-family:var(--fs);cursor:pointer;color:var(--dark);transition:all .2s;}
  .pov button:hover{background:#fff;}
  .crop-studio{width:100%;padding:16px;display:flex;flex-direction:column;gap:14px;background:rgba(255,255,255,.82);}
  .crop-header{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
  .crop-header-info{display:flex;flex-direction:column;gap:2px;}
  .crop-header-title{font-size:13.5px;font-weight:600;color:var(--dark);display:flex;align-items:center;gap:6px;}
  .crop-header-sub{font-size:11.5px;color:var(--sub);line-height:1.45;}
  .crop-change-btn{display:inline-flex;align-items:center;gap:5px;padding:7px 13px;min-height:36px;border-radius:100px;border:1px solid var(--border);background:#fff;color:var(--dark);font-size:12px;font-weight:500;font-family:var(--fs);cursor:pointer;white-space:nowrap;transition:all .2s ease;}
  .crop-change-btn:hover{border-color:var(--rg);color:var(--rg);background:rgba(196,149,106,.06);}
  .crop-viewport-wrap{display:flex;justify-content:center;width:100%;}
  .crop-viewport{position:relative;width:100%;max-width:320px;aspect-ratio:1/1;border-radius:20px;overflow:hidden;background:#1d1510;box-shadow:0 8px 24px rgba(40,26,16,.14);border:1px solid rgba(196,149,106,.35);touch-action:none;user-select:none;cursor:grab;}
  .crop-viewport.dragging{cursor:grabbing;}
  .crop-canvas{width:100%;height:100%;display:block;pointer-events:none;}
  .crop-guide-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
  .crop-drag-hint{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:rgba(24,17,13,.68);backdrop-filter:blur(6px);color:rgba(255,255,255,.94);padding:4px 11px;border-radius:100px;font-size:11px;font-family:var(--fs);white-space:nowrap;pointer-events:none;letter-spacing:0.01em;}
  .crop-controls{display:flex;flex-direction:column;gap:10px;}
  .crop-zoom-row{display:flex;align-items:center;gap:10px;background:rgba(250,247,242,.9);border:1px solid rgba(196,149,106,.22);border-radius:14px;padding:8px 12px;}
  .crop-zoom-btn{width:36px;height:36px;min-width:36px;border-radius:10px;border:1px solid var(--border);background:#fff;color:var(--dark);font-size:16px;font-weight:600;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .18s;}
  .crop-zoom-btn:hover:not(:disabled){border-color:var(--rg);color:var(--rg);}
  .crop-zoom-btn:disabled{opacity:.38;cursor:not-allowed;}
  .crop-zoom-slider{flex:1;accent-color:var(--rg);cursor:pointer;height:6px;}
  .crop-zoom-val{font-size:12px;font-weight:600;color:var(--dark);min-width:40px;text-align:right;font-variant-numeric:tabular-nums;}
  .crop-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
  .crop-act-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:8px 10px;border-radius:12px;border:1px solid var(--border);background:#fff;color:var(--dark);font-size:12px;font-weight:500;font-family:var(--fs);cursor:pointer;white-space:nowrap;transition:all .2s;}
  .crop-act-btn:hover{border-color:var(--rg);color:var(--rg);background:rgba(196,149,106,.06);}
  @media(max-width:420px){
    .crop-studio{padding:14px;}
    .crop-actions{grid-template-columns:repeat(2,minmax(0,1fr));}
    .crop-actions .crop-act-btn:first-child{grid-column:span 2;}
  }
  .crop-output-card{display:flex;align-items:center;gap:13px;padding:11px 13px;border-radius:16px;background:linear-gradient(135deg,rgba(255,248,242,.95),rgba(250,243,235,.9));border:1px solid rgba(196,149,106,.28);}
  .crop-output-thumb{width:60px;height:60px;border-radius:14px;object-fit:cover;border:1.5px solid rgba(196,149,106,.45);flex-shrink:0;background:#f4ece4;}
  .crop-output-meta{display:flex;flex-direction:column;gap:3px;min-width:0;}
  .crop-output-title{font-size:12.5px;font-weight:600;color:var(--dark);}
  .crop-output-status{font-size:11.5px;line-height:1.45;color:var(--sub);}
  .crop-output-status.good{color:#2f6f44;font-weight:500;}
  .crop-output-status.warn{color:#9a5b1e;font-weight:500;}
  .tips{width:100%;max-width:520px;margin-top:14px;background:rgba(255,255,255,.43);border:1px solid var(--border);border-radius:var(--r);padding:13px 17px;display:flex;gap:10px;align-items:flex-start;}
  .tiptxt{font-size:11px;color:var(--sub);line-height:1.68;}
  .tiptxt strong{color:var(--text);font-weight:500;}
  .btnan{width:100%;max-width:520px;margin-top:18px;background:linear-gradient(135deg,#C4956A,#E8AA80);color:#fff;border:none;border-radius:100px;padding:16px;font-size:15px;font-family:var(--fs);font-weight:500;cursor:pointer;box-shadow:0 8px 24px rgba(196,149,106,.3);transition:all .3s cubic-bezier(.34,1.56,.64,1);letter-spacing:0.02em;}
  .btnan:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 12px 32px rgba(196,149,106,.4);}
  .btnan:active{transform:scale(.99);}
  .btnan:disabled{opacity:.44;cursor:not-allowed;}

  /* GENDER SELECTOR */
  .gsel-wrap{width:100%;max-width:520px;margin-top:20px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;}
  .gsel-lbl{font-size:12px;color:var(--dark);font-family:var(--fs);font-weight:600;letter-spacing:0.04em;}
  .gsel-options{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;}
  .gsel-btn{border:1.5px solid var(--border);background:rgba(255,255,255,0.45);border-radius:100px;padding:12px 20px;font-size:13px;font-weight:500;font-family:var(--fs);color:var(--sub);cursor:pointer;transition:all 0.25s ease;display:flex;align-items:center;justify-content:center;gap:8px;outline:none;}
  .gsel-btn:hover{border-color:var(--rg);color:var(--dark);background:#fff;}
  .gsel-btn.active{background:var(--dark);border-color:var(--dark);color:#fff;box-shadow:0 4px 12px rgba(30, 20, 16, 0.15);}

  /* ANALYZING */
  .anpage{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 22px;position:relative;z-index:1;}
  .ringw{position:relative;width:112px;height:112px;margin-bottom:34px;}
  .ar{position:absolute;inset:0;border:3px solid transparent;border-radius:50%;animation:spin 1.4s linear infinite;}
  .ar.r1{border-top-color:#E8AA80;border-right-color:rgba(232,170,128,.25);}
  .ar.r2{inset:10px;border-bottom-color:#C4956A;border-left-color:rgba(196,149,106,.25);animation-duration:1.85s;animation-direction:reverse;}
  @keyframes spin{to{transform:rotate(360deg)}}
  .ac{position:absolute;inset:20px;background:linear-gradient(135deg,#FFF0E8,#FFE4D4);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:33px;}
  .antit{font-family:var(--fd);font-size:clamp(26px,5vw,44px);font-weight:400;text-align:center;color:var(--dark);margin-bottom:9px;}
  .ansub{font-size:13px;color:var(--sub);text-align:center;margin-bottom:42px;line-height:1.75;}
  .prw{width:100%;max-width:400px;}
  .prb{height:6px;background:rgba(196,149,106,.13);border-radius:100px;overflow:hidden;margin-bottom:9px;}
  .prf{height:100%;background:linear-gradient(90deg,#C4956A,#E8AA80,#FFD4A8);border-radius:100px;transition:width .4s ease;position:relative;overflow:hidden;}
  .prf::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.36),transparent);animation:sh 1.2s ease infinite;}
  @keyframes sh{from{transform:translateX(-100%)}to{transform:translateX(200%)}}
  .prl{display:flex;justify-content:space-between;font-size:11px;color:var(--sub);}
  .asteps{margin-top:34px;display:flex;flex-direction:column;gap:9px;width:100%;max-width:400px;}
  .astep{display:flex;align-items:center;gap:11px;padding:9px 15px;border-radius:11px;font-size:12px;transition:all .32s ease;}
  .astep.done{background:rgba(196,149,106,.07);color:var(--rg);}
  .astep.active{background:rgba(196,149,106,.12);color:var(--dark);font-weight:500;}
  .astep.pending{color:rgba(122,96,82,.36);}
  .adot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
  .done .adot{background:var(--rg);}
  .active .adot{background:var(--dark);animation:pu .8s ease infinite;}
  .pending .adot{background:rgba(196,149,106,.2);}
  @keyframes pu{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5}}

  /* RESULTS */
  .rpage{min-height:100vh;padding:0 0 56px;position:relative;z-index:1;}
  .rhero{padding:54px 22px 46px;text-align:center;position:relative;overflow:hidden;}
  .rb{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.62);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.72);border-radius:100px;padding:5px 15px;font-size:11px;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:18px;position:relative;}
  .ri{font-size:clamp(44px,8vw,68px);margin-bottom:13px;position:relative;animation:fl 3s ease-in-out infinite;}
  @keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
  .rn{font-family:var(--fd);font-size:clamp(30px,6vw,64px);font-weight:400;line-height:1.1;margin-bottom:9px;position:relative;}
  .rkw{font-size:clamp(13px,2vw,16px);opacity:.7;margin-bottom:14px;font-style:italic;font-family:var(--fd);position:relative;}
  .rdesc{font-size:clamp(12px,1.7vw,14px);line-height:1.85;opacity:.76;max-width:460px;margin:0 auto;position:relative;}
  .rsubs{display:flex;gap:7px;justify-content:center;margin-top:16px;flex-wrap:wrap;position:relative;}
  .rsub{padding:4px 11px;background:rgba(255,255,255,.42);backdrop-filter:blur(4px);border:1px solid rgba(255,255,255,.58);border-radius:100px;font-size:11px;}
  .rc{max-width:760px;margin:0 auto;padding:0 16px;}
  .rcard{background:rgba(255,255,255,.7);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.86);border-radius:var(--rl);padding:24px 20px;margin-bottom:14px;box-shadow:var(--shadow);}
  .rlbl{font-size:10px;letter-spacing:0.18em;text-transform:uppercase;font-weight:600;color:var(--rg);margin-bottom:15px;display:flex;align-items:center;gap:8px;}
  .rlbl::after{content:'';flex:1;height:1px;background:var(--border);}

  /* Diamond + scores */
  .dw{display:flex;align-items:center;gap:22px;flex-wrap:wrap;}
  .dsvg{flex-shrink:0;}
  .scl{flex:1;display:flex;flex-direction:column;gap:9px;min-width:170px;}
  .scr{display:flex;align-items:center;gap:9px;}
  .sclbl{width:78px;font-size:11px;color:var(--text);flex-shrink:0;}
  .scbg{flex:1;height:7px;background:rgba(196,149,106,.11);border-radius:100px;overflow:hidden;}
  .scfill{height:100%;border-radius:100px;transition:width 1.1s cubic-bezier(.34,1.4,.64,1);}
  .scpct{width:30px;font-size:11px;color:var(--sub);text-align:right;flex-shrink:0;}

  /* Palette */
  .pg{display:flex;gap:9px;flex-wrap:wrap;}
  .sw{display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;}
  .swc{width:48px;height:48px;border-radius:50%;box-shadow:0 3px 9px rgba(0,0,0,0.10);transition:transform .2s;border:2px solid rgba(255,255,255,0.72);}
  .sw:hover .swc{transform:scale(1.12);}
  .swn{font-size:9px;color:var(--sub);text-align:center;}

  /* Season Comparison Component */
  .cmp-card{background:rgba(255,255,255,.82);backdrop-filter:blur(12px);border:1.5px solid rgba(196,149,106,0.3);border-radius:var(--rl);padding:24px 20px;margin-bottom:14px;box-shadow:var(--shadow);}
  .cmp-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:18px;}
  .cmp-tab{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 8px;border-radius:12px;border:1px solid rgba(196,149,106,0.2);background:rgba(255,255,255,0.6);font-size:12.5px;font-weight:600;color:var(--dark);cursor:pointer;transition:all 0.22s ease;font-family:var(--fs);}
  .cmp-tab:hover{background:#fff;border-color:var(--rg);transform:translateY(-1px);}
  .cmp-tab.active{background:var(--dark);color:#fff;border-color:var(--dark);box-shadow:0 4px 14px rgba(30,20,15,0.18);}
  .cmp-badge-match{background:rgba(196,149,106,0.15);color:var(--rg);font-size:10px;padding:2px 6px;border-radius:100px;font-weight:700;}
  .cmp-tab.active .cmp-badge-match{background:rgba(255,255,255,0.22);color:#fff;}
  .cmp-layout{display:grid;grid-template-columns:240px 1fr;gap:20px;align-items:stretch;}
  @media(max-width:680px){
    .cmp-tabs{grid-template-columns:repeat(2,1fr);gap:8px;}
    .cmp-layout{grid-template-columns:1fr;gap:16px;}
  }
  .cmp-photo-box{display:flex;flex-direction:column;align-items:center;background:rgba(253,248,242,0.65);border:1px solid rgba(196,149,106,0.2);border-radius:16px;padding:14px;position:relative;overflow:hidden;}
  .cmp-photo-frame{position:relative;width:100%;max-width:200px;aspect-ratio:3/4;border-radius:14px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,0.08);border:2px solid #fff;}
  .cmp-photo-img{width:100%;height:100%;object-fit:cover;display:block;}
  .cmp-drape-collar{position:absolute;bottom:0;left:0;right:0;height:38%;transition:background-color 0.35s ease;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;box-shadow:inset 0 4px 8px rgba(0,0,0,0.15);}
  .cmp-drape-label{font-size:10px;color:#fff;font-weight:700;text-shadow:0 1px 3px rgba(0,0,0,0.6);background:rgba(0,0,0,0.3);padding:2px 8px;border-radius:100px;backdrop-filter:blur(4px);}
  .cmp-palette-box{display:flex;flex-direction:column;justify-content:space-between;background:rgba(253,248,242,0.5);border:1px solid rgba(196,149,106,0.18);border-radius:16px;padding:16px;}
  .cmp-swatch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px;}
  .cmp-swatch-card{display:flex;flex-direction:column;align-items:center;padding:8px 6px;border-radius:12px;border:1.5px solid transparent;background:#fff;cursor:pointer;transition:all 0.2s ease;box-shadow:0 2px 6px rgba(0,0,0,0.04);position:relative;overflow:hidden;}
  .cmp-swatch-card:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(0,0,0,0.08);border-color:rgba(196,149,106,0.4);}
  .cmp-swatch-card.active{border-color:var(--dark);box-shadow:0 4px 12px rgba(30,20,15,0.16);transform:scale(1.03);}
  .cmp-swatch-circle{width:36px;height:36px;border-radius:50%;margin-bottom:6px;border:2px solid rgba(255,255,255,0.9);box-shadow:0 2px 6px rgba(0,0,0,0.12);position:relative;display:flex;align-items:center;justify-content:center;}
  .cmp-swatch-name{font-size:11px;font-weight:600;color:var(--text);text-align:center;}
  .cmp-swatch-hex{font-size:9.5px;color:var(--sub);font-family:monospace;}

  /* High-Contrast / Color-Blind Support Mode */
  .cmp-hc-toggle{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:100px;font-size:11.5px;font-weight:700;border:1.5px solid rgba(196,149,106,0.35);background:#fff;color:var(--dark);cursor:pointer;transition:all 0.2s ease;font-family:var(--fs);}
  .cmp-hc-toggle:hover{background:rgba(196,149,106,0.08);border-color:var(--rg);}
  .cmp-hc-toggle.active{background:#1E1410;color:#fff;border-color:#1E1410;box-shadow:0 3px 10px rgba(30,20,15,0.25);}
  .cmp-card.high-contrast{border-color:#1E1410;background:#ffffff;}
  .cmp-card.high-contrast .cmp-tab{border-width:2px;font-weight:700;}
  .cmp-card.high-contrast .cmp-tab.active{border:2px solid #000;outline:2px solid #C4956A;}
  .cmp-card.high-contrast .cmp-swatch-card{border:2px solid #D6D3D1;background:#FAFAF9;}
  .cmp-card.high-contrast .cmp-swatch-card.active{border:2.5px solid #000000;background:#fff;outline:2px solid #D97706;}
  .cmp-card.high-contrast .cmp-swatch-circle{border:2px solid #000 !important;box-shadow:0 0 0 1px #fff inset;}
  .cmp-swatch-symbol{font-size:14px;font-weight:900;text-shadow:0 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(255,255,255,0.8);line-height:1;user-select:none;}
  .cmp-hc-badge{font-size:9px;font-weight:800;padding:1px 5px;border-radius:4px;background:#1E1410;color:#fff;letter-spacing:0.02em;margin-top:2px;}
  .cmp-drape-hc-pattern{position:absolute;inset:0;pointer-events:none;opacity:0.35;}

  /* Skincare Ingredient Recommendation Cards */
  .sk-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin:14px 0;}
  @media(max-width:600px){
    .sk-grid{grid-template-columns:1fr;gap:10px;}
  }
  .sk-card{background:rgba(255,255,255,0.7);border:1px solid rgba(196,149,106,0.22);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;transition:all 0.22s ease;}
  .sk-card:hover{background:#ffffff;border-color:var(--rg);transform:translateY(-2px);box-shadow:0 6px 16px rgba(196,149,106,0.12);}
  .sk-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}
  .sk-name{font-size:13px;font-weight:700;color:var(--dark);display:flex;align-items:center;gap:6px;}
  .sk-tag{font-size:10px;font-weight:700;padding:2px 8px;border-radius:100px;background:rgba(196,149,106,0.14);color:var(--rg);}
  .sk-desc{font-size:11.5px;color:var(--sub);line-height:1.55;margin:0;}
  .sk-routine-box{background:linear-gradient(135deg,rgba(196,149,106,0.08),rgba(232,170,128,0.04));border:1px dashed rgba(196,149,106,0.3);border-radius:12px;padding:12px 14px;font-size:12px;line-height:1.6;color:var(--text);margin-top:10px;}

  /* Makeup */
  .mkrows{display:flex;flex-direction:column;gap:9px;}
  .mkrow{display:flex;align-items:center;gap:11px;}
  .mkkey{width:62px;font-size:11px;color:var(--sub);flex-shrink:0;}
  .mkval{font-size:12px;color:var(--text);flex:1;}
  .mkdots{display:flex;gap:5px;}
  .mkdot{width:15px;height:15px;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,0.10);border:1px solid rgba(255,255,255,0.68);}

  /* Fashion */
  .fgrid{display:grid;grid-template-columns:1fr 1fr;gap:13px;}
  .fctit{font-size:11px;font-weight:500;color:var(--text);margin-bottom:7px;display:flex;align-items:center;gap:5px;}
  .ftags{display:flex;flex-wrap:wrap;gap:6px;}
  .ftag{padding:4px 10px;border-radius:100px;font-size:11px;}
  .fg{background:rgba(196,149,106,.08);color:var(--rg);border:1px solid rgba(196,149,106,.2);}
  .fb{background:rgba(100,50,40,.04);color:#8B4040;border:1px solid rgba(139,64,64,.16);}

  /* Reco */
  .rg2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
  .rtit{font-size:12px;font-weight:500;color:var(--text);margin-bottom:9px;display:flex;align-items:center;gap:5px;}
  .rtags{display:flex;flex-wrap:wrap;gap:6px;}
  .rtag{padding:5px 11px;border-radius:100px;font-size:11px;border:1px solid;}
  .rgg{background:rgba(196,149,106,.07);color:var(--rg);border-color:rgba(196,149,106,.2);}
  .rgb2{background:rgba(100,50,40,.04);color:#8B4040;border-color:rgba(139,64,64,.16);}

  /* Char */
  .cl{list-style:none;display:flex;flex-direction:column;gap:9px;}
  .ci{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--text);}
  .cd{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
  .tbox{background:linear-gradient(135deg,rgba(196,149,106,0.06),rgba(232,170,128,0.03));border:1px solid rgba(196,149,106,0.2);border-radius:var(--r);padding:17px;font-size:13px;line-height:1.82;color:var(--text);}
  .clist{display:none;gap:9px;flex-wrap:wrap;}
  .cchip{padding:7px 14px;background:rgba(196,149,106,0.07);border:1px solid rgba(196,149,106,0.17);border-radius:100px;font-size:12px;color:var(--text);}

  /* Celeb Image Cards in Results Page */
  .cgrid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    margin-top: 10px;
    width: 100%;
  }
  @media (min-width: 640px) {
    .cgrid {
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
    }
  }
  .ccard-item {
    background: rgba(255, 255, 255, 0.45);
    border: 1.5px solid rgba(196,149,106,0.15);
    border-radius: 14px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    transition: all 0.25s ease;
  }
  .ccard-item:hover {
    transform: translateY(-2px);
    background: rgba(255, 255, 255, 0.95);
    border-color: var(--rg);
    box-shadow: var(--shadow);
  }
  .ccard-img-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 3/4;
    border-radius: 10px;
    background: rgba(196,149,106,0.06);
    overflow: hidden;
  }
  .ccard-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }
  .ccard-item:hover .ccard-img {
    transform: scale(1.05);
  }
  .ccard-tag {
    font-size: 11px;
    font-weight: 500;
    color: var(--text);
    text-align: center;
    word-break: break-all;
    line-height: 1.4;
    padding: 2px 6px;
    background: rgba(196,149,106,0.06);
    border-radius: 100px;
    border: 1px solid rgba(196,149,106,0.1);
  }

  /* Carousel Container */
  .carousel-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin-top: 15px;
    padding: 0 40px;
  }
  .carousel-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: #fff;
    border: 1.5px solid rgba(196,149,106,0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    z-index: 10;
    font-size: 20px;
    font-weight: bold;
    color: var(--rg);
    transition: all 0.22s ease;
    user-select: none;
  }
  .carousel-btn:hover {
    background: var(--dark);
    color: #fff;
    border-color: var(--dark);
    transform: translateY(-50%) scale(1.08);
  }
  .carousel-btn.prev {
    left: 0;
  }
  .carousel-btn.next {
    right: 0;
  }
  @media (min-width: 640px) {
    .carousel-wrapper {
      padding: 0 60px;
    }
    .carousel-btn.prev {
      left: 15px;
    }
    .carousel-btn.next {
      right: 15px;
    }
  }
  
  /* Focus single card style */
  .focus-card {
    width: 100%;
    max-width: 250px;
    background: rgba(255, 255, 255, 0.7);
    border: 1.5px solid rgba(196,149,106,0.2);
    border-radius: 20px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    box-shadow: 0 8px 24px rgba(196,149,106,0.08);
    transition: all 0.3s ease;
  }
  .focus-card:hover {
    background: #fff;
    border-color: var(--rg);
    box-shadow: 0 12px 32px rgba(196,149,106,0.15);
  }
  .focus-img-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 2/3;
    border-radius: 14px;
    overflow: hidden;
    background: rgba(196,149,106,0.04);
    box-shadow: inset 0 0 10px rgba(0,0,0,0.03);
    border: 1px solid rgba(196,149,106,0.1);
  }
  .focus-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 12%;
    transform: scale(1.2);
    transition: transform 0.5s ease;
  }
  .focus-card:hover .focus-img {
    transform: scale(1.28);
  }
  .focus-tag {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--dark);
    letter-spacing: -0.01em;
    padding: 6px 16px;
    background: rgba(196,149,106,0.08);
    border: 1.5px solid rgba(196,149,106,0.18);
    border-radius: 100px;
    text-shadow: 0 1px 0px rgba(255,255,255,0.8);
    display: inline-block;
  }
  
  /* Indicators */
  .carousel-indicators {
    display: flex;
    gap: 8px;
    margin-top: 14px;
    justify-content: center;
    width: 100%;
  }
  .indicator-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: rgba(196,149,106,0.25);
    transition: all 0.2s ease;
    cursor: pointer;
  }
  .indicator-dot.active {
    background: var(--rg);
    transform: scale(1.3);
  }

  .no-bubbles .carousel-btn,
  .no-bubbles .carousel-indicators {
    display: none !important;
  }
  .no-bubbles .focus-card {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    align-items: flex-start !important;
  }
  .no-bubbles .focus-tag {
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    font-size: 14px !important;
    font-weight: bold !important;
    color: var(--dark) !important;
  }
  .no-bubbles .focus-tag::before {
    content: "✦ " !important;
    color: var(--rg) !important;
  }

  /* Actions */
  .ract{display:flex;gap:9px;margin-top:22px;flex-wrap:wrap;}
  .btr{flex:1;min-width:110px;background:rgba(196,149,106,.08);border:1px solid rgba(196,149,106,.26);color:var(--rg);border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;}
  .btr:hover{background:rgba(196,149,106,.14);transform:translateY(-1px);}
  .bdl-insta{flex:1.3;min-width:150px;background:linear-gradient(135deg,#833AB4,#E1306C,#FD1D1D,#F56040);border:none;color:#fff;border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;box-shadow:0 6px 20px rgba(225,48,108,.28);font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:6px;}
  .bdl-insta:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(225,48,108,0.38);}
  .bdl-detailed{flex:1.2;min-width:140px;background:rgba(196,149,106,.1);border:1px solid rgba(196,149,106,.4);color:var(--dark);border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;font-weight:600;}
  .bdl-detailed:hover{background:rgba(196,149,106,.18);transform:translateY(-1px);}
  .bdl-screenshot{flex:1.2;min-width:150px;background:linear-gradient(135deg,#D97706,#B45309);border:none;color:#fff;border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;box-shadow:0 6px 20px rgba(180,83,9,.28);font-weight:600;}
  .bdl-screenshot:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(180,83,9,0.38);}
  .bdl-screenshot:disabled{opacity:0.65;cursor:not-allowed;transform:none !important;}
  .bdl-sns{flex:1.2;min-width:140px;background:linear-gradient(135deg,#C4956A,#E8AA80);border:none;color:#fff;border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;box-shadow:0 6px 20px rgba(196,149,106,.26);font-weight:600;}
  .bdl-sns:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(196,149,106,0.36);}
  .bdl-repr{flex:1.2;min-width:140px;background:linear-gradient(135deg,#5A483E,#7A6052);border:none;color:#fff;border-radius:100px;padding:13px 18px;font-size:13px;font-family:var(--fs);cursor:pointer;transition:all .22s;text-align:center;box-shadow:0 6px 20px rgba(122,96,82,.2);font-weight:600;}
  .bdl-repr:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(122,96,82,0.3);}

  /* During Image Save: Remove bubbles/boxes/borders, render as clean bullet text lists */
  .no-bubbles .ftags, .no-bubbles .rtags, .no-bubbles .clist {
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
    align-items: flex-start !important;
    padding-left: 4px;
  }
  .no-bubbles .cgrid {
    display: none !important;
  }
  .no-bubbles .ftag, .no-bubbles .rtag, .no-bubbles .cchip {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    border-radius: 0 !important;
    font-size: 12.5px !important;
    display: flex !important;
    align-items: center !important;
    gap: 4px !important;
    margin: 0 !important;
  }
  .no-bubbles .ftag.fg, .no-bubbles .rtag.rgg {
    color: rgba(61,43,26,0.85) !important;
  }
  .no-bubbles .ftag.fg::before, .no-bubbles .rtag.rgg::before {
    content: "• " !important;
    font-weight: bold;
    color: var(--rg) !important;
  }
  
  .no-bubbles .ftag.fb, .no-bubbles .rtag.rgb2 {
    color: #8B4040 !important;
  }
  .no-bubbles .ftag.fb::before, .no-bubbles .rtag.rgb2::before {
    content: "• " !important;
    font-weight: bold;
    color: #8B4040 !important;
  }

  .no-bubbles .cchip {
    color: rgba(61,43,26,0.85) !important;
  }

  .no-bubbles .tbox {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 4px !important;
    border-radius: 0 !important;
    font-size: 13px !important;
    line-height: 1.8 !important;
    color: rgba(61,43,26,0.85) !important;
  }

  /* TOAST */
  .toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:rgba(30,20,15,.88);backdrop-filter:blur(12px);color:#fff;padding:11px 22px;border-radius:100px;font-size:13px;z-index:9999;white-space:nowrap;animation:tai .3s cubic-bezier(.34,1.56,.64,1);}
  @keyframes tai{from{opacity:0;transform:translateX(-50%) translateY(14px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

  /* RESPONSIVE */
  @media(max-width:768px){
    .nav{height:52px;padding:0 17px;}
    .logo-img{height:38px;}
    .land{padding:24px 17px;}
    .lsteps{gap:15px;}.si{width:86px;}
    .uppage{padding:24px 13px;}
    .anpage{padding:22px 17px;}
    .rpage{padding-bottom:34px;}
    .rhero{padding:42px 17px 34px;}
    .rc{padding:0 13px;}
    .rcard{padding:19px 15px;}
    .rg2,.fgrid{grid-template-columns:1fr;gap:11px;}
    .dw{flex-direction:column;align-items:center;}
    .ract{flex-direction:column;}
    .o1{width:240px;height:240px;}.o2{width:190px;height:190px;}.o3{display:none;}
    .swc{width:40px;height:40px;}
    .faq{padding:0 2px;}
  }
  @media(max-width:420px){
    .ltitle{font-size:38px;}.ltitle span{font-size:22px;}
    .btnst{padding:14px 32px;font-size:14px;}
    .chips{gap:7px;}.chip{font-size:11px;padding:5px 11px;}
  }
  @media(min-width:1024px){
    .rcard{padding:28px 26px;}.swc{width:56px;height:56px;}
    .sclbl{width:88px;}.scl{gap:11px;}
  }

  /* Kakao AdFit Side Ads for React UI - Left & Right Sidebars */
  .pct-ad-sidebar {
    display: none;
    position: fixed;
    top: 100px;
    width: 160px;
    height: 600px;
    z-index: 50;
  }
  @media (min-width: 1140px) {
    .pct-ad-sidebar.pct-ad-left {
      display: block;
      left: calc(50% - 380px - 180px);
    }
    .pct-ad-sidebar.pct-ad-right {
      display: block;
      left: calc(50% + 380px + 20px);
    }
  }
  @media (min-width: 820px) and (max-width: 1139px) {
    .pct-ad-sidebar.pct-ad-left {
      display: block;
      left: 12px;
    }
    .pct-ad-sidebar.pct-ad-right {
      display: block;
      right: 12px;
    }
  }
`;

// ═══════════════════════════════════════════════════════════
// FONT LOADER  (fix: <link> injection instead of @import)
// ═══════════════════════════════════════════════════════════
function FontLoader(){
  useEffect(()=>{
    if(document.getElementById("pct-gf")) return;
    const l=document.createElement("link");
    l.id="pct-gf";l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700&family=Cormorant+Garamond:wght@400;600&display=swap";
    document.head.appendChild(l);
  },[]);
  return null;
}

// ═══════════════════════════════════════════════════════════
// TRANSLATIONS DICTIONARY (BILINGUAL)
// ═══════════════════════════════════════════════════════════
const T: Record<string, Record<string, any>> = {
  ko: {
    appTitle: "나만의 컬러를",
    appTitleSub: "발견하세요",
    appDesc: `사진 한 장으로 나만의 퍼스널 컬러를 분석해드립니다.\n봄·여름·가을·겨울, 당신에게 가장 잘 어울리는 색을 찾아보세요.`,
    startBtn: "지금 테스트 시작하기",
    guideBtn: "📖 PCCS 상세 색채 가이드북 읽기",
    step1: "얼굴 사진 업로드",
    step2: "색상 알고리즘 분석",
    step3: "퍼스널 컬러 확인",
    faqTitle: "자주 묻는 질문",
    termsTitle: "⚠️ 테스트 참고 안내 및 면책 고지",
    disclaimer1: "• 일반 정보 제공 목적: 본 서비스(테스트)에서 제공하는 분석 결과는 전문 퍼스널 컬러 컨설턴트의 실물 드레이핑을 디지털 색채 알고리즘으로 구현한 참고용 가이드입니다. 오프라인 정밀 진단이나 의료적 진료를 대체할 수 없습니다.",
    disclaimer2: "• 스타일링 참고용 안내: 추천되는 메이크업 정보, 베스트 패션 스타일, 코디 팁은 일상적인 스타일링 만족도를 높이기 위한 참고 가이드입니다. 최종 구매나 연출 전에는 개인 취향과 실제 조명 환경을 함께 고려해 주세요.",
    disclaimer3: "• 면책 사항: 사용자는 본 서비스의 수치 분석 결과를 절대적 기준으로 간주하지 않음에 동의하며, 개인의 선택이나 뷰티·패션 제품 구매와 관련하여 발생한 직·간접적 손실에 대해 InSelf Color 운영 측은 법적·금전적 책임을 지지 않습니다.",
    back: "뒤로",
    uploadTitle: "사진을 업로드하세요",
    uploadDesc: "얼굴이 잘 보이는 정면 사진을 사용하면 더 정확한 결과를 얻을 수 있어요.",
    dragOrClick: "클릭하거나 사진을 드래그하세요",
    fileSupport: "JPG, PNG, WEBP 지원 / 정면 얼굴 사진 권장",
    selectFile: "파일 선택",
    changePhoto: "사진 변경",
    cropStudioTitle: "얼굴 중심 미리보기 & 위치 맞춤",
    cropAutoHint: "피부 영역을 감지해 얼굴 중심으로 자동 배치했어요",
    cropManualHint: "드래그와 확대로 얼굴을 타원 가이드 안에 맞춰주세요",
    cropDragHint: "드래그하여 위치 조정",
    cropAutoCenter: "🎯 얼굴 맞춤",
    cropRotate: "↻ 90° 회전",
    cropReset: "↺ 초기화",
    cropOutputTitle: "분석에 적용될 크롭 이미지 (1:1)",
    cropStatusGood: "가이드 내 피부 톤 감지 양호 · 정밀 분석 준비 완료",
    cropStatusWarn: "얼굴 피부가 가이드 중앙에 오도록 살짝 확대하거나 이동해보세요",
    uploadTips: "💡 좋은 결과를 위한 팁: 자연광 아래 촬영, 과도한 필터 없음, 메이크업 최소화, 얼굴이 중앙에 있는 정면 사진을 사용해주세요.",
    startAnalysis: "🔬 분석 시작하기 →",
    pleaseUpload: "사진을 먼저 업로드해주세요",
    analyzingTitle: "분석 중입니다",
    analyzingDesc: "색상 알고리즘이 피부 톤을 분석하고 있어요.\n잠시만 기다려주세요.",
    analyzingProg: "분석 진행 중...",
    analysisSteps: ["이미지 데이터 추출", "피부 픽셀 감지 및 필터링", "RGB 평균값 계산", "웜/쿨 언더톤 분석", "명도·채도 측정", "퍼스널 컬러 타입 결정"],
    resultHeader: "퍼스널 컬러 분석 결과",
    scoreTitle: "분석 점수",
    skinScanWarning: "⚠️ 피부 픽셀 감지가 어려운 사진이었습니다. 얼굴이 잘 보이는 사진을 사용하시면 더 정확합니다.",
    comparisonTitle: "계절별 팔레트 조화 실시간 비교 (Color Harmony Viewer)",
    comparisonSub: "업로드한 사진과 사계절(봄·여름·가을·겨울) 대표 컬러 드레이핑을 나란히 대조하여 최적의 안색 조화를 직접 확인해보세요.",
    comparisonPaletteLabel: "선택된 계절 시그니처 팔레트",
    comparisonUnderFace: "안색 조화 실시간 드레이프 (Drape Test)",
    comparisonSwatchTip: "컬러칩을 클릭하면 드레이프 색상을 변경할 수 있습니다.",
    highContrastToggle: "👁️ 고대비/색약 보조 모드",
    highContrastPatternTip: "고유 기하학 패턴 및 명도·색조 심볼(적/녹색약 보조) 적용 중",
    recoPalette: "추천 컬러 팔레트",
    characteristicsTitle: "나의 특징",
    makeupTitle: "메이크업 추천",
    makeupLabels: ["파운데이션", "블러셔", "립", "아이섀도", "아이라이너", "컬러칩"],
    skincareTitle: "피부 톤 맞춤 스킨케어 성분 큐레이션 (Skincare Synergy)",
    skincareSubtitle: "진단된 톤의 투명함과 생기를 극대화하는 맞춤 유효 성분 가이드",
    skincareRoutineTitle: "💡 시너지 스킨케어 루틴 팁",
    fashionTitle: "패션 스타일 가이드",
    fashionLabels: ["추천 아이템", "어울리는 소재", "피하면 좋은 코디"],
    colorGuideTitle: "컬러 가이드",
    colorGuideLabels: ["잘 어울리는 색", "피하면 좋은 색"],
    stylingTipsTitle: "스타일링 팁",
    famousCelebsTitle: "대표 키워드 & 무드 태그",
    genderTitle: "스타일 분위기 성별 필터",
    genderFemale: "여성 스타일 무드 ✦",
    genderMale: "남성 스타일 무드 ✦",
    retryBtn: "← 다시 테스트",
    instaCardBtn: "📸 인스타 요약 카드",
    instaModalTitle: "인스타그램 감성 요약 카드 생성",
    instaModalSub: "피드(1:1) 및 스토리(9:16)에 최적화된 고감도 프로필 요약 카드",
    instaFormatSquare: "1:1 피드 (Square)",
    instaFormatStory: "9:16 스토리 (Story)",
    instaDownloadBtn: "카드 이미지 다운로드 (PNG)",
    instaShareBtn: "인스타 / 모바일 공유",
    instaCopyCaptionBtn: "인스타 캡션 & 해시태그 복사",
    instaToastGenerating: "고감도 인스타그램 카드를 생성 중입니다...",
    instaToastSuccess: "인스타그램 카드가 저장되었습니다! 📸",
    instaToastCaptionCopied: "인스타 업로드용 캡션이 복사되었습니다 ✓",
    saveAllBtn: "📋 전체내용 이미지 저장",
    saveScreenshotBtn: "📸 진단 리포트 스크린샷 저장",
    saveSnsBtn: "📸 SNS용 이미지 저장",
    saveReprBtn: "📸 대표 이미지 단독 저장",
    guidebookBtn: "📖 색채 가이드북",
    toastCopied: "클립보드에 복사되었습니다 ✓",
    toastColorCopied: "{hex} 복사됨",
    toastNoShare: "공유 기능이 지원되지 않습니다",
    toastStartingAll: "전체 결과 이미지 생성을 시작합니다...",
    toastSaveSuccess: "전체 내용 이미지가 저장되었습니다 ✓",
    toastCapturingScreenshot: "리포트 스크린샷을 고화질로 캡처 중입니다...",
    toastScreenshotSuccess: "진단 리포트 스크린샷이 저장되었습니다 ✓",
    toastSavingCard: "상세 결과 카드를 저장하고 있어요...",
    toastError: "저장 중 오류가 발생했습니다",
    disclaimerBottom: "※ 본 자가 분석 결과는 업로드된 이미지 분석 알고리즘에 기초한 간이적 참고 수치입니다. 환경 조명에 따른 차이가 발생할 수 있으며, 일상적인 스타일링 참고 및 재미 목적의 가이드로 즐겨주시기 바라며 법적 분쟁 보상 및 보증의 대상이 되지 않습니다.",
    legalCons: "개인정보처리방침 및 자가진단 이용약관/면책 고지에 동의합니다 (필수)",
  },
  en: {
    appTitle: "Discover Your",
    appTitleSub: "Personal Color",
    appDesc: `Analyze your unique personal color with just one photo.\nWhether you are Spring, Summer, Autumn, or Winter, find the perfect shades for you.`,
    startBtn: "Start Test Now",
    guideBtn: "📖 Read Detailed PCCS Color Guidebook",
    step1: "Upload Face Photo",
    step2: "Analyze Color Algorithm",
    step3: "Check Personal Color",
    faqTitle: "Frequently Asked Questions",
    termsTitle: "⚠️ Test Reference & Limitation of Liability Notice",
    disclaimer1: "• General Information Purpose: Results provided by this service (test) digitally model physical draping using colorimetric algorithms for style reference. It cannot replace in-person professional draping or medical advice.",
    disclaimer2: "• Styling Guide Notice: Recommended makeup shades, fashion staples, and styling tips are curated purely for inspiration and personal reference. Please weigh your personal taste and real lighting before making purchases.",
    disclaimer3: "• Limitation of Liability: Users agree not to treat automated color scores as an absolute clinical standard. InSelf Color is not liable for direct or indirect dissatisfaction arising from styling choices or product purchases.",
    back: "Back",
    uploadTitle: "Upload Your Photo",
    uploadDesc: "Using a front-facing photo where your face is clearly visible delivers more accurate results.",
    dragOrClick: "Click or drag a photo here",
    fileSupport: "Supports JPG, PNG, WEBP / Front face photo recommended",
    selectFile: "Select File",
    changePhoto: "Change Photo",
    cropStudioTitle: "Face-Centered Preview & Framing",
    cropAutoHint: "Auto-centered on detected facial skin area",
    cropManualHint: "Drag and zoom to center your face inside the oval guide",
    cropDragHint: "Drag to reposition",
    cropAutoCenter: "🎯 Auto-Center",
    cropRotate: "↻ Rotate 90°",
    cropReset: "↺ Reset",
    cropOutputTitle: "Cropped Image for Analysis (1:1)",
    cropStatusGood: "Good skin-tone coverage inside guide · Ready for analysis",
    cropStatusWarn: "Try zooming or centering your face closer inside the oval guide",
    uploadTips: "💡 Tips for great results: Share a front-facing photo taken under soft natural light, with no heavy filters, minimal makeup, and your face centered.",
    startAnalysis: "🔬 Start Analysis →",
    pleaseUpload: "Please upload a photo first",
    analyzingTitle: "Analyzing Your Color",
    analyzingDesc: `Our color algorithm is analyzing your unique skin tone.\nPlease wait a moment.`,
    analyzingProg: "Analyzing...",
    analysisSteps: ["Extracting image data", "Detecting & filtering skin pixels", "Calculating average RGB", "Analyzing Warm/Cool undertones", "Measuring brightness & saturation", "Determining personal color type"],
    resultHeader: "Personal Color Result",
    scoreTitle: "Analysis Score",
    skinScanWarning: "⚠️ It was difficult to detect skin pixels from this photo. Using a clear photo will result in higher accuracy.",
    comparisonTitle: "Seasonal Palette Harmony Comparison",
    comparisonSub: "Toggle between Spring, Summer, Autumn, and Winter palettes side-by-side with your photo to visually verify color harmony.",
    comparisonPaletteLabel: "Selected Seasonal Signature Palette",
    comparisonUnderFace: "Real-time Digital Drape Test",
    comparisonSwatchTip: "Click any color swatch to test it as a digital draping base.",
    highContrastToggle: "👁️ High-Contrast / Color-Blind Mode",
    highContrastPatternTip: "Distinct geometric patterns & tone markers active (Protan/Deutan assist)",
    recoPalette: "Recommended Color Palette",
    characteristicsTitle: "My Characteristics",
    makeupTitle: "Recommended Makeup",
    makeupLabels: ["Foundation", "Blusher", "Lip", "Eyeshadow", "Eyeliner", "Color Chips"],
    skincareTitle: "Tone-Matched Skincare Ingredient Synergy",
    skincareSubtitle: "Targeted active ingredient guide optimizing your undertone's clarity & glow",
    skincareRoutineTitle: "💡 Synergy Routine Suggestion",
    fashionTitle: "Fashion Style Guide",
    fashionLabels: ["Recommended Items", "Matching Fabrics", "Avoid Outfits"],
    colorGuideTitle: "Color Guide",
    colorGuideLabels: ["Best Colors", "Colors to Avoid"],
    stylingTipsTitle: "Styling Tips",
    famousCelebsTitle: "Representative Mood & Style Tags",
    genderTitle: "Preferred Style Gender Filter",
    genderFemale: "Female Style Mood ✦",
    genderMale: "Male Style Mood ✦",
    retryBtn: "← Retest",
    instaCardBtn: "📸 Instagram Card",
    instaModalTitle: "Generate Instagram Summary Card",
    instaModalSub: "Aesthetic profile summary card optimized for Instagram Feed (1:1) & Stories (9:16)",
    instaFormatSquare: "1:1 Feed (Square)",
    instaFormatStory: "9:16 Story (Vertical)",
    instaDownloadBtn: "Download Card (PNG)",
    instaShareBtn: "Share to Instagram / Mobile",
    instaCopyCaptionBtn: "Copy Caption & Hashtags",
    instaToastGenerating: "Generating aesthetic Instagram card...",
    instaToastSuccess: "Instagram card downloaded! 📸",
    instaToastCaptionCopied: "Instagram caption & hashtags copied ✓",
    saveAllBtn: "📋 Save Full Content",
    saveScreenshotBtn: "📸 Save Report Screenshot",
    saveSnsBtn: "📸 Save Card for SNS",
    saveReprBtn: "📸 Save Representative Image",
    guidebookBtn: "📖 Color Guidebook",
    toastCopied: "Copied to clipboard ✓",
    toastColorCopied: "{hex} copied",
    toastNoShare: "Sharing is not supported on this browser",
    toastStartingAll: "Generating image...",
    toastSaveSuccess: "Full result image saved successfully ✓",
    toastCapturingScreenshot: "Capturing high-resolution report screenshot...",
    toastScreenshotSuccess: "Diagnosis report screenshot saved ✓",
    toastSavingCard: "Saving detailed result card...",
    toastError: "An error occurred while saving",
    disclaimerBottom: "※ This self-analysis result is an approximate reference value based on the uploaded image analysis algorithm. Differences may occur due to environmental lighting. Please utilize it for fun and style guidance.",
    legalCons: "I agree to the Privacy Policy and Terms of Service/Disclaimer (Required)",
  }
};

function Toast({msg}: {msg: string}){return msg?<div className="toast">{msg}</div>:null;}

interface NavProps {
  onGoToGuide?: () => void;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  onLogoClick?: () => void;
}

function Nav({ onGoToGuide, lang, setLang, onLogoClick }: NavProps){
  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
      return;
    }
    if (typeof window !== "undefined") {
      if (window.location.pathname === "/") {
        window.location.reload();
      } else {
        window.history.pushState(null, "", "/");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    }
  };

  return(
    <nav className="nav">
      <div className="logo" style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }} onClick={handleLogoClick}>
        <img 
          src="/images/seasons/logo.png" 
          alt="InSelf Color" 
          className="logo-img"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            const f = document.getElementById("p-logo-fallback");
            if (f) f.style.display = "inline";
          }}
        />
        <span id="p-logo-fallback" style={{ display: "none" }}>InSelf<span>Color</span></span>
      </div>
      <div className="nav-tag" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        {onGoToGuide && (
          <button 
            type="button"
            className="chip csu" 
            style={{ 
              cursor: "pointer", 
              border: "1px solid rgba(196,149,106,0.3)", 
              padding: "4px 10px", 
              fontSize: "11px", 
              borderRadius: "100px",
              background: "none", 
              color: "var(--rg)",
              fontWeight: 500
            }}
            onClick={onGoToGuide}
          >
            {lang === "ko" ? "📖 가이드" : "📖 Guide"}
          </button>
        )}
        <a 
          href="#donate"
          onClick={(e) => { e.preventDefault(); window.location.hash = "donate"; }}
          className="chip csp" 
          style={{ 
            cursor: "pointer", 
            border: "1px solid rgba(224,155,61,0.22)", 
            padding: "4px 10px", 
            fontSize: "11px", 
            borderRadius: "100px",
            background: "rgba(224,155,61,0.06)", 
            color: "#D28E3A",
            fontWeight: 600,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center"
          }}
        >
          {lang === "ko" ? "☕ 후원" : "☕ Support"}
        </a>
        <div style={{ display: "flex", gap: "2px", background: "rgba(196,149,106,0.1)", padding: "2px", borderRadius: "20px" }}>
          <button
            type="button"
            onClick={() => setLang("ko")}
            style={{
              padding: "2px 8px",
              fontSize: "10px",
              fontWeight: "600",
              border: "none",
              background: lang === "ko" ? "#C4956A" : "transparent",
              color: lang === "ko" ? "#fff" : "var(--sub)",
              borderRadius: "100px",
              cursor: "pointer",
              transition: "all 0.15s"
            }}
          >
            KO
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            style={{
              padding: "2px 8px",
              fontSize: "10px",
              fontWeight: "600",
              border: "none",
              background: lang === "en" ? "#C4956A" : "transparent",
              color: lang === "en" ? "#fff" : "var(--sub)",
              borderRadius: "100px",
              cursor: "pointer",
              transition: "all 0.15s"
            }}
          >
            EN
          </button>
        </div>
      </div>
    </nav>
  );
}

// ═══════════════════════════════════════════════════════════
// DIAMOND CHART
// ═══════════════════════════════════════════════════════════
const AXES=[
  {key:"spring",label:"봄",labelEn:"Spring",icon:"🌸",dx:0,dy:-1},
  {key:"summer",label:"여름",labelEn:"Summer",icon:"🌊",dx:1,dy:0},
  {key:"autumn",label:"가을",labelEn:"Autumn",icon:"🍂",dx:0,dy:1},
  {key:"winter",label:"겨울",labelEn:"Winter",icon:"❄️",dx:-1,dy:0},
];

interface DiamondChartProps {
  scores: Record<string, number>;
  winner: string;
  lang: "ko" | "en";
}

function DiamondChart({scores,winner,lang}: DiamondChartProps){
  const[on,setOn]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setOn(true),200);return()=>clearTimeout(t);},[]);
  const SZ=186,cx=SZ/2,cy=SZ/2,R=66;
  const pts=AXES.map(({key,dx,dy})=>{
    const v=on?(scores[key]||5)/100:0;
    return{x:cx+dx*R*v,y:cy+dy*R*v};
  });
  const d=pts.map((p,i)=>`${i===0?"M":"L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("")+"Z";
  const gl=(v: number)=>AXES.map(({dx,dy})=>`${cx+dx*R*v},${cy+dy*R*v}`).join(" ");
  return(
    <svg viewBox={`0 0 ${SZ} ${SZ}`} width={SZ} height={SZ} className="dsvg" style={{overflow:"visible"}}>
      {[0.25,0.5,0.75,1].map(v=><polygon key={v} points={gl(v)} fill="none" stroke="rgba(196,149,106,.12)" strokeWidth="1"/>)}
      {AXES.map(({dx,dy,label,labelEn,icon},i)=>(
        <g key={i}>
          <line x1={cx} y1={cy} x2={cx+dx*R} y2={cy+dy*R} stroke="rgba(196,149,106,.17)" strokeWidth="1"/>
          <text x={cx+dx*(R+17)} y={cy+dy*(R+18)} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fill="#7A6052">{icon} {lang === "ko" ? label : labelEn}</text>
        </g>
      ))}
      <path d={d} fill="rgba(196,149,106,.18)" stroke="#C4956A" strokeWidth="1.8" strokeLinejoin="round" style={{transition:on?"all .9s cubic-bezier(.34,1.2,.64,1)":"none"}}/>
      {pts.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={AXES[i].key===winner?4.5:3} fill={AXES[i].key===winner?"#C4956A":"rgba(196,149,106,.55)"}/>)}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════
// SEASON ICON WITH IMAGE OR EMOJI FALLBACK
// ═══════════════════════════════════════════════════════════
const SeasonIcon = ({ seasonId, emoji, className, style, gender = "female" }: { seasonId: string; emoji: string; className?: string; style?: React.CSSProperties; gender?: "female" | "male" }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [seasonId, gender]);

  if (hasError) {
    return <span className={className} style={style}>{emoji}</span>;
  }

  const capitalizedId = seasonId ? (seasonId.charAt(0).toUpperCase() + seasonId.slice(1)) : "";
  const isMale = gender === "male";
  const src = isMale
    ? `/images/seasons/${capitalizedId}_male.jpg`
    : `/images/seasons/${capitalizedId}.png`;
  const wVal = typeof style?.width === "string" ? parseFloat(style.width) : (typeof style?.width === "number" ? style.width : 24);
  const isLarge = wVal >= 64;

  if (isMale) {
    return (
      <span
        className={className}
        style={{
          display: "inline-block",
          verticalAlign: "middle",
          overflow: "hidden",
          borderRadius: isLarge ? "22px" : "5px",
          flexShrink: 0,
          boxShadow: isLarge ? "0 8px 24px rgba(30,20,14,0.12)" : undefined,
          ...style,
        }}
      >
        <img
          src={src}
          onError={() => setHasError(true)}
          alt={`${seasonId} male mood`}
          referrerPolicy="no-referrer"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 22%",
            transform: "scale(1.22)",
            display: "block",
          }}
        />
      </span>
    );
  }

  return (
    <img
      src={src}
      onError={() => setHasError(true)}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        objectFit: "cover",
        borderRadius: isLarge ? "22px" : "5px",
        maxWidth: "100%",
        height: "auto",
        boxShadow: isLarge ? "0 8px 24px rgba(30,20,14,0.1)" : undefined,
        ...style,
      }}
      alt={seasonId}
      referrerPolicy="no-referrer"
    />
  );
};

// ═══════════════════════════════════════════════════════════
// LANDING
// ═══════════════════════════════════════════════════════════
interface LandingScreenProps {
  onStart: () => void;
  onGoToGuide: () => void;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  onLogoClick?: () => void;
  onNavigate?: (path: string) => void;
}

function LandingScreen({onStart, onGoToGuide, lang, setLang, onLogoClick, onNavigate}: LandingScreenProps){
  const[openFaq,setOpenFaq]=useState<number | null>(null);
  const[previewSeason,setPreviewSeason]=useState<"spring" | "summer" | "autumn" | "winter">("spring");
  const[openInfo,setOpenInfo]=useState<number | null>(null);
  const sampleData = SEASONS[previewSeason] || SEASONS.spring;

  return(
    <div className="w"><FontLoader/><style>{CSS}</style><Nav onGoToGuide={onGoToGuide} lang={lang} setLang={setLang} onLogoClick={onLogoClick}/>
      {/* 320x50 Top Page Banner (DAN-keG6pMHM3YLMdQa4) */}
      <KakaoTopBanner />
      <div className="land se">
        <div className="orb o1"/><div className="orb o2"/><div className="orb o3"/>

        <div className="lbadge">✦ Personal Color Analysis</div>
        <h1 className="ltitle">{T[lang].appTitle}{" "}<span>{T[lang].appTitleSub}</span></h1>
        <p className="lsub" style={{ whiteSpace: "pre-line" }}>{T[lang].appDesc}</p>
        <div className="ldiv"/>
        <div className="chips">
          {lang === "ko" ? (
            [["spring","🌸","봄 웜"],["summer","🌊","여름 쿨"],["autumn","🍂","가을 웜"],["winter","❄️","겨울 쿨"]].map(([id,emoji,l])=>(
              <span key={id} className={`chip ${id === "spring" ? "csp" : id === "summer" ? "csu" : id === "autumn" ? "cau" : "cwi"}`} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <SeasonIcon seasonId={id} emoji={emoji} style={{ width: "16px", height: "16px" }} />
                {l}
              </span>
            ))
          ) : (
            [["spring","🌸","Spring Warm"],["summer","🌊","Summer Cool"],["autumn","🍂","Autumn Warm"],["winter","❄️","Winter Cool"]].map(([id,emoji,l])=>(
              <span key={id} className={`chip ${id === "spring" ? "csp" : id === "summer" ? "csu" : id === "autumn" ? "cau" : "cwi"}`} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <SeasonIcon seasonId={id} emoji={emoji} style={{ width: "16px", height: "16px" }} />
                {l}
              </span>
            ))
          )}
        </div>
        <div style={{ display: "flex", gap: "12px", flexDirection: "column", alignItems: "center" }}>
          <button className="btnst" onClick={onStart}><span>{T[lang].startBtn}</span><span>→</span></button>
          
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
            <button 
              type="button"
              onClick={onGoToGuide} 
              style={{ 
                marginTop: "12px", 
                background: "rgba(196,149,106,0.06)", 
                color: "var(--rg)", 
                border: "1px solid rgba(196,149,106,0.3)", 
                padding: "9px 24px", 
                borderRadius: "100px", 
                fontSize: "13px", 
                cursor: "pointer", 
                fontWeight: 500,
                fontFamily: "var(--fs)"
              }}
            >
              {T[lang].guidebookBtn}
            </button>
          </div>
        </div>
        <div className="lsteps">
          {lang === "ko" ? (
            [["📸","STEP 01","얼굴 사진 업로드"],["🔬","STEP 02","색상 알고리즘 분석"],["🎨","STEP 03","퍼스널 컬러 확인"]].map(([ic,num,txt])=>(
              <div className="si" key={num}><div className="sic">{ic}</div><div className="sn">{num}</div><div className="st">{txt}</div></div>
            ))
          ) : (
            [["📸","STEP 01","Upload Face Photo"],["🔬","STEP 02","Color Analysis"],["🎨","STEP 03","Get Personal Color"]].map(([ic,num,txt])=>(
              <div className="si" key={num}><div className="sic">{ic}</div><div className="sn">{num}</div><div className="st">{txt}</div></div>
            ))
          )}
        </div>

        {/* SAMPLE RESULT PREVIEW (Visual Expectation Before Upload) */}
        <section className="sample-prev" aria-label={lang === "ko" ? "진단 결과 미리보기" : "Sample Result Preview"}>
          <div className="sample-head">
            <div>
              <div className="sample-kicker">
                {lang === "ko" ? "Sample Result Preview" : "Sample Result Preview"}
              </div>
              <h2 className="sample-title">
                {lang === "ko" ? "테스트 결과 미리보기" : "Preview Your Color Report"}
              </h2>
            </div>
            <span style={{ fontSize: "11.5px", color: "var(--sub)" }}>
              {lang === "ko" ? "컬러 팔레트 · 메이크업 · 궁합 비교 포함" : "Palette · Makeup · Chemistry"}
            </span>
          </div>

          <div className="sample-tabs" role="tablist" aria-label={lang === "ko" ? "예시 계절 선택" : "Choose sample season"}>
            {(["spring", "summer", "autumn", "winter"] as const).map((sId) => {
              const s = SEASONS[sId];
              const isAct = previewSeason === sId;
              return (
                <button
                  key={sId}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  className={`sample-tab${isAct ? " active" : ""}`}
                  onClick={() => setPreviewSeason(sId)}
                >
                  {s.icon} {lang === "ko" ? s.name.replace(" 타입", "") : s.nameEn}
                </button>
              );
            })}
          </div>

          <div className="sample-body">
            <div className="sample-summary" style={{ background: sampleData.heroBg, color: sampleData.textOnBg }}>
              <div>
                <div style={{ fontSize: "11px", fontWeight: 600, opacity: 0.78, marginBottom: "2px" }}>
                  {lang === "ko" ? sampleData.subtypes.join(" · ") : sampleData.subtypesEn.join(" · ")}
                </div>
                <div style={{ fontSize: "17px", fontWeight: 700, fontFamily: "var(--fd)" }}>
                  {sampleData.icon} {lang === "ko" ? sampleData.name : sampleData.nameEn}
                </div>
              </div>
              <div style={{ textAlign: "right", fontSize: "11.5px", fontWeight: 600, color: sampleData.primary }}>
                "{lang === "ko" ? sampleData.keyword : sampleData.keywordEn}"
              </div>
            </div>

            <div>
              <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--sub)", marginBottom: "8px" }}>
                {lang === "ko" ? "제공되는 시그니처 컬러 팔레트 예시" : "Included Signature Color Swatches"}
              </div>
              <div className="sample-swatches">
                {sampleData.palette.map((sw: { hex: string; name: string; nameEn: string }) => (
                  <div key={sw.hex} className="sample-sw-item">
                    <span className="sample-sw-dot" style={{ backgroundColor: sw.hex }} aria-hidden="true" />
                    <span className="sample-sw-lbl">{lang === "ko" ? sw.name : sw.nameEn}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sample-picks">
              <div className="sample-pick-box">
                <div className="sample-pick-lbl">{lang === "ko" ? "💄 베스트 립 & 블러셔" : "💄 Best Lip & Blush"}</div>
                <div className="sample-pick-val">
                  {lang === "ko"
                    ? `${sampleData.makeup.lip} · ${sampleData.makeup.blush}`
                    : `${sampleData.makeup.lipEn} · ${sampleData.makeup.blushEn}`}
                </div>
              </div>
              <div className="sample-pick-box">
                <div className="sample-pick-lbl">{lang === "ko" ? "🧥 베스트 코디 무드" : "🧥 Signature Styling"}</div>
                <div className="sample-pick-val">
                  {lang === "ko"
                    ? `${sampleData.fashion.items.slice(0, 2).join(", ")}`
                    : `${sampleData.fashion.itemsEn.slice(0, 2).join(", ")}`}
                </div>
              </div>
            </div>

            <button type="button" className="sample-cta" onClick={onStart}>
              <span>{lang === "ko" ? "내 사진으로 맞춤 리포트 받아보기" : "Analyze My Photo Now"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        {/* 300x250 Middle Page Banner (DAN-yIR46FWNSqGqGUfK) */}
        <KakaoMiddleBanner />

        <div className="faq">
          <div className="faqt">{T[lang].faqTitle}</div>
          {FAQ_DATA[lang].map((f,i)=>(
            <div className="fqi" key={i}>
              <button
                type="button"
                className="fqq"
                aria-expanded={openFaq===i}
                onClick={()=>setOpenFaq(openFaq===i?null:i)}
              >
                <span>{f.q}</span>
                <span className={`fqch${openFaq===i?" open":""}`} aria-hidden="true">▼</span>
              </button>
              {openFaq===i&&<div className="fqa" style={{ whiteSpace: "pre-line" }}>{f.a}</div>}
            </div>
          ))}
        </div>

        {/* =======================================================================
            COLLAPSIBLE REFERENCE ACCORDIONS (SEO-Preserved in DOM, Light Mobile View)
           ======================================================================= */}
        <div className="info-acc-wrap">
          {/* 1. PCCS Color Theory & Seasonal Matching Summary */}
          <div className="info-acc-item">
            <button
              type="button"
              className="info-acc-btn"
              aria-expanded={openInfo === 0}
              aria-controls="acc-pccs-panel"
              onClick={() => setOpenInfo(openInfo === 0 ? null : 0)}
            >
              <span>📚 {lang === "ko" ? "PCCS 퍼스널 컬러 및 계절별 스타일링 이론 요약" : "PCCS Color Theory & Seasonal Specification"}</span>
              <span className={`fqch${openInfo === 0 ? " open" : ""}`} aria-hidden="true">▼</span>
            </button>
            <div id="acc-pccs-panel" className="info-acc-panel" data-open={openInfo === 0 ? "true" : "false"}>
              {lang === "ko" ? (
                <article>
                  <p style={{ marginBottom: "12px", color: "rgba(61,43,26,0.85)" }}>
                    PCCS 색채학 및 CIE L*a*b* 색 공간 알고리즘을 기반으로 객관적인 피부 톤 데이터를 분석합니다. 일본 색채 연구소(Japan Color Research Institute)의 <strong>PCCS(Practical Color Coordinate System, 실용색채계)</strong> 이론과 <strong>먼셀의 3속성 체계(Hue, Value, Chroma)</strong>를 바탕으로 설계되었습니다.
                  </p>
                  <div style={{ overflowX: "auto", marginBottom: "14px" }}>
                    <table style={{ width: "100%", fontSize: "11px", borderCollapse: "collapse", color: "rgba(61,43,26,0.85)", textAlign: "center" }}>
                      <thead>
                        <tr style={{ backgroundColor: "rgba(196,149,106,0.1)", borderBottom: "1px solid rgba(196,149,106,0.2)" }}>
                          <th style={{ padding: "8px", fontWeight: "600" }}>계절 타입 (Type)</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>명도 (Value)</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>채도 (Chroma)</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>대표 PCCS 톤</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#D96A3A" }}>봄 웜 (Spring Warm)</td>
                          <td style={{ padding: "8px" }}>고명도 (Value 6-9)</td>
                          <td style={{ padding: "8px" }}>중 ~ 고채도 (Chroma 6-9)</td>
                          <td style={{ padding: "8px" }}>Bright, Light, Pale, Vivid</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#5274A8" }}>여름 쿨 (Summer Cool)</td>
                          <td style={{ padding: "8px" }}>고명도 (Value 6-9)</td>
                          <td style={{ padding: "8px" }}>저 ~ 중채도 (Chroma 2-5)</td>
                          <td style={{ padding: "8px" }}>Light, Pale, Soft, Dull</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#8B4520" }}>가을 웜 (Autumn Warm)</td>
                          <td style={{ padding: "8px" }}>저 ~ 중명도 (Value 2-5)</td>
                          <td style={{ padding: "8px" }}>중 ~ 고채도 (Chroma 4-8)</td>
                          <td style={{ padding: "8px" }}>Strong, Deep, Dark, Muted</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#1A3055" }}>겨울 쿨 (Winter Cool)</td>
                          <td style={{ padding: "8px" }}>극저/극고 (Value 1, 9)</td>
                          <td style={{ padding: "8px" }}>고채도 (Chroma 6-9)</td>
                          <td style={{ padding: "8px" }}>Vivid, Bright, Dark, Deep</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <ul style={{ fontSize: "12px", lineHeight: "1.7", color: "rgba(61,43,26,0.85)", paddingLeft: "16px", display: "flex", flexDirection: "column", gap: "6px", listStyleType: "square" }}>
                    <li><strong>봄 웜톤 (Spring Theme)</strong>: 복숭아빛 피치 코랄 톤 메이크업이 베스트입니다. 맑음과 환함이 키워드이며 은은하고 투명한 글로시 립글로스가 생기를 발산시킵니다.</li>
                    <li><strong>여름 쿨톤 (Summer Theme)</strong>: 은은한 수채화 기법의 딸기우유 핑크, 라벤더 퍼플 메이크업이 생기를 돋우고 얼굴 노란 기를 잡아줍니다.</li>
                    <li><strong>가을 웜톤 (Autumn Theme)</strong>: 우아한 베이지 골드, 카멜 음영 레이아웃과 브릭 테라코타가 깊이 있는 무드를 주며, 차분한 브라운 어스톤 패션이 최적입니다.</li>
                    <li><strong>겨울 쿨톤 (Winter Theme)</strong>: 선명한 리얼 블랙, 화이트 대비와 버건디 플럼 포인트가 시크함을 극대화합니다.</li>
                  </ul>
                </article>
              ) : (
                <article>
                  <p style={{ marginBottom: "12px", color: "rgba(61,43,26,0.85)" }}>
                    InSelf Color analyzes objective skin-tone coordinates built on the <strong>PCCS (Practical Color Coordinate System)</strong> developed by the Japan Color Research Institute and the <strong>CIE L*a*b*</strong> and <strong>Munsell (Hue, Value, Chroma)</strong> models.
                  </p>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", fontSize: "11px", borderCollapse: "collapse", color: "rgba(61,43,26,0.85)", textAlign: "center" }}>
                      <thead>
                        <tr style={{ backgroundColor: "rgba(196,149,106,0.1)", borderBottom: "1px solid rgba(196,149,106,0.2)" }}>
                          <th style={{ padding: "8px", fontWeight: "600" }}>Seasonal Persona</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>Brightness (Value)</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>Saturation (Chroma)</th>
                          <th style={{ padding: "8px", fontWeight: "600" }}>Target PCCS Tone</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#D96A3A" }}>Spring Warm</td>
                          <td style={{ padding: "8px" }}>High (Value 6-9)</td>
                          <td style={{ padding: "8px" }}>Mid to High (Chroma 6-9)</td>
                          <td style={{ padding: "8px" }}>Bright, Light, Pale, Vivid</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#5274A8" }}>Summer Cool</td>
                          <td style={{ padding: "8px" }}>High (Value 6-9)</td>
                          <td style={{ padding: "8px" }}>Low to Mid (Chroma 2-5)</td>
                          <td style={{ padding: "8px" }}>Light, Pale, Soft, Dull</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#8B4520" }}>Autumn Warm</td>
                          <td style={{ padding: "8px" }}>Low to Mid (Value 2-5)</td>
                          <td style={{ padding: "8px" }}>Mid to High (Chroma 4-8)</td>
                          <td style={{ padding: "8px" }}>Strong, Deep, Dark, Muted</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid rgba(196,149,106,0.1)" }}>
                          <td style={{ padding: "8px", fontWeight: "600", color: "#1A3055" }}>Winter Cool</td>
                          <td style={{ padding: "8px" }}>Low/High (Value 1, 9)</td>
                          <td style={{ padding: "8px" }}>High (Chroma 6-9)</td>
                          <td style={{ padding: "8px" }}>Vivid, Bright, Dark, Deep</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              )}
            </div>
          </div>

          {/* 2. Disclaimers & Terms Notice */}
          <div className="info-acc-item">
            <button
              type="button"
              className="info-acc-btn"
              aria-expanded={openInfo === 1}
              aria-controls="acc-disclaimer-panel"
              onClick={() => setOpenInfo(openInfo === 1 ? null : 1)}
            >
              <span>{T[lang].termsTitle}</span>
              <span className={`fqch${openInfo === 1 ? " open" : ""}`} aria-hidden="true">▼</span>
            </button>
            <div id="acc-disclaimer-panel" className="info-acc-panel" data-open={openInfo === 1 ? "true" : "false"}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <p style={{ margin: 0 }}>{T[lang].disclaimer1}</p>
                <p style={{ margin: 0 }}>{T[lang].disclaimer2}</p>
                <p style={{ margin: 0 }}>{T[lang].disclaimer3}</p>
              </div>
            </div>
          </div>

          {/* 3. Authentic Indie Studio & Sources */}
          <div className="info-acc-item">
            <button
              type="button"
              className="info-acc-btn"
              aria-expanded={openInfo === 2}
              aria-controls="acc-studio-panel"
              onClick={() => setOpenInfo(openInfo === 2 ? null : 2)}
            >
              <span>☕ {lang === "ko" ? "스튜디오 소개 및 색채학 참고 출처 (InSelf Studio)" : "Studio Note, Privacy & Colorimetric References"}</span>
              <span className={`fqch${openInfo === 2 ? " open" : ""}`} aria-hidden="true">▼</span>
            </button>
            <div id="acc-studio-panel" className="info-acc-panel" data-open={openInfo === 2 ? "true" : "false"}>
              {lang === "ko" ? (
                <div>
                  <p style={{ marginBottom: "10px", color: "rgba(61, 43, 26, 0.85)" }}>
                    InSelf Color는 <strong>ZezeLab(InSelf Studio)</strong> 소규모 인디 웹 스튜디오가 JCRI PCCS 및 CIE L*a*b* 색채 표준 데이터를 기반으로 누구나 회원가입이나 비용 부담 없이 사용할 수 있도록 정교하게 만든 무료 웹 툴입니다.
                  </p>
                  <ul style={{ listStyleType: "circle", paddingLeft: "18px", margin: "0 0 12px 0", display: "flex", flexDirection: "column", gap: "5px" }}>
                    <li>일본 색채 연구소(JCRI) Practical Color Coordinate System (PCCS, 1964) 12톤 표준 매핑</li>
                    <li>Munsell 3-속성 HVC(Hue, Value, Chroma) 기반 한국 산업 표준(KS A 0062) 보정</li>
                    <li><strong>100% 브라우저 로컬 연산</strong>: 업로드한 사진은 외부 서버로 전송되지 않으며, 기기 메모리 내에서만 분석 후 즉시 폐기됩니다.</li>
                  </ul>
                  <div style={{ borderTop: "1px solid rgba(196,149,106,0.14)", paddingTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", fontSize: "11.5px" }}>
                    <span>
                      📫 <b>문의</b>:{" "}
                      <a href="mailto:zezeteam2026@gmail.com" style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "underline" }}>
                        zezeteam2026@gmail.com
                      </a>
                    </span>
                    <a
                      href="#donate"
                      onClick={(e) => { e.preventDefault(); window.location.hash = "donate"; }}
                      style={{ color: "#B86B1B", fontWeight: 700, textDecoration: "underline" }}
                    >
                      ☕ 인디 개발자 커피 한 잔 후원하기
                    </a>
                  </div>
                </div>
              ) : (
                <div>
                  <p style={{ marginBottom: "10px", color: "rgba(61, 43, 26, 0.85)" }}>
                    InSelf Color is crafted by <strong>InSelf Studio (ZezeLab)</strong>, a small independent web studio turning published JCRI PCCS and CIE L*a*b* colorimetric standards into a crisp, free tool you can trust without logins or fees.
                  </p>
                  <ul style={{ listStyleType: "circle", paddingLeft: "18px", margin: "0 0 12px 0", display: "flex", flexDirection: "column", gap: "5px" }}>
                    <li>JCRI Practical Color Coordinate System (PCCS, 1964) tonal harmony standards</li>
                    <li>Munsell HVC & CIE L*a*b* reflectance reference model</li>
                    <li><strong>100% Client-Side Privacy</strong>: Photos stay in your local browser memory and are never uploaded or stored externally.</li>
                  </ul>
                  <div style={{ borderTop: "1px solid rgba(196,149,106,0.14)", paddingTop: "10px", fontSize: "11.5px" }}>
                    <span>
                      📫 <b>Contact</b>:{" "}
                      <a href="mailto:zezeteam2026@gmail.com" style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "underline" }}>
                        zezeteam2026@gmail.com
                      </a>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
 


        {/* Footer with crawler compliant legal page anchors */}
        <footer style={{
          marginTop: "48px",
          paddingTop: "24px",
          borderTop: "1px solid rgba(196,149,106,0.12)",
          width: "100%",
          maxWidth: "520px",
          textAlign: "center",
          fontSize: "12px",
          color: "var(--sub)"
        }}>
          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap", marginBottom: "12px" }}>
            <a 
              href="/guide" 
              onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("/guide"); else onGoToGuide(); }}
              style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
            >
              {lang === "ko" ? "PCCS 색채학 가이드" : "PCCS Color Guide"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
            <a 
              href="/about" 
              onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("/about"); }} 
              style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
            >
              {lang === "ko" ? "서비스 소개" : "About"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
            <a 
              href="/privacy" 
              onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("/privacy"); }} 
              style={{ color: "var(--rg)", fontWeight: "600", textDecoration: "none", borderBottom: "1px dashed var(--rg)" }}
            >
              {lang === "ko" ? "개인정보처리방침" : "Privacy Policy"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
            <a 
              href="/terms" 
              onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("/terms"); }} 
              style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
            >
              {lang === "ko" ? "서비스 이용약관" : "Terms of Service"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
            <a 
              href="/contact" 
              onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate("/contact"); }} 
              style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
            >
              {lang === "ko" ? "문의하기" : "Contact"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
            <a 
              href="#donate" 
              onClick={(e) => { e.preventDefault(); window.location.hash = "donate"; }} 
              style={{ color: "#D28E3A", fontWeight: "700", textDecoration: "none", borderBottom: "1px dashed #D28E3A" }}
            >
              {lang === "ko" ? "☕ 개발자 후원" : "☕ Sponsor"}
            </a>
          </div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "12px", fontSize: "11px", color: "rgba(122,96,82,0.65)" }}>
            <span style={{ fontWeight: "600" }}>{lang === "ko" ? "추천 사이트" : "Recommended Sites"}:</span>
            <a 
              href="https://www.zezelab.xyz" 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
              title={lang === "ko" ? "개발 지원 도구" : "Developer Support Tools"}
            >
              {lang === "ko" ? "ZezeLab(개발 지원 도구)" : "ZezeLab (Dev Tools)"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.2)" }}>•</span>
            <a 
              href="https://www.zezeworklab.xyz" 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
              title={lang === "ko" ? "직장인 필수 통합 유틸리티 플랫폼" : "Essential Utilities for Office Workers"}
            >
              {lang === "ko" ? "ZezeWorkLab(직장인 통합 유틸리티)" : "ZezeWorkLab (Office Utilities)"}
            </a>
            <span style={{ color: "rgba(196,149,106,0.2)" }}>•</span>
            <a 
              href="https://everydaycalcs.pages.dev" 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
              title={lang === "ko" ? "글로벌 계산기 플랫폼" : "Global Calculator Platform"}
            >
              {lang === "ko" ? "EverydayCalcs(글로벌 계산기)" : "EverydayCalcs (Global Calculators)"}
            </a>
          </div>
          <p style={{ fontSize: "11px", color: "rgba(122,96,82,0.6)" }}>
            © {new Date().getFullYear()} InSelf Studio. All Rights Reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// UPLOAD
// ═══════════════════════════════════════════════════════════
interface UploadScreenProps {
  onBack: () => void;
  onAnalyze: () => void;
  uploadedImage: string | null;
  onImageSet: (img: string | null) => void;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  gender: "female" | "male";
  setGender: (g: "female" | "male") => void;
  autoWb: boolean;
  setAutoWb: (v: boolean) => void;
  onLogoClick?: () => void;
}

function UploadScreen({onBack,onAnalyze,uploadedImage,onImageSet,lang,setLang,gender,setGender,autoWb,setAutoWb,onLogoClick}: UploadScreenProps){
  const[isDrag,setIsDrag]=useState(false);
  const[hasAgreed,setHasAgreed]=useState(false);
  const[rawImg,setRawImg]=useState<HTMLImageElement|null>(null);
  const[rotation,setRotation]=useState(0);
  const[sourceCanvas,setSourceCanvas]=useState<HTMLCanvasElement|null>(null);
  const[zoom,setZoom]=useState(1.1);
  const[pan,setPan]=useState<{dx:number;dy:number}>({dx:0,dy:0});
  const[autoDetected,setAutoDetected]=useState(false);
  const[skinCoverage,setSkinCoverage]=useState(0);
  const[isPanning,setIsPanning]=useState(false);

  const previewCanvasRef=useRef<HTMLCanvasElement|null>(null);
  const dragStartRef=useRef<{clientX:number;clientY:number;dx:number;dy:number}|null>(null);
  const prevUploadedRef=useRef<string|null>(uploadedImage);

  // Clear local crop state if parent explicitly clears uploadedImage
  useEffect(()=>{
    if(prevUploadedRef.current && !uploadedImage){
      setRawImg(null);
      setSourceCanvas(null);
      setRotation(0);
      setZoom(1.1);
      setPan({dx:0,dy:0});
      setAutoDetected(false);
      setSkinCoverage(0);
    }
    prevUploadedRef.current=uploadedImage;
  },[uploadedImage]);

  const applyCanvasAndAutoFocus=useCallback((canvas: HTMLCanvasElement)=>{
    const focus=detectFaceFocus(canvas);
    setSourceCanvas(canvas);
    setZoom(focus.zoom);
    setPan({dx:focus.dx,dy:focus.dy});
    setAutoDetected(focus.detected);
  },[]);

  // Keep preview canvas synced at 60fps; export cropped 600x600 JPEG when framing settles
  useEffect(()=>{
    if(!sourceCanvas)return;
    const srcW=sourceCanvas.width||600;
    const srcH=sourceCanvas.height||600;
    const {cropSide,sx,sy}=clampCropOffset(srcW,srcH,zoom,pan.dx,pan.dy);

    const viewCanvas=previewCanvasRef.current;
    if(viewCanvas){
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const displaySize=Math.round(320*dpr);
      if(viewCanvas.width!==displaySize||viewCanvas.height!==displaySize){
        viewCanvas.width=displaySize;
        viewCanvas.height=displaySize;
      }
      const vctx=viewCanvas.getContext("2d");
      if(vctx){
        drawFramedSource(vctx, sourceCanvas, sx, sy, cropSide, displaySize);
      }
    }

    if(isPanning)return;
    const {dataUrl,skinCoverage:cov}=exportFaceCrop(sourceCanvas,zoom,pan.dx,pan.dy);
    setSkinCoverage(cov);
    onImageSet(dataUrl);
  },[sourceCanvas,zoom,pan,isPanning,onImageSet]);

  const handleFile=useCallback((file: File)=>{
    if(!file||!file.type.startsWith("image/"))return;
    const r=new FileReader();
    r.onload=(e)=>{
      const src=e.target?.result as string;
      const img=new Image();
      img.onload=()=>{
        setRawImg(img);
        setRotation(0);
        const canvas=buildRotatedSourceCanvas(img,0);
        applyCanvasAndAutoFocus(canvas);
      };
      img.onerror=()=>onImageSet(src);
      img.src=src;
    };
    r.readAsDataURL(file);
  },[applyCanvasAndAutoFocus,onImageSet]);

  const handlePointerDown=(e: React.PointerEvent<HTMLDivElement>)=>{
    if(!sourceCanvas)return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current={clientX:e.clientX,clientY:e.clientY,dx:pan.dx,dy:pan.dy};
    setIsPanning(true);
  };

  const handlePointerMove=(e: React.PointerEvent<HTMLDivElement>)=>{
    if(!dragStartRef.current||!sourceCanvas)return;
    const rect=e.currentTarget.getBoundingClientRect();
    const boxSize=Math.max(120,rect.width);
    const srcW=sourceCanvas.width||600;
    const srcH=sourceCanvas.height||600;
    const cropSide=Math.min(srcW,srcH)/Math.max(0.65,zoom);
    const ratio=cropSide/boxSize;
    const deltaX=(e.clientX-dragStartRef.current.clientX)*ratio;
    const deltaY=(e.clientY-dragStartRef.current.clientY)*ratio;
    const clamped=clampCropOffset(
      srcW,
      srcH,
      zoom,
      dragStartRef.current.dx-deltaX,
      dragStartRef.current.dy-deltaY
    );
    setPan({dx:clamped.dx,dy:clamped.dy});
  };

  const handlePointerUp=(e: React.PointerEvent<HTMLDivElement>)=>{
    if(dragStartRef.current){
      try{e.currentTarget.releasePointerCapture(e.pointerId);}catch{}
      dragStartRef.current=null;
      setIsPanning(false);
    }
  };

  const handleZoomChange=(nextZoom: number)=>{
    if(!sourceCanvas)return;
    const clampedZoom=Math.max(0.65,Math.min(3,Number(nextZoom.toFixed(2))));
    const clamped=clampCropOffset(sourceCanvas.width,sourceCanvas.height,clampedZoom,pan.dx,pan.dy);
    setZoom(clampedZoom);
    setPan({dx:clamped.dx,dy:clamped.dy});
  };

  const handleAutoCenter=()=>{
    if(!sourceCanvas)return;
    const focus=detectFaceFocus(sourceCanvas);
    setZoom(focus.zoom);
    setPan({dx:focus.dx,dy:focus.dy});
    setAutoDetected(focus.detected);
  };

  const handleRotate=()=>{
    if(!rawImg)return;
    const nextRot=(rotation+90)%360;
    setRotation(nextRot);
    const canvas=buildRotatedSourceCanvas(rawImg,nextRot);
    applyCanvasAndAutoFocus(canvas);
  };

  const handleResetCrop=()=>{
    setZoom(1);
    setPan({dx:0,dy:0});
  };

  const INPUT_ID="pct-file-input";

  return(
    <div className="w"><FontLoader/><style>{CSS}</style><Nav lang={lang} setLang={setLang} onLogoClick={onLogoClick}/>
      {/* 320x50 Top Page Banner (DAN-keG6pMHM3YLMdQa4) */}
      <KakaoTopBanner />
      <div className="uppage se">
        <div className="phdr">
          <button className="btnbk" onClick={onBack}>← {T[lang].back}</button>
          <h2 className="ptitle">{T[lang].uploadTitle}</h2>
          <p className="pdesc">{T[lang].uploadDesc}</p>
        </div>

        {/* Visual Photo Shooting Guide (natural daylight, no filter, neutral wall, front face) */}
        <div className="photo-guide-strip" role="region" aria-label={lang === "ko" ? "정확한 측정을 위한 촬영 가이드" : "Photo shooting guidelines"}>
          {PHOTO_GUIDE_RULES.map((rule) => (
            <div key={rule.id} className="pg-item">
              <div className="pg-ico" aria-hidden="true">
                {rule.icon === "sun" && (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                )}
                {rule.icon === "sparkles" && (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z" />
                    <path d="M5 19l1-2.5L8.5 15.5 6 14.5 5 12l-1 2.5L1.5 15.5 4 16.5 5 19z" />
                  </svg>
                )}
                {rule.icon === "frame" && (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <path d="M4 9h16" />
                  </svg>
                )}
                {rule.icon === "face" && (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="9" cy="10" r="1" fill="currentColor" />
                    <circle cx="15" cy="10" r="1" fill="currentColor" />
                    <path d="M9.5 15a3.5 3.5 0 0 0 5 0" />
                  </svg>
                )}
              </div>
              <div>
                <div className="pg-title">{lang === "ko" ? rule.koTitle : rule.enTitle}</div>
                <div className="pg-desc">{lang === "ko" ? rule.koDesc : rule.enDesc}</div>
              </div>
            </div>
          ))}
        </div>

        <input
          id={INPUT_ID}
          type="file"
          accept="image/*"
          style={{position:"fixed",opacity:0,width:0,height:0,pointerEvents:"none"}}
          onChange={e=>{
            const f=e.target.files?.[0];
            if(f)handleFile(f);
            e.target.value=""; 
          }}
        />

        <div
          className={`uarea${isDrag?" drag":""}${uploadedImage?" hi":""}`}
          onDragOver={e=>{e.preventDefault();setIsDrag(true);}}
          onDragLeave={()=>setIsDrag(false)}
          onDrop={e=>{e.preventDefault();setIsDrag(false);if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);}}
        >
          {sourceCanvas ? (
            <div className="crop-studio">
              <div className="crop-header">
                <div className="crop-header-info">
                  <span className="crop-header-title">🎯 {T[lang].cropStudioTitle}</span>
                  <span className="crop-header-sub">
                    {autoDetected ? T[lang].cropAutoHint : T[lang].cropManualHint}
                  </span>
                </div>
                <label htmlFor={INPUT_ID} className="crop-change-btn">📁 {T[lang].changePhoto}</label>
              </div>

              <div className="crop-viewport-wrap">
                <div
                  className={`crop-viewport${isPanning ? " dragging" : ""}`}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                >
                  <canvas ref={previewCanvasRef} className="crop-canvas" />
                  <svg className="crop-guide-svg" viewBox="0 0 100 100" aria-hidden="true">
                    <defs>
                      <mask id="pct-face-oval-mask">
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        <ellipse cx="50" cy="48" rx="25" ry="34" fill="black" />
                      </mask>
                    </defs>
                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="100"
                      fill="rgba(20, 14, 10, 0.42)"
                      mask="url(#pct-face-oval-mask)"
                    />
                    <ellipse
                      cx="50"
                      cy="48"
                      rx="25"
                      ry="34"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.9)"
                      strokeWidth="0.7"
                      strokeDasharray="2.4 1.8"
                    />
                    <line x1="50" y1="11" x2="50" y2="16" stroke="rgba(255,255,255,0.65)" strokeWidth="0.6" />
                    <line x1="50" y1="80" x2="50" y2="85" stroke="rgba(255,255,255,0.65)" strokeWidth="0.6" />
                    <line x1="21" y1="45" x2="27" y2="45" stroke="rgba(255,255,255,0.5)" strokeWidth="0.55" />
                    <line x1="73" y1="45" x2="79" y2="45" stroke="rgba(255,255,255,0.5)" strokeWidth="0.55" />
                  </svg>
                  <span className="crop-drag-hint">✋ {T[lang].cropDragHint}</span>
                </div>
              </div>

              <div className="crop-controls">
                <div className="crop-zoom-row">
                  <button
                    type="button"
                    className="crop-zoom-btn"
                    onClick={() => handleZoomChange(zoom - 0.15)}
                    disabled={zoom <= 0.66}
                    aria-label="Zoom out"
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min={0.65}
                    max={3}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                    className="crop-zoom-slider"
                    aria-label="Zoom level"
                  />
                  <button
                    type="button"
                    className="crop-zoom-btn"
                    onClick={() => handleZoomChange(zoom + 0.15)}
                    disabled={zoom >= 2.99}
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                  <span className="crop-zoom-val">{zoom.toFixed(1)}×</span>
                </div>

                <div className="crop-actions">
                  <button type="button" className="crop-act-btn" onClick={handleAutoCenter}>
                    {T[lang].cropAutoCenter}
                  </button>
                  <button type="button" className="crop-act-btn" onClick={handleRotate}>
                    {T[lang].cropRotate}
                  </button>
                  <button type="button" className="crop-act-btn" onClick={handleResetCrop}>
                    {T[lang].cropReset}
                  </button>
                </div>
              </div>

              {uploadedImage && (
                <div className="crop-output-card">
                  <img src={uploadedImage} alt="Cropped Face Preview" className="crop-output-thumb" />
                  <div className="crop-output-meta">
                    <span className="crop-output-title">{T[lang].cropOutputTitle}</span>
                    <span className={`crop-output-status ${skinCoverage >= 14 ? "good" : "warn"}`}>
                      {skinCoverage >= 14 ? `✓ ${T[lang].cropStatusGood}` : `ℹ️ ${T[lang].cropStatusWarn}`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : uploadedImage ? (
            <>
              <img src={uploadedImage} alt="Preview" className="pimg"/>
              <div className="pov">
                <label htmlFor={INPUT_ID} className="uchglabel">📁 {T[lang].changePhoto}</label>
              </div>
            </>
          ) : (
            <label htmlFor={INPUT_ID} className="ulabel">
              <div className="uic">📷</div>
              <p className="umain">{T[lang].dragOrClick}</p>
              <p className="usub" style={{ whiteSpace: "pre-line" }}>{T[lang].fileSupport}</p>
              <span className="btnf">📁 {T[lang].selectFile}</span>
            </label>
          )}
        </div>

        {/* Gender Selection */}
        <div className="gsel-wrap">
          <span className="gsel-lbl">🧬 {T[lang].genderTitle}</span>
          <div className="gsel-options">
            <button
              type="button"
              className={`gsel-btn${gender === "female" ? " active" : ""}`}
              onClick={() => setGender("female")}
            >
              👩 {T[lang].genderFemale}
            </button>
            <button
              type="button"
              className={`gsel-btn${gender === "male" ? " active" : ""}`}
              onClick={() => setGender("male")}
            >
              👨 {T[lang].genderMale}
            </button>
          </div>
        </div>

        <div className="tips">
          <span style={{fontSize:15,flexShrink:0}}>💡</span>
          <p className="tiptxt" style={{ whiteSpace: "pre-line" }}>{T[lang].uploadTips}</p>
        </div>

        {/* Auto White-Balance / Lighting Calibration Toggle */}
        <div className="wb-box">
          <div>
            <div style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--dark)" }}>
              {lang === "ko" ? "조명 자동 화이트밸런스 보정" : "Auto White-Balance Lighting Calibration"}
            </div>
            <div style={{ fontSize: "11px", color: "var(--sub)", lineHeight: "1.45", marginTop: "2px" }}>
              {lang === "ko"
                ? "실내 노란 조명·형광등의 색 왜곡을 중화해 12세부톤을 더 정확히 판별합니다."
                : "Neutralizes yellow indoor bulbs or blue shade casts before 12-subtype analysis."}
            </div>
          </div>
          <button
            type="button"
            className={`wb-btn${autoWb ? " active" : ""}`}
            aria-pressed={autoWb}
            onClick={() => setAutoWb(!autoWb)}
          >
            {autoWb ? (lang === "ko" ? "켜짐 · 권장" : "ON · Recommended") : (lang === "ko" ? "원본 유지" : "OFF · Raw")}
          </button>
        </div>

        {/* 300x250 Middle Page Banner (DAN-yIR46FWNSqGqGUfK) */}
        <KakaoMiddleBanner />

        {/* Compliance Legal Checkbox */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginTop: "16px",
          marginBottom: "16px",
          justifyContent: "center",
          fontSize: "12.5px",
          color: "var(--sub)",
          cursor: "pointer",
          userSelect: "none"
        }} onClick={() => setHasAgreed(!hasAgreed)}>
          <input 
            type="checkbox" 
            checked={hasAgreed} 
            onChange={(e) => setHasAgreed(e.target.checked)} 
            onClick={(e) => e.stopPropagation()}
            style={{ 
              accentColor: "var(--rg)", 
              width: "16px", 
              height: "16px",
              cursor: "pointer" 
            }} 
          />
          <span>
            {T[lang].legalCons}{" "}
            <a 
              href="#privacy" 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.hash = "privacy"; }} 
              style={{ color: "var(--rg)", textDecoration: "underline", fontWeight: 600 }}
            >
              [{lang === "ko" ? "보기" : "View"}]
            </a>
          </span>
        </div>

        <button className="btnan" disabled={!uploadedImage || !hasAgreed} onClick={onAnalyze}>
          {!uploadedImage ? T[lang].pleaseUpload : (!hasAgreed ? (lang === "ko" ? "동의가 필요합니다" : "Agreement required") : T[lang].startAnalysis)}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ANALYZING
// ═══════════════════════════════════════════════════════════
interface AnalyzingScreenProps {
  progress: number;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  onLogoClick?: () => void;
}

function AnalyzingScreen({progress,lang,setLang,onLogoClick}: AnalyzingScreenProps){
  const active=Math.min(Math.floor((progress/100)*T[lang].analysisSteps.length),T[lang].analysisSteps.length-1);
  return(
    <div className="w"><FontLoader/><style>{CSS}</style><Nav lang={lang} setLang={setLang} onLogoClick={onLogoClick}/>
      <div className="anpage se">
        <div className="ringw">
          <div className="ar r1"/><div className="ar r2"/>
          <div className="ac">🎨</div>
        </div>
        <h2 className="antit">{T[lang].analyzingTitle}</h2>
        <p className="ansub" style={{ whiteSpace: "pre-line" }}>{T[lang].analyzingDesc}</p>
        <div className="prw">
          <div className="prb"><div className="prf" style={{width:`${progress}%`}}/></div>
          <div className="prl"><span>{T[lang].analyzingProg}</span><span>{Math.round(progress)}%</span></div>
        </div>
        <div className="asteps">
          {T[lang].analysisSteps.map((s: string,i: number)=>{
            const st=i<active?"done":i===active?"active":"pending";
            return<div key={i} className={`astep ${st}`}><span className="adot"/><span>{i<active?"✓ ":""}{s}</span></div>;
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════════════════════════
interface ResultsScreenProps {
  result: DiagnosisResult;
  onRetry: () => void;
  onToast: (msg: string) => void;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  gender: "female" | "male";
  setGender: (g: "female" | "male") => void;
  uploadedImage: string | null;
  onLogoClick?: () => void;
  onNavigate?: (path: string) => void;
}

function ResultsScreen({result,onRetry,onToast,lang,setLang,gender,setGender,uploadedImage: image,onLogoClick,onNavigate}: ResultsScreenProps){
  const[bars,setBars] = useState<Record<string, number>>({spring:0,summer:0,autumn:0,winter:0});
  const [userName, setUserName] = useState<string>(() => result.sharedName || "");
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isInstaModalOpen, setIsInstaModalOpen] = useState<boolean>(false);
  const [instaDefaultRatio, setInstaDefaultRatio] = useState<"feed" | "story">("feed");
  const [isHighContrast, setIsHighContrast] = useState<boolean>(false);
  const [compareSeason, setCompareSeason] = useState<string>(result.season || "spring");
  const [friendSeason, setFriendSeason] = useState<string>(() => (result.season === "spring" ? "summer" : "spring"));
  const [compareSwatch, setCompareSwatch] = useState<string>(() => {
    const initS = SEASONS[result.season] || SEASONS.spring;
    return initS.palette[0]?.hex || "#FF9E7C";
  });
  const openInstaModal = (ratio: "feed" | "story") => {
    setInstaDefaultRatio(ratio);
    setIsInstaModalOpen(true);
  };
  const season=SEASONS[result.season];
  const{scores}=result;
  const subtypeId: SubtypeId = result.subtype && result.subtype in SUBTYPE_META ? result.subtype : getDefaultSubtypeForSeason(result.season);
  const subtypeInfo: SubtypeMeta = SUBTYPE_META[subtypeId] || SUBTYPE_META["spring-warm"];
  const shareUrl = useMemo(() => buildShareResultUrl(result, userName), [result, userName]);

  // Stable random selections for both genders
  const selectedFemaleIndices = useMemo(() => {
    const total = season.celebs.female.length;
    const indices = Array.from({ length: total }, (_, i) => i);
    return indices.sort(() => 0.5 - Math.random()).slice(0, 5);
  }, [result.season, season.celebs.female.length]);

  const selectedMaleIndices = useMemo(() => {
    const total = season.celebs.male.length;
    const indices = Array.from({ length: total }, (_, i) => i);
    return indices.sort(() => 0.5 - Math.random()).slice(0, 5);
  }, [result.season, season.celebs.male.length]);

  const selectedCelebs = useMemo(() => {
    const list = season.celebs[gender];
    const indices = gender === "female" ? selectedFemaleIndices : selectedMaleIndices;
    return indices.map((idx: number) => list[idx]);
  }, [gender, selectedFemaleIndices, selectedMaleIndices, season.celebs]);

  const selectedCelebsEn = useMemo(() => {
    const list = season.celebsEn[gender];
    const indices = gender === "female" ? selectedFemaleIndices : selectedMaleIndices;
    return indices.map((idx: number) => list[idx]);
  }, [gender, selectedFemaleIndices, selectedMaleIndices, season.celebsEn]);

  const celebCards = useMemo(() => {
    const listKo = season.celebs[gender];
    const listEn = season.celebsEn[gender];
    const indices = gender === "female" ? selectedFemaleIndices : selectedMaleIndices;
    
    return indices.map((idx: number) => {
      const tagKo = listKo[idx];
      const tagEn = listEn[idx];
      const tag = lang === "ko" ? tagKo : tagEn;
      
      const capSeason = result.season.charAt(0).toUpperCase() + result.season.slice(1);
      const prefix = gender === 'female' ? 'w' : 'm';
      const imgNum = idx % 5;
      
      let imgPath = "";
      if (result.season === 'autumn') {
        imgPath = `/images/autumn/${prefix}_Autumn${imgNum + 1}.png`;
      } else {
        const suffix = imgNum === 0 ? '' : imgNum;
        imgPath = `/images/${result.season}/${prefix}_${capSeason}${suffix}.png`;
      }
      
      return { tag, imgPath };
    });
  }, [gender, selectedFemaleIndices, selectedMaleIndices, season.celebs, season.celebsEn, lang, result.season]);
  const order=[result.season,...["spring","summer","autumn","winter"].filter(s=>s!==result.season)];

  useEffect(()=>{
    window.scrollTo(0,0);
    const t=setTimeout(()=>setBars(scores),260);
    return()=>clearTimeout(t);
  },[scores]);

  const handleShare=()=>{
    const seasonName = lang === "ko" ? season.name : season.nameEn;
    const subLabel = lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn;
    const txt = lang === "ko"
      ? `나의 퍼스널 컬러 결과: ${seasonName} (${subLabel}) ${season.icon}\n👉 내 결과 보기 & 직접 테스트하기: ${shareUrl}\n#InSelfColor #퍼스널컬러 #${subLabel.replace(/\s+/g, "")}`
      : `My Personal Color Result: ${seasonName} (${subLabel}) ${season.icon}\n👉 View my result & analyze yours: ${shareUrl}\n#InSelfColor #PersonalColor`;
    if(navigator.share) {
      navigator.share({title:`${subLabel} - InSelf Color`,text:txt,url:shareUrl}).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(()=>onToast(T[lang].toastCopied)).catch(()=>onToast(T[lang].toastNoShare));
    } else {
      onToast(T[lang].toastNoShare);
    }
  };
  const handleDlDetailed = () => {
    const activeCard = celebCards[0];
    const customCelebs = lang === "ko" ? selectedCelebs : selectedCelebsEn;
    
    onToast(T[lang].toastStartingAll);

    const userImgSrc = image || (activeCard ? activeCard.imgPath : "");
    const userTag = {
      tag: image ? (lang === "ko" ? "#나의_스캔_아이디" : "#My_Scan_ID") : (activeCard ? activeCard.tag : "#InSelfCustomVibe"),
      imgPath: userImgSrc
    };

    if (!userImgSrc) {
      try {
        downloadDetailedResultCard(season, scores, lang, customCelebs, undefined, null, userName);
        onToast(T[lang].toastSaveSuccess);
        trackEvent("full_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
      return;
    }

    const img = new Image();
    if (!userImgSrc.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        downloadDetailedResultCard(season, scores, lang, customCelebs, userTag, img, userName);
        onToast(T[lang].toastSaveSuccess);
        trackEvent("full_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
    };
    img.onerror = () => {
      console.warn("Failed to load representative style image, drawing text fallback.");
      try {
        downloadDetailedResultCard(season, scores, lang, customCelebs, userTag, null, userName);
        onToast(T[lang].toastSaveSuccess);
        trackEvent("full_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
    };
    img.src = userImgSrc;
  };

  const handleDlSns = () => {
    const activeCard = celebCards[0];
    const customCelebs = lang === "ko" ? selectedCelebs : selectedCelebsEn;
    
    onToast(T[lang].toastSavingCard);

    const userImgSrc = image || (activeCard ? activeCard.imgPath : "");
    const userTag = {
      tag: image ? (lang === "ko" ? "#나의_스캔_아이디" : "#My_Scan_ID") : (activeCard ? activeCard.tag : "#InSelfCustomVibe"),
      imgPath: userImgSrc
    };

    if (!userImgSrc) {
      try {
        downloadSnsCard(season, scores, lang, customCelebs, undefined, null, userName);
        trackEvent("sns_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
      return;
    }

    const img = new Image();
    if (!userImgSrc.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        downloadSnsCard(season, scores, lang, customCelebs, userTag, img, userName);
        trackEvent("sns_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
    };
    img.onerror = () => {
      console.warn("Failed to load representative style image, drawing text fallback.");
      try {
        downloadSnsCard(season, scores, lang, customCelebs, userTag, null, userName);
        trackEvent("sns_save", { season: season.id, gender });
      } catch (e) {
        console.error(e);
        onToast(T[lang].toastError);
      }
    };
    img.src = userImgSrc;
  };

  const handleDlRepr = () => {
    const activeCard = celebCards[0];
    const userImgSrc = image || (activeCard ? activeCard.imgPath : "");
    const userTagText = image ? (lang === "ko" ? "#나의_스캔_아이디" : "#My_Scan_ID") : (activeCard ? activeCard.tag : "#InSelfCustomVibe");

    if (!userImgSrc) {
      onToast(T[lang].toastError);
      return;
    }
    onToast(lang === "ko" ? "✨ 스타일 ID 출입증 카드를 발급하는 중입니다..." : "✨ Issuing style ID Pass card...");
    
    const img = new Image();
    if (!userImgSrc.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        const W = 600, H = 900, dpr = 2;
        const c = document.createElement("canvas");
        c.width = W * dpr; c.height = H * dpr;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.scale(dpr, dpr);

        // Define premium seasonal palettes for the collectible Digital Pass
        const themeDef: Record<string, {
          bgStart: string;
          bgEnd: string;
          textColor: string;
          labelColor: string;
          accentColor: string;
          innerCardBg: string;
          borderStroke: string;
          barcodeColor: string;
          badgeBg: string;
          badgeTxt: string;
          typeEn: string;
          typeKo: string;
        }> = {
          spring: {
            bgStart: "#FAF5EE", bgEnd: "#FDF1E6",
            textColor: "#4D3A2C", labelColor: "rgba(77, 58, 44, 0.55)",
            accentColor: "#C4956A", innerCardBg: "rgba(255,255,255,0.7)",
            borderStroke: "rgba(196,149,106,0.22)", barcodeColor: "#4D3A2C",
            badgeBg: "#FDEDE2", badgeTxt: "#C45A3E",
            typeEn: "SPRING WARM", typeKo: "봄 웜톤"
          },
          summer: {
            bgStart: "#F2F6FA", bgEnd: "#E3ECF5",
            textColor: "#1F2E3B", labelColor: "rgba(31, 46, 59, 0.55)",
            accentColor: "#668AA4", innerCardBg: "rgba(255,255,255,0.75)",
            borderStroke: "rgba(102,138,164,0.25)", barcodeColor: "#1D2D3B",
            badgeBg: "#E6EEF5", badgeTxt: "#3E617E",
            typeEn: "SUMMER COOL", typeKo: "여름 쿨톤"
          },
          autumn: {
            bgStart: "#F6ECE2", bgEnd: "#EADBCB",
            textColor: "#3D291C", labelColor: "rgba(61, 41, 28, 0.55)",
            accentColor: "#9A6A47", innerCardBg: "rgba(255,255,255,0.7)",
            borderStroke: "rgba(154,106,71,0.24)", barcodeColor: "#3D291C",
            badgeBg: "#F3E6D9", badgeTxt: "#8E4F28",
            typeEn: "AUTUMN WARM", typeKo: "가을 웜톤"
          },
          winter: {
            bgStart: "#1F2126", bgEnd: "#121316",
            textColor: "#F2F4F7", labelColor: "rgba(242, 244, 247, 0.5)",
            accentColor: "#98A2B3", innerCardBg: "rgba(255,255,255,0.06)",
            borderStroke: "rgba(255,255,255,0.12)", barcodeColor: "#F2F4F7",
            badgeBg: "rgba(255,255,255,0.12)", badgeTxt: "#F8F9FA",
            typeEn: "WINTER COOL", typeKo: "겨울 쿨톤"
          }
        };

        const theme = themeDef[result.season] || themeDef.summer;

        // Helper rounded rect drawer
        const rrect = (x: number, y: number, w: number, h: number, r: number, fillColor?: string, strokeColor?: string, strokeWidth = 1) => {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.lineTo(x + w - r, y);
          ctx.quadraticCurveTo(x + w, y, x + w, y + r);
          ctx.lineTo(x + w, y + h - r);
          ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          ctx.lineTo(x + r, y + h);
          ctx.quadraticCurveTo(x, y + h, x, y + h - r);
          ctx.lineTo(x, y + r);
          ctx.quadraticCurveTo(x, y, x + r, y);
          ctx.closePath();
          if (fillColor) {
            ctx.fillStyle = fillColor;
            ctx.fill();
          }
          if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = strokeWidth;
            ctx.stroke();
          }
        };

        // Draw Card base background
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, theme.bgStart);
        bg.addColorStop(1, theme.bgEnd);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Card Border Frame
        rrect(15, 15, W - 30, H - 30, 24, undefined, theme.borderStroke, 2);

        // Card Hanger Strap Slot (Punch Hole look)
        rrect(W / 2 - 35, 32, 70, 14, 7, theme.borderStroke);
        rrect(W / 2 - 30, 34, 60, 10, 5, theme.textColor === "#F2F4F7" ? "#1F2126" : "#EDE1D4");

        // Top Brand Title & Pass type Headers
        ctx.fillStyle = theme.textColor;
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✦  I N S E L F   C O L O R  ✦", W / 2, 72);
        
        ctx.font = "bold italic 18px serif";
        ctx.fillText("STYLE IDENTIFICATION PASS / CREDENTIAL", W / 2, 98);

        // Portrait frame size & placement
        const imgX = 110, imgY = 120, imgW = 380, imgH = 445;

        // Card shadow for realism
        ctx.shadowColor = theme.textColor === "#F2F4F7" ? "rgba(0,0,0,0.4)" : "rgba(62,40,20,0.06)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        rrect(imgX, imgY, imgW, imgH, 20, theme.textColor === "#F2F4F7" ? "#23252E" : "#FFFFFF");
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Clip-draw the style representative image (preserving aspect ratio/rect ratio)
        ctx.save();
        ctx.beginPath();
        const r = 20;
        ctx.moveTo(imgX + r, imgY);
        ctx.lineTo(imgX + imgW - r, imgY);
        ctx.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + r);
        ctx.lineTo(imgX + imgW, imgY + imgH - r);
        ctx.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - r, imgY + imgH);
        ctx.lineTo(imgX + r, imgY + imgH);
        ctx.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - r);
        ctx.lineTo(imgX, imgY + r);
        ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
        ctx.closePath();
        ctx.clip();
        
        // Draw fine warm gallery backing fill inside clipped area
        ctx.fillStyle = theme.textColor === "#F2F4F7" ? "rgba(255,255,255,0.03)" : "rgba(196,149,106,0.06)";
        ctx.fillRect(imgX, imgY, imgW, imgH);

        try {
          const imgRatio = img.width / img.height;
          const targetRatio = imgW / imgH;

          const zoom = 1.0; // Fit and preserve larger view without over-zooming
          let sWidth = img.width;
          let sHeight = img.height;
          let sx = 0;
          let sy = 0;

          if (imgRatio > targetRatio) {
            // Wide image
            sHeight = img.height / zoom;
            sWidth = sHeight * targetRatio;
            sx = (img.width - sWidth) / 2;
            sy = Math.max(0, (img.height - sHeight) * 0.15);
          } else {
            // Tall image
            sWidth = img.width / zoom;
            sHeight = sWidth / targetRatio;
            sx = (img.width - sWidth) / 2;
            // Shift crop frame UP to preserve head/hair (12% of remaining height offset)
            sy = Math.max(0, (img.height - sHeight) * 0.12);
          }

          ctx.drawImage(img, sx, sy, sWidth, sHeight, imgX, imgY, imgW, imgH);
        } catch (e) {
          console.warn("Could not draw representative image", e);
        }
        ctx.restore();

        // Outline Border around picture frame
        rrect(imgX, imgY, imgW, imgH, 20, undefined, theme.borderStroke, 1.5);

        // Active Style tag badge float overlapping picture bottom-center
        const tagText = userTagText;
        ctx.font = "bold 13px sans-serif";
        const tagTextWidth = ctx.measureText(tagText).width + 30;
        const tagPillX = W / 2 - tagTextWidth / 2;
        const tagPillY = 550;

        // Floating Badge
        rrect(tagPillX, tagPillY, tagTextWidth, 32, 16, theme.badgeBg, theme.accentColor, 1);
        ctx.fillStyle = theme.badgeTxt;
        ctx.textAlign = "center";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(tagText, W / 2, tagPillY + 20);

        // Information Grid Section
        const infoY = 592;
        ctx.strokeStyle = theme.borderStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(60, infoY);
        ctx.lineTo(W - 60, infoY);
        ctx.stroke();

        const labelX = 80;
        const valX = 205;

        const getFormattedDate = () => {
          const d = new Date();
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return `${yyyy}.${mm}.${dd}`;
        };

        const passengerName = userName && userName.trim() ? userName.trim().toUpperCase() : "INSELF GUEST";

        const fields = [
          { label: "PASSENGER", value: passengerName },
          { label: "COLOR TYPE", value: `${theme.typeKo} / ${theme.typeEn}` },
          { label: "ISSUE DATE", value: getFormattedDate() },
          { label: "STATUS CODE", value: `INSELF-${result.season.toUpperCase()}-STYLE-VERIFIED` }
        ];

        fields.forEach((f, i) => {
          const itemY = infoY + 20 + i * 35;
          
          // Technical identifier label
          ctx.fillStyle = theme.labelColor;
          ctx.font = "bold 10.5px monospace";
          ctx.textAlign = "left";
          ctx.fillText(f.label, labelX, itemY + 14);
          
          // Credential Value
          ctx.fillStyle = theme.textColor;
          let fontSize = 13.5;
          ctx.font = `bold ${fontSize}px sans-serif`;
          
          // Shrink text dynamically if it's too long
          let textWidth = ctx.measureText(f.value).width;
          const maxValWidth = W - valX - 70;
          while (textWidth > maxValWidth && fontSize > 9) {
            fontSize -= 0.5;
            ctx.font = `bold ${fontSize}px sans-serif`;
            textWidth = ctx.measureText(f.value).width;
          }
          
          ctx.fillText(f.value, valX, itemY + 14);
          
          // Dotted line separation
          if (i < fields.length - 1) {
            ctx.strokeStyle = theme.borderStroke;
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.moveTo(60, itemY + 26);
            ctx.lineTo(W - 60, itemY + 26);
            ctx.stroke();
            ctx.setLineDash([]); // Restore solid stroke dash state
          }
        });

        // Centered Mock Barcode Graphic at Bottom Section
        const pattern = [2, 1, 4, 1, 2, 3, 1, 1, 2, 2, 1, 4, 1, 1, 3, 2, 2, 1, 2, 1, 4, 1, 3, 1, 2, 3, 1, 1, 4, 2];
        const barScaler = 2.4;
        const gap = 2;
        
        let totalBarcodeWidth = 0;
        pattern.forEach((val, idx) => {
          totalBarcodeWidth += val * barScaler;
          if (idx < pattern.length - 1) {
            totalBarcodeWidth += gap;
          }
        });

        const barX = (W - totalBarcodeWidth) / 2;
        const barY = 772;
        const barH = 34;
        const barcodeText = `INSELF-PASS-${result.season.toUpperCase()}-2026`;
        
        ctx.fillStyle = theme.textColor;
        let currentBarX = barX;
        for (let idx = 0; idx < pattern.length; idx++) {
          const bW = pattern[idx] * barScaler;
          const isBlack = idx % 2 === 0;
          if (isBlack) {
            ctx.fillRect(currentBarX, barY, bW, barH);
          }
          currentBarX += bW + gap;
        }

        // Under-barcode readable character label inside center alignment
        ctx.fillStyle = theme.labelColor;
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(barcodeText, W / 2, barY + barH + 13);



        const a = document.createElement("a");
        a.download = `inself-style-pass-${season.id}_${getFormattedTimestamp()}.png`;
        a.href = c.toDataURL("image/png");
        a.click();
        
        onToast(lang === "ko" ? "성공적으로 발급 및 저장되었습니다! 🪪" : "Issued and saved successfully! 🪪");
        trackEvent("repr_save", { season: season.id, gender });
      } catch (err) {
        console.error(err);
        onToast(T[lang].toastError);
      }
    };
    img.onerror = () => {
      onToast(T[lang].toastError);
    };
    img.src = userImgSrc;
  };

  /**
   * Captures a high-resolution, perfectly consistent screenshot of the diagnosis report
   * using html2canvas. Guarantees font readiness, image loading, and standard 760px layout width.
   */
  const handleDownloadScreenshot = async () => {
    const reportEl = document.getElementById("result-page-content");
    if (!reportEl || isCapturing) return;

    setIsCapturing(true);
    onToast(T[lang].toastCapturingScreenshot);

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      // Pre-wait for images inside report to finish loading if any
      const imgElements = Array.from(reportEl.querySelectorAll("img"));
      await Promise.all(
        imgElements.map((im) => {
          if (im.complete) return Promise.resolve();
          return new Promise((resolve) => {
            im.onload = () => resolve(true);
            im.onerror = () => resolve(false);
            setTimeout(() => resolve(false), 2000);
          });
        })
      );

      const canvas = await html2canvas(reportEl, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#FDF8F2",
        logging: false,
        imageTimeout: 15000,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1024,
        onclone: (clonedDoc: Document) => {
          const clonedEl = clonedDoc.getElementById("result-page-content");
          if (!clonedEl) return;

          // Remove elements marked to ignore in screenshot
          const ignoredElements = clonedEl.querySelectorAll("[data-html2canvas-ignore='true']");
          ignoredElements.forEach((el) => el.remove());

          // Also remove Kakao ad wrappers and script tags from the captured cloned DOM
          const adWrappers = clonedEl.querySelectorAll(".pct-ad-top-wrapper, .pct-ad-middle-wrapper, ins.kakao_ad_area, iframe");
          adWrappers.forEach((el) => el.remove());

          // Ensure standard consistent report width and layout in screenshot
          clonedEl.style.width = "760px";
          clonedEl.style.maxWidth = "760px";
          clonedEl.style.margin = "0 auto";
          clonedEl.style.padding = "0 0 40px";
          clonedEl.style.boxSizing = "border-box";
          clonedEl.style.backgroundColor = "#FDF8F2";

          const clonedHero = clonedEl.querySelector(".rhero") as HTMLElement | null;
          if (clonedHero) {
            clonedHero.style.width = "100%";
            clonedHero.style.boxSizing = "border-box";
          }

          const clonedRc = clonedEl.querySelector(".rc") as HTMLElement | null;
          if (clonedRc) {
            clonedRc.style.width = "100%";
            clonedRc.style.maxWidth = "760px";
            clonedRc.style.margin = "0 auto";
            clonedRc.style.padding = "0 16px";
            clonedRc.style.boxSizing = "border-box";
          }

          // Clean up bottom margin and footer
          const clonedFooter = clonedEl.querySelector("footer") as HTMLElement | null;
          if (clonedFooter) {
            clonedFooter.style.marginTop = "28px";
            clonedFooter.style.padding = "16px";
          }
        }
      });

      const a = document.createElement("a");
      a.download = `inself-report-${season.id}_${getFormattedTimestamp()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();

      onToast(T[lang].toastScreenshotSuccess);
      trackEvent("screenshot_save", { season: season.id, gender });
    } catch (err) {
      console.error("Screenshot capture failed:", err);
      onToast(T[lang].toastError);
    } finally {
      setIsCapturing(false);
    }
  };

  const seasonName = lang === "ko" ? season.name : season.nameEn;
  const seasonKeyword = lang === "ko" ? season.keyword : season.keywordEn;
  const seasonDesc = lang === "ko" ? season.description : season.descriptionEn;
  const subtypesArr = lang === "ko" ? season.subtypes : season.subtypesEn;
  const characteristicsArr = lang === "ko" ? season.characteristics : season.characteristicsEn;

  const mKeyLabels = lang === "ko" ? ["파운데이션", "블러셔", "립", "아이섀도", "아이라이너"] : ["Foundation", "Blusher", "Lip", "Eyeshadow", "Eyeliner"];
  const mValList = lang === "ko" ? 
    [season.makeup.foundation, season.makeup.blush, season.makeup.lip, season.makeup.eye, season.makeup.liner] :
    [season.makeup.foundationEn, season.makeup.blushEn, season.makeup.lipEn, season.makeup.eyeEn, season.makeup.linerEn];

  const fashionStyle = lang === "ko" ? season.fashion.style : season.fashion.styleEn;
  const fashionItems = lang === "ko" ? season.fashion.items : season.fashion.itemsEn;
  const fashionFabrics = lang === "ko" ? season.fashion.fabrics : season.fashion.fabricsEn;
  const fashionAvoid = lang === "ko" ? season.fashion.avoid : season.fashion.avoidEn;

  const bestColors = lang === "ko" ? season.recommended : season.recommendedEn;
  const avoidColors = lang === "ko" ? season.avoid : season.avoidEn;

  const rTip = lang === "ko" ? season.tip : season.tipEn;
  const rCelebs = lang === "ko" ? selectedCelebs : selectedCelebsEn;

  return(
    <div className="w"><FontLoader/><style>{CSS}</style><Nav lang={lang} setLang={setLang} onLogoClick={onLogoClick}/>
      {/* 320x50 Top Page Banner (DAN-keG6pMHM3YLMdQa4) */}
      <KakaoTopBanner />
      <div className="rpage se" id="result-page-content">
        {/* HERO */}
        <div className="rhero" style={{background:season.heroBg,color:season.textOnBg}}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
            <div className="rb" style={{color:season.primary, marginBottom: 0}}>{T[lang].resultHeader}</div>
            <div style={{ display: "inline-flex", background: "rgba(255,255,255,0.62)", border: "1px solid rgba(196,149,106,0.28)", borderRadius: "100px", padding: "2px", gap: "2px" }} data-html2canvas-ignore="true">
              <button
                type="button"
                onClick={() => setGender("female")}
                style={{
                  border: "none",
                  borderRadius: "100px",
                  padding: "4px 10px",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  background: gender === "female" ? "#1E1410" : "transparent",
                  color: gender === "female" ? "#FFFFFF" : "var(--sub)",
                }}
              >
                {lang === "ko" ? "여성 무드" : "Female"}
              </button>
              <button
                type="button"
                onClick={() => setGender("male")}
                style={{
                  border: "none",
                  borderRadius: "100px",
                  padding: "4px 10px",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  background: gender === "male" ? "#1E1410" : "transparent",
                  color: gender === "male" ? "#FFFFFF" : "var(--sub)",
                }}
              >
                {lang === "ko" ? "남성 무드" : "Male"}
              </button>
            </div>
          </div>
          <div className="ri" style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: "10px auto 16px" }}>
            <SeasonIcon seasonId={result.season} emoji={season.icon} gender={gender} style={{ width: "148px", height: "148px" }} />
          </div>
          <h2 className="rn">{seasonName}</h2>
          <p className="rkw">"{seasonKeyword}"</p>
          <p className="rdesc" style={{ whiteSpace: "pre-line" }}>{seasonDesc}</p>

          {/* 12-Subtype Precision Diagnosis Box */}
          <div className="subtype-hero-box">
            <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.08em", color: season.primary, textTransform: "uppercase" }}>
              {lang === "ko" ? "12타입 정밀 세부 톤 판별" : "12-Subtype Precision Match"}
            </div>
            <div style={{ fontSize: "17px", fontWeight: 700, color: "#1E120A", marginTop: "3px" }}>
              {lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn}
              <span style={{ fontSize: "12px", fontWeight: 500, color: "rgba(30,18,10,0.68)", marginLeft: "6px" }}>
                · {lang === "ko" ? subtypeInfo.tagKo : subtypeInfo.tagEn}
              </span>
            </div>
            <p style={{ fontSize: "12px", color: "rgba(30,18,10,0.8)", lineHeight: "1.55", margin: "6px auto 0", maxWidth: "430px" }}>
              {lang === "ko" ? subtypeInfo.summaryKo : subtypeInfo.summaryEn}
            </p>
            {onNavigate && (
              <button
                type="button"
                className="subtype-guide-btn"
                onClick={() => onNavigate(`/types/${subtypeId}`)}
              >
                {lang === "ko" ? `${subtypeInfo.nameKo} 전용 메이크업·코디 가이드 →` : `View ${subtypeInfo.nameEn} Full Guide →`}
              </button>
            )}
          </div>

          <div className="rsubs">
            {subtypesArr
              .filter((s: string) => s !== subtypeInfo.nameKo && s !== subtypeInfo.nameEn)
              .map((s: string) => (
                <span key={s} className="rsub" style={{ color: season.primary }}>{s}</span>
              ))}
          </div>
        </div>

        <div className="rc" style={{marginTop:22}}>
          {result.sharedView && !image && (
            <div className="shared-banner" data-html2canvas-ignore="true">
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--dark)" }}>
                  {result.sharedName
                    ? lang === "ko"
                      ? `${result.sharedName}님이 공유한 ${subtypeInfo.nameKo} 결과 리포트`
                      : `${result.sharedName}'s Shared ${subtypeInfo.nameEn} Report`
                    : lang === "ko"
                    ? `공유받은 ${subtypeInfo.nameKo} 진단 결과 리포트`
                    : `Shared ${subtypeInfo.nameEn} Result Report`}
                </div>
                <div style={{ fontSize: "11.5px", color: "var(--sub)", marginTop: "2px" }}>
                  {lang === "ko"
                    ? "내 사진으로 직접 측정하고 두 사람의 컬러 궁합도 비교해보세요."
                    : "Analyze your own selfie free and compare palette chemistry."}
                </div>
              </div>
              <button
                type="button"
                onClick={onRetry}
                style={{
                  minHeight: "38px",
                  padding: "8px 16px",
                  borderRadius: "100px",
                  border: "none",
                  background: "var(--dark)",
                  color: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {lang === "ko" ? "내 사진으로 테스트하기 →" : "Test My Photo →"}
              </button>
            </div>
          )}

          {/* SCORE + DIAMOND */}
          <div className="rcard">
            <div className="rlbl">{T[lang].scoreTitle}</div>
            <div className="dw">
              <DiamondChart scores={scores} winner={result.season} lang={lang}/>
              <div className="scl">
                {order.map(k=>(
                  <div className="scr" key={k}>
                    <span className="sclbl" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <SeasonIcon seasonId={k} emoji={SEASONS[k].icon} gender={gender} style={{ width: "16px", height: "16px", flexShrink: 0 }} />
                      <span>{lang === "ko" ? SEASONS[k].name.replace(" 타입","") : SEASONS[k].nameEn}</span>
                    </span>
                    <div className="scbg"><div className="scfill" style={{width:`${bars[k]||0}%`,background:SEASONS[k].scoreColor}}/></div>
                    <span className="scpct">{scores[k]}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lab-strip">
              <div className="lab-cell">
                <div className="lab-val">{result.metrics ? `L* ${result.metrics.L}` : `${subtypeInfo.nameKo}`}</div>
                <div className="lab-lbl">{lang === "ko" ? "명도 (CIE L*)" : "Lightness (L*)"}</div>
              </div>
              <div className="lab-cell">
                <div className="lab-val">{result.metrics ? `b* ${result.metrics.b > 0 ? `+${result.metrics.b}` : result.metrics.b}` : (result.season === "spring" || result.season === "autumn" ? "Warm +" : "Cool -")}</div>
                <div className="lab-lbl">{lang === "ko" ? "웜 · 쿨 지수 (b*)" : "Warm/Cool Axis (b*)"}</div>
              </div>
              <div className="lab-cell">
                <div className="lab-val">{result.metrics ? `C* ${result.metrics.chroma}` : subtypeInfo.tagEn.split("·")[0].trim()}</div>
                <div className="lab-lbl">{lang === "ko" ? "피부 채도 (C*)" : "Chroma (C*)"}</div>
              </div>
              <div className="lab-cell">
                <div className="lab-val">
                  {result.wbApplied === false
                    ? lang === "ko"
                      ? "원본 측정"
                      : "Raw"
                    : result.wbMode === "warm_neutralized"
                    ? lang === "ko"
                      ? "노란빛 보정"
                      : "Warm Cast Fixed"
                    : result.wbMode === "cool_neutralized"
                    ? lang === "ko"
                      ? "푸른빛 보정"
                      : "Cool Cast Fixed"
                    : lang === "ko"
                    ? "자동 WB 완료"
                    : "Auto WB OK"}
                </div>
                <div className="lab-lbl">{lang === "ko" ? "조명 화이트밸런스" : "White Balance"}</div>
              </div>
            </div>
            {result.error&&(
              <p style={{fontSize:11,color:"var(--sub)",marginTop:13,padding:"9px 13px",background:"rgba(196,149,106,.07)",borderRadius:10}}>
                {T[lang].skinScanWarning}
              </p>
            )}
          </div>

          {/* RECOMMENDED PALETTE & SEASON HARMONY COMPARISON (DEDUPLICATED) */}
          <div className={`cmp-card ${isHighContrast ? "high-contrast" : ""}`} id="season-harmony-comparison">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px", marginBottom: "8px" }}>
              <div className="rlbl" style={{ margin: 0 }}>
                {lang === "ko" ? "추천 컬러 팔레트 & 실시간 드레이프 비교" : "Recommended Palette & Live Drape"}
              </div>
              <button
                type="button"
                className={`cmp-hc-toggle ${isHighContrast ? "active" : ""}`}
                onClick={() => setIsHighContrast((prev) => !prev)}
                aria-pressed={isHighContrast}
                title={lang === "ko" ? "적색약, 녹색약 및 저시력 사용자를 위한 고대비 패턴 및 심볼 라벨 모드를 켭니다" : "Enable high-contrast geometric patterns and symbols for color-blind accessibility"}
              >
                <span>{T[lang].highContrastToggle}</span>
                <span style={{
                  fontSize: "10px",
                  padding: "1px 6px",
                  borderRadius: "100px",
                  background: isHighContrast ? "#D97706" : "rgba(196,149,106,0.18)",
                  color: isHighContrast ? "#fff" : "var(--dark)"
                }}>
                  {isHighContrast ? "ON" : "OFF"}
                </span>
              </button>
            </div>

            <p style={{ fontSize: "12.5px", color: "var(--sub)", lineHeight: "1.6", margin: "0 0 16px 0" }}>
              {T[lang].comparisonSub}
            </p>

            {isHighContrast && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 12px",
                background: "rgba(30,20,15,0.05)",
                border: "1.5px solid #1E1410",
                borderRadius: "10px",
                marginBottom: "16px",
                fontSize: "11.5px",
                fontWeight: 600,
                color: "#1E1410"
              }}>
                <span>♿</span>
                <span>{T[lang].highContrastPatternTip}</span>
              </div>
            )}

            {/* Season Toggle Tabs */}
            <div className="cmp-tabs" role="tablist" aria-label="Season comparison selector">
              {(["spring", "summer", "autumn", "winter"] as const).map((sId) => {
                const sData = SEASONS[sId];
                const isSelected = compareSeason === sId;
                const isUserWinner = result.season === sId;
                const tabLabel = lang === "ko" ? sData.name.replace(" 타입", "") : sData.nameEn;
                const seasonHcSymbol = sId === "spring" ? "● [W-Light]"
                  : sId === "summer" ? "▲ [C-Soft]"
                  : sId === "autumn" ? "■ [W-Deep]"
                  : "◆ [C-Vivid]";
                return (
                  <button
                    key={sId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`cmp-tab ${isSelected ? "active" : ""}`}
                    onClick={() => {
                      setCompareSeason(sId);
                      setCompareSwatch(sData.palette[0]?.hex || "#FF9E7C");
                      trackEvent("gender_select", { season: sId, gender });
                    }}
                  >
                    <span>{sData.icon}</span>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.2 }}>
                      <span>{tabLabel}</span>
                      {isHighContrast && (
                        <span style={{ fontSize: "9px", opacity: 0.85, fontWeight: 700 }}>
                          {seasonHcSymbol}
                        </span>
                      )}
                    </div>
                    {isUserWinner && (
                      <span className="cmp-badge-match">
                        {lang === "ko" ? "내 톤" : "MATCH"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Side-by-Side Comparison Layout */}
            {(() => {
              const activeCompareData = SEASONS[compareSeason] || season;
              const compareSeasonTitle = lang === "ko" ? activeCompareData.name : activeCompareData.nameEn;
              const activeSwatchObj = activeCompareData.palette.find((p: any) => p.hex.toLowerCase() === compareSwatch.toLowerCase()) || activeCompareData.palette[0];
              const swatchName = lang === "ko" ? activeSwatchObj?.name : activeSwatchObj?.nameEn;

              // Color-blind geometric patterns map (diagonal stripes, polka dots, crosses, zig-zags, grids, chevrons)
              const getPatternStyle = (idx: number, hex: string) => {
                const isLight = (() => {
                  const cleaned = hex.replace("#", "");
                  const r = parseInt(cleaned.substring(0, 2), 16) || 0;
                  const g = parseInt(cleaned.substring(2, 4), 16) || 0;
                  const b = parseInt(cleaned.substring(4, 6), 16) || 0;
                  return (r * 299 + g * 587 + b * 114) / 1000 > 140;
                })();
                const lineCol = isLight ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.45)";
                const textColor = isLight ? "#000000" : "#ffffff";
                
                const patterns = [
                  // 0: Diagonal stripes (///)
                  `repeating-linear-gradient(45deg, transparent, transparent 5px, ${lineCol} 5px, ${lineCol} 10px)`,
                  // 1: Horizontal stripes (≡)
                  `repeating-linear-gradient(0deg, transparent, transparent 4px, ${lineCol} 4px, ${lineCol} 8px)`,
                  // 2: Crosshatch grid (#)
                  `repeating-linear-gradient(0deg, transparent, transparent 6px, ${lineCol} 6px, ${lineCol} 8px), repeating-linear-gradient(90deg, transparent, transparent 6px, ${lineCol} 6px, ${lineCol} 8px)`,
                  // 3: Reverse diagonal stripes (\\\)
                  `repeating-linear-gradient(-45deg, transparent, transparent 5px, ${lineCol} 5px, ${lineCol} 10px)`,
                  // 4: Polka dots (::: )
                  `radial-gradient(${lineCol} 2px, transparent 2.5px)`,
                  // 5: Double horizontal bars (=)
                  `repeating-linear-gradient(90deg, transparent, transparent 5px, ${lineCol} 5px, ${lineCol} 9px)`
                ];
                const symbols = ["▲", "●", "■", "◆", "★", "❖"];
                const toneLabels = [
                  lang === "ko" ? "명도高" : "Bright",
                  lang === "ko" ? "중간톤" : "Medium",
                  lang === "ko" ? "채도高" : "Vivid",
                  lang === "ko" ? "소프트" : "Soft",
                  lang === "ko" ? "뮤트" : "Muted",
                  lang === "ko" ? "딥/다크" : "Deep"
                ];

                return {
                  backgroundPattern: patterns[idx % patterns.length],
                  symbol: symbols[idx % symbols.length],
                  toneLabel: toneLabels[idx % toneLabels.length],
                  isLight,
                  textColor
                };
              };

              const activeSwatchIndex = Math.max(0, activeCompareData.palette.findIndex((p: any) => p.hex.toLowerCase() === compareSwatch.toLowerCase()));
              const activePatternData = getPatternStyle(activeSwatchIndex, compareSwatch);

              // Fallback preview photo if user didn't upload or took photo from representative model
              const previewPhotoSrc = image || (celebCards[0] ? celebCards[0].imgPath : "");

              return (
                <div className="cmp-layout">
                  {/* Left Column: User Photo + Realtime Drape Overlay */}
                  <div className="cmp-photo-box">
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--dark)", marginBottom: "10px", textAlign: "center" }}>
                      {T[lang].comparisonUnderFace}
                    </div>

                    <div className="cmp-photo-frame">
                      {previewPhotoSrc ? (
                        <img
                          src={previewPhotoSrc}
                          alt="Selfie Drape Analysis"
                          className="cmp-photo-img"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(196,149,106,0.1)",
                          color: "var(--sub)",
                          fontSize: "12px",
                          padding: "16px",
                          textAlign: "center"
                        }}>
                          <span style={{ fontSize: "36px", marginBottom: "8px" }}>👤</span>
                          <span>{lang === "ko" ? "정면 사진 프리뷰" : "Face Preview"}</span>
                        </div>
                      )}

                      {/* Realtime Digital Drape Collar on lower portrait */}
                      <div
                        className="cmp-drape-collar"
                        style={{
                          backgroundColor: compareSwatch,
                          backgroundImage: isHighContrast ? activePatternData.backgroundPattern : undefined,
                          backgroundSize: isHighContrast && activeSwatchIndex === 4 ? "8px 8px" : undefined
                        }}
                      >
                        <span className="cmp-drape-label" style={{
                          border: isHighContrast ? "1.5px solid #fff" : undefined,
                          color: "#fff"
                        }}>
                          {isHighContrast ? `${activePatternData.symbol} ` : `${activeCompareData.icon} `}
                          {swatchName} ({compareSwatch})
                          {isHighContrast && ` · ${activePatternData.toneLabel}`}
                        </span>
                      </div>
                    </div>

                    <div style={{
                      marginTop: "12px",
                      fontSize: "11px",
                      color: "var(--sub)",
                      textAlign: "center",
                      lineHeight: "1.5"
                    }}>
                      <div style={{ fontWeight: 700, color: activeCompareData.primary, display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                        {isHighContrast && <span>{activePatternData.symbol}</span>}
                        <span>{compareSeasonTitle} 톤 대조 중</span>
                      </div>
                      <span style={{ opacity: 0.85 }}>{T[lang].comparisonSwatchTip}</span>
                    </div>
                  </div>

                  {/* Right Column: Active Season Swatches + Tone Characteristics */}
                  <div className="cmp-palette-box">
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
                        <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--dark)", display: "flex", alignItems: "center", gap: "6px" }}>
                          <span>{activeCompareData.icon}</span>
                          <span>{compareSeasonTitle}</span>
                          <span style={{ fontSize: "11px", color: "var(--sub)", fontWeight: 500 }}>
                            ("{lang === "ko" ? activeCompareData.keyword : activeCompareData.keywordEn}")
                          </span>
                        </div>

                        {result.season === compareSeason ? (
                          <span style={{
                            background: isHighContrast ? "#000" : "rgba(5, 150, 105, 0.12)",
                            color: isHighContrast ? "#fff" : "#059669",
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "3px 8px",
                            borderRadius: "100px",
                            border: isHighContrast ? "1.5px solid #059669" : undefined
                          }}>
                            ✓ {lang === "ko" ? "나의 진단 결과 (Best Match)" : "Your Diagnostic Match"}
                          </span>
                        ) : (
                          <span style={{
                            background: isHighContrast ? "#F5F5F4" : "rgba(196, 149, 106, 0.12)",
                            color: isHighContrast ? "#1E1410" : "var(--sub)",
                            fontSize: "11px",
                            fontWeight: 600,
                            padding: "3px 8px",
                            borderRadius: "100px",
                            border: isHighContrast ? "1px solid #78716C" : undefined
                          }}>
                            {lang === "ko" ? "비교 톤 (Contrast)" : "Comparison Tone"}
                          </span>
                        )}
                      </div>

                      {/* Swatch Grid with High-Contrast Shapes and Patterns */}
                      <div className="cmp-swatch-grid">
                        {activeCompareData.palette.map(({ hex, name, nameEn }: any, idx: number) => {
                          const isSwatchActive = compareSwatch.toLowerCase() === hex.toLowerCase();
                          const sLabel = lang === "ko" ? name : nameEn;
                          const patternData = getPatternStyle(idx, hex);

                          return (
                            <button
                              key={hex}
                              type="button"
                              className={`cmp-swatch-card ${isSwatchActive ? "active" : ""}`}
                              onClick={() => {
                                setCompareSwatch(hex);
                                if (navigator.clipboard?.writeText) {
                                  const toastMsg = T[lang].toastColorCopied.replace("{hex}", hex);
                                  navigator.clipboard.writeText(hex).then(() => onToast(toastMsg)).catch(() => {});
                                }
                              }}
                              title={`${sLabel} (${hex}) ${isHighContrast ? `[심볼: ${patternData.symbol}, ${patternData.toneLabel}]` : ""} - 드레이프 적용`}
                            >
                              <div
                                className="cmp-swatch-circle"
                                style={{
                                  backgroundColor: hex,
                                  backgroundImage: isHighContrast ? patternData.backgroundPattern : undefined,
                                  backgroundSize: isHighContrast && idx === 4 ? "8px 8px" : undefined
                                }}
                              >
                                {isHighContrast && (
                                  <span
                                    className="cmp-swatch-symbol"
                                    style={{ color: patternData.textColor }}
                                  >
                                    {patternData.symbol}
                                  </span>
                                )}
                              </div>
                              <span className="cmp-swatch-name">{sLabel}</span>
                              <span className="cmp-swatch-hex">{hex}</span>
                              {isHighContrast && (
                                <span className="cmp-hc-badge">
                                  {patternData.toneLabel}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Tone Description when comparing a different season (avoids repeating Hero & Color Guide for own season) */}
                    {compareSeason !== result.season && (
                      <div style={{
                        marginTop: "16px",
                        paddingTop: "14px",
                        borderTop: isHighContrast ? "1.5px solid #1E1410" : "1px dashed rgba(196,149,106,0.22)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px"
                      }}>
                        <p style={{ fontSize: "12px", color: "var(--text)", lineHeight: "1.6", margin: 0, fontWeight: isHighContrast ? 600 : 400 }}>
                          {lang === "ko" ? activeCompareData.description : activeCompareData.descriptionEn}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginTop: "4px" }}>
                          <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--sub)" }}>
                            {lang === "ko" ? "어울리는 대표 색상:" : "Signature Hues:"}
                          </span>
                          {(lang === "ko" ? activeCompareData.recommended : activeCompareData.recommendedEn).slice(0, 5).map((recName: string) => (
                            <span
                              key={recName}
                              style={{
                                fontSize: "10.5px",
                                padding: "2px 7px",
                                borderRadius: "100px",
                                background: isHighContrast ? "#F5F5F4" : "rgba(196,149,106,0.1)",
                                color: "var(--dark)",
                                border: isHighContrast ? "1.5px solid #1E1410" : "1px solid rgba(196,149,106,0.18)",
                                fontWeight: isHighContrast ? 700 : 500
                              }}
                            >
                              {recName}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* CHARACTERISTICS */}
          <div className="rcard">
            <div className="rlbl">{T[lang].characteristicsTitle}</div>
            <ul className="cl">
              {characteristicsArr.map((c: string, i: number)=>(
                <li key={i} className="ci"><span className="cd" style={{background:season.primary}}/>{c}</li>
              ))}
            </ul>
          </div>

          {/* MAKEUP */}
          <div className="rcard">
            <div className="rlbl">{T[lang].makeupTitle}</div>
            <div className="mkrows">
              {mKeyLabels.map((lbl: string, idx: number)=>(
                <div key={lbl} className="mkrow"><span className="mkkey">{lbl}</span><span className="mkval">{mValList[idx]}</span></div>
              ))}
              <div className="mkrow">
                <span className="mkkey">{lang === "ko" ? "컬러칩" : "Color Chips"}</span>
                <div className="mkdots">{season.makeup.dots.map((c: string)=><div key={c} className="mkdot" style={{background:c}} title={c}/>)}</div>
              </div>
            </div>
          </div>

          {/* SKINCARE INGREDIENTS (Skin-Tone Matched) */}
          {season.skincare && (
            <div className="rcard" id="skincare-recommendation-section">
              <div className="rlbl">{T[lang].skincareTitle}</div>
              <p style={{ fontSize: "12px", color: "var(--sub)", margin: "0 0 10px 0", lineHeight: "1.5" }}>
                {T[lang].skincareSubtitle}
              </p>

              {/* Tone Focus Banner */}
              <div style={{
                background: "rgba(196,149,106,0.08)",
                border: "1px solid rgba(196,149,106,0.24)",
                borderRadius: "10px",
                padding: "12px 14px",
                marginBottom: "14px"
              }}>
                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--dark)", marginBottom: "4px" }}>
                  ✦ {lang === "ko" ? season.skincare.toneFocus : season.skincare.toneFocusEn}
                </div>
                <p style={{ fontSize: "12px", color: "var(--text)", lineHeight: "1.6", margin: 0 }}>
                  {lang === "ko" ? season.skincare.skinProfile : season.skincare.skinProfileEn}
                </p>
              </div>

              {/* Ingredients Grid */}
              <div className="sk-grid">
                {season.skincare.ingredients.map((ing: any, i: number) => {
                  const ingName = lang === "ko" ? ing.name : ing.nameEn;
                  const ingTag = lang === "ko" ? ing.tag : ing.tagEn;
                  const ingDesc = lang === "ko" ? ing.desc : ing.descEn;
                  return (
                    <div key={i} className="sk-card">
                      <div className="sk-head">
                        <span className="sk-name">
                          <span>{ing.icon}</span>
                          <span>{ingName}</span>
                        </span>
                        <span className="sk-tag">{ingTag}</span>
                      </div>
                      <p className="sk-desc">{ingDesc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Synergy Routine Suggestion */}
              <div className="sk-routine-box">
                <div style={{ fontWeight: 700, color: season.primary, marginBottom: "4px" }}>
                  {T[lang].skincareRoutineTitle}
                </div>
                <p style={{ margin: 0 }}>
                  {lang === "ko" ? season.skincare.routineTip : season.skincare.routineTipEn}
                </p>
              </div>
            </div>
          )}

          {/* FASHION */}
          <div className="rcard">
            <div className="rlbl">{T[lang].fashionTitle}</div>
            <p style={{fontSize:13,fontWeight:500,color:season.primary,marginBottom:13}}>{fashionStyle}</p>
            <div className="fgrid">
              <div>
                <div className="fctit">{lang === "ko" ? "✅ 추천 아이템" : "✅ Recommended Items"}</div>
                <div className="ftags">{fashionItems.map((i: string)=><span key={i} className="ftag fg">{i}</span>)}</div>
              </div>
              <div>
                <div className="fctit">{lang === "ko" ? "🧵 어울리는 소재" : "🧵 Matching Fabrics"}</div>
                <div className="ftags">{fashionFabrics.map((f: string)=><span key={f} className="ftag fg">{f}</span>)}</div>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <div className="fctit">{lang === "ko" ? "❌ 피하면 좋은 코디" : "❌ Outfits to Avoid"}</div>
                <div className="ftags">{fashionAvoid.map((a: string)=><span key={a} className="ftag fb">{a}</span>)}</div>
              </div>
            </div>
          </div>

          {/* CONTRAST CALENDAR */}
          <div className="rcard contrast-calendar-card" style={{
            position: "relative",
            overflow: "hidden"
          }}>
            <div className="rlbl" style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              marginBottom: "16px"
            }}>
              <span>{lang === "ko" ? "🌓 대비 기반 데일리 룩 캘린더" : "🌓 Contrast-Based Daily Look Calendar"}</span>
              <span style={{
                fontSize: "11px",
                background: "rgba(196,149,106,0.12)",
                color: "#C4956A",
                padding: "3px 9px",
                borderRadius: "100px",
                fontWeight: 500,
                letterSpacing: "0.02em"
              }}>{lang === "ko" ? "이목구비 조화 분석" : "Facial Harmony Analysis"}</span>
            </div>

            {/* 오늘의 추천 지수 */}
            <div style={{
              background: "rgba(255, 255, 255, 0.45)",
              border: "1px solid rgba(196,149,106,0.12)",
              borderRadius: "16px",
              padding: "20px",
              marginBottom: "20px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px"
              }}>
                <div>
                  <div style={{ fontSize: "12px", color: "var(--sub)", fontWeight: 500, marginBottom: "2px" }}>
                    {lang === "ko" ? "오늘의 대비 코디 추천 지수" : "Today's Contrast Style Index"}
                  </div>
                  <div style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "var(--dark)",
                    fontFamily: "var(--fs)"
                  }}>
                    {result.season === "winter" ? "92%" : result.season === "spring" ? "76%" : result.season === "summer" ? "34%" : "22%"}
                    <span style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color: season.primary,
                      marginLeft: "8px"
                    }}>
                      {result.season === "winter" || result.season === "spring" 
                        ? (lang === "ko" ? "고대비 추천 (High Contrast)" : "High Contrast Rec")
                        : (lang === "ko" ? "저대비 추천 (Tone-on-Tone)" : "Tone-on-Tone Rec")
                      }
                    </span>
                  </div>
                </div>
                <div style={{
                  fontSize: "36px",
                  lineHeight: 1
                }}>
                  {result.season === "winter" ? "🔆" : result.season === "spring" ? "🌤️" : result.season === "summer" ? "🌫️" : "🍁"}
                </div>
              </div>

              {/* Contrast Bar */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "var(--sub)",
                  marginBottom: "6px",
                  fontWeight: 500
                }}>
                  <span>{lang === "ko" ? "소프트 톤온톤 (저대비)" : "Soft Tone-on-Tone"}</span>
                  <span>{lang === "ko" ? "볼드 대비매치 (고대비)" : "Bold Contrast"}</span>
                </div>
                <div style={{
                  height: "8px",
                  background: "rgba(196,149,106,0.1)",
                  borderRadius: "100px",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: result.season === "winter" ? "92%" : result.season === "spring" ? "76%" : result.season === "summer" ? "34%" : "22%",
                    background: `linear-gradient(90deg, #E8AA80, ${season.primary})`,
                    borderRadius: "100px",
                    transition: "width 0.8s ease-in-out"
                  }} />
                </div>
              </div>

              {/* Description */}
              <p style={{
                fontSize: "13px",
                lineHeight: "1.6",
                color: "var(--text)",
                margin: 0
              }}>
                {result.season === "winter" ? (
                  lang === "ko" 
                    ? "오늘은 이너와 아우터의 명도 대비(밝기 차이)를 뚜렷하게 주는 고대비 코디를 추천합니다! 선명한 리얼 화이트 이너와 제트 블랙 아우터 매치가 당신의 뚜렷한 이목구비를 입체적이고 세련되게 살려줍니다."
                    : "We recommend a bold high-contrast look today! Styling a crisp real white inner with a jet black outer enhances your sharp facial features for a very chic and structural silhouette."
                ) : result.season === "spring" ? (
                  lang === "ko"
                    ? "오늘은 맑고 가벼운 밀키 베이지 베이스에 브라이트 아프리콧 가디건을 매치해 싱그러운 중고대비 감각을 표현해 보세요. 얼굴 주변에 밝고 선명한 웜톤 대비를 둘렀을 때 생기가 극대화됩니다."
                    : "Try a fresh mid-high contrast match today! Styling a bright apricot cardigan over a milky beige inner brings out the luminous, warm energy of your facial tone."
                ) : result.season === "summer" ? (
                  lang === "ko"
                    ? "오늘은 전체적인 색감의 밝기 차이를 줄이고 부드러운 톤온톤으로 자연스럽게 어우러지는 저대비 코디를 추천합니다. 라벤더 니트에 애쉬 그레이 슬랙스 매치가 당신의 부드러운 무드를 완벽하게 완성해 줍니다."
                    : "We recommend soft tone-on-tone dressing today. Minimizing value contrast between items, like pairing a lavender sweater with ash grey pants, elevates your elegant, delicate features."
                ) : (
                  lang === "ko"
                    ? "오늘은 전체 룩의 명도 대비를 낮추고 따뜻한 낙엽과도 같은 아날로그 딥 톤온톤으로 깊이감을 완성해 보세요. 머스터드 가디건과 브릭 코듀로이 팬츠처럼 결이 같은 어스 톤(Earth Tone) 매치일 때 독보적인 고급스러움이 극대화됩니다."
                    : "Embrace a rich, low-contrast earthy look today. Pairing deep analogous colors (e.g., a warm mustard knit with a terracotta pant) complements your natural elegance without overwhelming it."
                )}
              </p>
            </div>

            {/* 주간 캘린더 가이드 */}
            <div>
              <div style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "#3D2B1A",
                marginBottom: "12px",
                fontFamily: "var(--fs)"
              }}>
                📅 {lang === "ko" ? "주간 대비 추천 코디 스케줄" : "Weekly Contrast Styling Guide"}
              </div>

              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px"
              }}>
                {(() => {
                  const daysOfWeekKo = ["일", "월", "화", "수", "목", "금", "토"];
                  const daysOfWeekEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                  const todayDate = new Date();
                  
                  const outfits = {
                    winter: [
                      { ko: "리얼 화이트 셔츠 + 블랙 블레이저", en: "Real White Shirt + Black Blazer", index: "95%", icon: "🔆" },
                      { ko: "실버 그레이 링클 셔츠 + 차콜 오버코트", en: "Silver Grey Shirt + Charcoal Coat", index: "75%", icon: "🌤️" },
                      { ko: "제트 블랙 가죽 무스탕 + 맑은 레드 립 포인트", en: "Jet Black Leather Jacket + Red Lip Point", index: "90%", icon: "🔆" },
                      { ko: "푸른빛 아이스 가디건 + 하이 콘트라스트 와이드 데님", en: "Icy Blue Cardigan + High-Contrast Denim", index: "85%", icon: "🔆" },
                      { ko: "올 블랙 수트 + 네온 핑크 이너 포인트", en: "All Black Suit + Neon Pink Point Inner", index: "98%", icon: "⚡" },
                      { ko: "다크 네이비 더블 코트 + 은빛 메탈릭 백 매칭", en: "Dark Navy Double Coat + Metallic Silver Bag", index: "80%", icon: "🌤️" },
                      { ko: "스노우 화이트 니트웨어 + 딥 플럼 팬츠", en: "Snow White Knitwear + Deep Plum Pants", index: "92%", icon: "🔆" }
                    ],
                    spring: [
                      { ko: "버터 옐로우 니트 + 라이트 크림 데님", en: "Butter Yellow Knit + Light Cream Denim", index: "70%", icon: "🌤️" },
                      { ko: "생기 가득 코랄 가디건 + 베이지 카고 스커트", en: "Vibrant Coral Cardigan + Beige Cargo Skirt", index: "78%", icon: "🌤️" },
                      { ko: "밀크 피치 탑 + 버블검 핑크 머플러 레이어링", en: "Milky Peach Top + Pink Muffler Layering", index: "82%", icon: "🔆" },
                      { ko: "아이보리 오버핏 트러커 + 브라이트 진저 탑", en: "Ivory Trucker Jacket + Bright Ginger Top", index: "68%", icon: "🌤️" },
                      { ko: "따뜻한 살구색 셔츠 + 크림 베스트 테일러드 코디", en: "Warm Apricot Shirt + Cream Vest Tailored Look", index: "74%", icon: "🌤️" },
                      { ko: "골드 버클 브라운 자켓 + 피치 샤틴 스커트", en: "Gold Buckle Brown Jacket + Peach Satin Skirt", index: "72%", icon: "🌤️" },
                      { ko: "밀키 카멜 하프 코트 + 바닐라 셔츠", en: "Milky Camel Half Coat + Vanilla Shirt", index: "76%", icon: "🌤️" }
                    ],
                    summer: [
                      { ko: "라벤더 가디건 + 애쉬 블루 톤온톤 데님", en: "Lavender Cardigan + Ash Blue Denim", index: "35%", icon: "🌫️" },
                      { ko: "은은한 파스텔 핑크 블라우스 + 라이트 그레이 카디건", en: "Muted Pastel Pink Blouse + Light Grey Cardigan", index: "30%", icon: "🌫️" },
                      { ko: "에쉬 포그 블루 티셔츠 + 오프화이트 린넨 팬츠", en: "Ash Fog Blue T-shirt + Off-white Linen Pants", index: "32%", icon: "🌫️" },
                      { ko: "소프트 페퍼민트 세트 + 파우더 실버 슬랙스", en: "Soft Peppermint Set + Powder Silver Slacks", index: "38%", icon: "🌫️" },
                      { ko: "멜로우 오키드 가운 + 화이트 모달 민소매 이너", en: "Mellow Orchid Cardigan + White Modal Inner", index: "42%", icon: "🎨" },
                      { ko: "코코아 믹스 브라운 니트 + 소프트 바이올렛 스카프", en: "Cocoa Mix Brown Knit + Muted Violet Scarf", index: "45%", icon: "🎨" },
                      { ko: "밀키 라이트 네이비 자켓 + 아이스 그레이 슬랙스", en: "Milky Light Navy Jacket + Icy Grey Slacks", index: "40%", icon: "🌫️" }
                    ],
                    autumn: [
                      { ko: "따뜻한 머스터드 스웨터 + 초콜릿 골지 팬츠", en: "Warm Mustard Sweater + Chocolate Pants", index: "20%", icon: "🍁" },
                      { ko: "올리브 사파리 자켓 + 샌드 베이지 하프 팬츠", en: "Olive Safari Jacket + Sand Beige Shorts", index: "25%", icon: "🍁" },
                      { ko: "테라코타 가죽 블레이저 + 크림 모크넥 니트", en: "Terracotta Leather Blazer + Cream Mockneck", index: "28%", icon: "🍁" },
                      { ko: "카멜 샌드 울코트 + 로즈 브릭 브이넥 탑", en: "Camel Sand Wool Coat + Rose Brick V-neck Top", index: "18%", icon: "🍁" },
                      { ko: "딥 틸그린 후드탑 + 스머지 우드 브라운 카고", en: "Deep Teal Green Hoodie + Smudge Wood Cargo", index: "22%", icon: "🍁" },
                      { ko: "번트 시엔나 린넨 아우터 + 골드 브론즈 스커트", en: "Burnt Sienna Linen Outer + Gold Bronze Skirt", index: "15%", icon: "🍁" },
                      { ko: "앤티크 토프 오버 가디건 + 모카 브라운 셔츠", en: "Antique Taupe Over Cardigan + Mocha Brown Shirt", index: "24%", icon: "🍁" }
                    ]
                  };

                  const list = outfits[result.season as "spring" | "summer" | "autumn" | "winter"] || outfits.summer;
                  
                  return Array.from({ length: 7 }).map((_, i) => {
                    const futureDate = new Date(todayDate);
                    futureDate.setDate(todayDate.getDate() + i);
                    
                    const m = futureDate.getMonth() + 1;
                    const d = futureDate.getDate();
                    const dayName = lang === "ko" ? daysOfWeekKo[futureDate.getDay()] : daysOfWeekEn[futureDate.getDay()];
                    
                    const isToday = i === 0;
                    const outfit = list[(futureDate.getDate() + futureDate.getMonth() * 3) % list.length];
                    const outfitText = lang === "ko" ? outfit.ko : outfit.en;

                    return (
                      <div key={i} style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "10px 14px",
                        background: isToday ? "rgba(196,149,106,0.08)" : "rgba(255,255,255,0.25)",
                        border: isToday ? "1px solid rgba(196,149,106,0.3)" : "1px solid rgba(196,149,106,0.08)",
                        borderRadius: "12px",
                        gap: "12px"
                      }}>
                        <div style={{
                          width: "56px",
                          textAlign: "center",
                          borderRight: "1px solid rgba(196,149,106,0.12)",
                          paddingRight: "10px",
                          flexShrink: 0
                        }}>
                          <div style={{
                            fontSize: "10px",
                            color: "var(--sub)",
                            fontWeight: 600,
                            textTransform: "uppercase"
                          }}>
                            {dayName}
                          </div>
                          <div style={{
                            fontSize: "13px",
                            fontWeight: 700,
                            color: isToday ? "var(--dark)" : "var(--sub)"
                          }}>
                            {m}/{d}
                          </div>
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: "12.5px",
                            color: "var(--text)",
                            fontWeight: isToday ? 600 : 500,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}>
                            {outfitText}
                          </div>
                        </div>

                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          flexShrink: 0
                        }}>
                          <span style={{ fontSize: "14px" }}>{outfit.icon}</span>
                          <span style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            color: isToday ? "var(--dark)" : "var(--sub)",
                            width: "28px",
                            textAlign: "right"
                          }}>{outfit.index}</span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* COLOR GUIDE */}
          <div className="rcard">
            <div className="rlbl">{T[lang].colorGuideTitle}</div>
            <div className="rg2">
              <div>
                <div className="rtit"><span>✅</span> {lang === "ko" ? "잘 어울리는 색" : "Best Colors"}</div>
                <div className="rtags">{bestColors.map((r: string)=><span key={r} className="rtag rgg">{r}</span>)}</div>
              </div>
              <div>
                <div className="rtit"><span>❌</span> {lang === "ko" ? "피하면 좋은 색" : "Colors to Avoid"}</div>
                <div className="rtags">{avoidColors.map((r: string)=><span key={r} className="rtag rgb2">{r}</span>)}</div>
              </div>
            </div>
          </div>

          {/* TIP */}
          <div className="rcard">
            <div className="rlbl">{T[lang].stylingTipsTitle}</div>
            <div className="tbox" style={{ whiteSpace: "pre-line" }}>{rTip}</div>
          </div>

          {/* 300x250 Middle Page Banner (DAN-yIR46FWNSqGqGUfK) */}
          <KakaoMiddleBanner />

          {/* CELEB */}
          <div className="rcard">
            <div className="rlbl" style={{ marginBottom: "16px" }}>{T[lang].famousCelebsTitle}</div>
            
            <div className="carousel-wrapper" style={{ padding: 0 }}>
              {celebCards[0] && (
                <div className="focus-card">
                  <div className="focus-img-wrapper" style={{ cursor: "default" }}>
                    <img 
                      src={celebCards[0].imgPath} 
                      className="focus-img" 
                      alt={celebCards[0].tag} 
                      referrerPolicy="no-referrer" 
                    />
                  </div>
                  <span className="focus-tag">{celebCards[0].tag}</span>
                </div>
              )}
            </div>
            
            <div className="clist">{rCelebs.map((c: string)=><span key={c} className="cchip">✦ {c}</span>)}</div>
          </div>

          {/* NAME INPUT CARD FOR PERSONALIZATION */}
          <div className="rcard user-name-pass-card" style={{
            background: "rgba(255, 255, 255, 0.45)",
            backdropFilter: "blur(12px)",
            border: "1px dashed rgba(196, 149, 106, 0.35)",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            boxShadow: "0 4px 20px rgba(62,40,20,0.02)"
          }} data-html2canvas-ignore="true">
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14.5px",
              fontWeight: 600,
              color: "#3D2B1A",
              fontFamily: "var(--fs)"
            }}>
              🪪 {lang === "ko" ? "나만의 퍼스널 출입증(Style ID Pass) 발급받기" : "Issue My Custom Style ID Pass"}
            </div>
            
            <p style={{
              fontSize: "12.5px",
              lineHeight: "1.6",
              color: "rgba(122,96,82,0.85)",
              margin: 0
            }}>
              {lang === "ko" 
                ? "이름이나 닉네임을 입력하시면 '스타일 ID 출입증' 및 'SNS 결과 리포트' 카드에 당신의 이름이 실시간으로 새겨집니다. 미입력 시 'INSELF GUEST'로 자동 인쇄됩니다."
                : "Enter your name or nickname to personalize your digital ID Pass and shareable SNS report card. If empty, 'INSELF GUEST' is used."}
            </p>

            <div style={{
              display: "flex",
              gap: "10px",
              marginTop: "4px",
              width: "100%",
              maxWidth: "420px"
            }}>
              <input 
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                maxLength={22}
                placeholder={lang === "ko" ? "닉네임 또는 실명 입력 (예: 홍길동)" : "Enter name or nickname (e.g., Alex)"}
                style={{
                  flex: 1,
                  padding: "11px 18px",
                  borderRadius: "100px",
                  border: "1.5px solid rgba(196,149,106,0.25)",
                  background: "#FFFFFF",
                  fontSize: "13.5px",
                  outline: "none",
                  fontFamily: "var(--fs)",
                  color: "#3D2B1A",
                  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.02)",
                  transition: "all 0.2s ease"
                }}
              />
              {userName.trim() && (
                <button 
                  type="button"
                  onClick={() => setUserName("")}
                  style={{
                    background: "rgba(122,96,82,0.1)",
                    border: "none",
                    color: "rgba(122,96,82,0.7)",
                    borderRadius: "100px",
                    padding: "0 16px",
                    cursor: "pointer",
                    fontSize: "12.5px",
                    fontWeight: 500
                  }}
                >
                  {lang === "ko" ? "초기화" : "Reset"}
                </button>
              )}
            </div>
          </div>

          {/* FRIEND COLOR COMPATIBILITY (VIRAL COMPARISON) */}
          {(() => {
            const partnerSeason = SEASONS[friendSeason] || SEASONS.summer;
            const compat = COMPATIBILITY_MATRIX[result.season]?.[friendSeason] || COMPATIBILITY_MATRIX.spring.summer;
            const myName = lang === "ko" ? season.name : season.nameEn;
            const partnerName = lang === "ko" ? partnerSeason.name : partnerSeason.nameEn;
            const copyCompatInvite = () => {
              const subLabel = lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn;
              const inviteText = lang === "ko"
                ? `[InSelf Color 컬러 궁합 초대] 나는 '${subLabel}' ${season.icon}! 너가 '${partnerName}' ${partnerSeason.icon}이라면 우리 시너지 지수는 ${compat.score}% (${compat.koTitle}) ✨ 내 결과 보러가기: ${shareUrl}`
                : `[InSelf Color Compatibility Invite] I'm ${subLabel} ${season.icon}! If you're ${partnerName} ${partnerSeason.icon}, our match score is ${compat.score}% (${compat.enTitle}) ✨ View my result: ${shareUrl}`;
              if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(inviteText).then(() => onToast(T[lang].toastCopied));
              } else {
                onToast(T[lang].toastNoShare);
              }
            };

            return (
              <div className="rcard" data-html2canvas-ignore="true">
                <div className="rlbl">{lang === "ko" ? "친구 · 연인과 컬러 궁합 비교하기" : "Friend & Partner Color Compatibility"}</div>
                <p style={{ fontSize: "12.5px", color: "var(--sub)", margin: "0 0 12px 0", lineHeight: "1.55" }}>
                  {lang === "ko"
                    ? "상대방의 계절 톤을 선택해 트윈룩 배색 시너지와 궁합 점수를 확인하고 내 결과 링크와 함께 공유해보세요."
                    : "Pick a friend's seasonal tone to preview your palette chemistry, twin outfit look, and compatibility score."}
                </p>

                <div className="compat-tabs" role="tablist" aria-label={lang === "ko" ? "친구 퍼스널 컬러 선택" : "Select friend season"}>
                  {(["spring", "summer", "autumn", "winter"] as const).map((sk) => {
                    const sObj = SEASONS[sk];
                    const sShort = lang === "ko" ? sObj.name.replace(" 타입", "") : sObj.nameEn.replace(" Type", "");
                    return (
                      <button
                        key={sk}
                        type="button"
                        role="tab"
                        aria-selected={friendSeason === sk}
                        className={`compat-tab${friendSeason === sk ? " active" : ""}`}
                        onClick={() => setFriendSeason(sk)}
                      >
                        {sObj.icon} {sShort}
                      </button>
                    );
                  })}
                </div>

                <div className="compat-box">
                  <div className="compat-score-row">
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--rg)", fontWeight: 700, letterSpacing: "0.04em" }}>
                        {lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn} × {partnerName}
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--dark)", marginTop: "2px" }}>
                        {lang === "ko" ? compat.koTitle : compat.enTitle}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center" }} aria-hidden="true">
                        <span style={{ width: "26px", height: "26px", borderRadius: "50%", background: season.palette[0]?.hex || "#FF9E7C", border: "2px solid #FFFFFF" }} />
                        <span style={{ width: "26px", height: "26px", borderRadius: "50%", background: partnerSeason.palette[0]?.hex || "#A8C0D6", border: "2px solid #FFFFFF", marginLeft: "-8px" }} />
                      </div>
                      <span className="compat-score-num">{compat.score}%</span>
                    </div>
                  </div>

                  <p style={{ fontSize: "12.5px", color: "var(--text)", lineHeight: "1.6", margin: "0 0 10px 0" }}>
                    {lang === "ko" ? compat.koDesc : compat.enDesc}
                  </p>

                  <div style={{
                    background: "#FFFFFF",
                    border: "1px solid rgba(196,149,106,0.2)",
                    borderRadius: "10px",
                    padding: "9px 12px",
                    fontSize: "12px",
                    color: "var(--dark)",
                    marginBottom: "12px",
                    lineHeight: "1.5"
                  }}>
                    <span style={{ fontWeight: 700, color: "var(--rg)" }}>
                      {lang === "ko" ? "추천 시밀러룩 · 배색 팁: " : "Recommended Twin Look: "}
                    </span>
                    {lang === "ko" ? compat.koLook : compat.enLook}
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={copyCompatInvite}
                      style={{
                        flex: 1,
                        minWidth: "170px",
                        minHeight: "42px",
                        padding: "9px 14px",
                        borderRadius: "100px",
                        border: "1px solid rgba(196,149,106,0.34)",
                        background: "#FFFFFF",
                        color: "var(--dark)",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap"
                      }}
                    >
                      🔗 {lang === "ko" ? "친구에게 궁합 초대 링크 복사" : "Copy Compatibility Invite"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openInstaModal("story")}
                      style={{
                        flex: 1,
                        minWidth: "170px",
                        minHeight: "42px",
                        padding: "9px 14px",
                        borderRadius: "100px",
                        border: "none",
                        background: "var(--dark)",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap"
                      }}
                    >
                      📱 {lang === "ko" ? "9:16 인스타 스토리 카드 저장" : "Save 9:16 Instagram Story"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ACTIONS */}
          <div className="ract" data-html2canvas-ignore="true">
            <button className="btr" onClick={onRetry}>{T[lang].retryBtn}</button>
            <button 
              className="bdl-screenshot" 
              onClick={handleDownloadScreenshot}
              disabled={isCapturing}
              title={lang === "ko" ? "화면에 표시된 진단 리포트를 그대로 고화질 캡처하여 저장합니다" : "Capture and save the diagnosis report screenshot as displayed"}
            >
              {isCapturing ? (lang === "ko" ? "⏳ 캡처 중..." : "⏳ Capturing...") : T[lang].saveScreenshotBtn}
            </button>
            <button className="bdl-detailed" onClick={handleDlDetailed}>{T[lang].saveAllBtn}</button>
            <button className="bdl-sns" onClick={handleDlSns}>{T[lang].saveSnsBtn}</button>
            <button className="bdl-repr" onClick={handleDlRepr}>{T[lang].saveReprBtn}</button>
          </div>

          {/* SHARE SYSTEM */}
          <div style={{
            marginTop: "18px",
            padding: "16px 20px",
            background: "rgba(196,149,106,0.06)",
            border: "1px solid rgba(196,149,106,0.18)",
            borderRadius: "16px",
            textAlign: "center",
            maxWidth: "640px",
            marginLeft: "auto",
            marginRight: "auto"
          }} data-html2canvas-ignore="true">
            <p style={{
              fontSize: "13.5px",
              fontWeight: 700,
              color: "#5A483E",
              marginBottom: "12px",
              marginTop: 0,
              letterSpacing: "-0.01em"
            }}>
              {lang === "ko" ? "🔗 이 결과 친구에게 자랑하기 (스토리 & 공유)" : "🔗 Share Your Results with Friends"}
            </p>
            <div style={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              flexWrap: "wrap"
            }}>
              {/* Instagram Story & Feed Generator Buttons */}
              <button 
                onClick={() => openInstaModal("story")}
                style={{
                  background: "linear-gradient(135deg, #833AB4, #FD1D1D, #FCB045)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "100px",
                  padding: "9px 18px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 8px rgba(225,48,108,0.24)",
                  transition: "all 0.2s"
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                {lang === "ko" ? "인스타 스토리 저장 (9:16)" : "IG Story Card (9:16)"}
              </button>
              <button 
                onClick={() => openInstaModal("feed")}
                style={{
                  background: "#FFFFFF",
                  color: "#5A483E",
                  border: "1px solid rgba(196,149,106,0.34)",
                  borderRadius: "100px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.2s"
                }}
              >
                ⬜ {lang === "ko" ? "인스타 피드 카드 (1:1)" : "IG Feed Card (1:1)"}
              </button>
              {/* Kakao copy helper */}
              <button 
                onClick={() => {
                  const seasonName = lang === "ko" ? season.name : season.nameEn;
                  const subLabel = lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn;
                  const txt = lang === "ko"
                    ? `[InSelf Color] 나의 퍼스널 컬러 결과는 '${seasonName} · ${subLabel}' ${season.icon}입니다! 내 결과 리포트 보기 👇\n${shareUrl}`
                    : `[InSelf Color] My personal color is '${seasonName} (${subLabel})' ${season.icon}! View my report 👇\n${shareUrl}`;
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(txt).then(() => onToast(T[lang].toastCopied));
                  } else {
                    onToast(T[lang].toastNoShare);
                  }
                }}
                style={{
                  background: "#FEE500",
                  color: "#191919",
                  border: "none",
                  borderRadius: "100px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 8px rgba(254,229,0,0.22)",
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontSize: "14px" }}>💬</span> {lang === "ko" ? "카카오톡 결과 공유" : "KakaoTalk Result Share"}
              </button>

              {/* Twitter/X */}
              <button 
                onClick={() => {
                  const seasonName = lang === "ko" ? season.name : season.nameEn;
                  const subLabel = lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn;
                  const txt = lang === "ko"
                    ? `나의 퍼스널 컬러 결과는 '${seasonName} (${subLabel})' ${season.icon}입니다! #inselfcolor #퍼스널컬러`
                    : `My personal color is '${seasonName} (${subLabel})' ${season.icon}! #inselfcolor #personalcolor`;
                  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(txt)}&url=${encodeURIComponent(shareUrl)}`;
                  window.open(url, "_blank");
                }}
                style={{
                  background: "#111111",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "100px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontSize: "12px" }}>𝕏</span> {lang === "ko" ? "트위터 공유" : "Tweet"}
              </button>

              {/* Copy unique shareable result URL */}
              <button 
                onClick={() => {
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(shareUrl).then(() => onToast(T[lang].toastCopied));
                  } else {
                    handleShare();
                  }
                }}
                style={{
                  background: "linear-gradient(135deg, #7A6052, #5A483E)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "100px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 2px 8px rgba(122,96,82,0.22)",
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontSize: "14px" }}>🔗</span> {lang === "ko" ? "내 고유 결과 URL 복사" : "Copy Unique Result URL"}
              </button>
            </div>
          </div>

          {/* NAVER BLOG / CAFE OPTIMIZING KIT */}
          <div style={{
            marginTop: "18px",
            padding: "18px 22px",
            background: "#FFFFFF",
            border: "1.5px dashed rgba(3,199,90,0.4)",
            borderRadius: "16px",
            textAlign: "left",
            maxWidth: "640px",
            marginLeft: "auto",
            marginRight: "auto",
            fontFamily: "var(--fs)",
            boxShadow: "0 4px 12px rgba(3,199,90,0.03)"
          }} data-html2canvas-ignore="true">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span style={{
                background: "#03C75A",
                color: "#FFFFFF",
                fontSize: "10px",
                fontWeight: 800,
                padding: "2px 6px",
                borderRadius: "4px",
                textTransform: "uppercase"
              }}>NAVER BLOG/CAFE</span>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#1E1E1E" }}>
                {lang === "ko" ? "블로그/지식인 스크랩 & 포스팅 키트 💚" : "Naver Blog & Café Quick Post Kit 💚"}
              </span>
            </div>
            
            <p style={{ fontSize: "12px", color: "#555555", lineHeight: "1.55", margin: "0 0 16px 0" }}>
              {lang === "ko" 
                ? "인셀프컬러는 네이버 블로그, 카페(파우더룸 등), 지식인 스크랩을 100% 환영합니다! 분석 결과나 다운로드받은 메이크업 추천 이미지 카드를 활용해 자유롭게 꿀팁을 공유해보세요." 
                : "We 100% welcome and encourage you to scrap, write reviews, and share your personal color result cards on Naver Blog, Cafés, or any beauty forums!"}
            </p>

            {/* Copyable Blog Post Template generator */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#3D2B1A" }}>
                  {lang === "ko" ? "📝 1초 완성 포스팅 템플릿 복사" : "📝 1-Sec Post Outline Generator"}
                </span>
                <button
                  onClick={() => {
                    const seasonName = lang === "ko" ? season.name : season.nameEn;
                    const naverPostTemplate = lang === "ko"
                      ? `[네이버 블로그/지식인 스크랩 환영] 출처: 인셀프컬러\n\n` +
                        `제목: AI 명도분석으로 찾은 내 진짜 톤! 인셀프컬러 자가진단 후기 (${seasonName})\n\n` +
                        `안녕하세요! 제 진짜 매력을 밝혀줄 AI 퍼스널컬러 진단 '인셀프컬러(InSelf Color)' 분석 후기입니다. 💚\n\n` +
                        `이번에 직접 사진을 촬영하여 PCCS 수치 추출 분석을 해보니 저의 퍼스널 컬러 유형은 바로 바로...\n` +
                        `👉 [ ${seasonName} ] ${season.icon} 가 나왔습니다!\n\n` +
                        `요새 네이버 뷰(VIEW)나 블로그에서 퍼스널 뷰티 아이템 추천 정보를 많이 찾으실텐데요. ` +
                        `인셀프컬러에서는 상세한 12타입별 맞춤형 컬러 매칭과 아이 메이크업, 립 추천 정보까지 실시간으로 보여주네요!\n\n` +
                        `특히 분석 완료 후 저장하는 '결과 카드'에는 저의 톤에 맞는 대표 시그니처 톤 배색까지 예쁘게 입혀져서 저장됩니다.\n` +
                        `네이버 블로그나 카페에 글 쓰실 때 결과 카드 올리기에도 딱이더라구요!\n\n` +
                        `여러분도 10초 만에 로그인 없이 무료로 어울리는 인생템 수치를 확인해보세요!\n` +
                        `👉 즉시 자가진단하기: https://inselfcolor.pages.dev\n\n` +
                        `#인셀프컬러 #InSelfColor #퍼스널컬러 #퍼스널컬러진단 #웜톤쿨톤 #자가진단 #네이버블로그스크랩환영 #${seasonName.replace(/\s+/g, "")}`
                      : `[Naver Blog / Café Scrap Welcomed] Source: InSelf Color\n\n` +
                        `Title: Found My Real Spectrum on InSelf Color AI Tone Analyzer (${seasonName})\n\n` +
                        `I just discovered my true personal color using the rapid PCCS calibration on InSelf Color!\n` +
                        `👉 Result: [ ${seasonName} ] ${season.icon}\n\n` +
                        `The web app generated beautiful downloadable design ID passes and precise cosmetic suggestions.\n` +
                        `Scrapping to Naver blogs, cafés, or other social spots is 100% welcomed with open arms! 💚\n\n` +
                        `Find your exact tone spectrum, contrast profile, and seasonal palettes in just 10 seconds:\n` +
                        `👉 Test Free Now: https://inselfcolor.pages.dev\n\n` +
                        `#InSelfColor #PersonalColor #PersonalColorTest #ColorAnalysis #${seasonName.replace(/\s+/g, "")} #ScrapWelcome`;

                    if (navigator.clipboard?.writeText) {
                      navigator.clipboard.writeText(naverPostTemplate).then(() => onToast(T[lang].toastCopied));
                    } else {
                      onToast(T[lang].toastNoShare);
                    }
                  }}
                  style={{
                    background: "#03C75A",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "6px",
                    padding: "5px 12px",
                    fontSize: "11px",
                    fontWeight: "700",
                    cursor: "pointer",
                    boxShadow: "0 1px 3px rgba(3,199,90,0.2)",
                    transition: "all 0.1s"
                  }}
                >
                  {lang === "ko" ? "📋 전체 본문 복사" : "📋 Copy Full Outline"}
                </button>
              </div>
              <textarea
                readOnly
                value={
                  lang === "ko"
                    ? `[제목] AI 명도분석으로 찾은 내 진짜 톤! 인셀프컬러 자가진단 후기 (${season.name})\n\n` +
                      `안녕하세요! 제 진짜 매력을 밝혀줄 AI 퍼스널컬러 진단 '인셀프컬러(InSelf Color)' 분석 후기입니다. 💚\n\n` +
                      `이번에 정밀 PCCS 자가진단을 해보니 저의 퍼스널 컬러 유형은 바로 바로...\n` +
                      `👉 [ ${season.name} ] ${season.icon} 가 나왔습니다!\n\n` +
                      `요새 네이버 뷰(VIEW)나 블로그에서 메이크업 추천 정보를 다량 탐색하고 계실 텐데요. ` +
                      `인셀프컬러에서는 상세한 12타입별 맞춤형 컬러 매칭과 아이 메이크업, 립 추천 정보까지 실시간 제공해 줍니다.\n\n` +
                      `특히 다운로드받은 '결과 카드'나 명도 수치 그래프는 네이버 블로그에 정보성 후기글로 공유하기에 정말 깔끔하고 좋습니다. 네이버 블로그/카페 스크랩 및 포스팅 대환영!\n\n` +
                      `👉 무료 자가진단 링크: https://inselfcolor.pages.dev\n\n` +
                      `#인셀프컬러 #퍼스널컬러 #퍼스널컬러진단 #웜톤쿨톤 #자가진단 #네이버블로그스크랩환영`
                    : `[Title] Found My True Spectrum on InSelf Color AI Analyzer (${season.nameEn})\n\n` +
                      `Hi! I just analyzed my skin tone using InSelf Color and found out my type is [${season.nameEn}]! ${season.icon}\n\n` +
                      `It gives exact styling tips, signature paletts & cosmetic items perfectly tuned for me. Scrapping results to Naver blogs/cafes is 100% welcomed with open arms! 💚\n\n` +
                      `👉 Test Link: https://inselfcolor.pages.dev\n\n` +
                      `#InSelfColor #PersonalColor #PersonalColorTest #ScrapWelcome`
                }
                style={{
                  width: "100%",
                  height: "220px",
                  fontSize: "12.5px",
                  padding: "12px 14px",
                  borderRadius: "8px",
                  border: "1px solid rgba(0,0,0,0.08)",
                  background: "#F9F9F9",
                  color: "#333333",
                  resize: "none",
                  outline: "none",
                  fontFamily: "var(--fs)",
                  lineHeight: "1.55"
                }}
              />
            </div>
          </div>



          <div className="res-disclaimer" style={{
            marginTop: "24px",
            textAlign: "center",
            fontSize: "11px",
            lineHeight: "1.6",
            color: "rgba(122,96,82,0.55)",
            padding: "0 10px",
            maxWidth: "500px",
            marginLeft: "auto",
            marginRight: "auto",
            whiteSpace: "pre-line"
          }}>
            {T[lang].disclaimerBottom}
          </div>
 


          {/* Footer with crawler compliant legal page anchors */}
          <footer style={{
            marginTop: "36px",
            paddingTop: "20px",
            borderTop: "1px solid rgba(196,149,106,0.12)",
            width: "100%",
            maxWidth: "500px",
            marginLeft: "auto",
            marginRight: "auto",
            textAlign: "center",
            fontSize: "11.5px",
            color: "var(--sub)"
          }}>
             <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap", marginBottom: "10px" }}>
              <a 
                href="/personal-color-guide.html" 
                style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
              >
                {lang === "ko" ? "PCCS 색채학 가이드" : "PCCS Color Guide"}
              </a>
              <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
              <a 
                href="/privacy" 
                onClick={(e) => { e.preventDefault(); window.history.pushState(null, "", "/privacy"); window.dispatchEvent(new Event("popstate")); }} 
                style={{ color: "var(--rg)", fontWeight: "600", textDecoration: "none", borderBottom: "1px dashed var(--rg)" }}
              >
                {lang === "ko" ? "개인정보처리방침" : "Privacy Policy"}
              </a>
              <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
              <a 
                href="/terms" 
                onClick={(e) => { e.preventDefault(); window.history.pushState(null, "", "/terms"); window.dispatchEvent(new Event("popstate")); }} 
                style={{ color: "var(--sub)", fontWeight: "500", textDecoration: "none" }}
              >
                {lang === "ko" ? "서비스 이용약관" : "Terms of Service"}
              </a>
              <span style={{ color: "rgba(196,149,106,0.3)" }}>|</span>
              <a 
                href="#donate" 
                onClick={(e) => { e.preventDefault(); window.location.hash = "donate"; }} 
                style={{ color: "#D28E3A", fontWeight: "700", textDecoration: "none", borderBottom: "1px dashed #D28E3A" }}
              >
                {lang === "ko" ? "☕ 개발자 후원" : "☕ Sponsor"}
              </a>
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "10px", fontSize: "11px", color: "rgba(122,96,82,0.65)" }}>
              <span style={{ fontWeight: "600" }}>{lang === "ko" ? "추천 사이트" : "Recommended Sites"}:</span>
              <a 
                href="https://www.zezelab.xyz" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
                title={lang === "ko" ? "개발 지원 도구" : "Developer Support Tools"}
              >
                {lang === "ko" ? "ZezeLab(개발 지원 도구)" : "ZezeLab (Dev Tools)"}
              </a>
              <span style={{ color: "rgba(196,149,106,0.2)" }}>•</span>
              <a 
                href="https://www.zezeworklab.xyz" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
                title={lang === "ko" ? "직장인 필수 통합 유틸리티 플랫폼" : "Essential Utilities for Office Workers"}
              >
                {lang === "ko" ? "ZezeWorkLab(직장인 통합 유틸리티)" : "ZezeWorkLab (Office Utilities)"}
              </a>
              <span style={{ color: "rgba(196,149,106,0.2)" }}>•</span>
              <a 
                href="https://everydaycalcs.pages.dev" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: "rgba(122,96,82,0.85)", textDecoration: "underline" }}
                title={lang === "ko" ? "글로벌 계산기 플랫폼" : "Global Calculator Platform"}
              >
                {lang === "ko" ? "EverydayCalcs(글로벌 계산기)" : "EverydayCalcs (Global Calculators)"}
              </a>
            </div>
            <p style={{ fontSize: "10.5px", color: "rgba(122,96,82,0.5)" }}>
              © {new Date().getFullYear()} InSelf Studio. All Rights Reserved.
            </p>
          </footer>

          <InstagramCardModal 
            isOpen={isInstaModalOpen}
            onClose={() => setIsInstaModalOpen(false)}
            season={season}
            scores={scores}
            lang={lang}
            userImgSrc={image}
            userName={userName}
            gender={gender}
            onToast={onToast}
            initialAspectRatio={instaDefaultRatio}
            subtypeInfo={subtypeInfo}
            shareUrl={shareUrl}
          />
        </div>
      </div>
    </div>
  );
}




// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
interface PersonalColorTestProps {
  onGoToGuide: () => void;
  lang: "ko" | "en";
  setLang: (lang: "ko" | "en") => void;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export default function PersonalColorTest({
  onGoToGuide,
  lang,
  setLang,
  currentPath,
  onNavigate
}: PersonalColorTestProps) {
  const [image, setImage] = useState<string | null>(() => {
    try {
      if (typeof window !== "undefined" && window.location.pathname === "/results") {
        return sessionStorage.getItem("inself_image");
      }
    } catch {
      return null;
    }
    return null;
  });

  const [gender, setGender] = useState<"female" | "male">(() => {
    try {
      return (sessionStorage.getItem("inself_gender") as "female" | "male") || "female";
    } catch {
      return "female";
    }
  });
  const [autoWb, setAutoWb] = useState<boolean>(true);

  const [result, setResult] = useState<DiagnosisResult | null>(() => {
    try {
      if (typeof window !== "undefined") {
        const fromUrl = parseResultFromUrl(window.location.search);
        if (fromUrl) return fromUrl;
        if (window.location.pathname.split("?")[0] === "/results") {
          const stored = sessionStorage.getItem("inself_result");
          return stored ? JSON.parse(stored) : null;
        }
      }
    } catch {
      return null;
    }
    return null;
  });

  const cleanCurrentPath = (currentPath || "/").split("?")[0] || "/";
  const page = cleanCurrentPath === "/upload" ? "upload"
             : cleanCurrentPath === "/analyzing" ? "analyzing"
             : cleanCurrentPath === "/results" ? "results"
             : "landing";

  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState("");
  const toastRef = useRef<any>(null);
  const [showSideAds, setShowSideAds] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 820px)").matches : false
  );

  const showToast = useCallback((msg: string)=>{
    setToast(msg); clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [page]);

  useEffect(() => {
    trackSessionVisit();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 820px)");
    const update = () => setShowSideAds(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Support direct shared query params on either /?s=... or /results?s=...
  useEffect(() => {
    if (typeof window === "undefined") return;
    const fromUrl = parseResultFromUrl(window.location.search);
    if (fromUrl) {
      setResult((prev) => {
        if (prev && !prev.sharedView && cleanCurrentPath === "/results") return prev;
        return fromUrl;
      });
      if (cleanCurrentPath === "/") {
        onNavigate(`/results${window.location.search}`);
      }
      return;
    }
    if (cleanCurrentPath === "/" || cleanCurrentPath === "/upload") {
      setImage(null);
      setResult(null);
      setProgress(0);
      try {
        sessionStorage.removeItem("inself_image");
        sessionStorage.removeItem("inself_result");
      } catch (e) {
        console.error(e);
      }
    }
  }, [cleanCurrentPath, onNavigate]);

  // Protect path: direct entry to /results without an analytical object redirects to /
  useEffect(() => {
    if (cleanCurrentPath === "/results" && !result) {
      onNavigate("/");
    }
  }, [cleanCurrentPath, result, onNavigate]);

  // Save state to sessionStorage when states change (Used strictly for reloading support on /results page)
  useEffect(() => {
    try {
      if (image !== null) {
        sessionStorage.setItem("inself_image", image);
      } else {
        sessionStorage.removeItem("inself_image");
      }
    } catch (e) {
      console.error(e);
    }
  }, [image]);

  useEffect(() => {
    try {
      sessionStorage.setItem("inself_gender", gender);
    } catch (e) {
      console.error(e);
    }
  }, [gender]);

  useEffect(() => {
    try {
      if (result !== null) {
        sessionStorage.setItem("inself_result", JSON.stringify(result));
      } else {
        sessionStorage.removeItem("inself_result");
      }
    } catch (e) {
      console.error(e);
    }
  }, [result]);

  const [isDonationOpen, setIsDonationOpen] = useState(false);

  // Modal support for donation link (#donate)
  useEffect(() => {
    const handleHash = () => {
      const h = window.location.hash;
      if (h === "#donate") {
        setIsDonationOpen(true);
      } else {
        setIsDonationOpen(false);
      }
    };
    window.addEventListener("popstate", handleHash);
    window.addEventListener("hashchange", handleHash);
    handleHash();
    return () => {
      window.removeEventListener("popstate", handleHash);
      window.removeEventListener("hashchange", handleHash);
    };
  }, []);

  const handleCloseDonation = () => {
    setIsDonationOpen(false);
    if (window.location.hash === "#donate") {
      window.history.pushState(null, "", window.location.pathname);
    }
  };

  const navigateTo = (newPage: string, querySearch = "") => {
    let targetPath = "/";
    if (newPage === "upload") targetPath = "/upload";
    else if (newPage === "analyzing") targetPath = "/analyzing";
    else if (newPage === "results") targetPath = `/results${querySearch}`;

    onNavigate(targetPath);
  };

  const handleAnalyze = useCallback(() => {
    if (!image) return;
    navigateTo("analyzing"); setProgress(0);
    let prog = 0;
    const iv = setInterval(() => {
      prog += Math.random() * 10 + 3;
      if (prog >= 87) { clearInterval(iv); prog = 87; }
      setProgress(prog);
    }, 265);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const res = analyzePersonalColor(img, autoWb);
      setTimeout(() => {
        clearInterval(iv); setProgress(100);
        setTimeout(() => {
          setResult(res);
          const shareQuery = new URL(buildShareResultUrl(res)).search;
          navigateTo("results", shareQuery);
          trackEvent("test_complete", { season: res.season as "spring" | "summer" | "autumn" | "winter", gender, lang });
        }, 530);
      }, 1700);
    };
    img.onerror = () => {
      clearInterval(iv);
      const fallbackRes: DiagnosisResult = {
        season: "spring",
        subtype: "spring-warm",
        scores: { spring: 40, summer: 27, autumn: 21, winter: 12 },
        wbApplied: autoWb,
        wbMode: "balanced",
        error: true,
      };
      setResult(fallbackRes);
      const shareQuery = new URL(buildShareResultUrl(fallbackRes)).search;
      navigateTo("results", shareQuery);
      trackEvent("test_complete", { season: "spring", gender, lang });
    };
    img.src = image;
  }, [image, gender, lang, autoWb]);

  const handleRetry = () => {
    try {
      sessionStorage.removeItem("inself_image");
      sessionStorage.removeItem("inself_result");
    } catch {}
    setImage(null);
    setResult(null);
    setProgress(0);
    navigateTo("landing");
  };

  return (
    <>
      {showSideAds && (
        <>
          {/* 160x600 Left Skyscraper Ad for Desktop (DAN-EvCbYNj9rO8ZN6jl) */}
          <div className="pct-ad-sidebar pct-ad-left">
            <KakaoAdBanner unit="DAN-EvCbYNj9rO8ZN6jl" width="160" height="600" />
          </div>

          {/* 160x600 Right Skyscraper Ad for Desktop (DAN-ZOigPvVGm9hQPf2a) */}
          <div className="pct-ad-sidebar pct-ad-right">
            <KakaoAdBanner unit="DAN-ZOigPvVGm9hQPf2a" width="160" height="600" />
          </div>
        </>
      )}

      {page === "landing" && <LandingScreen onStart={() => navigateTo("upload")} onGoToGuide={onGoToGuide} lang={lang} setLang={setLang} onLogoClick={handleRetry} onNavigate={onNavigate}/>}
      {page === "upload" && <UploadScreen onBack={() => navigateTo("landing")} onAnalyze={handleAnalyze} uploadedImage={image} onImageSet={setImage} lang={lang} setLang={setLang} gender={gender} setGender={setGender} autoWb={autoWb} setAutoWb={setAutoWb} onLogoClick={handleRetry}/>}
      {page === "analyzing" && <AnalyzingScreen progress={progress} lang={lang} setLang={setLang} onLogoClick={handleRetry}/>}
      {page === "results" && result && <ResultsScreen result={result} onRetry={handleRetry} onToast={showToast} lang={lang} setLang={setLang} gender={gender} setGender={setGender} uploadedImage={image} onLogoClick={handleRetry} onNavigate={onNavigate}/>}
      <Toast msg={toast}/>
      <DonationModal isOpen={isDonationOpen} onClose={handleCloseDonation} lang={lang} />
    </>
  );
}

// ═══════════════════════════════════════════════════════════
// INSTAGRAM SUMMARY CARD MODAL
// ═══════════════════════════════════════════════════════════
interface InstagramCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  season: any;
  scores: Record<string, number>;
  lang: "ko" | "en";
  userImgSrc: string | null;
  userName?: string;
  gender: "female" | "male";
  onToast: (msg: string) => void;
  initialAspectRatio?: "feed" | "story";
  subtypeInfo?: SubtypeMeta;
  shareUrl?: string;
}

function InstagramCardModal({
  isOpen,
  onClose,
  season,
  scores,
  lang,
  userImgSrc,
  userName,
  gender,
  onToast,
  initialAspectRatio = "feed",
  subtypeInfo,
  shareUrl = "https://inselfcolor.pages.dev",
}: InstagramCardModalProps) {
  const [aspectRatio, setAspectRatio] = useState<"feed" | "story">(initialAspectRatio);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setAspectRatio(initialAspectRatio);
    }
  }, [isOpen, initialAspectRatio]);

  if (!isOpen) return null;

  // Season specific aesthetic palette
  const themeBySeason: Record<string, {
    bgGradient: string;
    outerBorder: string;
    innerCardBg: string;
    accentColor: string;
    badgeBg: string;
    badgeText: string;
    ring: string;
    textColor: string;
    textMuted: string;
    toneTag: string;
    toneSub: string;
    patternGlow: string;
  }> = {
    spring: {
      bgGradient: "linear-gradient(155deg, #FFF9F3 0%, #FEF0E4 50%, #FEDFCF 100%)",
      outerBorder: "rgba(224, 138, 102, 0.35)",
      innerCardBg: "rgba(255, 255, 255, 0.75)",
      accentColor: "#C45A38",
      badgeBg: "#FFE5D6",
      badgeText: "#A83C1C",
      ring: "linear-gradient(135deg, #FF9E7C, #F7C59F)",
      textColor: "#3D2517",
      textMuted: "rgba(61, 37, 23, 0.65)",
      toneTag: lang === "ko" ? "봄 웜톤 (Spring Warm)" : "Spring Warm Tone",
      toneSub: lang === "ko" ? "화사하고 생기 넘치는 피치 코랄 톤" : "Light, clear & vibrant peach coral radiance",
      patternGlow: "radial-gradient(circle at 80% 20%, rgba(255, 180, 140, 0.22) 0%, transparent 60%)"
    },
    summer: {
      bgGradient: "linear-gradient(155deg, #F4F8FC 0%, #E8F0F8 50%, #DCE8F4 100%)",
      outerBorder: "rgba(110, 150, 185, 0.35)",
      innerCardBg: "rgba(255, 255, 255, 0.78)",
      accentColor: "#3B678D",
      badgeBg: "#E1EDF7",
      badgeText: "#254F73",
      ring: "linear-gradient(135deg, #A8C0D6, #C5D8E8)",
      textColor: "#1B2B38",
      textMuted: "rgba(27, 43, 56, 0.65)",
      toneTag: lang === "ko" ? "여름 쿨톤 (Summer Cool)" : "Summer Cool Tone",
      toneSub: lang === "ko" ? "청량하고 은은한 파스텔 수국 톤" : "Soft, airy & elegant hydrangea mist breeze",
      patternGlow: "radial-gradient(circle at 80% 20%, rgba(160, 200, 235, 0.25) 0%, transparent 60%)"
    },
    autumn: {
      bgGradient: "linear-gradient(155deg, #FAF4ED 0%, #EFE4D6 50%, #E5D4C1 100%)",
      outerBorder: "rgba(163, 115, 78, 0.35)",
      innerCardBg: "rgba(255, 255, 255, 0.75)",
      accentColor: "#8C4E28",
      badgeBg: "#EBDAC8",
      badgeText: "#753916",
      ring: "linear-gradient(135deg, #C19A6B, #9A6A47)",
      textColor: "#302014",
      textMuted: "rgba(48, 32, 20, 0.65)",
      toneTag: lang === "ko" ? "가을 웜톤 (Autumn Warm)" : "Autumn Warm Tone",
      toneSub: lang === "ko" ? "성숙하고 그윽한 카멜 테라코타 톤" : "Rich, earthy & deep amber terracotta depth",
      patternGlow: "radial-gradient(circle at 80% 20%, rgba(210, 160, 120, 0.22) 0%, transparent 60%)"
    },
    winter: {
      bgGradient: "linear-gradient(155deg, #13151A 0%, #1A1E26 50%, #252B36 100%)",
      outerBorder: "rgba(255, 255, 255, 0.18)",
      innerCardBg: "rgba(255, 255, 255, 0.08)",
      accentColor: "#8EA7C4",
      badgeBg: "rgba(255, 255, 255, 0.14)",
      badgeText: "#FFFFFF",
      ring: "linear-gradient(135deg, #8EA7C4, #E2E8F0)",
      textColor: "#F0F3F7",
      textMuted: "rgba(240, 243, 247, 0.68)",
      toneTag: lang === "ko" ? "겨울 쿨톤 (Winter Cool)" : "Winter Cool Tone",
      toneSub: lang === "ko" ? "도시적이고 선명한 모던 고대비 톤" : "Crisp, bold & modern monochrome clarity",
      patternGlow: "radial-gradient(circle at 80% 20%, rgba(140, 170, 210, 0.15) 0%, transparent 60%)"
    }
  };

  const theme = themeBySeason[season.id] || themeBySeason.spring;
  const displayName = userName && userName.trim() ? userName.trim().toUpperCase() : "INSELF GUEST";
  const topActiveIngredient =
    (lang === "ko"
      ? season.skincare?.ingredients?.[0]?.name
      : season.skincare?.ingredients?.[0]?.nameEn) || (lang === "ko" ? "브라이트닝 케어" : "Tone Serum");
  const jewelryLabel =
    season.id === "spring" || season.id === "autumn"
      ? lang === "ko"
        ? "옐로우 · 샴페인 골드"
        : "Yellow & Champagne Gold"
      : lang === "ko"
      ? "화이트 골드 · 실버"
      : "White Gold & Silver";
  const avoidLabel =
    (lang === "ko" ? season.avoid?.slice(0, 2) : season.fashion?.avoidEn?.slice(0, 2))?.join(", ") ||
    (lang === "ko" ? "고대비 원색" : "Harsh Neon");
  const bestLipLabel = lang === "ko" ? season.makeup?.lip : season.makeup?.lipEn;

  const getInstagramCaption = () => {
    const seasonName = lang === "ko" ? season.name : season.nameEn;
    const subLabel = subtypeInfo ? (lang === "ko" ? subtypeInfo.nameKo : subtypeInfo.nameEn) : "";
    const bestColors = season.palette.slice(0, 5).map((p: any) => lang === "ko" ? p.name : p.nameEn).join(", ");
    
    if (lang === "ko") {
      return `✨ 나의 2026 퍼스널 컬러 진단 결과는? [${seasonName}${subLabel ? ` · ${subLabel}` : ""}] ${season.icon}\n\n` +
        `인셀프컬러(InSelf Color) 디지털 PCCS + CIE Lab 안색 분석 완료!\n\n` +
        `🎨 베스트 팔레트: ${bestColors}\n` +
        `💄 베스트 립: ${bestLipLabel}\n` +
        `🌿 찰떡 스킨케어 성분: ${topActiveIngredient}\n` +
        `💎 어울리는 주얼리: ${jewelryLabel}\n\n` +
        `👉 내 결과 보기 & 10초 무료 진단: ${shareUrl}\n\n` +
        `#인셀프컬러 #퍼스널컬러 #퍼스널컬러진단 #${season.id === "spring" ? "봄웜톤" : season.id === "summer" ? "여름쿨톤" : season.id === "autumn" ? "가을웜톤" : "겨울쿨톤"} #PersonalColor #InSelfColor`;
    } else {
      return `✨ My 2026 Personal Color Result: [${seasonName}${subLabel ? ` · ${subLabel}` : ""}] ${season.icon}\n\n` +
        `Verified with InSelf Color PCCS & CIE Lab analysis!\n\n` +
        `🎨 Signature Palette: ${bestColors}\n` +
        `💄 Best Lip Match: ${bestLipLabel}\n` +
        `🌿 Skincare Synergy: ${topActiveIngredient}\n` +
        `💎 Jewelry: ${jewelryLabel}\n\n` +
        `👉 View my result & test yours free: ${shareUrl}\n\n` +
        `#InSelfColor #PersonalColor #ColorAnalysis #${season.id} #BeautyTips #OOTD`;
    }
  };

  const handleDownloadImage = async () => {
    const cardEl = document.getElementById("insta-card-render-target");
    if (!cardEl || isExporting) return;
    setIsExporting(true);
    onToast(T[lang].instaToastGenerating);

    try {
      const scale = aspectRatio === "feed" ? 2.25 : 2.7;
      const canvas = await html2canvas(cardEl, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
        logging: false,
        imageTimeout: 15000,
      });

      const timestamp = getFormattedTimestamp();
      const link = document.createElement("a");
      link.download = `inself-instagram-${season.id}-${aspectRatio}_${timestamp}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      trackEvent("insta_save", { season: season.id, gender });
      onToast(T[lang].instaToastSuccess);
    } catch (err) {
      console.error(err);
      onToast(T[lang].toastError);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareToInstagram = async () => {
    const cardEl = document.getElementById("insta-card-render-target");
    if (!cardEl || isExporting) return;
    setIsExporting(true);
    onToast(T[lang].instaToastGenerating);

    try {
      const scale = aspectRatio === "feed" ? 2.25 : 2.7;
      const canvas = await html2canvas(cardEl, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
        logging: false,
        imageTimeout: 15000,
      });

      const caption = getInstagramCaption();

      // Check mobile Web Share API Level 2 file sharing
      if (navigator.share && navigator.canShare) {
        const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
        if (blob) {
          const file = new File([blob], `inself-personal-color-${season.id}.png`, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `My Personal Color: ${lang === "ko" ? season.name : season.nameEn}`,
              text: caption,
              files: [file]
            });
            trackEvent("insta_save", { season: season.id, gender });
            setIsExporting(false);
            return;
          }
        }
      }

      // Fallback: download PNG image + copy caption to clipboard
      const timestamp = getFormattedTimestamp();
      const link = document.createElement("a");
      link.download = `inself-instagram-${season.id}-${aspectRatio}_${timestamp}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(caption);
      }
      trackEvent("insta_save", { season: season.id, gender });
      onToast(lang === "ko" ? "카드 이미지가 저장되고 캡션이 복사되었습니다! 📸" : "Image downloaded & caption copied! 📸");
    } catch (err) {
      console.error(err);
      onToast(T[lang].toastError);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyCaption = async () => {
    const caption = getInstagramCaption();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(caption);
        onToast(T[lang].instaToastCaptionCopied);
      } else {
        onToast(T[lang].toastNoShare);
      }
    } catch (e) {
      onToast(T[lang].toastError);
    }
  };

  // Card dimensions
  const isStory = aspectRatio === "story";
  const cardWidth = isStory ? "380px" : "440px";
  const cardHeight = isStory ? "676px" : "440px";

  return (
    <div 
      className="insta-modal-overlay" 
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(20, 14, 10, 0.75)",
        backdropFilter: "blur(8px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px"
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: "#FDF8F2",
          border: "1px solid rgba(196,149,106,0.3)",
          borderRadius: "24px",
          width: "100%",
          maxWidth: "540px",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
          overflow: "hidden"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid rgba(196,149,106,0.18)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#F9F3EB"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{
                background: "linear-gradient(135deg, #833AB4, #FD1D1D, #FCB045)",
                color: "#fff",
                borderRadius: "6px",
                padding: "3px 6px",
                fontSize: "10px",
                fontWeight: 800
              }}>INSTAGRAM</span>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#3D2B1A", fontFamily: "var(--fs)" }}>
                {T[lang].instaModalTitle}
              </h3>
            </div>
            <p style={{ margin: "3px 0 0 0", fontSize: "11.5px", color: "var(--sub)" }}>
              {T[lang].instaModalSub}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(196,149,106,0.12)",
              border: "none",
              color: "var(--rg)",
              fontSize: "13px",
              cursor: "pointer",
              borderRadius: "100px",
              padding: "5px 12px",
              fontWeight: 600
            }}
          >
            {lang === "ko" ? "닫기" : "Close"}
          </button>
        </div>

        {/* Aspect Ratio Filter Tabs */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "8px",
          padding: "12px 20px 6px 20px",
          background: "#FAF4EC"
        }}>
          <button
            onClick={() => setAspectRatio("feed")}
            style={{
              padding: "7px 18px",
              borderRadius: "100px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              border: aspectRatio === "feed" ? "1.5px solid #C4956A" : "1px solid rgba(196,149,106,0.22)",
              background: aspectRatio === "feed" ? "#C4956A" : "transparent",
              color: aspectRatio === "feed" ? "#FFFFFF" : "var(--dark)",
              transition: "all 0.2s"
            }}
          >
            ⬜ {T[lang].instaFormatSquare}
          </button>
          <button
            onClick={() => setAspectRatio("story")}
            style={{
              padding: "7px 18px",
              borderRadius: "100px",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              border: aspectRatio === "story" ? "1.5px solid #C4956A" : "1px solid rgba(196,149,106,0.22)",
              background: aspectRatio === "story" ? "#C4956A" : "transparent",
              color: aspectRatio === "story" ? "#FFFFFF" : "var(--dark)",
              transition: "all 0.2s"
            }}
          >
            📱 {T[lang].instaFormatStory}
          </button>
        </div>

        {/* Preview Scroll Area */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "18px 20px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#ECE3D6"
        }}>
          {/* THE PRE-FORMATTED AESTHETIC CARD TO RENDER */}
          <div
            id="insta-card-render-target"
            style={{
              width: cardWidth,
              height: cardHeight,
              background: theme.bgGradient,
              borderRadius: "22px",
              border: `1.5px solid ${theme.outerBorder}`,
              boxShadow: "0 18px 45px rgba(0,0,0,0.18)",
              position: "relative",
              overflow: "hidden",
              padding: isStory ? "28px 22px" : "22px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxSizing: "border-box",
              fontFamily: "var(--fs)"
            }}
          >
            {/* Subtle glow / background texture */}
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: theme.patternGlow,
              pointerEvents: "none"
            }} />

            {/* Top Tagline Bar */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: theme.textMuted,
              textTransform: "uppercase",
              position: "relative",
              zIndex: 1
            }}>
              <span>✦ INSELF COLOR ARCHIVE</span>
              <span>2026 SPECTRUM</span>
            </div>

            {/* Profile Hero Block */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              margin: isStory ? "14px 0" : "8px 0",
              position: "relative",
              zIndex: 1
            }}>
              {/* Photo / Icon Avatar Frame */}
              <div style={{
                width: isStory ? "82px" : "72px",
                height: isStory ? "82px" : "72px",
                borderRadius: "50%",
                padding: "3px",
                background: theme.ring,
                boxShadow: "0 6px 20px rgba(0,0,0,0.14)",
                marginBottom: "8px"
              }}>
                {userImgSrc ? (
                  <img
                    src={userImgSrc}
                    alt="User Profile"
                    crossOrigin="anonymous"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      objectFit: "cover",
                      display: "block"
                    }}
                  />
                ) : (
                  <div style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    background: theme.innerCardBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: isStory ? "34px" : "30px"
                  }}>
                    {season.icon}
                  </div>
                )}
              </div>

              {/* Passenger Name Kicker */}
              <div style={{
                fontSize: "10px",
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: theme.accentColor,
                textTransform: "uppercase",
                marginBottom: "3px"
              }}>
                PASSENGER · {displayName}
              </div>

              {/* Big Season Name */}
              <h2 style={{
                margin: 0,
                fontSize: isStory ? "25px" : "22px",
                fontWeight: 800,
                color: theme.textColor,
                lineHeight: "1.15",
                letterSpacing: "-0.02em"
              }}>
                {lang === "ko" ? season.name : season.nameEn} {season.icon}
              </h2>

              {subtypeInfo && (
                <div style={{
                  marginTop: "5px",
                  padding: "3px 10px",
                  borderRadius: "100px",
                  background: theme.badgeBg,
                  color: theme.badgeText,
                  fontSize: "10.5px",
                  fontWeight: 700
                }}>
                  {lang === "ko" ? `${subtypeInfo.nameKo} · ${subtypeInfo.tagKo}` : `${subtypeInfo.nameEn} · ${subtypeInfo.tagEn}`}
                </div>
              )}

              {/* Subtitle Tone Description */}
              <p style={{
                margin: "4px 0 0 0",
                fontSize: "11px",
                color: theme.textMuted,
                fontWeight: 600
              }}>
                {theme.toneSub}
              </p>
            </div>

            {/* Signature Palette Swatches */}
            <div style={{
              background: theme.innerCardBg,
              backdropFilter: "blur(8px)",
              border: `1px solid ${theme.outerBorder}`,
              borderRadius: "14px",
              padding: isStory ? "12px 14px" : "10px 12px",
              margin: isStory ? "8px 0" : "4px 0",
              position: "relative",
              zIndex: 1
            }}>
              <div style={{
                fontSize: "9px",
                fontWeight: 800,
                letterSpacing: "0.1em",
                color: theme.textMuted,
                textTransform: "uppercase",
                marginBottom: "8px",
                textAlign: "center"
              }}>
                SIGNATURE BEST PALETTE
              </div>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                {season.palette.slice(0, 5).map((color: any, idx: number) => (
                  <div key={idx} style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px"
                  }}>
                    <div style={{
                      width: isStory ? "36px" : "32px",
                      height: isStory ? "36px" : "32px",
                      borderRadius: "50%",
                      background: color.hex,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                      border: season.id === "winter" && (color.hex === "#FFFFFF" || color.hex === "#FAFAFA")
                        ? "1px solid rgba(255,255,255,0.4)"
                        : "2px solid #FFFFFF"
                    }} />
                    <span style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      color: theme.textColor,
                      letterSpacing: "-0.01em",
                      maxWidth: "48px",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {lang === "ko" ? color.name : color.nameEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Beauty & Styling Synergy Grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: isStory ? "8px" : "6px",
              position: "relative",
              zIndex: 1
            }}>
              <div style={{
                background: theme.innerCardBg,
                borderRadius: "10px",
                padding: "8px 10px",
                border: `1px solid ${theme.outerBorder}`
              }}>
                <span style={{ fontSize: "9px", fontWeight: 800, color: theme.accentColor, display: "block" }}>
                  💄 BEST LIP
                </span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: theme.textColor }}>
                  {bestLipLabel}
                </span>
              </div>

              <div style={{
                background: theme.innerCardBg,
                borderRadius: "10px",
                padding: "8px 10px",
                border: `1px solid ${theme.outerBorder}`
              }}>
                <span style={{ fontSize: "9px", fontWeight: 800, color: theme.accentColor, display: "block" }}>
                  🌿 SKINCARE HERO
                </span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: theme.textColor }}>
                  {topActiveIngredient}
                </span>
              </div>

              <div style={{
                background: theme.innerCardBg,
                borderRadius: "10px",
                padding: "8px 10px",
                border: `1px solid ${theme.outerBorder}`
              }}>
                <span style={{ fontSize: "9px", fontWeight: 800, color: theme.accentColor, display: "block" }}>
                  💎 JEWELRY
                </span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: theme.textColor }}>
                  {jewelryLabel}
                </span>
              </div>

              <div style={{
                background: theme.innerCardBg,
                borderRadius: "10px",
                padding: "8px 10px",
                border: `1px solid ${theme.outerBorder}`
              }}>
                <span style={{ fontSize: "9px", fontWeight: 800, color: "#B84826", display: "block" }}>
                  ⚠️ AVOID TONE
                </span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: theme.textColor, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {avoidLabel}
                </span>
              </div>
            </div>

            {/* Extra Story Details (Only in 9:16 Story format) */}
            {isStory && (
              <div style={{
                background: theme.innerCardBg,
                borderRadius: "12px",
                padding: "10px 14px",
                marginTop: "4px",
                border: `1px solid ${theme.outerBorder}`,
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                position: "relative",
                zIndex: 1
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: theme.textColor, fontWeight: 700 }}>
                  <span>{lang === "ko" ? "피부 언더톤 성향" : "Skin Undertone"}</span>
                  <span style={{ color: theme.accentColor }}>{season.id === "spring" || season.id === "autumn" ? "Warm 84% · Cool 16%" : "Cool 86% · Warm 14%"}</span>
                </div>
                <div style={{
                  height: "5px",
                  background: "rgba(0,0,0,0.06)",
                  borderRadius: "100px",
                  overflow: "hidden"
                }}>
                  <div style={{
                    width: season.id === "spring" || season.id === "autumn" ? "84%" : "14%",
                    height: "100%",
                    background: theme.ring,
                    borderRadius: "100px"
                  }} />
                </div>
                <div style={{ fontSize: "10px", color: theme.textMuted, textAlign: "center", marginTop: "4px" }}>
                  {lang === "ko" ? "👆 스토리 링크 클릭하여 무료 정밀 진단 받기" : "👆 Tap link to find your personal color free"}
                </div>
              </div>
            )}

            {/* Bottom Minimal Stamp & Watermark */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "6px",
              borderTop: `1px dashed ${theme.outerBorder}`,
              position: "relative",
              zIndex: 1
            }}>
              <span style={{
                fontSize: "9px",
                fontWeight: 700,
                color: theme.textMuted,
                letterSpacing: "0.02em"
              }}>
                inselfcolor.pages.dev · @inself.studio
              </span>
              <span style={{
                fontSize: "8.5px",
                fontWeight: 800,
                color: theme.accentColor,
                letterSpacing: "0.06em",
                fontFamily: "monospace"
              }}>
                IS-PASS-{season.id.toUpperCase()}-2026
              </span>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons Footer */}
        <div style={{
          padding: "16px 20px",
          borderTop: "1px solid rgba(196,149,106,0.18)",
          background: "#F9F3EB",
          display: "flex",
          flexDirection: "column",
          gap: "10px"
        }}>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {/* Download PNG Button */}
            <button
              onClick={handleDownloadImage}
              disabled={isExporting}
              style={{
                flex: 1.2,
                minWidth: "150px",
                background: "linear-gradient(135deg, #C4956A, #9A6A47)",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "100px",
                padding: "12px 18px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(196,149,106,0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                transition: "all 0.2s"
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              {isExporting ? (lang === "ko" ? "생성 중..." : "Generating...") : T[lang].instaDownloadBtn}
            </button>

            {/* Direct Mobile Share / Instagram Button */}
            <button
              onClick={handleShareToInstagram}
              disabled={isExporting}
              style={{
                flex: 1.3,
                minWidth: "160px",
                background: "linear-gradient(135deg, #833AB4, #FD1D1D, #FCB045)",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "100px",
                padding: "12px 18px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(225,48,108,0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                transition: "all 0.2s"
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
              {T[lang].instaShareBtn}
            </button>
          </div>

          {/* Copy Caption Helper */}
          <button
            onClick={handleCopyCaption}
            style={{
              width: "100%",
              background: "rgba(196,149,106,0.08)",
              border: "1px dashed rgba(196,149,106,0.35)",
              color: "var(--dark)",
              borderRadius: "100px",
              padding: "9px 14px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transition: "all 0.2s"
            }}
          >
            <span>📋</span> {T[lang].instaCopyCaptionBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DONATION MODAL (KakaoPay Sponsorship)
// ═══════════════════════════════════════════════════════════
interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: "ko" | "en";
}

function DonationModal({ isOpen, onClose, lang }: DonationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="donation-overlay" style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(30, 20, 16, 0.6)",
      backdropFilter: "blur(6px)",
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }} onClick={onClose}>
      <div className="donation-content font-sans" style={{
        background: "#FDF8F2",
        border: "1px solid rgba(196,149,106,0.3)",
        borderRadius: "20px",
        width: "100%",
        maxWidth: "500px",
        maxHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 20px 50px rgba(62,40,20,0.25)",
        animation: "si .35s cubic-bezier(0.16,1,0.3,1) both",
        overflow: "hidden"
      }} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{
          padding: "20px 24px",
          borderBottom: "1px solid rgba(196,149,106,0.15)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#F9F3EB"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "20px" }}>☕</span>
            <h2 style={{
              fontSize: "17px",
              fontWeight: "700",
              color: "var(--dark)",
              margin: 0
            }}>
              {lang === "ko" ? "개발자 후원하기 (Sponsor)" : "Support the Developer"}
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            style={{
              background: "rgba(196,149,106,0.12)",
              border: "none",
              color: "var(--rg)",
              fontSize: "13px",
              cursor: "pointer",
              borderRadius: "100px",
              padding: "5px 12px",
              fontWeight: 600,
              marginLeft: "auto"
            }}
          >
            {lang === "ko" ? "닫기" : "Close"}
          </button>
        </div>

        {/* Content Body */}
        <div style={{
          padding: "24px",
          overflowY: "auto",
          fontSize: "13px",
          lineHeight: "1.7",
          color: "var(--text)",
          textAlign: "left"
        }}>
          {lang === "ko" ? (
            <div>
              <p style={{ marginTop: 0, fontSize: "14px", fontWeight: "600", color: "var(--dark)" }}>
                인셀프컬러(InSelf Color)를 이용해 주셔서 진심으로 감사드립니다! 😊
              </p>
              <p style={{ color: "var(--sub)" }}>
                더욱 유용한 기능 업데이트와 원활한 서버 유지 관리를 위해 소중한 응원과 후원을 기다립니다.
              </p>

              {/* Notice Banner */}
              <div style={{
                background: "rgba(224,155,61,0.08)",
                border: "1px solid rgba(224,155,61,0.2)",
                borderRadius: "12px",
                padding: "14px 16px",
                marginBottom: "20px",
                color: "#9C621E"
              }}>
                <span style={{ fontWeight: "700", display: "block", marginBottom: "4px" }}>⚠️ 후원 지역 제한 안내 (필독)</span>
                <ul style={{ paddingLeft: "16px", margin: 0, fontSize: "12.5px" }}>
                  <li style={{ marginBottom: "4px" }}>
                    본 후원은 <b>대한민국 국내 전용</b>입니다. (카카오페이 송금 및 결제 서비스 지원)
                  </li>
                  <li style={{ marginBottom: "4px" }}>
                    현재 해외 신용카드나 PayPal 등 글로벌 결제 수단은 연동 한계로 인해 지원되지 않음을 양해 부탁드립니다.
                  </li>
                  <li style={{ fontWeight: "600" }}>
                    해외 결제 불가로 인해 실제 후원을 하지 못하시더라도, 개발자를 응원하고 후원하기 위해 방문해 주신 따뜻한 마음에 깊이 감사드립니다! 🧡
                  </li>
                </ul>
              </div>

              {/* QR Image Area */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "12px",
                margin: "24px 0",
                padding: "16px",
                background: "#ffffff",
                border: "1px solid rgba(196,149,106,0.15)",
                borderRadius: "16px",
                boxShadow: "0 4px 12px rgba(61,43,26,0.03)"
              }}>
                <div style={{
                  background: "#FEE500",
                  color: "#191919",
                  padding: "4px 14px",
                  borderRadius: "100px",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "0.02em"
                }}>kakaopay</div>
                
                <img 
                  src="/donate-qr.png" 
                  alt="KakaoPay QR Code" 
                  style={{
                    width: "200px",
                    height: "200px",
                    objectFit: "contain",
                    borderRadius: "12px",
                    border: "1px solid rgba(0,0,0,0.05)"
                  }} 
                  referrerPolicy="no-referrer"
                />
                
                <p style={{
                  fontSize: "12px",
                  color: "var(--sub)",
                  textAlign: "center",
                  margin: "4px 0 0 0",
                  lineHeight: "1.5"
                }}>
                  <b>QR 코드 스캔 방법</b><br />
                  1. 스마트폰 기본 <b>[카메라 앱]</b>으로 QR 코드를 비추면 자동으로 인식되어 연결됩니다.<br />
                  2. 또는 <b>[카카오톡 앱]</b> 실행 후 우측 상단의 QR 스캐너 아이콘을 이용해 스캔해 주세요.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ marginTop: 0, fontSize: "14px", fontWeight: "600", color: "var(--dark)" }}>
                Thank you so much for using InSelf Color! 😊
              </p>
              <p style={{ color: "var(--sub)" }}>
                Your generous support helps us run servers, update custom features, and keep the application active.
              </p>

              {/* Notice Banner */}
              <div style={{
                background: "rgba(224,155,61,0.08)",
                border: "1px solid rgba(224,155,61,0.2)",
                borderRadius: "12px",
                padding: "14px 16px",
                marginBottom: "20px",
                color: "#9C621E"
              }}>
                <span style={{ fontWeight: "700", display: "block", marginBottom: "4px" }}>⚠️ Donation Region Restriction (Important)</span>
                <ul style={{ paddingLeft: "16px", margin: 0, fontSize: "12px" }}>
                  <li style={{ marginBottom: "4px" }}>
                    This sponsorship is <b>available DOMESTICALLY within South Korea ONLY</b> (via KakaoPay transfers).
                  </li>
                  <li style={{ marginBottom: "4px" }}>
                    Unfortunately, international payment processors (such as PayPal, Stripe, or foreign credit cards) are not integrated.
                  </li>
                  <li style={{ fontWeight: "600" }}>
                    Even if you cannot proceed with a donation from abroad due to regional limits, we are incredibly grateful that you visited our sponsorship section to show support! Your visit and warm encouragement mean the world to us. 🧡
                  </li>
                </ul>
              </div>

              {/* QR Image Area */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "12px",
                margin: "24px 0",
                padding: "16px",
                background: "#ffffff",
                border: "1px solid rgba(196,149,106,0.15)",
                borderRadius: "16px",
                boxShadow: "0 4px 12px rgba(61,43,26,0.03)"
              }}>
                <div style={{
                  background: "#FEE500",
                  color: "#191919",
                  padding: "4px 14px",
                  borderRadius: "100px",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "0.02em"
                }}>kakaopay</div>
                
                <img 
                  src="/donate-qr.png" 
                  alt="KakaoPay QR Code" 
                  style={{
                    width: "200px",
                    height: "200px",
                    objectFit: "contain",
                    borderRadius: "12px",
                    border: "1px solid rgba(0,0,0,0.05)"
                  }} 
                  referrerPolicy="no-referrer"
                />
                
                <p style={{
                  fontSize: "12px",
                  color: "var(--sub)",
                  textAlign: "center",
                  margin: "4px 0 0 0",
                  lineHeight: "1.5"
                }}>
                  <b>How to Scan QR Code</b><br />
                  1. Simply open your phone's default <b>[Camera App]</b> and point it at the QR code to connect automatically.<br />
                  2. Alternatively, launch <b>[KakaoTalk]</b> and tap the QR scanner icon in the top right to scan.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
