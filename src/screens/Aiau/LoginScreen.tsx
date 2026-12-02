
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import {
  Page,
  S,
  C,
  Btn,
  Field,
  Back,
} from './ui';

import { useAuth } from '../../context/AuthContext';

type Props = {
  onBack?: () => void;
  onLogin?: () => void;
  onAlternate?: () => void;
  onSignUp?: () => void;
};

export default function LoginScreen({
  onBack,
  onLogin,
  onAlternate,
  onSignUp,
}: Props) {

  const { t } = useTranslation();

  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {

    if (loading) return;

    setError('');

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {

      setError(t('invalidEmail'));
      return;

    }

    if (password.length < 8) {

      setError(t('passwordMinLength'));
      return;

    }

    try {

      setLoading(true);

      await login(email, password);

      setPassword('');

      onLogin?.();

    } catch (err) {

      setError(
        err instanceof Error &&
        err.message === 'Unable to connect to server'
          ? t('serverConnectionError')
          : t('loginFailed')
      );

    } finally {

      setLoading(false);

    }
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
        {t('testAccountNotice')}
      </Text>

      <Field
        label={t('email')}
        placeholder="demo@example.com"
        value={email}
        onChangeText={setEmail}
      />

      <Field
        label={t('password')}
        placeholder={t('password')}
        value={password}
        onChangeText={setPassword}
        secure
      />

      {!!error && (

        <Text style={{
          color: '#DC2626',
          marginBottom: 15,
        }}>
          {error}
        </Text>

      )}

      {loading ? (

        <ActivityIndicator
          color="#2463FF"
          size="large"
        />

      ) : (

        <Btn
          title={t('login')}
          onPress={handleLogin}
        />

      )}

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: 25,
        gap: 5,
      }}>

        <Text style={{ color: C.muted }}>
          {t('noAccount')}
        </Text>

        <Pressable
          onPress={onSignUp ?? onAlternate}
        >
          <Text style={S.link}>
            {t('signup')}
          </Text>
        </Pressable>

      </View>

    </Page>
  );
}
