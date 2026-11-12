import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pathArt } from '@/content/path-art';
import { Danfe } from '@/components/mascot/danfe';
import { UnitFinale } from '@/components/hub/unit-finale';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { askAudio, wordAudio } from '@/content/word-audio';
import { ENTER_SPRING, FADE_IN, FADE_OUT, POP_SPRING } from '@/components/motion/springs';
import { AuthButton } from '@/components/ui/auth-button';
import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LearningMedal, LearningNode } from '@/types/path';

const FEAST_MEDAL: LearningMedal = {
  slug: 'feast-medal',
  title: 'Feast Medal',
  nepali: 'भोज पदक',
  phonetic: 'Bhoj pa-dak',
  description: 'For finishing every food on the path.',
  art: 'feast-medal',
  earned: false,
};

const CONFETTI_COLORS = [
  palette.danfe.amber,
  palette.danfe.crimson,
  palette.danfe.teal,
  palette.festival.yellow,
  palette.festival.magenta,
] as const;

const CONFETTI = Array.from({ length: 42 }, (_, index) => ({
  left: (index * 13 + (index % 5) * 6) % 94,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length] ?? palette.danfe.amber,
  delay: (index % 8) * 40 + Math.floor(index / 8) * 90,
  size: index % 4 === 0 ? 18 : index % 4 === 1 ? 10 : 14,
}));

type Stage = 'teach' | 'match' | 'celebrate';

type LessonPlayerProps = {
  node: LearningNode;
  nodes: LearningNode[];
  medals: LearningMedal[];
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onComplete: (mistakes: number) => void;
};

function shuffle(values: string[]): string[] {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = copy[index];
    const other = copy[swap];
    if (current === undefined || other === undefined) continue;
    copy[index] = other;
    copy[swap] = current;
  }
  return copy;
}

function matchChoices(node: LearningNode, nodes: LearningNode[]): string[] {
  const match = node.steps.find((step) => step.exerciseType === 'match');
  const fromStep = match?.choices.filter((art) => art !== node.art) ?? [];
  const extras =
    fromStep.length >= 2
      ? fromStep.slice(0, 2)
      : nodes
          .filter((item) => item.nodeType === 'standard' && item.art !== node.art)
          .map((item) => item.art)
          .slice(0, 2);
  return shuffle([node.art, ...extras]);
}

function starsFor(mistakes: number): number {
  if (mistakes <= 0) return 3;
  if (mistakes === 1) return 2;
  return 1;
}

const NUMBER_NAMES: Record<string, string> = {
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
};

function numberName(english: string): string | null {
  return NUMBER_NAMES[english] ?? null;
}

export function LessonPlayer({ node, nodes, medals, saving, error, onClose, onComplete }: LessonPlayerProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const chest = node.nodeType === 'chest';
  const choices = useMemo(() => matchChoices(node, nodes), [node, nodes]);
  const [stage, setStage] = useState<Stage>('teach');
  const [mistakes, setMistakes] = useState(0);
  const [wrongArt, setWrongArt] = useState<string | null>(null);
  const [rightArt, setRightArt] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clip = wordAudio(node.english);
  const question = askAudio(node.english);
  const spoken = stage === 'match' && question ? question : clip;
  const player = useAudioPlayer(clip, { updateInterval: 200 });
  const cheer = useAudioPlayer(require('@/assets/sounds/congrats.mp3'), { updateInterval: 200 });
  const wordStatus = useAudioPlayerStatus(player);
  const cheerStatus = useAudioPlayerStatus(cheer);
  const audible = wordStatus.playing || cheerStatus.playing;
  const [locked, setLocked] = useState(clip != null);
  const heardPlayback = useRef(false);
  const fade = useSharedValue(1);
  const slide = useSharedValue(0);
  const screen = useSharedValue(reduceMotion ? 1 : 0);
  const screenY = useSharedValue(reduceMotion ? 0 : 28);
  const bar = useSharedValue(0);
  const closing = useRef(false);
  const stageStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: slide.value }],
  }));
  const screenStyle = useAnimatedStyle(() => ({
    opacity: screen.value,
    transform: [{ translateY: screenY.value }],
  }));
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: bar.value }],
  }));

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      screen.value = 1;
      screenY.value = 0;
      return;
    }
    screen.value = withTiming(1, FADE_IN);
    screenY.value = withSpring(0, ENTER_SPRING);
  }, [reduceMotion, screen, screenY]);

  useEffect(() => {
    const next = stage === 'teach' ? 0.34 : stage === 'match' ? 0.72 : 1;
    bar.value = reduceMotion ? next : withSpring(next, { duration: 420, dampingRatio: 0.9 });
  }, [bar, reduceMotion, stage]);

  useEffect(() => {
    if (!audible) return;
    heardPlayback.current = true;
    setLocked(true);
  }, [audible]);

  useEffect(() => {
    if (!locked) {
      heardPlayback.current = false;
      return;
    }
    if (audible) return;
    if (heardPlayback.current) {
      setLocked(false);
      return;
    }
    const giveUp = setTimeout(() => {
      if (!heardPlayback.current) setLocked(false);
    }, 2500);
    return () => clearTimeout(giveUp);
  }, [audible, locked]);

  const played = useRef<string | null>(null);

  useEffect(() => {
    if (!spoken || stage === 'celebrate') return;
    const key = `${node.id}-${stage}`;
    if (played.current === key) return;
    played.current = key;
    heardPlayback.current = false;
    setLocked(true);
    player.replace(spoken);
    player.play();
  }, [node.id, player, spoken, stage]);

  useEffect(() => {
    if (stage !== 'celebrate') return;
    heardPlayback.current = false;
    setLocked(true);
    player.pause();
    void cheer.seekTo(0).then(() => {
      cheer.play();
    });
  }, [cheer, player, stage]);

  function later(run: () => void, delay: number) {
    const timer = setTimeout(run, delay);
    timers.current.push(timer);
  }

  function arrive() {
    if (reduceMotion) return;
    fade.value = 0;
    slide.value = 18;
    fade.value = withTiming(1, FADE_IN);
    slide.value = withSpring(0, ENTER_SPRING);
  }

  function leaveThen(next: () => void, incoming = true) {
    if (reduceMotion) {
      next();
      return;
    }
    fade.value = withTiming(0, FADE_OUT);
    slide.value = withTiming(-16, FADE_OUT);
    later(() => {
      next();
      if (incoming) arrive();
    }, FADE_OUT.duration);
  }

  function reopenLesson() {
    closing.current = false;
    screen.value = 1;
    screenY.value = 0;
  }

  function leaveScreen(next: () => void) {
    if (closing.current) return;
    if (reduceMotion) {
      next();
      return;
    }
    closing.current = true;
    screen.value = withTiming(0, FADE_OUT, (finished) => {
      if (finished) runOnJS(next)();
      else runOnJS(reopenLesson)();
    });
    screenY.value = withTiming(18, FADE_OUT);
  }

  function requestClose() {
    if (saving || locked) return;
    leaveScreen(onClose);
  }

  function hear() {
    if (!spoken || locked) return;
    touch('tap');
    heardPlayback.current = false;
    setLocked(true);
    player.replace(spoken);
    void player.seekTo(0).then(() => {
      player.play();
    });
  }

  function pick(art: string) {
    if (locked || wrongArt || rightArt) return;
    if (art === node.art) {
      touch('success');
      setRightArt(art);
      heardPlayback.current = false;
      setLocked(true);
      later(() => {
        setStage('celebrate');
        arrive();
      }, reduceMotion ? 0 : 380);
      return;
    }
    touch('wrong');
    setMistakes((count) => count + 1);
    setWrongArt(art);
    later(() => setWrongArt((current) => (current === art ? null : current)), 480);
  }

  const meaning = numberName(node.english);
  const earned = chest ? 0 : starsFor(mistakes);
  const unitMedal =
    node.prize === 'medal' ? (medals.find((medal) => medal.slug === node.medalSlug) ?? FEAST_MEDAL) : null;
  const headline = unitMedal
    ? unitMedal.title
    : chest
      ? 'A new sticker!'
      : earned === 3
        ? 'Perfect!'
        : earned === 2
          ? 'Nice work!'
          : 'You did it!';
  const detail = unitMedal
    ? unitMedal.description
    : chest
      ? 'It is waiting in your sticker book.'
      : earned === 3
        ? 'You matched it on the first try.'
        : `${earned} bright stars.`;

  return (
    <Animated.View
      style={[styles.screen, screenStyle, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close lesson"
          disabled={saving || locked}
          onPress={requestClose}
          onPressIn={() => touch('tap')}
          style={[styles.close, locked && styles.blocked]}>
          <Text style={styles.closeLabel}>×</Text>
        </Pressable>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, fillStyle]} />
        </View>
      </View>

      <Animated.View style={[styles.stage, stageStyle]}>
      {stage === 'teach' ? (
        <View style={styles.teach}>
          <View style={styles.leadRow}>
            <Danfe mood="idle" speaking={audible} width={64} height={76} reduceMotion={reduceMotion} />
            <Text style={[styles.promptLead, styles.leadBeside]}>{chest ? 'Open the chest' : 'Say it with me'}</Text>
          </View>
          <View style={styles.teachBody}>
            <Image source={pathArt(node.art)} style={styles.hero} contentFit="contain" transition={0} />
            <Text style={styles.nepali}>{node.nepali}</Text>
            <Text style={styles.phonetic}>{node.phonetic}</Text>
            <Text style={styles.english}>{node.english}</Text>
            {clip ? <HearButton disabled={locked} onPress={hear} /> : null}
          </View>
        </View>
      ) : null}

      {stage === 'match' ? (
        <View style={styles.match}>
          <View style={styles.leadRow}>
            <Danfe
              mood={wrongArt ? 'wrong' : rightArt ? 'hop' : 'idle'}
              speaking={audible}
              width={64}
              height={76}
              reduceMotion={reduceMotion}
            />
            <Text style={[styles.promptLead, styles.leadBeside]}>Tap the picture</Text>
          </View>
          <View style={styles.matchBody}>
            {meaning ? (
              <View style={styles.promptLine}>
                <Text style={[styles.prompt, styles.promptInline]}>{node.nepali}</Text>
                <Text style={[styles.promptEnglish, styles.promptInline]}>{meaning}</Text>
              </View>
            ) : (
              <>
                <Text style={styles.prompt}>{node.nepali}</Text>
                <Text style={styles.promptEnglish}>{node.english}</Text>
              </>
            )}
            {clip ? <HearButton disabled={locked} onPress={hear} /> : null}
            <View style={styles.choices}>
              {choices.map((art) => (
                <Choice
                  key={art}
                  art={art}
                  label={labelFor(art, nodes, node)}
                  meaning={numberName(nodes.find((item) => item.art === art)?.english ?? '')}
                  state={rightArt === art ? 'right' : wrongArt === art ? 'wrong' : 'idle'}
                  disabled={locked}
                  reduceMotion={reduceMotion}
                  onPress={() => pick(art)}
                />
              ))}
            </View>
            <Text style={styles.hint}>{wrongArt ? 'Try another picture.' : ' '}</Text>
          </View>
        </View>
      ) : null}

      {stage === 'celebrate' ? (
        <View style={styles.body}>
          {unitMedal ? (
            <UnitFinale medal={unitMedal} reduceMotion={reduceMotion} />
          ) : chest ? (
            <>
              <Confetti reduceMotion={reduceMotion} />
              <Image source={pathArt(node.art)} style={styles.stickerPrize} contentFit="contain" transition={0} />
              <Text style={styles.headline}>{headline}</Text>
              <Text style={styles.nepali}>{node.nepali}</Text>
              <Text style={styles.detail}>{detail}</Text>
            </>
          ) : (
            <>
              <Confetti reduceMotion={reduceMotion} />
              <Danfe mood="cheer" width={240} height={240} reduceMotion={reduceMotion} />
              <Text style={styles.headline}>{headline}</Text>
              <Text style={styles.detail}>{detail}</Text>
              <View style={styles.starRow}>
                {[0, 1, 2].map((index) => (
                  <PopStar key={index} index={index} filled={index < earned} reduceMotion={reduceMotion} />
                ))}
              </View>
            </>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : null}
      </Animated.View>

      {stage !== 'match' ? (
        <AuthButton
          label={saving ? 'SAVING' : stage === 'teach' && !chest ? 'CONTINUE' : stage === 'teach' ? 'OPEN CHEST' : 'CONTINUE'}
          disabled={saving || locked}
          feedback="success"
          onPress={() => {
            if (locked) return;
            if (stage === 'teach') {
              const nextPlays = chest || clip != null;
              if (nextPlays) setLocked(true);
              leaveThen(() => setStage(chest ? 'celebrate' : 'match'));
              return;
            }
            leaveScreen(() => onComplete(chest ? 0 : mistakes));
          }}
          style={styles.action}
        />
      ) : null}
      {locked ? <View pointerEvents="auto" style={styles.lock} /> : null}
    </Animated.View>
  );
}

function HearButton({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Hear the word"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.hear, pressed && !disabled && styles.hearPressed, disabled && styles.blocked]}>
      <SymbolView
        name={{ ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' }}
        size={30}
        tintColor="#FFFFFF"
        weight="bold"
      />
    </Pressable>
  );
}

function labelFor(art: string, nodes: LearningNode[], current: LearningNode): string {
  const match = nodes.find((node) => node.art === art);
  if (match && /^\d+$/.test(match.english)) return match.nepali;
  return match?.english ?? (art === current.art ? current.english : art);
}

function Choice({
  art,
  label,
  meaning,
  state,
  disabled,
  reduceMotion,
  onPress,
}: {
  art: string;
  label: string;
  meaning: string | null;
  state: 'idle' | 'wrong' | 'right';
  disabled: boolean;
  reduceMotion: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const shift = useSharedValue(0);

  useEffect(() => {
    if (state !== 'wrong' || reduceMotion) {
      shift.value = 0;
      return;
    }
    shift.value = withSequence(
      withTiming(-8, { duration: 45 }),
      withTiming(8, { duration: 45 }),
      withTiming(-4, { duration: 35 }),
      withTiming(0, { duration: 35 }),
    );
  }, [reduceMotion, shift, state]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));

  return (
    <Animated.View style={style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={meaning ? `${label}, ${meaning}` : label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={[
          styles.choice,
          state === 'right' && styles.choiceRight,
          state === 'wrong' && styles.choiceWrong,
          pressed && !disabled && styles.choicePressed,
          disabled && styles.blocked,
        ]}>
        <Image source={pathArt(art)} style={styles.choiceArt} contentFit="contain" transition={0} />
        <Text style={styles.choiceLabel}>{label}</Text>
        {meaning ? <Text style={styles.choiceMeaning}>{meaning}</Text> : null}
      </Pressable>
    </Animated.View>
  );
}

function PopStar({
  index,
  filled,
  reduceMotion,
}: {
  index: number;
  filled: boolean;
  reduceMotion: boolean;
}) {
  const scale = useSharedValue(filled && reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!filled) return;
    if (reduceMotion) {
      scale.value = 1;
      return;
    }
    scale.value = withDelay(160 + index * 140, withSpring(1, POP_SPRING));
  }, [filled, index, reduceMotion, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View style={styles.starSlot}>
      <Text style={[styles.bigStar, styles.starEmpty]}>★</Text>
      {filled ? <Animated.Text style={[styles.bigStar, styles.starFill, style]}>★</Animated.Text> : null}
    </View>
  );
}

function Confetti({ reduceMotion }: { reduceMotion: boolean }) {
  if (reduceMotion) return null;
  return (
    <View pointerEvents="none" style={styles.confetti}>
      {CONFETTI.map((piece, index) => (
        <ConfettiPiece
          key={index}
          left={piece.left}
          color={piece.color}
          delay={piece.delay}
          size={piece.size}
        />
      ))}
    </View>
  );
}

function ConfettiPiece({
  left,
  color,
  delay,
  size,
}: {
  left: number;
  color: string;
  delay: number;
  size: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }));
  }, [delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.2 ? progress.value / 0.2 : 1 - Math.max(0, progress.value - 0.72) / 0.28,
    transform: [{ translateY: -12 + progress.value * 460 }, { rotate: `${progress.value * 220}deg` }],
  }));

  return (
    <View style={[styles.pieceSlot, { left: `${left}%` }]}>
      <Animated.View style={[styles.piece, { backgroundColor: color, width: size, height: size }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: palette.canvas,
    paddingHorizontal: 20,
    zIndex: 5,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  blocked: {
    opacity: 0.45,
  },
  lock: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 8,
  },
  closeLabel: {
    marginTop: -2,
    fontSize: 28,
    lineHeight: 30,
    color: '#8E8BB0',
  },
  track: {
    flex: 1,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F3E2C4',
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: 14,
    borderRadius: 7,
    backgroundColor: palette.danfe.amber,
    transformOrigin: 'left center',
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    flex: 1,
  },
  teach: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 18,
  },
  teachBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  match: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 18,
  },
  matchBody: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  promptLead: {
    fontFamily: Fonts.rounded,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    textAlign: 'center',
    color: palette.danfe.crimson,
  },
  leadBeside: {
    flexShrink: 1,
    textAlign: 'left',
  },
  hero: {
    width: 216,
    height: 216,
    marginTop: 8,
  },
  nepali: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '800',
    color: palette.ink,
  },
  phonetic: {
    fontFamily: Fonts.rounded,
    fontSize: 18,
    color: '#6E6A92',
  },
  english: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '800',
    color: palette.danfe.indigo,
  },
  hear: {
    marginTop: 18,
    width: 76,
    height: 68,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.danfe.amber,
    borderBottomWidth: 6,
    borderBottomColor: '#E0860A',
  },
  hearPressed: {
    transform: [{ translateY: 4 }],
    borderBottomWidth: 2,
  },
  promptLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  prompt: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '800',
    color: palette.ink,
  },
  promptInline: {
    marginTop: 0,
  },
  promptEnglish: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: palette.danfe.indigo,
  },
  choices: {
    alignSelf: 'stretch',
    gap: 10,
    marginTop: 18,
  },
  choice: {
    minHeight: 84,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 3,
    borderBottomWidth: 5,
    borderColor: '#F3E2C4',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  choiceRight: {
    borderColor: palette.danfe.teal,
    backgroundColor: '#EFFFF8',
  },
  choiceWrong: {
    borderColor: palette.coral,
    backgroundColor: '#FFF1F3',
  },
  choicePressed: {
    transform: [{ translateY: 2 }, { scale: 0.98 }],
    borderBottomWidth: 3,
  },
  choiceArt: {
    width: 64,
    height: 64,
  },
  choiceLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 20,
    fontWeight: '800',
    color: palette.ink,
  },
  choiceMeaning: {
    fontFamily: Fonts.rounded,
    fontSize: 20,
    fontWeight: '800',
    color: palette.danfe.indigo,
  },
  hint: {
    minHeight: 22,
    marginTop: 12,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    fontWeight: '700',
    color: palette.coral,
  },
  headline: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    color: palette.danfe.amber,
  },
  detail: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    color: '#4A476E',
  },
  starRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  starSlot: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigStar: {
    fontSize: 48,
    lineHeight: 52,
    color: palette.danfe.amber,
  },
  starEmpty: {
    color: '#E7D3A4',
  },
  starFill: {
    position: 'absolute',
  },
  stickerPrize: {
    width: 220,
    height: 220,
  },
  error: {
    marginTop: 10,
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 14,
    color: palette.coral,
  },
  action: {
    alignSelf: 'stretch',
  },
  confetti: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pieceSlot: {
    position: 'absolute',
    top: 0,
  },
  piece: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
});
