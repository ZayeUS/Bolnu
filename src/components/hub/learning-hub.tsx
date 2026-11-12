import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviary } from '@/components/hub/aviary';
import { ConceptShelf } from '@/components/hub/concept-shelf';
import { HubBar, type HubTab } from '@/components/hub/hub-bar';
import { LessonPlayer } from '@/components/hub/lesson-player';
import { PathMap } from '@/components/hub/path-map';
import { StatsHeader } from '@/components/hub/stats-header';
import { StickerBook } from '@/components/hub/sticker-book';
import { StreakCheckIn } from '@/components/hub/streak-check-in';
import { SLIDE_SPRING } from '@/components/motion/springs';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { AuthButton } from '@/components/ui/auth-button';
import { palette } from '@/constants/theme';
import { auth } from '@/lib/firebase';
import { checkIn, completePathNode, fetchPath } from '@/lib/path';
import type { LearningConcept, LearningNode, LearningPath } from '@/types/path';

export function LearningHub({ initialPath = null }: { initialPath?: LearningPath | null }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const slide = useSharedValue(0);
  const [tab, setTab] = useState<HubTab>('map');
  const [pendingTab, setPendingTab] = useState<HubTab | null>(null);
  const [path, setPath] = useState<LearningPath | null>(initialPath);
  const [error, setError] = useState<string | null>(null);
  const [lesson, setLesson] = useState<LearningNode | null>(null);
  const [saving, setSaving] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [walkFromId, setWalkFromId] = useState<number | null>(null);
  const [unitSlug, setUnitSlug] = useState<string | null>(null);
  const scrollRef = useRef<React.ElementRef<typeof ScrollView> | null>(null);
  const viewportHeight = useRef(0);
  const focusedBird = useRef(false);
  const pendingReveal = useRef<number | null>(null);
  const transitioning = useRef(false);
  const [entered, setEntered] = useState(false);
  const pathReady = Boolean(unitSlug && path?.module.slug === unitSlug);

  async function load(slug?: string | null) {
    const user = auth.currentUser;
    if (!user) return;
    setError(null);
    try {
      const idToken = await user.getIdToken();
      const next = await fetchPath(idToken, slug);
      setPath((current) => {
        if (slug || !current?.module.slug) return next;
        return {
          ...current,
          displayName: next.displayName,
          streak: next.streak,
          checkedIn: next.checkedIn,
          stars: next.stars,
          concepts: next.concepts,
          stickers: next.stickers,
          medals: next.medals,
        };
      });
    } catch (loadError) {
      if (slug) setUnitSlug(null);
      setError(loadError instanceof Error ? loadError.message : 'Could not load the path');
    }
  }

  const clearUnit = useCallback(() => {
    setUnitSlug(null);
    setLesson(null);
    setEntered(false);
    void load(null);
  }, []);

  function openConcept(concept: LearningConcept) {
    if (concept.comingSoon) return;
    focusedBird.current = false;
    pendingReveal.current = null;
    scrollY.current = 0;
    setWalkFromId(null);
    setEntered(false);
    slide.value = 0;
    setUnitSlug(concept.slug);
    void load(concept.slug);
  }

  function releaseTransition() {
    transitioning.current = false;
    setPendingTab(null);
  }

  function closeUnit() {
    if (!unitSlug || transitioning.current) return;
    setEntered(false);
    focusedBird.current = false;
    if (reduceMotion || path?.module.slug !== unitSlug) {
      slide.value = 0;
      clearUnit();
      return;
    }
    transitioning.current = true;
    slide.value = withSpring(0, SLIDE_SPRING, (finished) => {
      if (finished) runOnJS(clearUnit)();
      runOnJS(releaseTransition)();
    });
  }

  function showTab(next: HubTab) {
    transitioning.current = false;
    slide.value = 0;
    setPendingTab(null);
    setTab(next);
  }

  function selectTab(next: HubTab) {
    if (transitioning.current || next === tab) {
      if (next === 'map' && tab === 'map' && unitSlug) closeUnit();
      return;
    }
    if (next !== 'map') {
      if (tab === 'map' && unitSlug && pathReady && !reduceMotion) {
        transitioning.current = true;
        setEntered(false);
        setPendingTab(next);
        if (next === 'stickers') void load(null);
        slide.value = withSpring(0, SLIDE_SPRING, (finished) => {
          if (finished) runOnJS(showTab)(next);
          else runOnJS(releaseTransition)();
        });
        return;
      }
      if (next === 'stickers') void load(null);
      showTab(next);
      return;
    }
    setPendingTab(null);
    setTab('map');
    if (!unitSlug) {
      void load(null);
      return;
    }
    slide.value = 0;
    clearUnit();
  }

  const scrollY = useRef(0);

  useEffect(() => {
    if (initialPath) return;
    void load();
  }, [initialPath]);

  useEffect(() => {
    if (!pathReady) return;
    if (reduceMotion) {
      slide.value = 1;
      setEntered(true);
      return;
    }
    slide.value = 0;
    slide.value = withSpring(1, SLIDE_SPRING, (finished) => {
      if (finished) runOnJS(setEntered)(true);
    });
  }, [pathReady, reduceMotion, slide]);

  useEffect(() => {
    if (tab === 'map' && pathReady) return;
    slide.value = 0;
  }, [pathReady, slide, tab]);

  useEffect(() => {
    if (!entered || pendingReveal.current == null || focusedBird.current) return;
    focusedBird.current = true;
    const y = pendingReveal.current;
    if (y <= 200) return;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y, animated: !reduceMotion });
    });
  }, [entered, reduceMotion]);

  useEffect(() => {
    if (tab !== 'map' || !focusedBird.current) return;
    const y = scrollY.current;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y, animated: false });
    });
  }, [tab]);

  const homeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(slide.value, [0, 1], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateX: interpolate(slide.value, [0, 1], [0, -width * 0.16], Extrapolation.CLAMP) }],
  }));
  const pathStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(slide.value, [0, 1], [width, 0], Extrapolation.CLAMP) }],
  }));

  async function finishLesson(mistakes: number) {
    const user = auth.currentUser;
    if (!user || !lesson) return;
    setSaving(true);
    setLessonError(null);
    try {
      const idToken = await user.getIdToken();
      const next = await completePathNode(idToken, lesson.id, mistakes);
      const replay = lesson.status === 'completed';
      const finishedUnit = lesson.prize === 'medal' && !replay;
      setPath(next);
      setLesson(null);
      if (finishedUnit) {
        slide.value = 0;
        setTab('map');
        setWalkFromId(null);
        clearUnit();
      } else if (!replay) {
        setWalkFromId(lesson.id);
        setTab('map');
      } else {
        setWalkFromId(null);
        setTab('map');
      }
    } catch (saveError) {
      setLessonError(saveError instanceof Error ? saveError.message : 'Could not finish that lesson');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatsHeader streak={path?.streak ?? 0} stars={path?.stars ?? 0} />
      {path ? (
        <View style={styles.stage}>
          <Animated.View
            style={[styles.layer, homeStyle]}
            pointerEvents={tab === 'map' && pathReady ? 'none' : 'auto'}>
            <ScrollView
              contentContainerStyle={{ paddingBottom: 128 + insets.bottom }}
              showsVerticalScrollIndicator={false}>
              <HubPanels
                tab={pendingTab ?? tab}
                path={path}
                onOpen={openConcept}
              />
            </ScrollView>
          </Animated.View>
          {tab === 'map' && pathReady && unitSlug ? (
            <Animated.View style={[styles.layer, pathStyle]}>
              <ScrollView
                ref={scrollRef}
                contentContainerStyle={{ paddingBottom: 128 + insets.bottom }}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={32}
                onLayout={(event) => {
                  viewportHeight.current = event.nativeEvent.layout.height;
                }}
                onScroll={(event) => {
                  scrollY.current = event.nativeEvent.contentOffset.y;
                }}>
                <PathMap
                  title={path.module.title}
                  description={path.module.description}
                  displayName={path.displayName}
                  nodes={path.nodes}
                  unitLabel={unitLabel(path, unitSlug)}
                  onBack={closeUnit}
                  walkFromId={walkFromId}
                  onWalkDone={() => setWalkFromId(null)}
                  onRevealBird={(y) => {
                    pendingReveal.current = y;
                    if (!entered) return;
                    const following = walkFromId != null;
                    if (!following && (focusedBird.current || y <= 200)) return;
                    const view = viewportHeight.current || 700;
                    const belowFold = y + 240 > scrollY.current + view - 140;
                    if (following && !belowFold && y >= scrollY.current + 24) return;
                    if (!following) focusedBird.current = true;
                    scrollRef.current?.scrollTo({ y: Math.max(0, y - 28), animated: !reduceMotion });
                  }}
                  onOpen={(node) => {
                    setLessonError(null);
                    setLesson(node);
                  }}
                />
              </ScrollView>
            </Animated.View>
          ) : null}
        </View>
      ) : (
        <View style={styles.loading}>
          {error ? (
            <>
              <Text style={styles.error}>{error}</Text>
              <AuthButton label="TRY AGAIN" onPress={() => void load()} style={styles.retry} />
            </>
          ) : (
            <ActivityIndicator color={palette.danfe.crimson} />
          )}
        </View>
      )}
      <View style={[styles.dock, { bottom: Math.max(insets.bottom, 10) }]}>
        <HubBar tab={pendingTab ?? tab} onChange={selectTab} />
      </View>
      {path && !path.checkedIn && !lesson ? (
        <StreakCheckIn
          streak={path.streak}
          reduceMotion={reduceMotion}
          onCheckIn={async () => {
            const user = auth.currentUser;
            if (!user) throw new Error('Missing Firebase session');
            const next = await checkIn(await user.getIdToken());
            setPath((current) =>
              current
                ? { ...current, streak: next.streak, stars: next.stars, checkedIn: false }
                : { ...next, checkedIn: false },
            );
            return next.streak;
          }}
          onDone={() => setPath((current) => (current ? { ...current, checkedIn: true } : current))}
        />
      ) : null}
      {lesson && path ? (
        <LessonPlayer
          key={lesson.id}
          node={lesson}
          nodes={path.nodes}
          medals={path.medals}
          saving={saving}
          error={lessonError}
          onClose={() => setLesson(null)}
          onComplete={(mistakes) => void finishLesson(mistakes)}
        />
      ) : null}
    </View>
  );
}

function HubPanels({
  tab,
  path,
  onOpen,
}: {
  tab: HubTab;
  path: LearningPath;
  onOpen: (concept: LearningConcept) => void;
}) {
  if (tab === 'aviary') {
    return <Aviary displayName={path.displayName} stickers={path.stickers} medals={path.medals} />;
  }
  if (tab === 'stickers') return <StickerBook stickers={path.stickers} />;
  return <ConceptShelf concepts={path.concepts} onOpen={onOpen} />;
}

function unitLabel(path: LearningPath, slug: string): string {
  const playable = path.concepts.filter((concept) => !concept.comingSoon);
  const index = playable.findIndex((concept) => concept.slug === slug);
  return `Unit ${index >= 0 ? index + 1 : 1}`;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  stage: {
    flex: 1,
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: palette.canvas,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  error: {
    textAlign: 'center',
    color: palette.ink,
    fontSize: 16,
  },
  retry: {
    alignSelf: 'stretch',
  },
  dock: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
});
