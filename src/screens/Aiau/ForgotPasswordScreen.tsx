
import React, { useState } from 'react';

import { Text, Pressable, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import {
  Page,
  S,
  C,
  Btn,
  Field,
  Back,
} from './ui';

import { useProfile } from '../../context/ProfileContext';

type Props = {
  onBack?: () => void;
  onLogin?: () => void;
  onSignUp?: () => void;
};

export default function ForgotPasswordScreen({
  onBack,
  onLogin,
  onSignUp,
}: Props) {

  const { t } = useTranslation();

  const { profile, updateProfile } = useProfile();

  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {

    const value = contact.trim();

    const isEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const isPhone =
      /^\+?[\d\s()-]{7,20}$/.test(value);

    if (!isEmail && !isPhone) {
      setError('invalidContact');
      return;
    }

    if (password.length < 8) {
      setError('passwordMinLength');
      return;
    }

    const sameProfile = isEmail
      ? profile.email.toLowerCase() === value.toLowerCase()
      : profile.phone.replace(/\D/g, '') === value.replace(/\D/g, '');

    updateProfile({
      name: sameProfile
        ? profile.name
        : 'Demo User',

      email: isEmail
        ? value
        : sameProfile ? profile.email : '',

      phone: isPhone
        ? value
        : sameProfile ? profile.phone : '',
    });

    setError('');
    setPassword('');

    onLogin?.();
  };

  return (
    <Page>

      <Back
        title={t('login')}
        onPress={onBack}
      />

      <Text style={S.title}>
        {t('welcomeBack')}
      </Text>

      <Text style={S.sub}>
        {t('demoLoginNotice')}
      </Text>

      <Field
        label={t('emailOrPhone')}
        placeholder="demo@example.com"
        value={contact}
        onChangeText={setContact}
      />

      <Field
        label={t('password')}
        placeholder={t('enterPassword')}
        value={password}
        onChangeText={setPassword}
        secure
      />

      <Pressable
        onPress={onBack}
        style={{
          alignSelf: 'flex-end',
          marginBottom: 20,
        }}
      >
        <Text style={S.link}>
          {t('useEmailInstead')}
        </Text>
      </Pressable>

      {!!error && (
        <Text style={{
          color: '#DC2626',
          marginBottom: 15,
        }}>
          {t(error)}
        </Text>
      )}

      <Btn
        title={t('login')}
        onPress={handleLogin}
      />

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: 30,
        gap: 5,
      }}>

        <Text style={{ color: C.muted }}>
          {t('noAccount')}
        </Text>

        <Pressable onPress={onSignUp}>
          <Text style={S.link}>
            {t('signup')}
          </Text>
        </Pressable>

      </View>

    </Page>
  );
}
