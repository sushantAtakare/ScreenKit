import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from '../index';

jest.mock('react-native', () => {
  const React = require('react') as typeof import('react');
  const actual = jest.requireActual(
    'react-native'
  ) as typeof import('react-native');

  function StatusBarMock(props: { barStyle?: string; hidden?: boolean }) {
    return React.createElement(actual.View, {
      testID: 'status-bar',
      accessibilityLabel: props.barStyle,
      accessibilityState: { disabled: props.hidden === true },
    });
  }

  function KeyboardAvoidingViewMock(props: {
    children?: ReactNode;
    behavior?: string;
    keyboardVerticalOffset?: number;
    style?: object;
  }) {
    return React.createElement(
      actual.View,
      {
        testID: 'keyboard-avoiding-view',
        style: props.style,
        accessibilityHint: props.behavior,
        accessibilityValue: {
          text: String(props.keyboardVerticalOffset ?? 0),
        },
      },
      props.children
    );
  }

  function ScrollViewMock(props: {
    children?: ReactNode;
    style?: object;
    contentContainerStyle?: object;
    keyboardShouldPersistTaps?: string;
    keyboardDismissMode?: string;
    showsVerticalScrollIndicator?: boolean;
    automaticallyAdjustKeyboardInsets?: boolean;
  }) {
    return React.createElement(
      actual.View,
      {
        testID: 'screen-scroll-view',
        style: props.style,
        accessibilityLabel: [
          props.keyboardShouldPersistTaps ?? '',
          props.keyboardDismissMode ?? '',
          props.automaticallyAdjustKeyboardInsets
            ? 'auto-insets'
            : 'no-auto-insets',
          props.showsVerticalScrollIndicator === false
            ? 'hide-indicator'
            : 'show-indicator',
        ].join('|'),
        accessibilityValue: {
          text: JSON.stringify(props.contentContainerStyle ?? null),
        },
      },
      props.children
    );
  }

  return new Proxy(actual, {
    get(target, prop, receiver) {
      if (prop === 'StatusBar') {
        return StatusBarMock;
      }

      if (prop === 'KeyboardAvoidingView') {
        return KeyboardAvoidingViewMock;
      }

      if (prop === 'ScrollView') {
        return ScrollViewMock;
      }

      return Reflect.get(target, prop, receiver);
    },
  });
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react') as typeof import('react');
  const { View: RNView } =
    require('react-native') as typeof import('react-native');

  function SafeAreaViewMock(props: {
    children?: ReactNode;
    edges?: string[];
    style?: object;
  }) {
    return React.createElement(
      RNView,
      {
        style: props.style,
        testID: 'safe-area-view',
        accessibilityLabel: Array.isArray(props.edges)
          ? props.edges.join(',')
          : undefined,
      },
      props.children
    );
  }

  return {
    SafeAreaProvider: ({ children }: { children?: ReactNode }) => children,
    SafeAreaView: SafeAreaViewMock,
  };
});

function flattenStyle(style: unknown): Record<string, unknown> {
  return StyleSheet.flatten(style as object) as Record<string, unknown>;
}

function setPlatformOS(os: 'ios' | 'android') {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    get: () => os,
  });
}

async function renderScreen(ui: ReactElement) {
  return render(ui, {
    wrapper: ({ children }) => <SafeAreaProvider>{children}</SafeAreaProvider>,
  });
}

describe('Screen', () => {
  beforeEach(() => {
    setPlatformOS('ios');
  });

  it('renders children by default without a ScrollView', async () => {
    await renderScreen(
      <Screen>
        <Text>Hello ScreenKit</Text>
      </Screen>
    );

    expect(screen.getByText('Hello ScreenKit')).toBeTruthy();
    expect(screen.queryByTestId('keyboard-avoiding-view')).toBeNull();
    expect(screen.queryByTestId('screen-scroll-view')).toBeNull();
  });

  it('applies backgroundColor to the root safe area view', async () => {
    await renderScreen(
      <Screen backgroundColor="#112233">
        <Text>Colored</Text>
      </Screen>
    );

    expect(
      flattenStyle(screen.getByTestId('safe-area-view').props.style)
    ).toMatchObject({
      flex: 1,
      backgroundColor: '#112233',
    });
  });

  it('forwards status bar style and visibility', async () => {
    await renderScreen(
      <Screen statusBarStyle="light-content" statusBarHidden>
        <Text>Status</Text>
      </Screen>
    );

    const statusBar = screen.getByTestId('status-bar');
    expect(statusBar.props.accessibilityLabel).toBe('light-content');
    expect(statusBar.props.accessibilityState).toMatchObject({
      disabled: true,
    });
  });

  it('does not wrap content when keyboardAvoiding is disabled', async () => {
    await renderScreen(
      <Screen keyboardAvoiding={false}>
        <Text>No keyboard</Text>
      </Screen>
    );

    expect(screen.queryByTestId('keyboard-avoiding-view')).toBeNull();
  });

  it('uses KeyboardAvoidingView with platform defaults when enabled', async () => {
    setPlatformOS('ios');
    const iosRender = await renderScreen(
      <Screen keyboardAvoiding>
        <Text>iOS keyboard</Text>
      </Screen>
    );

    let keyboardView = screen.getByTestId('keyboard-avoiding-view');
    expect(keyboardView.props.accessibilityHint).toBe('padding');
    expect(keyboardView.props.accessibilityValue).toMatchObject({ text: '0' });

    await iosRender.unmount();

    setPlatformOS('android');
    await renderScreen(
      <Screen keyboardAvoiding keyboardVerticalOffset={24}>
        <Text>Android keyboard</Text>
      </Screen>
    );

    keyboardView = screen.getByTestId('keyboard-avoiding-view');
    expect(keyboardView.props.accessibilityHint).toBe('height');
    expect(keyboardView.props.accessibilityValue).toMatchObject({ text: '24' });
  });

  it('respects an explicit keyboardBehavior override', async () => {
    setPlatformOS('android');
    await renderScreen(
      <Screen keyboardAvoiding keyboardBehavior="position">
        <Text>Override</Text>
      </Screen>
    );

    expect(
      screen.getByTestId('keyboard-avoiding-view').props.accessibilityHint
    ).toBe('position');
  });

  it('passes safe-area edges through to SafeAreaView', async () => {
    await renderScreen(
      <Screen edges={['top', 'bottom']}>
        <View>
          <Text>Edges</Text>
        </View>
      </Screen>
    );

    expect(screen.getByTestId('safe-area-view').props.accessibilityLabel).toBe(
      'top,bottom'
    );
  });

  it('defaults edges to all four sides', async () => {
    await renderScreen(
      <Screen>
        <Text>Default edges</Text>
      </Screen>
    );

    expect(screen.getByTestId('safe-area-view').props.accessibilityLabel).toBe(
      'top,right,bottom,left'
    );
  });

  it('does not render a ScrollView when scrollable is false', async () => {
    await renderScreen(
      <Screen scrollable={false}>
        <Text>Static layout</Text>
      </Screen>
    );

    expect(screen.queryByTestId('screen-scroll-view')).toBeNull();
  });

  it('renders a ScrollView when scrollable is true', async () => {
    await renderScreen(
      <Screen scrollable>
        <Text>Scrollable content</Text>
      </Screen>
    );

    expect(screen.getByTestId('screen-scroll-view')).toBeTruthy();
    expect(screen.getByText('Scrollable content')).toBeTruthy();
  });

  it('applies contentContainerStyle to the ScrollView', async () => {
    await renderScreen(
      <Screen scrollable contentContainerStyle={{ paddingBottom: 48 }}>
        <Text>Padded scroll content</Text>
      </Screen>
    );

    const scrollView = screen.getByTestId('screen-scroll-view');
    const contentContainerStyle = JSON.parse(
      scrollView.props.accessibilityValue.text
    );

    expect(contentContainerStyle).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ flexGrow: 1 }),
        expect.objectContaining({ paddingBottom: 48 }),
      ])
    );
  });

  it('uses handled keyboardShouldPersistTaps by default', async () => {
    await renderScreen(
      <Screen scrollable>
        <Text>Default taps</Text>
      </Screen>
    );

    expect(
      screen.getByTestId('screen-scroll-view').props.accessibilityLabel
    ).toContain('handled|');
  });

  it('forwards keyboardShouldPersistTaps and keyboardDismissMode', async () => {
    await renderScreen(
      <Screen
        scrollable
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator={false}
      >
        <Text>Custom scroll props</Text>
      </Screen>
    );

    expect(
      screen.getByTestId('screen-scroll-view').props.accessibilityLabel
    ).toBe('always|none|no-auto-insets|hide-indicator');
  });

  it('uses iOS automaticallyAdjustKeyboardInsets instead of KeyboardAvoidingView when scrollable', async () => {
    setPlatformOS('ios');
    await renderScreen(
      <Screen scrollable keyboardAvoiding>
        <Text>iOS scrollable form</Text>
      </Screen>
    );

    expect(screen.queryByTestId('keyboard-avoiding-view')).toBeNull();
    expect(
      screen.getByTestId('screen-scroll-view').props.accessibilityLabel
    ).toContain('auto-insets');
  });

  it('keeps KeyboardAvoidingView for Android scrollable screens', async () => {
    setPlatformOS('android');
    await renderScreen(
      <Screen scrollable keyboardAvoiding>
        <Text>Android scrollable form</Text>
      </Screen>
    );

    expect(screen.getByTestId('keyboard-avoiding-view')).toBeTruthy();
    expect(
      screen.getByTestId('screen-scroll-view').props.accessibilityLabel
    ).toContain('no-auto-insets');
  });

  it('merges custom style onto the root safe area view', async () => {
    await renderScreen(
      <Screen style={{ paddingHorizontal: 12 }}>
        <Text>Styled root</Text>
      </Screen>
    );

    expect(
      flattenStyle(screen.getByTestId('safe-area-view').props.style)
    ).toMatchObject({
      flex: 1,
      paddingHorizontal: 12,
    });
  });

  it('applies backgroundColor to KeyboardAvoidingView when enabled', async () => {
    setPlatformOS('android');
    await renderScreen(
      <Screen backgroundColor="#abcdef" keyboardAvoiding>
        <Text>Avoiding background</Text>
      </Screen>
    );

    expect(
      flattenStyle(screen.getByTestId('keyboard-avoiding-view').props.style)
    ).toMatchObject({
      flex: 1,
      backgroundColor: '#abcdef',
    });
  });

  it('applies backgroundColor to ScrollView when scrollable', async () => {
    await renderScreen(
      <Screen backgroundColor="#101010" scrollable>
        <Text>Scroll background</Text>
      </Screen>
    );

    expect(
      flattenStyle(screen.getByTestId('screen-scroll-view').props.style)
    ).toMatchObject({
      flex: 1,
      backgroundColor: '#101010',
    });
  });

  it('does not enable iOS keyboard insets when scrollable without keyboardAvoiding', async () => {
    setPlatformOS('ios');
    await renderScreen(
      <Screen scrollable keyboardAvoiding={false}>
        <Text>Scroll only</Text>
      </Screen>
    );

    expect(screen.queryByTestId('keyboard-avoiding-view')).toBeNull();
    expect(
      screen.getByTestId('screen-scroll-view').props.accessibilityLabel
    ).toContain('no-auto-insets');
  });

  it('nests ScrollView inside KeyboardAvoidingView on Android with both options', async () => {
    setPlatformOS('android');
    await renderScreen(
      <Screen
        scrollable
        keyboardAvoiding
        backgroundColor="#224466"
        contentContainerStyle={{ paddingTop: 8 }}
      >
        <Text>Combined android form</Text>
      </Screen>
    );

    const keyboardView = screen.getByTestId('keyboard-avoiding-view');
    const scrollView = screen.getByTestId('screen-scroll-view');

    expect(flattenStyle(keyboardView.props.style)).toMatchObject({
      flex: 1,
      backgroundColor: '#224466',
    });
    expect(flattenStyle(scrollView.props.style)).toMatchObject({
      flex: 1,
      backgroundColor: '#224466',
    });
    expect(JSON.parse(scrollView.props.accessibilityValue.text)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ flexGrow: 1 }),
        expect.objectContaining({ paddingTop: 8 }),
      ])
    );
  });

  it('renders StatusBar without forced style or hidden flags by default', async () => {
    await renderScreen(
      <Screen>
        <Text>Default status bar</Text>
      </Screen>
    );

    const statusBar = screen.getByTestId('status-bar');
    expect(statusBar.props.accessibilityLabel).toBeUndefined();
    expect(statusBar.props.accessibilityState).toMatchObject({
      disabled: false,
    });
  });
});
