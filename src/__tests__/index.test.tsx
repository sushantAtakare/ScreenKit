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

  return new Proxy(actual, {
    get(target, prop, receiver) {
      if (prop === 'StatusBar') {
        return StatusBarMock;
      }

      if (prop === 'KeyboardAvoidingView') {
        return KeyboardAvoidingViewMock;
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

  it('renders children by default', async () => {
    await renderScreen(
      <Screen>
        <Text>Hello ScreenKit</Text>
      </Screen>
    );

    expect(screen.getByText('Hello ScreenKit')).toBeTruthy();
    expect(screen.queryByTestId('keyboard-avoiding-view')).toBeNull();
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
});
