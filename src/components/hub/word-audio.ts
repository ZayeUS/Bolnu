import type { AudioSource } from 'expo-audio';

const CLIPS: Record<string, AudioSource> = {
  Momo: require('@/assets/sounds/momo.mp3'),
  'Sel Roti': require('@/assets/sounds/sel-roti.mp3'),
  Chiya: require('@/assets/sounds/chiya.mp3'),
  'Dal Bhat': require('@/assets/sounds/dal-bhat.mp3'),
  Dhai: require('@/assets/sounds/dhai.mp3'),
  Saag: require('@/assets/sounds/saag.mp3'),
  Chatamari: require('@/assets/sounds/chatamari.mp3'),
  Thukpa: require('@/assets/sounds/thukpa.mp3'),
  Sticker: require('@/assets/sounds/sticker.mp3'),
  Numbers: require('@/assets/sounds/anka.mp3'),
  Feast: require('@/assets/sounds/feast.mp3'),
  Dad: require('@/assets/sounds/baba.mp3'),
  Mom: require('@/assets/sounds/aama.mp3'),
  Grandpa: require('@/assets/sounds/baje.mp3'),
  Grandma: require('@/assets/sounds/bajyai.mp3'),
  'Big Brother': require('@/assets/sounds/dai.mp3'),
  'Big Sister': require('@/assets/sounds/didi.mp3'),
  'Little Brother': require('@/assets/sounds/bhai.mp3'),
  'Little Sister': require('@/assets/sounds/bahini.mp3'),
  Uncle: require('@/assets/sounds/kaka.mp3'),
  Aunt: require('@/assets/sounds/kaki.mp3'),
  Family: require('@/assets/sounds/pariwar.mp3'),
  'Family Medal': require('@/assets/sounds/family-medal.mp3'),
  '1': require('@/assets/sounds/n1.mp3'),
  '2': require('@/assets/sounds/n2.mp3'),
  '3': require('@/assets/sounds/n3.mp3'),
  '4': require('@/assets/sounds/n4.mp3'),
  '5': require('@/assets/sounds/n5.mp3'),
  '6': require('@/assets/sounds/n6.mp3'),
  '7': require('@/assets/sounds/n7.mp3'),
  '8': require('@/assets/sounds/n8.mp3'),
  '9': require('@/assets/sounds/n9.mp3'),
  '10': require('@/assets/sounds/n10.mp3'),
};

const ASK: Record<string, AudioSource> = {
  Momo: require('@/assets/sounds/ask-momo.mp3'),
  'Sel Roti': require('@/assets/sounds/ask-sel-roti.mp3'),
  Chiya: require('@/assets/sounds/ask-chiya.mp3'),
  'Dal Bhat': require('@/assets/sounds/ask-dal-bhat.mp3'),
  Dhai: require('@/assets/sounds/ask-dhai.mp3'),
  Saag: require('@/assets/sounds/ask-saag.mp3'),
  Chatamari: require('@/assets/sounds/ask-chatamari.mp3'),
  Thukpa: require('@/assets/sounds/ask-thukpa.mp3'),
  Dad: require('@/assets/sounds/ask-baba.mp3'),
  Mom: require('@/assets/sounds/ask-aama.mp3'),
  Grandpa: require('@/assets/sounds/ask-baje.mp3'),
  Grandma: require('@/assets/sounds/ask-bajyai.mp3'),
  'Big Brother': require('@/assets/sounds/ask-dai.mp3'),
  'Big Sister': require('@/assets/sounds/ask-didi.mp3'),
  'Little Brother': require('@/assets/sounds/ask-bhai.mp3'),
  'Little Sister': require('@/assets/sounds/ask-bahini.mp3'),
  Uncle: require('@/assets/sounds/ask-kaka.mp3'),
  Aunt: require('@/assets/sounds/ask-kaki.mp3'),
  '1': require('@/assets/sounds/ask-n1.mp3'),
  '2': require('@/assets/sounds/ask-n2.mp3'),
  '3': require('@/assets/sounds/ask-n3.mp3'),
  '4': require('@/assets/sounds/ask-n4.mp3'),
  '5': require('@/assets/sounds/ask-n5.mp3'),
  '6': require('@/assets/sounds/ask-n6.mp3'),
  '7': require('@/assets/sounds/ask-n7.mp3'),
  '8': require('@/assets/sounds/ask-n8.mp3'),
  '9': require('@/assets/sounds/ask-n9.mp3'),
  '10': require('@/assets/sounds/ask-n10.mp3'),
};

export function wordAudio(english: string): AudioSource | null {
  return CLIPS[english] ?? null;
}

export function askAudio(english: string): AudioSource | null {
  return ASK[english] ?? null;
}
