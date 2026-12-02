import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  type ColorValue,
  type StatusBarStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

const DEFAULT_EDGES: Edge[] = ['top', 'right', 'bottom', 'left'];

export type ScreenProps = {
  children: ReactNode;
  backgroundColor?: ColorValue;
  statusBarStyle?: StatusBarStyle;
  statusBarHidden?: boolean;
  keyboardAvoiding?: boolean;
  keyboardBehavior?: 'height' | 'position' | 'padding';
  keyboardVerticalOffset?: number;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  backgroundColor,
  statusBarStyle,
  statusBarHidden,
  keyboardAvoiding = false,
  keyboardBehavior,
  keyboardVerticalOffset = 0,
  edges = DEFAULT_EDGES,
  style,
}: ScreenProps) {
  const resolvedBehavior =
    keyboardBehavior ?? (Platform.OS === 'ios' ? 'padding' : 'height');

  const content = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={[styles.flex, backgroundColor != null && { backgroundColor }]}
      behavior={resolvedBehavior}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      {children}
    </KeyboardAvoidingView>
  ) : (
    children
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[
        styles.flex,
        backgroundColor != null && { backgroundColor },
        style,
      ]}
    >
      <StatusBar barStyle={statusBarStyle} hidden={statusBarHidden} />
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
