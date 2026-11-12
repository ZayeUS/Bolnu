export const PATH_ART = {
  momo: require('@/assets/images/path/food/momo.png'),
  'sel-roti': require('@/assets/images/path/food/sel-roti.png'),
  chiya: require('@/assets/images/path/food/chiya.png'),
  'dal-bhat': require('@/assets/images/path/food/dal-bhat.png'),
  dhai: require('@/assets/images/path/food/dhai.png'),
  saag: require('@/assets/images/path/food/saag.png'),
  chatamari: require('@/assets/images/path/food/chatamari.png'),
  thukpa: require('@/assets/images/path/food/thukpa.png'),
  chest: require('@/assets/images/path/shared/treasure-chest.png'),
  'count-sticker': require('@/assets/images/path/numbers/count-sticker.png'),
  'family-sticker': require('@/assets/images/path/family/family-sticker.png'),
  baba: require('@/assets/images/path/family/baba.png'),
  aama: require('@/assets/images/path/family/aama.png'),
  baje: require('@/assets/images/path/family/baje.png'),
  bajyai: require('@/assets/images/path/family/bajyai.png'),
  dai: require('@/assets/images/path/family/dai.png'),
  didi: require('@/assets/images/path/family/didi.png'),
  bhai: require('@/assets/images/path/family/bhai.png'),
  bahini: require('@/assets/images/path/family/bahini.png'),
  kaka: require('@/assets/images/path/family/kaka.png'),
  kaki: require('@/assets/images/path/family/kaki.png'),
  tauko: require('@/assets/images/path/body/tauko.png'),
  aakha: require('@/assets/images/path/body/aakha.png'),
  kaan: require('@/assets/images/path/body/kaan.png'),
  naak: require('@/assets/images/path/body/naak.png'),
  mukh: require('@/assets/images/path/body/mukh.png'),
  haat: require('@/assets/images/path/body/haat.png'),
  khutta: require('@/assets/images/path/body/khutta.png'),
  'body-sticker': require('@/assets/images/path/body/body-sticker.png'),
  n1: require('@/assets/images/path/numbers/n1.png'),
  n2: require('@/assets/images/path/numbers/n2.png'),
  n3: require('@/assets/images/path/numbers/n3.png'),
  n4: require('@/assets/images/path/numbers/n4.png'),
  n5: require('@/assets/images/path/numbers/n5.png'),
  n6: require('@/assets/images/path/numbers/n6.png'),
  n7: require('@/assets/images/path/numbers/n7.png'),
  n8: require('@/assets/images/path/numbers/n8.png'),
  n9: require('@/assets/images/path/numbers/n9.png'),
  n10: require('@/assets/images/path/numbers/n10.png'),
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
  'body-medal': require('@/assets/images/medals/body-medal.png'),
} as const;

export type MedalArtKey = keyof typeof MEDAL_ART;

export function medalArt(key: string) {
  if (key in MEDAL_ART) return MEDAL_ART[key as MedalArtKey];
  return MEDAL_ART['feast-medal'];
}
