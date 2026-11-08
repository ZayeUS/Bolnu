import { useState } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, palette } from '@/constants/theme';
import { touch, type TouchKind } from '@/lib/touch';

const BUTTON_HEIGHT = 52;
const BUTTON_RADIUS = 16;
const CRIMSON_LIP = '#B42332';

type AuthButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: 'primary' | 'secondary';
  feedback?: TouchKind;
  style?: StyleProp<ViewStyle>;
};

export function AuthButton({
  label,
  variant = 'primary',
  feedback = 'tap',
  disabled,
  style,
  onPressIn,
  onPressOut,
  ...rest
}: AuthButtonProps) {
  const primary = variant === 'primary';
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={(event) => {
        setPressed(true);
        if (!disabled) touch(feedback);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
      }}
      style={[
        styles.base,
        primary ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
      {...rest}>
      <Text
        style={[
          styles.label,
          primary ? styles.primaryLabel : styles.secondaryLabel,
          disabled && styles.disabledLabel,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: BUTTON_HEIGHT,
    borderRadius: BUTTON_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
  },
  primary: {
    backgroundColor: palette.danfe.crimson,
    borderBottomColor: CRIMSON_LIP,
  },
  secondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderBottomWidth: 2,
  },
  disabled: {
    backgroundColor: '#E5E5E5',
    borderBottomColor: '#E5E5E5',
  },
  pressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 0,
  },
  label: {
    fontFamily: Fonts.rounded,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
  secondaryLabel: {
    color: palette.danfe.crimson,
  },
  disabledLabel: {
    color: '#AFAFAF',
  },
});
