import { PracticePrompt, PromptCategory } from '@/types/practice';

export const PRACTICE_PROMPTS: PracticePrompt[] = [
  // Category 1: TH Sounds (θ/ð) - Most Common Issue
  {
    id: 'th-001',
    text: 'Think through the thick thorns',
    category: 'th_sounds',
    difficulty: 'hard',
    targetSounds: ['θ', 'ð'],
    tips: 'Place your tongue between your teeth for TH sounds',
  },
  {
    id: 'th-002',
    text: 'The three brothers are together',
    category: 'th_sounds',
    difficulty: 'medium',
    targetSounds: ['θ', 'ð'],
    tips: 'Keep your tongue visible between teeth',
  },
  {
    id: 'th-003',
    text: 'Both moths and myths',
    category: 'th_sounds',
    difficulty: 'hard',
    targetSounds: ['θ'],
    tips: 'Practice final TH sounds carefully',
  },
  {
    id: 'th-004',
    text: 'This, that, these, those',
    category: 'th_sounds',
    difficulty: 'easy',
    targetSounds: ['ð'],
    tips: 'Use voiced TH for these words',
  },
  {
    id: 'th-005',
    text: 'Mother and father went north',
    category: 'th_sounds',
    difficulty: 'medium',
    targetSounds: ['ð', 'θ'],
    tips: 'Mix of voiced and voiceless TH',
  },
  {
    id: 'th-006',
    text: 'Thirty-three thousand',
    category: 'th_sounds',
    difficulty: 'hard',
    targetSounds: ['θ'],
    tips: 'Multiple TH sounds in sequence',
  },

  // Category 2: Consonant Clusters
  {
    id: 'cluster-001',
    text: 'The silk bottle broke',
    category: 'consonant_clusters',
    difficulty: 'medium',
    targetSounds: ['lk', 'tl', 'br'],
    tips: 'Pronounce both consonants without adding vowels',
  },
  {
    id: 'cluster-002',
    text: 'Strong, straight, strict',
    category: 'consonant_clusters',
    difficulty: 'hard',
    targetSounds: ['str'],
    tips: 'Keep the three consonants together',
  },
  {
    id: 'cluster-003',
    text: 'Texts, asks, masks',
    category: 'consonant_clusters',
    difficulty: 'hard',
    targetSounds: ['ksts'],
    tips: 'Final clusters are challenging - practice slowly',
  },
  {
    id: 'cluster-004',
    text: 'Desktop, laptop, bookshelf',
    category: 'consonant_clusters',
    difficulty: 'medium',
    targetSounds: ['skt', 'pt', 'ksh'],
    tips: 'Connect consonants smoothly',
  },
  {
    id: 'cluster-005',
    text: 'Christmas gifts wrapped perfectly',
    category: 'consonant_clusters',
    difficulty: 'hard',
    targetSounds: ['stm', 'fts', 'pt'],
    tips: 'Complex clusters - take your time',
  },

  // Category 3: Final Consonants
  {
    id: 'final-001',
    text: 'I asked the desk clerk',
    category: 'final_consonants',
    difficulty: 'medium',
    targetSounds: ['skt', 'sk', 'rk'],
    tips: 'Complete the final consonants clearly',
  },
  {
    id: 'final-002',
    text: 'Jumped, walked, talked, helped',
    category: 'final_consonants',
    difficulty: 'medium',
    targetSounds: ['pt', 'kt', 'pt'],
    tips: 'ED endings need clear final consonants',
  },
  {
    id: 'final-003',
    text: 'Five cold cups',
    category: 'final_consonants',
    difficulty: 'easy',
    targetSounds: ['v', 'ld', 'ps'],
    tips: 'Finish each word completely',
  },
  {
    id: 'final-004',
    text: 'The act was fact-based',
    category: 'final_consonants',
    difficulty: 'hard',
    targetSounds: ['kt', 'kt'],
    tips: 'Hard final stops need crisp endings',
  },

  // Category 4: Minimal Pairs - Vowels
  {
    id: 'vowel-001',
    text: 'Sit and seat are different',
    category: 'vowel_pairs',
    difficulty: 'easy',
    targetSounds: ['ɪ', 'iː'],
    tips: 'Short I vs long EE sound',
  },
  {
    id: 'vowel-002',
    text: "I'll fill it until it's full",
    category: 'vowel_pairs',
    difficulty: 'medium',
    targetSounds: ['ɪ', 'ʊ'],
    tips: 'Distinguish between fill and full',
  },
  {
    id: 'vowel-003',
    text: 'Pack your bag for the park',
    category: 'vowel_pairs',
    difficulty: 'easy',
    targetSounds: ['æ', 'ɑː'],
    tips: 'Short A vs long A sound',
  },
  {
    id: 'vowel-004',
    text: 'The shot was short',
    category: 'vowel_pairs',
    difficulty: 'easy',
    targetSounds: ['ɒ', 'ɔː'],
    tips: 'Notice the difference in vowel length',
  },
  {
    id: 'vowel-005',
    text: 'Slip on the slope',
    category: 'vowel_pairs',
    difficulty: 'medium',
    targetSounds: ['ɪ', 'əʊ'],
    tips: 'Short I vs diphthong O',
  },

  // Category 5: NG Sounds
  {
    id: 'ng-001',
    text: 'Singing, ringing, bringing',
    category: 'ng_sounds',
    difficulty: 'medium',
    targetSounds: ['ŋ'],
    tips: 'Keep the NG sound, don\'t drop the G',
  },
  {
    id: 'ng-002',
    text: 'Long song along the road',
    category: 'ng_sounds',
    difficulty: 'medium',
    targetSounds: ['ŋ'],
    tips: 'Complete nasal NG throughout',
  },
  {
    id: 'ng-003',
    text: 'Strong and young',
    category: 'ng_sounds',
    difficulty: 'easy',
    targetSounds: ['ŋ'],
    tips: 'Final NG is a single sound',
  },

  // Category 6: Diphthongs
  {
    id: 'diph-001',
    text: 'Go home and open the phone',
    category: 'diphthongs',
    difficulty: 'medium',
    targetSounds: ['əʊ'],
    tips: 'Glide from O to U sound',
  },
  {
    id: 'diph-002',
    text: 'Make a great date',
    category: 'diphthongs',
    difficulty: 'easy',
    targetSounds: ['eɪ'],
    tips: 'Glide from E to I sound',
  },
  {
    id: 'diph-003',
    text: 'Try my pie',
    category: 'diphthongs',
    difficulty: 'easy',
    targetSounds: ['aɪ'],
    tips: 'Glide from A to I sound',
  },
  {
    id: 'diph-004',
    text: 'Now the brown cow',
    category: 'diphthongs',
    difficulty: 'medium',
    targetSounds: ['aʊ'],
    tips: 'Glide from A to U sound',
  },

  // Category 7: Spelling Pronunciations
  {
    id: 'spell-001',
    text: 'Bomb the calm palm',
    category: 'spelling',
    difficulty: 'hard',
    targetSounds: ['silent-b', 'silent-l'],
    tips: 'B is silent in bomb, L is silent in calm and palm',
  },
  {
    id: 'spell-002',
    text: 'Knife and knee',
    category: 'spelling',
    difficulty: 'easy',
    targetSounds: ['silent-k'],
    tips: 'K is silent before N',
  },
  {
    id: 'spell-003',
    text: 'Climb the thumb',
    category: 'spelling',
    difficulty: 'medium',
    targetSounds: ['silent-b'],
    tips: 'B is silent in climb and thumb',
  },

  // Category 8: Stress Patterns
  {
    id: 'stress-001',
    text: 'Record a record',
    category: 'stress',
    difficulty: 'medium',
    targetSounds: ['stress-shift'],
    tips: 'REcord (verb) vs REcord (noun) - stress shifts',
  },
  {
    id: 'stress-002',
    text: 'Present the present',
    category: 'stress',
    difficulty: 'medium',
    targetSounds: ['stress-shift'],
    tips: 'preSENT (verb) vs PREsent (noun)',
  },
];

export const CATEGORY_LABELS: Record<PromptCategory, string> = {
  th_sounds: 'TH Sounds',
  consonant_clusters: 'Consonant Clusters',
  final_consonants: 'Final Consonants',
  vowel_pairs: 'Vowel Pairs',
  ng_sounds: 'NG Sounds',
  diphthongs: 'Diphthongs',
  spelling: 'Silent Letters',
  stress: 'Stress Patterns',
};

export const CATEGORY_DESCRIPTIONS: Record<PromptCategory, string> = {
  th_sounds: 'Practice θ and ð sounds (think, they)',
  consonant_clusters: 'Words with multiple consonants together',
  final_consonants: 'Clear endings on words',
  vowel_pairs: 'Distinguish similar vowel sounds',
  ng_sounds: 'Complete nasal NG pronunciation',
  diphthongs: 'Gliding vowel sounds',
  spelling: 'Words with silent letters',
  stress: 'Word stress and rhythm patterns',
};

/**
 * Get a random prompt from a specific category or all prompts
 */
export function getRandomPrompt(category?: PromptCategory): PracticePrompt {
  const filtered = category
    ? PRACTICE_PROMPTS.filter((p) => p.category === category)
    : PRACTICE_PROMPTS;

  if (filtered.length === 0) {
    // Fallback to first prompt if category is empty
    return PRACTICE_PROMPTS[0];
  }

  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}

/**
 * Get a prompt by its ID
 */
export function getPromptById(id: string): PracticePrompt | undefined {
  return PRACTICE_PROMPTS.find((p) => p.id === id);
}

/**
 * Get all available categories
 */
export function getCategories(): PromptCategory[] {
  return Array.from(new Set(PRACTICE_PROMPTS.map((p) => p.category)));
}

/**
 * Get all prompts for a specific category
 */
export function getPromptsByCategory(category: PromptCategory): PracticePrompt[] {
  return PRACTICE_PROMPTS.filter((p) => p.category === category);
}

/**
 * Get prompts filtered by difficulty
 */
export function getPromptsByDifficulty(
  difficulty: 'easy' | 'medium' | 'hard',
  category?: PromptCategory
): PracticePrompt[] {
  let prompts = PRACTICE_PROMPTS;

  if (category) {
    prompts = prompts.filter((p) => p.category === category);
  }

  return prompts.filter((p) => p.difficulty === difficulty);
}
