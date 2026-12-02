import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  type ColorValue,
  type ScrollViewProps,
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
  /**
   * Wraps children in a ScrollView for long forms and content that must move
   * with the keyboard. Defaults to false so existing screens keep their layout.
   */
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
  keyboardDismissMode?: ScrollViewProps['keyboardDismissMode'];
  showsVerticalScrollIndicator?: boolean;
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
  scrollable = false,
  contentContainerStyle,
  keyboardShouldPersistTaps = 'handled',
  keyboardDismissMode = 'on-drag',
  showsVerticalScrollIndicator = true,
}: ScreenProps) {
  const resolvedBehavior =
    keyboardBehavior ?? (Platform.OS === 'ios' ? 'padding' : 'height');

  // On iOS, a scrollable screen uses ScrollView's automaticallyAdjustKeyboardInsets
  // when keyboardAvoiding is enabled. Combining that with KeyboardAvoidingView
  // would apply the keyboard inset twice.
  const useIOSScrollKeyboardInsets =
    scrollable && keyboardAvoiding && Platform.OS === 'ios';
  const useKeyboardAvoidingView =
    keyboardAvoiding && !useIOSScrollKeyboardInsets;

  const body = scrollable ? (
    <ScrollView
      style={[styles.flex, backgroundColor != null && { backgroundColor }]}
      contentContainerStyle={[styles.grow, contentContainerStyle]}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      keyboardDismissMode={keyboardDismissMode}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      automaticallyAdjustKeyboardInsets={useIOSScrollKeyboardInsets}
      bounces
    >
      {children}
    </ScrollView>
  ) : (
    children
  );

  const content = useKeyboardAvoidingView ? (
    <KeyboardAvoidingView
      style={[styles.flex, backgroundColor != null && { backgroundColor }]}
      behavior={resolvedBehavior}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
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
  grow: {
    flexGrow: 1,
  },
});
