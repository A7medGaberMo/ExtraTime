import type { PlayerCardData } from '@/types/player';
import type { RankMedia } from '@/components/rank/rank-entity-avatar';

/**
 * Pure client-side static showcase datasets for HomeLobby.
 * Uses verified API-Sports player portraits & club crests (0 Convex / server reads).
 */

/** Real top-4-tier Snipe cards (ICON, HERO, ULTIMATE, MASTER) sourced directly from data/players (0 server reads). */
export const SNIPE_TOP_TIER_POOL: PlayerCardData[] = [
  // ── ICON (data/players/legends/icons.json) ──
  {
    id: 'sc-icon-pele',
    name: 'Pelé',
    tier: 'ICON',
    rating: 99,
    position: 'CF/ST',
    club: 'Santos FC',
    nation: 'Brazil',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pele_con_brasil_%28cropped%29.jpg/330px-Pele_con_brasil_%28cropped%29.jpg',
  },
  {
    id: 'sc-icon-maradona',
    name: 'Diego Maradona',
    tier: 'ICON',
    rating: 99,
    position: 'CAM/CF',
    club: 'SSC Napoli',
    nation: 'Argentina',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Argentina_celebrando_copa_%28cropped%29.jpg/330px-Argentina_celebrando_copa_%28cropped%29.jpg',
  },
  {
    id: 'sc-icon-zidane',
    name: 'Zinedine Zidane',
    tier: 'ICON',
    rating: 98,
    position: 'CAM/CM',
    club: 'Real Madrid',
    nation: 'France',
    isLegend: true,
    kitNumber: 5,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg/330px-Zinedine_Zidane_by_Tasnim_03.jpg',
  },
  {
    id: 'sc-icon-r9',
    name: 'Ronaldo Nazário',
    tier: 'ICON',
    rating: 99,
    position: 'ST',
    club: 'Real Madrid',
    nation: 'Brazil',
    isLegend: true,
    kitNumber: 9,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/330px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg',
  },
  {
    id: 'sc-icon-ronaldinho',
    name: 'Ronaldinho',
    tier: 'ICON',
    rating: 97,
    position: 'LW/CAM',
    club: 'FC Barcelona',
    nation: 'Brazil',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Sports_Festival_2025_-_4_%28cropped%29.jpg/330px-Sports_Festival_2025_-_4_%28cropped%29.jpg',
  },
  {
    id: 'sc-icon-cruyff',
    name: 'Johan Cruyff',
    tier: 'ICON',
    rating: 99,
    position: 'CF/CAM',
    club: 'FC Barcelona',
    nation: 'Netherlands',
    isLegend: true,
    kitNumber: 14,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Johan_Cruijff_%281974%29.jpg/330px-Johan_Cruijff_%281974%29.jpg',
  },
  {
    id: 'sc-icon-maldini',
    name: 'Paolo Maldini',
    tier: 'ICON',
    rating: 98,
    position: 'CB/LB',
    club: 'AC Milan',
    nation: 'Italy',
    isLegend: true,
    kitNumber: 3,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Paolo_Maldini_AC_Milan_Technical_director_2018.jpg/330px-Paolo_Maldini_AC_Milan_Technical_director_2018.jpg',
  },
  {
    id: 'sc-icon-yashin',
    name: 'Lev Yashin',
    tier: 'ICON',
    rating: 97,
    position: 'GK',
    club: 'Dynamo Moscow',
    nation: 'Russia',
    isLegend: true,
    kitNumber: 1,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/LevYashin.JPG/330px-LevYashin.JPG',
  },

  // ── HERO (data/players/legends/heroes.json) ──
  {
    id: 'sc-hero-hazard',
    name: 'Eden Hazard',
    tier: 'HERO',
    rating: 91,
    position: 'LW/CAM',
    club: 'Chelsea',
    nation: 'Belgium',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Eden_Hazard_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/330px-Eden_Hazard_at_Baku_before_2019_UEFA_Europe_League_Final.jpg',
  },
  {
    id: 'sc-hero-chiellini',
    name: 'Giorgio Chiellini',
    tier: 'HERO',
    rating: 91,
    position: 'CB/LB',
    club: 'Juventus',
    nation: 'Italy',
    isLegend: true,
    kitNumber: 3,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Chiellini_Mancini_Gravina_Mattarella_2021_%28Giorgio_Chiellini%29.jpg/330px-Chiellini_Mancini_Gravina_Mattarella_2021_%28Giorgio_Chiellini%29.jpg',
  },
  {
    id: 'sc-hero-ozil',
    name: 'Mesut Özil',
    tier: 'HERO',
    rating: 91,
    position: 'CAM',
    club: 'Real Madrid',
    nation: 'Germany',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/330px-Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg',
  },
  {
    id: 'sc-hero-godin',
    name: 'Diego Godín',
    tier: 'HERO',
    rating: 90,
    position: 'CB',
    club: 'Atlético Madrid',
    nation: 'Uruguay',
    isLegend: true,
    kitNumber: 2,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Diego_God%C3%ADn_2018_%28cropped%29.jpg/330px-Diego_God%C3%ADn_2018_%28cropped%29.jpg',
  },
  {
    id: 'sc-hero-tevez',
    name: 'Carlos Tevez',
    tier: 'HERO',
    rating: 91,
    position: 'ST/CF',
    club: 'Juventus',
    nation: 'Argentina',
    isLegend: true,
    kitNumber: 10,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Carlos_Tevez_with_Argentina_November_2014_%28cropped%29.jpg/330px-Carlos_Tevez_with_Argentina_November_2014_%28cropped%29.jpg',
  },
  {
    id: 'sc-hero-hamsik',
    name: 'Marek Hamšík',
    tier: 'HERO',
    rating: 89,
    position: 'CM/CAM',
    club: 'SSC Napoli',
    nation: 'Slovakia',
    isLegend: true,
    kitNumber: 17,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Hamsik_2016.jpg/330px-Hamsik_2016.jpg',
  },

  // ── ULTIMATE (data/players/active) ──
  {
    id: 'sc-ult-messi',
    name: 'L. Messi',
    tier: 'ULTIMATE',
    rating: 95,
    position: 'RW',
    club: 'Inter Miami',
    nation: 'Argentina',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/154.png',
  },
  {
    id: 'sc-ult-ronaldo',
    name: 'Cristiano Ronaldo',
    tier: 'ULTIMATE',
    rating: 95,
    position: 'ST/LW',
    club: 'Al-Nassr',
    nation: 'Portugal',
    kitNumber: 7,
    imageUrl: 'https://media.api-sports.io/football/players/874.png',
  },
  {
    id: 'sc-ult-mbappe',
    name: 'Kylian Mbappé',
    tier: 'ULTIMATE',
    rating: 94,
    position: 'ST/LW',
    club: 'Real Madrid',
    nation: 'France',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/278.png',
  },
  {
    id: 'sc-ult-neymar',
    name: 'Neymar',
    tier: 'ULTIMATE',
    rating: 94,
    position: 'LW',
    club: 'Santos',
    nation: 'Brazil',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/276.png',
  },
  {
    id: 'sc-ult-haaland',
    name: 'E. Haaland',
    tier: 'ULTIMATE',
    rating: 93,
    position: 'ST',
    club: 'Manchester City',
    nation: 'Norway',
    kitNumber: 9,
    imageUrl: 'https://media.api-sports.io/football/players/1100.png',
  },
  {
    id: 'sc-ult-salah',
    name: 'Mohamed Salah',
    tier: 'ULTIMATE',
    rating: 93,
    position: 'RW/ST',
    club: 'Liverpool',
    nation: 'Egypt',
    kitNumber: 11,
    imageUrl: 'https://media.api-sports.io/football/players/306.png',
  },
  {
    id: 'sc-ult-yamal',
    name: 'Lamine Yamal',
    tier: 'ULTIMATE',
    rating: 93,
    position: 'RW',
    club: 'FC Barcelona',
    nation: 'Spain',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/386828.png',
  },
  {
    id: 'sc-ult-modric',
    name: 'L. Modrić',
    tier: 'ULTIMATE',
    rating: 93,
    position: 'CM/CAM',
    club: 'AC Milan',
    nation: 'Croatia',
    kitNumber: 14,
    imageUrl: 'https://media.api-sports.io/football/players/754.png',
  },
  {
    id: 'sc-ult-vini',
    name: 'Vinícius Júnior',
    tier: 'ULTIMATE',
    rating: 92,
    position: 'LW/ST',
    club: 'Real Madrid',
    nation: 'Brazil',
    kitNumber: 7,
    imageUrl: 'https://media.api-sports.io/football/players/762.png',
  },
  {
    id: 'sc-ult-bellingham',
    name: 'J. Bellingham',
    tier: 'ULTIMATE',
    rating: 92,
    position: 'CAM/CM',
    club: 'Real Madrid',
    nation: 'England',
    kitNumber: 5,
    imageUrl: 'https://media.api-sports.io/football/players/129718.png',
  },
  {
    id: 'sc-ult-vandijk',
    name: 'V. van Dijk',
    tier: 'ULTIMATE',
    rating: 92,
    position: 'CB',
    club: 'Liverpool',
    nation: 'Netherlands',
    kitNumber: 4,
    imageUrl: 'https://media.api-sports.io/football/players/290.png',
  },
  {
    id: 'sc-ult-pedri',
    name: 'Pedri',
    tier: 'ULTIMATE',
    rating: 92,
    position: 'CM/CAM',
    club: 'FC Barcelona',
    nation: 'Spain',
    kitNumber: 8,
    imageUrl: 'https://media.api-sports.io/football/players/133609.png',
  },
  {
    id: 'sc-ult-kane',
    name: 'H. Kane',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'ST',
    club: 'Bayern Munich',
    nation: 'England',
    kitNumber: 9,
    imageUrl: 'https://media.api-sports.io/football/players/184.png',
  },
  {
    id: 'sc-ult-palmer',
    name: 'C. Palmer',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'RW/CAM',
    club: 'Chelsea',
    nation: 'England',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/152982.png',
  },
  {
    id: 'sc-ult-hakimi',
    name: 'A. Hakimi',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'RB/RWB',
    club: 'Paris Saint-Germain',
    nation: 'Morocco',
    kitNumber: 2,
    imageUrl: 'https://media.api-sports.io/football/players/9.png',
  },
  {
    id: 'sc-ult-rodri',
    name: 'Rodri',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'CDM/CM',
    club: 'Manchester City',
    nation: 'Spain',
    kitNumber: 16,
    imageUrl: 'https://media.api-sports.io/football/players/44.png',
  },
  {
    id: 'sc-ult-kdb',
    name: 'K. De Bruyne',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'CAM/CM',
    club: 'SSC Napoli',
    nation: 'Belgium',
    kitNumber: 11,
    imageUrl: 'https://media.api-sports.io/football/players/629.png',
  },
  {
    id: 'sc-ult-courtois',
    name: 'T. Courtois',
    tier: 'ULTIMATE',
    rating: 91,
    position: 'GK',
    club: 'Real Madrid',
    nation: 'Belgium',
    kitNumber: 1,
    imageUrl: 'https://media.api-sports.io/football/players/730.png',
  },

  // ── MASTER ──
  {
    id: 'sc-mst-son',
    name: 'Son Heung-Min',
    tier: 'MASTER',
    rating: 90,
    position: 'LW',
    club: 'Los Angeles FC',
    nation: 'South Korea',
    kitNumber: 7,
    imageUrl: 'https://media.api-sports.io/football/players/186.png',
  },
  {
    id: 'sc-mst-mane',
    name: 'S. Mané',
    tier: 'MASTER',
    rating: 90,
    position: 'LW/ST',
    club: 'Al-Nassr',
    nation: 'Senegal',
    kitNumber: 10,
    imageUrl: 'https://media.api-sports.io/football/players/304.png',
  },
  {
    id: 'sc-mst-vitinha',
    name: 'Vitinha',
    tier: 'MASTER',
    rating: 90,
    position: 'CM/CDM',
    club: 'Paris Saint-Germain',
    nation: 'Portugal',
    kitNumber: 17,
    imageUrl: 'https://media.api-sports.io/football/players/128384.png',
  },
  {
    id: 'sc-mst-marquinhos',
    name: 'Marquinhos',
    tier: 'MASTER',
    rating: 90,
    position: 'CB',
    club: 'Paris Saint-Germain',
    nation: 'Brazil',
    kitNumber: 5,
    imageUrl: 'https://media.api-sports.io/football/players/257.png',
  },
  {
    id: 'sc-mst-wirtz',
    name: 'F. Wirtz',
    tier: 'MASTER',
    rating: 89,
    position: 'CAM/CM',
    club: 'Liverpool',
    nation: 'Germany',
    kitNumber: 7,
    imageUrl: 'https://media.api-sports.io/football/players/203224.png',
  },
  {
    id: 'sc-mst-raya',
    name: 'David Raya',
    tier: 'MASTER',
    rating: 90,
    position: 'GK',
    club: 'Arsenal',
    nation: 'Spain',
    kitNumber: 1,
    imageUrl: 'https://media.api-sports.io/football/players/19465.png',
  },
];

export interface StaticRankShowcaseItem {
  id: string;
  titleEn: string;
  titleAr: string;
  items: Array<{
    rank: number;
    nameEn: string;
    nameAr: string;
    statEn: string;
    statAr: string;
    media: RankMedia;
  }>;
}

/** Real curated Rank challenges using verified API-Sports player portraits & club crests (0 server reads). */
export const RANK_SHOWCASE_POOL: StaticRankShowcaseItem[] = [
  {
    id: 'ucl-goals',
    titleEn: 'Top UCL Goalscorers',
    titleAr: 'الهدافون التاريخيون لدوري الأبطال',
    items: [
      {
        rank: 1,
        nameEn: 'Cristiano Ronaldo',
        nameAr: 'كريستيانو رونالدو',
        statEn: '140',
        statAr: '140',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/874.png',
          fallbackText: 'CR7',
        },
      },
      {
        rank: 2,
        nameEn: 'Lionel Messi',
        nameAr: 'ليونيل ميسي',
        statEn: '129',
        statAr: '129',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/154.png',
          fallbackText: 'LM10',
        },
      },
      {
        rank: 3,
        nameEn: 'R. Lewandowski',
        nameAr: 'روبرت ليفاندوفسكي',
        statEn: '103',
        statAr: '103',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/521.png',
          fallbackText: 'RL9',
        },
      },
    ],
  },
  {
    id: 'uefa-super-cup',
    titleEn: 'UEFA Super Cup Titles',
    titleAr: 'ألقاب كأس السوبر الأوروبي',
    items: [
      {
        rank: 1,
        nameEn: 'Real Madrid',
        nameAr: 'ريال مدريد',
        statEn: '6×',
        statAr: '6×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/541.png',
          fallbackText: 'RMA',
        },
      },
      {
        rank: 2,
        nameEn: 'FC Barcelona',
        nameAr: 'برشلونة',
        statEn: '5×',
        statAr: '5×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/529.png',
          fallbackText: 'FCB',
        },
      },
      {
        rank: 3,
        nameEn: 'Liverpool',
        nameAr: 'ليفربول',
        statEn: '4×',
        statAr: '4×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/40.png',
          fallbackText: 'LIV',
        },
      },
    ],
  },
  {
    id: 'ucl-clubs',
    titleEn: 'Most UCL Trophies',
    titleAr: 'الأندية الأكثر تتويجاً بالأبطال',
    items: [
      {
        rank: 1,
        nameEn: 'Real Madrid',
        nameAr: 'ريال مدريد',
        statEn: '15×',
        statAr: '15×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/541.png',
          fallbackText: 'RMA',
        },
      },
      {
        rank: 2,
        nameEn: 'AC Milan',
        nameAr: 'إيه سي ميلان',
        statEn: '7×',
        statAr: '7×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/489.png',
          fallbackText: 'ACM',
        },
      },
      {
        rank: 3,
        nameEn: 'Bayern Munich',
        nameAr: 'بايرن ميونخ',
        statEn: '6×',
        statAr: '6×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/157.png',
          fallbackText: 'FCB',
        },
      },
    ],
  },
  {
    id: 'ballon-dor-modern',
    titleEn: "Ballon d'Or Winners",
    titleAr: 'الفائزون بالكرة الذهبية',
    items: [
      {
        rank: 1,
        nameEn: 'Lionel Messi',
        nameAr: 'ليونيل ميسي',
        statEn: '8×',
        statAr: '8×',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/154.png',
          fallbackText: 'LM10',
        },
      },
      {
        rank: 2,
        nameEn: 'Cristiano Ronaldo',
        nameAr: 'كريستيانو رونالدو',
        statEn: '5×',
        statAr: '5×',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/874.png',
          fallbackText: 'CR7',
        },
      },
      {
        rank: 3,
        nameEn: 'Luka Modrić',
        nameAr: 'لوكا مودريتش',
        statEn: '1×',
        statAr: '1×',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/754.png',
          fallbackText: 'LM10',
        },
      },
    ],
  },
  {
    id: 'pl-active-scorers',
    titleEn: 'Premier League Scoring Stars',
    titleAr: 'نجوم التهديف في البريميرليغ',
    items: [
      {
        rank: 1,
        nameEn: 'Harry Kane',
        nameAr: 'هاري كين',
        statEn: '213',
        statAr: '213',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/184.png',
          fallbackText: 'HK9',
        },
      },
      {
        rank: 2,
        nameEn: 'Mohamed Salah',
        nameAr: 'محمد صلاح',
        statEn: '184',
        statAr: '184',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/306.png',
          fallbackText: 'MS11',
        },
      },
      {
        rank: 3,
        nameEn: 'Son Heung-Min',
        nameAr: 'سون هيونغ مين',
        statEn: '127',
        statAr: '127',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/186.png',
          fallbackText: 'HM7',
        },
      },
    ],
  },
  {
    id: 'epl-titles',
    titleEn: 'English League Titles',
    titleAr: 'ألقاب الدوري الإنجليزي',
    items: [
      {
        rank: 1,
        nameEn: 'Manchester United',
        nameAr: 'مانشستر يونايتد',
        statEn: '20×',
        statAr: '20×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/33.png',
          fallbackText: 'MUN',
        },
      },
      {
        rank: 2,
        nameEn: 'Liverpool',
        nameAr: 'ليفربول',
        statEn: '20×',
        statAr: '20×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/40.png',
          fallbackText: 'LIV',
        },
      },
      {
        rank: 3,
        nameEn: 'Arsenal',
        nameAr: 'أرسنال',
        statEn: '13×',
        statAr: '13×',
        media: {
          type: 'club',
          primaryUrl: 'https://media.api-sports.io/football/teams/42.png',
          fallbackText: 'ARS',
        },
      },
    ],
  },
];

export interface StaticBankShowcaseItem {
  id: string;
  catEn: string;
  catAr: string;
  qEn: string;
  qAr: string;
  optionsEn: [string, string, string, string];
  optionsAr: [string, string, string, string];
  correctIndex: number;
  activeStep: number;
}

/** Real curated Bank trivia questions across diverse categories (0 server reads). */
export const BANK_SHOWCASE_POOL: StaticBankShowcaseItem[] = [
  {
    id: 'ucl-2024',
    catEn: 'CHAMPIONS LEAGUE',
    catAr: 'دوري الأبطال',
    qEn: 'Which club defeated Borussia Dortmund 2–0 at Wembley to win the 2024 UCL Final?',
    qAr: 'أي نادٍ فاز على دورتموند 2–0 في ويمبلي ليتوج بدوري أبطال أوروبا 2024؟',
    optionsEn: ['Man City', 'Bayern Munich', 'PSG', 'Real Madrid'],
    optionsAr: ['مانشستر سيتي', 'بايرن ميونخ', 'باريس', 'ريال مدريد'],
    correctIndex: 3,
    activeStep: 2,
  },
  {
    id: 'wc-2022-ball',
    catEn: 'WORLD CUP',
    catAr: 'كأس العالم',
    qEn: 'Who won the Golden Ball as the best player of the 2022 FIFA World Cup?',
    qAr: 'من فاز بجائزة الكرة الذهبية كأفضل لاعب في كأس العالم قطر 2022؟',
    optionsEn: ['Lionel Messi', 'Kylian Mbappé', 'Luka Modrić', 'A. Griezmann'],
    optionsAr: ['ليونيل ميسي', 'كيليان مبابي', 'لوكا مودريتش', 'غريزمان'],
    correctIndex: 0,
    activeStep: 3,
  },
  {
    id: 'uel-2024-hattrick',
    catEn: 'EUROPA LEAGUE',
    catAr: 'الدوري الأوروبي',
    qEn: 'Who scored a historic hat-trick for Atalanta in the 2024 Europa League Final?',
    qAr: 'من سجل هاتريك تاريخي لأتالانتا في نهائي الدوري الأوروبي 2024؟',
    optionsEn: ['G. Scamacca', 'T. Koopmeiners', 'C. De Ketelaere', 'A. Lookman'],
    optionsAr: ['سكاماكا', 'كوبميينيرز', 'دي كيتيلاري', 'أديمولا لوكمان'],
    correctIndex: 3,
    activeStep: 2,
  },
  {
    id: 'copa-chile',
    catEn: 'INTERNATIONAL',
    catAr: 'بطولات دولية',
    qEn: 'Which nation won back-to-back Copa América titles in 2015 and 2016 on penalties?',
    qAr: 'أي منتخب توج بكوبا أمريكا 2015 و2016 متتاليتين بركلات الترجيح؟',
    optionsEn: ['Chile', 'Brazil', 'Uruguay', 'Colombia'],
    optionsAr: ['تشيلي', 'البرازيل', 'أوروغواي', 'كولومبيا'],
    correctIndex: 0,
    activeStep: 1,
  },
  {
    id: 'porto-2004',
    catEn: 'CHAMPIONS LEAGUE',
    catAr: 'دوري الأبطال',
    qEn: 'Who managed FC Porto when they famously won the 2004 UEFA Champions League?',
    qAr: 'من قاد بورتو البرتغالي للتتويج بدوري أبطال أوروبا التاريخي عام 2004؟',
    optionsEn: ['A. Villas-Boas', 'L. F. Scolari', 'Bobby Robson', 'José Mourinho'],
    optionsAr: ['فيلاش-بواش', 'سكولاري', 'بوبي روبسون', 'جوزيه مورينيو'],
    correctIndex: 3,
    activeStep: 2,
  },
  {
    id: 'istanbul-2005',
    catEn: 'CHAMPIONS LEAGUE',
    catAr: 'دوري الأبطال',
    qEn: 'Which Liverpool keeper saved penalties in the 2005 Istanbul UCL Final shootout?',
    qAr: 'أي حارس قاد ليفربول للقب إسطنبول 2005 بتصدياته في ركلات الترجيح؟',
    optionsEn: ['Pepe Reina', 'S. Westerveld', 'David James', 'Jerzy Dudek'],
    optionsAr: ['بيبي رينا', 'فيسترفيلد', 'ديفيد جيمس', 'يرزي دوديك'],
    correctIndex: 3,
    activeStep: 3,
  },
  {
    id: 'leicester-2016',
    catEn: 'MANAGERS',
    catAr: 'مدربون',
    qEn: 'Who managed Leicester City during their sensational 2015–16 Premier League title?',
    qAr: 'من قاد ليستر سيتي في موسم التتويج التاريخي بالدوري الإنجليزي 2015–16؟',
    optionsEn: ['Claudio Ranieri', 'Nigel Pearson', 'C. Shakespeare', 'B. Rodgers'],
    optionsAr: ['كلاوديو رانييري', 'نايجل بيرسون', 'شكسبير', 'بريندان رودجرز'],
    correctIndex: 0,
    activeStep: 1,
  },
  {
    id: 'utd-1999',
    catEn: 'LEGENDS',
    catAr: 'أساطير',
    qEn: 'Who captained Manchester United’s Treble-winning squad in 1998–99?',
    qAr: 'من كان قائد مانشستر يونايتد في موسم التتويج بالثلاثية التاريخية 1998–99؟',
    optionsEn: ['Gary Neville', 'Roy Keane', 'Steve Bruce', 'Bryan Robson'],
    optionsAr: ['غاري نيفيل', 'روي كين', 'ستيف بروس', 'برايان روبسون'],
    correctIndex: 1,
    activeStep: 2,
  },
];

export interface StaticFakeShowcaseCard {
  id: string;
  nameEn: string;
  nameAr: string;
  media: RankMedia;
  state: 'safe' | 'fake' | 'hidden';
}

export interface StaticFakeShowcaseItem {
  id: string;
  ruleEn: string;
  ruleAr: string;
  cards: [
    StaticFakeShowcaseCard,
    StaticFakeShowcaseCard,
    StaticFakeShowcaseCard,
    StaticFakeShowcaseCard,
    StaticFakeShowcaseCard,
    StaticFakeShowcaseCard,
  ];
}

/** Zero-hint curated Fake board previews using verified portraits (0 server reads). */
export const FAKE_SHOWCASE_POOL: StaticFakeShowcaseItem[] = [
  {
    id: 'fake-ucl-winners',
    ruleEn: 'Won the Champions League',
    ruleAr: 'توّجوا بدوري أبطال أوروبا',
    cards: [
      {
        id: 'messi',
        nameEn: 'L. Messi',
        nameAr: 'ميسي',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/154.png',
          fallbackText: 'LM',
        },
      },
      {
        id: 'hakimi',
        nameEn: 'A. Hakimi',
        nameAr: 'حكيمي',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/9.png',
          fallbackText: 'AH',
        },
      },
      {
        id: 'mbappe',
        nameEn: 'K. Mbappé',
        nameAr: 'مبابي',
        state: 'fake',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/278.png',
          fallbackText: 'KM',
        },
      },
      {
        id: 'salah',
        nameEn: 'M. Salah',
        nameAr: 'صلاح',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/306.png',
          fallbackText: 'MS',
        },
      },
      {
        id: 'kane',
        nameEn: 'H. Kane',
        nameAr: 'هاري كين',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/184.png',
          fallbackText: 'HK',
        },
      },
      {
        id: 'modric',
        nameEn: 'L. Modrić',
        nameAr: 'مودريتش',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/754.png',
          fallbackText: 'LM',
        },
      },
    ],
  },
  {
    id: 'fake-world-cup',
    ruleEn: 'Won the FIFA World Cup',
    ruleAr: 'توّجوا بكأس العالم',
    cards: [
      {
        id: 'mbappe-wc',
        nameEn: 'K. Mbappé',
        nameAr: 'مبابي',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/278.png',
          fallbackText: 'KM',
        },
      },
      {
        id: 'cr7-wc',
        nameEn: 'C. Ronaldo',
        nameAr: 'رونالدو',
        state: 'fake',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/874.png',
          fallbackText: 'CR',
        },
      },
      {
        id: 'messi-wc',
        nameEn: 'L. Messi',
        nameAr: 'ميسي',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/154.png',
          fallbackText: 'LM',
        },
      },
      {
        id: 'neymar-wc',
        nameEn: 'Neymar',
        nameAr: 'نيمار',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/276.png',
          fallbackText: 'NJ',
        },
      },
      {
        id: 'ozil-wc',
        nameEn: 'M. Özil',
        nameAr: 'أوزيل',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl:
            'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/330px-Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg',
          fallbackText: 'MO',
        },
      },
      {
        id: 'modric-wc',
        nameEn: 'L. Modrić',
        nameAr: 'مودريتش',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/754.png',
          fallbackText: 'LM',
        },
      },
    ],
  },
  {
    id: 'fake-kit-10',
    ruleEn: 'Wears Kit Number 10',
    ruleAr: 'يرتدون القميص رقم 10',
    cards: [
      {
        id: 'yamal-10',
        nameEn: 'L. Yamal',
        nameAr: 'يامال',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/386828.png',
          fallbackText: 'LY',
        },
      },
      {
        id: 'palmer-10',
        nameEn: 'C. Palmer',
        nameAr: 'بالمر',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/152982.png',
          fallbackText: 'CP',
        },
      },
      {
        id: 'bellingham-5',
        nameEn: 'Bellingham',
        nameAr: 'بيلينغهام',
        state: 'fake',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/129718.png',
          fallbackText: 'JB',
        },
      },
      {
        id: 'mbappe-10',
        nameEn: 'K. Mbappé',
        nameAr: 'مبابي',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/278.png',
          fallbackText: 'KM',
        },
      },
      {
        id: 'haaland-9',
        nameEn: 'E. Haaland',
        nameAr: 'هالاند',
        state: 'hidden',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/1100.png',
          fallbackText: 'EH',
        },
      },
      {
        id: 'messi-10',
        nameEn: 'L. Messi',
        nameAr: 'ميسي',
        state: 'safe',
        media: {
          type: 'player',
          primaryUrl: 'https://media.api-sports.io/football/players/154.png',
          fallbackText: 'LM',
        },
      },
    ],
  },
];

/** Pure client-side Fisher-Yates shuffle (returns a new shuffled copy, 0 server calls). */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
