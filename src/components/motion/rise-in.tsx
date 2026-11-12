import { useEffect, type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ENTER_SPRING, FADE_IN } from '@/components/motion/springs';
import { useReduceMotion } from '@/hooks/use-reduce-motion';

type RiseInProps = {
  children: ReactNode;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
};

export function RiseIn({ children, delay = 0, distance = 16, style }: RiseInProps) {
  const reduceMotion = useReduceMotion();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const shift = useSharedValue(reduceMotion ? 0 : distance);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(opacity);
      cancelAnimation(shift);
      opacity.value = 1;
      shift.value = 0;
      return;
    }
    opacity.value = withDelay(delay, withTiming(1, FADE_IN));
    shift.value = withDelay(delay, withSpring(0, ENTER_SPRING));
  }, [delay, distance, opacity, reduceMotion, shift]);

  const animated = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: shift.value }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
