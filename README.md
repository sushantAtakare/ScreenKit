# @sush007/react-native-screenkit

A small React Native toolkit for building consistent screens with safe-area handling, status bar control, keyboard avoidance, and optional scrolling for long forms.

`Screen` is the first production component. It wraps common layout concerns so each screen does not re-implement the same safe-area, status bar, and keyboard boilerplate.

## Features

- Safe-area insets via [`react-native-safe-area-context`](https://github.com/AppAndFlow/react-native-safe-area-context)
- Status bar style and visibility control
- Optional keyboard avoidance with platform defaults
- Optional `ScrollView` support for long forms
- Backward-compatible non-scrollable layout by default
- TypeScript types included
- Compatible with Android edge-to-edge layouts that rely on safe-area insets

## Supported platforms

- Android
- iOS

The package is a JavaScript library. Native safe-area support comes from the `react-native-safe-area-context` peer dependency.

## React Native compatibility

ScreenKit does **not** ship its own native Android/iOS modules. Compatibility is determined by:

- React Native JavaScript APIs used by `Screen`
- the `react-native-safe-area-context` peer dependency
- the versions exercised by this repository's example app and CI

### Peer dependency ranges

| Package | Peer range | Basis |
| ------- | ---------- | ----- |
| `react-native` | `>=0.68.0` | `ScrollView`'s `automaticallyAdjustKeyboardInsets` (used for iOS scrollable + keyboard-avoiding screens) shipped in React Native 0.68 |
| `react` | `*` | Follow the React version required by your React Native release |
| `react-native-safe-area-context` | `>=4.0.0` | `SafeAreaView` / `edges` API used by `Screen` |

These peer ranges describe the API floor. They are **not** a claim that every version in the range is CI-tested.

### Verified versions

| React Native | React | Validation | Status |
| ------------ | ----- | ---------- | ------ |
| `0.88.0` | `19.3.0` | Local Jest + typecheck + lint + Bob build; example app dependencies; GitHub Actions quality job | **Verified** |

No other React Native minor versions are currently verified in this repository.

### Untested versions

| Range | Status |
| ----- | ------ |
| React Native `0.68`–`0.87` | Untested. May work because the public APIs used by ScreenKit exist, but this repo does not install, typecheck, or test those versions. |
| React Native `> 0.88.0` | Untested until added to the example app and CI matrix. |

### Architecture support

| Architecture | Evidence | Claim |
| ------------ | -------- | ----- |
| New Architecture | Example app sets `newArchEnabled=true` | Used by the example host app. ScreenKit itself is JS-only, so Fabric/TurboModule behavior depends primarily on React Native and `react-native-safe-area-context`. |
| Old Architecture | No CI or example configuration with `newArchEnabled=false` | **Not verified** |

Do not treat Jest results as proof of New Architecture or Old Architecture native behavior.

### Native build coverage

| Target | In repository | In GitHub Actions today |
| ------ | ------------- | ----------------------- |
| Android example build | Example app exists (`yarn example android` / `build:android`) | Debug APK job (`assembleDebug`, arm64-v8a, New Architecture). Compiles and packages the example; does **not** prove physical-device keyboard behavior. |
| iOS example build | Example app exists (`yarn example ios` / `build:ios`) | Simulator Debug build on `macos-15` with Xcode 26.2 (`generic/platform=iOS Simulator`). Compiles and packages the example; does **not** prove physical iPhone keyboard behavior. `Podfile.lock` is not committed yet, so CI resolves pods from the Podfile. |
| Device / emulator keyboard & insets | Manual testing recommended | Not automated |

A multi-version React Native install matrix is not enabled yet because this monorepo uses one Yarn 4 lockfile pinned to React Native `0.88.0` and matching `@react-native/*` tooling. Expanding CI to additional RN versions requires isolated installs or additional lockfiles; inventing that without infrastructure would produce false confidence.

## Installation

Install the library and its required peer dependency:

```sh
yarn add @sush007/react-native-screenkit react-native-safe-area-context
```

Or with npm:

```sh
npm install @sush007/react-native-screenkit react-native-safe-area-context
```

### iOS

If you use CocoaPods (the default for React Native iOS apps), install pods after adding the packages:

```sh
cd ios
bundle exec pod install
cd ..
```

If your project does not use Bundler:

```sh
cd ios
pod install
cd ..
```

Then rebuild the iOS app.

### Android

React Native autolinking picks up `react-native-safe-area-context`. No extra native module setup is required for ScreenKit itself.

For apps that target modern Android versions with edge-to-edge enabled, keep relying on safe-area insets rather than painting status or navigation bar backgrounds from JavaScript.

## Required setup: SafeAreaProvider

Mount exactly one `SafeAreaProvider` at your application root. Do not wrap every `Screen` in its own provider.

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
}
```

## Basic usage

```tsx
import { Text } from 'react-native';
import { Screen } from '@sush007/react-native-screenkit';

export function HomeScreen() {
  return (
    <Screen backgroundColor="#0f172a" statusBarStyle="light-content">
      <Text>Welcome</Text>
    </Screen>
  );
}
```

By default:

- the root layout fills available space with `flex: 1`
- all four safe-area edges are applied
- keyboard avoidance is off
- scrolling is off

## Safe-area edges

Control which edges receive inset padding with the `edges` prop:

```tsx
import { Screen } from '@sush007/react-native-screenkit';

export function DetailsScreen() {
  return (
    <Screen edges={['top', 'left', 'right']}>
      {/* Bottom inset left to the tab bar / home indicator owner */}
    </Screen>
  );
}
```

Default:

```ts
['top', 'right', 'bottom', 'left']
```

Use a reduced edge set when a navigator already owns an inset, for example a bottom tab bar.

## Status bar configuration

```tsx
<Screen statusBarStyle="dark-content" statusBarHidden={false}>
  {/* ... */}
</Screen>
```

Supported style values come from React Native's `StatusBarStyle` type, including:

- `default`
- `auto`
- `light-content`
- `dark-content`

ScreenKit does not set Android status bar background colors. That approach conflicts with edge-to-edge rendering. Use safe-area insets and your screen background instead.

## Keyboard avoidance for ordinary screens

For short screens with one or two inputs near the bottom, enable keyboard avoidance without scrolling:

```tsx
import { TextInput } from 'react-native';
import { Screen } from '@sush007/react-native-screenkit';

export function LoginScreen() {
  return (
    <Screen keyboardAvoiding>
      <TextInput placeholder="Email" />
      <TextInput placeholder="Password" secureTextEntry />
    </Screen>
  );
}
```

Defaults when `keyboardAvoiding` is enabled:

| Platform | Default `keyboardBehavior` |
| -------- | -------------------------- |
| iOS      | `padding`                  |
| Android  | `height`                   |

You can override the behavior:

```tsx
<Screen keyboardAvoiding keyboardBehavior="padding" keyboardVerticalOffset={0}>
  {/* ... */}
</Screen>
```

## Long forms with `scrollable`

`KeyboardAvoidingView` alone is not enough for long forms. When a user scrolls to the 7th, 8th, 9th, or 10th field and focuses it, the screen also needs a `ScrollView` so the focused input can move into the visible area above the keyboard.

Enable both:

```tsx
<Screen scrollable keyboardAvoiding>
  {/* many TextInput fields */}
</Screen>
```

### When to use `scrollable`

Use `scrollable={true}` when:

- the screen contains a long form
- content may exceed the visible height once the keyboard opens
- focused inputs near the bottom must remain reachable

Keep `scrollable={false}` (the default) when:

- the screen is a fixed layout
- you already manage scrolling with `FlatList`, `SectionList`, or a custom scroller
- you do not want ScreenKit to introduce scroll semantics

### How focused inputs stay visible

When `scrollable` is enabled, ScreenKit wraps children in React Native's `ScrollView`.

Combined with keyboard handling:

1. Available vertical space shrinks when the keyboard opens.
2. The `ScrollView` can scroll the focused `TextInput` into the remaining visible area.
3. `keyboardShouldPersistTaps` defaults to `'handled'` so buttons and inputs remain usable while the keyboard is open.
4. On iOS, when both `scrollable` and `keyboardAvoiding` are enabled, ScreenKit uses `automaticallyAdjustKeyboardInsets` on the `ScrollView` and does **not** also mount `KeyboardAvoidingView`. That avoids double keyboard insets.
5. On Android, ScreenKit keeps `KeyboardAvoidingView` around the `ScrollView` when `keyboardAvoiding` is enabled.

ScreenKit uses only React Native built-ins for this. No extra keyboard-controller native dependency is required for the current API.

## Complete long registration form example

```tsx
import { useState, type ComponentProps } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from '@sush007/react-native-screenkit';

export default function App() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  return (
    <SafeAreaProvider>
      <Screen
        backgroundColor="#0f172a"
        statusBarStyle="light-content"
        keyboardAvoiding
        scrollable
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Create account</Text>

        <Field label="Full name" value={fullName} onChangeText={setFullName} />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <Field label="Company" value={company} onChangeText={setCompany} />
        <Field label="Job title" value={jobTitle} onChangeText={setJobTitle} />
        <Field label="Address" value={address} onChangeText={setAddress} />
        <Field label="City" value={city} onChangeText={setCity} />
        <Field label="State" value={state} onChangeText={setState} />
        <Field
          label="Postal code"
          value={postalCode}
          onChangeText={setPostalCode}
        />
        <Field label="Country" value={country} onChangeText={setCountry} />

        <Button title="Submit" onPress={() => {}} />
      </Screen>
    </SafeAreaProvider>
  );
}

function Field({
  label,
  ...inputProps
}: {
  label: string;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94a3b8" {...inputProps} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 24,
    gap: 16,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    color: '#0f172a',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
});
```

## React Navigation integration

Mount `SafeAreaProvider` above your navigation container, or around the tree that owns your navigators.

### Stack screens

```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Screen } from '@sush007/react-native-screenkit';
import { Text } from 'react-native';

const Stack = createNativeStackNavigator();

function ProfileScreen() {
  return (
    <Screen backgroundColor="#ffffff" statusBarStyle="dark-content">
      <Text>Profile</Text>
    </Screen>
  );
}

export function RootStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}
```

If the native stack header already accounts for the top inset, you may omit the top edge:

```tsx
<Screen edges={['left', 'right', 'bottom']}>{/* ... */}</Screen>
```

### Tab screens

Bottom tabs often own the bottom inset. In that case, drop the bottom edge:

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Screen } from '@sush007/react-native-screenkit';

const Tab = createBottomTabNavigator();

function FeedScreen() {
  return (
    <Screen edges={['top', 'left', 'right']} keyboardAvoiding={false}>
      {/* feed content */}
    </Screen>
  );
}
```

ScreenKit does not replace navigation headers or tab bars. It only lays out the screen body you render inside a route.

## Screen props API

```ts
import type { ReactNode } from 'react';
import type {
  ColorValue,
  ScrollViewProps,
  StatusBarStyle,
  StyleProp,
  ViewStyle,
} from 'react-native';
import type { Edge } from 'react-native-safe-area-context';

type ScreenProps = {
  children: ReactNode;
  backgroundColor?: ColorValue;
  statusBarStyle?: StatusBarStyle;
  statusBarHidden?: boolean;
  keyboardAvoiding?: boolean; // default: false
  keyboardBehavior?: 'height' | 'position' | 'padding';
  keyboardVerticalOffset?: number; // default: 0
  edges?: Edge[]; // default: ['top', 'right', 'bottom', 'left']
  style?: StyleProp<ViewStyle>;
  scrollable?: boolean; // default: false
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps']; // default: 'handled'
  keyboardDismissMode?: ScrollViewProps['keyboardDismissMode']; // default: 'on-drag'
  showsVerticalScrollIndicator?: boolean; // default: true
};
```

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `children` | `ReactNode` | required | Screen content |
| `backgroundColor` | `ColorValue` | `undefined` | Applied to the safe-area root and inner keyboard/scroll containers |
| `statusBarStyle` | `StatusBarStyle` | `undefined` | Forwarded to React Native `StatusBar` |
| `statusBarHidden` | `boolean` | `undefined` | Forwarded to React Native `StatusBar` |
| `keyboardAvoiding` | `boolean` | `false` | Enables keyboard avoidance |
| `keyboardBehavior` | `'height' \| 'position' \| 'padding'` | platform default | Override `KeyboardAvoidingView` behavior |
| `keyboardVerticalOffset` | `number` | `0` | Offset for `KeyboardAvoidingView` |
| `edges` | `Edge[]` | all four edges | Safe-area edges passed to `SafeAreaView` |
| `style` | `StyleProp<ViewStyle>` | `undefined` | Style for the root `SafeAreaView` |
| `scrollable` | `boolean` | `false` | Wraps children in a `ScrollView` |
| `contentContainerStyle` | `StyleProp<ViewStyle>` | `undefined` | Passed to the scroll content container |
| `keyboardShouldPersistTaps` | `ScrollView` prop | `'handled'` | Tap handling while the keyboard is open |
| `keyboardDismissMode` | `ScrollView` prop | `'on-drag'` | Keyboard dismiss gesture |
| `showsVerticalScrollIndicator` | `boolean` | `true` | Scroll indicator visibility |

## Android edge-to-edge notes

ScreenKit is designed to work with edge-to-edge Android apps:

- insets come from `react-native-safe-area-context`
- status bar background-color APIs are not used
- the library does not change `windowSoftInputMode` or other global window settings

The example app uses the React Native template value:

```xml
android:windowSoftInputMode="adjustResize"
```

On Android 15+ / 16 with edge-to-edge, window resize alone may not keep lower inputs visible. For long forms, use:

```tsx
<Screen scrollable keyboardAvoiding>
  {/* form fields */}
</Screen>
```

Test both gesture navigation and three-button navigation on device.

## iOS keyboard and safe-area notes

- Safe-area edges are applied by `SafeAreaView` from `react-native-safe-area-context`.
- For scrollable + keyboard-avoiding screens, iOS uses `ScrollView`'s `automaticallyAdjustKeyboardInsets`.
- That path intentionally skips an extra `KeyboardAvoidingView` on iOS to prevent double spacing above the keyboard.

iOS Simulator checks are useful during development. Confirm final keyboard behavior on a physical iPhone before release when your product depends on form entry.

## Troubleshooting

### Input is hidden behind the keyboard

1. For short screens, set `keyboardAvoiding`.
2. For long forms, set both `scrollable` and `keyboardAvoiding`.
3. Ensure the focused `TextInput` is rendered inside the `Screen` children, not in an absolute overlay outside the scroll container.
4. If a custom header overlays the screen, try a `keyboardVerticalOffset`.

### `SafeAreaProvider` is missing

If insets are `0` on a real device, confirm the app root wraps the tree in `SafeAreaProvider`.

### Duplicate top or bottom padding

Common causes:

- applying manual `paddingTop`/`paddingBottom` equal to the status or navigation bar height while also using all safe-area edges
- nesting another `SafeAreaView` inside `Screen`
- letting both a tab navigator and `Screen` own the bottom inset

Fix by removing one of the inset owners, or by narrowing `edges`.

### Keyboard leaves excess blank space

This usually means keyboard insets are applied twice.

- On iOS scrollable screens, ScreenKit already avoids combining `automaticallyAdjustKeyboardInsets` with `KeyboardAvoidingView`.
- Do not wrap `Screen` in another `KeyboardAvoidingView` unless you disable ScreenKit's keyboard handling.
- Avoid large hard-coded bottom paddings that only exist to “make room” for the keyboard.

### Scrolling feels disabled

- Confirm `scrollable={true}`.
- Do not put a fixed height on the root that clips content incorrectly.
- Prefer `contentContainerStyle` for inner spacing instead of forcing the scroll view to a fixed content height.

## TypeScript

The package ships type definitions.

```ts
import { Screen, type ScreenProps } from '@sush007/react-native-screenkit';

const props: ScreenProps = {
  children: null,
  scrollable: true,
  keyboardAvoiding: true,
};
```

## Example app and local development

This repository is a Yarn workspaces monorepo.

```sh
yarn
yarn example start
yarn example android
yarn example ios
```

The example app demonstrates a ten-field registration form using:

```tsx
<Screen scrollable keyboardAvoiding />
```

## Testing and build commands

From the repository root:

```sh
yarn typecheck
yarn lint
yarn test
yarn bob build
```

### Test limitation

Jest and React Native Testing Library verify prop wiring and component structure. They cannot prove real device keyboard animation, IME inset timing, or focused-input scrolling on Android or iOS. Validate those behaviors on hardware, especially Android 16 gesture and three-button navigation modes.

## Releases

Versioning uses [Changesets](https://github.com/changesets/changesets). Maintainers run `yarn version-packages` to bump `@sush007/react-native-screenkit` and update `CHANGELOG.md`, then push a matching `vX.Y.Z` Git tag. npm publishing runs only from that tag via GitHub Actions Trusted Publishing (see [`.github/workflows/publish.yml`](./.github/workflows/publish.yml)). Ordinary pushes do not publish. Full steps: [CONTRIBUTING.md](CONTRIBUTING.md#versioning-with-changesets).

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Versioning with Changesets](CONTRIBUTING.md#versioning-with-changesets)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Repository governance](CONTRIBUTING.md#repository-governance-manual-github-settings)
- [Security policy](SECURITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
