import { useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from '@sush007/react-native-screenkit';

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};

const FIELDS: {
  key: keyof FormState;
  label: string;
  placeholder: string;
  props?: TextInputProps;
}[] = [
  {
    key: 'fullName',
    label: 'Full name',
    placeholder: 'Jane Doe',
    props: { autoComplete: 'name', textContentType: 'name' },
  },
  {
    key: 'email',
    label: 'Email',
    placeholder: 'jane@example.com',
    props: {
      autoCapitalize: 'none',
      autoComplete: 'email',
      keyboardType: 'email-address',
      textContentType: 'emailAddress',
    },
  },
  {
    key: 'phone',
    label: 'Phone',
    placeholder: '+1 555 0100',
    props: {
      keyboardType: 'phone-pad',
      autoComplete: 'tel',
      textContentType: 'telephoneNumber',
    },
  },
  {
    key: 'company',
    label: 'Company',
    placeholder: 'Acme Inc.',
    props: {
      autoComplete: 'organization',
      textContentType: 'organizationName',
    },
  },
  {
    key: 'jobTitle',
    label: 'Job title',
    placeholder: 'Product designer',
    props: { autoComplete: 'organization-title', textContentType: 'jobTitle' },
  },
  {
    key: 'address',
    label: 'Address',
    placeholder: '123 Market Street',
    props: {
      autoComplete: 'street-address',
      textContentType: 'fullStreetAddress',
    },
  },
  {
    key: 'city',
    label: 'City',
    placeholder: 'San Francisco',
    props: {
      autoComplete: 'postal-address-locality',
      textContentType: 'addressCity',
    },
  },
  {
    key: 'state',
    label: 'State',
    placeholder: 'California',
    props: {
      autoComplete: 'postal-address-region',
      textContentType: 'addressState',
    },
  },
  {
    key: 'postalCode',
    label: 'Postal code',
    placeholder: '94105',
    props: {
      autoComplete: 'postal-code',
      textContentType: 'postalCode',
      keyboardType: 'default',
    },
  },
  {
    key: 'country',
    label: 'Country',
    placeholder: 'United States',
    props: { autoComplete: 'country', textContentType: 'countryName' },
  },
];

export default function App() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSubmitted(false);
  };

  return (
    <SafeAreaProvider>
      <Screen
        backgroundColor="#0f172a"
        statusBarStyle="light-content"
        keyboardAvoiding
        scrollable
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.title}>ScreenKit</Text>
          <Text style={styles.description}>
            Scrollable screens keep lower form fields visible when the keyboard
            opens. Tap a field near the bottom to verify focus handling.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Registration</Text>
          <Text style={styles.formSubtitle}>
            Ten fields so you can scroll, focus a late field, and confirm it
            stays above the keyboard.
          </Text>

          {FIELDS.map((field) => (
            <View key={field.key} style={styles.field}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                style={styles.input}
                placeholder={field.placeholder}
                placeholderTextColor="#94a3b8"
                value={form[field.key]}
                onChangeText={(value) => updateField(field.key, value)}
                {...field.props}
              />
            </View>
          ))}

          <View style={styles.actions}>
            <Button
              title="Submit"
              color="#0f172a"
              onPress={() => setSubmitted(true)}
            />
            <Button
              title="Reset"
              color="#64748b"
              onPress={() => {
                setForm(INITIAL_FORM);
                setSubmitted(false);
              }}
            />
          </View>

          {submitted ? (
            <Text style={styles.success}>
              Form captured for {form.fullName || 'unnamed applicant'}.
            </Text>
          ) : null}
        </View>
      </Screen>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    color: '#cbd5e1',
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    backgroundColor: '#e2e8f0',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    gap: 16,
  },
  formTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '700',
  },
  formSubtitle: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderRadius: 12,
    borderWidth: 1,
    color: '#0f172a',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  actions: {
    marginTop: 8,
    gap: 8,
  },
  success: {
    color: '#166534',
    fontSize: 14,
    lineHeight: 20,
  },
});
