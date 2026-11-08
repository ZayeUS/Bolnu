export const PATH_ART = {
  momo: require('@/assets/images/path/momo.png'),
  'sel-roti': require('@/assets/images/path/sel-roti.png'),
  chiya: require('@/assets/images/path/chiya.png'),
  'dal-bhat': require('@/assets/images/path/dal-bhat.png'),
  dhai: require('@/assets/images/path/dhai.png'),
  saag: require('@/assets/images/path/saag.png'),
  chatamari: require('@/assets/images/path/chatamari.png'),
  thukpa: require('@/assets/images/path/thukpa.png'),
  chest: require('@/assets/images/path/treasure-chest.png'),
  'count-sticker': require('@/assets/images/path/count-sticker.png'),
  'family-sticker': require('@/assets/images/path/family-sticker.png'),
  baba: require('@/assets/images/path/baba.png'),
  aama: require('@/assets/images/path/aama.png'),
  baje: require('@/assets/images/path/baje.png'),
  bajyai: require('@/assets/images/path/bajyai.png'),
  dai: require('@/assets/images/path/dai.png'),
  didi: require('@/assets/images/path/didi.png'),
  bhai: require('@/assets/images/path/bhai.png'),
  bahini: require('@/assets/images/path/bahini.png'),
  kaka: require('@/assets/images/path/kaka.png'),
  kaki: require('@/assets/images/path/kaki.png'),
  n1: require('@/assets/images/path/n1.png'),
  n2: require('@/assets/images/path/n2.png'),
  n3: require('@/assets/images/path/n3.png'),
  n4: require('@/assets/images/path/n4.png'),
  n5: require('@/assets/images/path/n5.png'),
  n6: require('@/assets/images/path/n6.png'),
  n7: require('@/assets/images/path/n7.png'),
  n8: require('@/assets/images/path/n8.png'),
  n9: require('@/assets/images/path/n9.png'),
  n10: require('@/assets/images/path/n10.png'),
} as const;

export type ArtKey = keyof typeof PATH_ART;

export function pathArt(key: string) {
  if (key in PATH_ART) return PATH_ART[key as ArtKey];
  return PATH_ART.momo;
}

export const MEDAL_ART = {
  'feast-medal': require('@/assets/images/medals/feast-medal.png'),
  'count-medal': require('@/assets/images/medals/count-medal.png'),
  'family-medal': require('@/assets/images/medals/family-medal.png'),
} as const;

export type MedalArtKey = keyof typeof MEDAL_ART;

export function medalArt(key: string) {
  if (key in MEDAL_ART) return MEDAL_ART[key as MedalArtKey];
  return MEDAL_ART['feast-medal'];
}
