
import React, { useState } from 'react';

import {
  Text,
  ActivityIndicator,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import {
  Page,
  S,
  Btn,
  Field,
  Back,
} from './ui';

import { useAuth } from '../../context/AuthContext';

type Props = {
  onBack?: () => void;
  onDone?: () => void;
};

export default function SetPasswordScreen({
  onBack,
  onDone,
}: Props) {

  const { t, i18n } = useTranslation();

  const {
    register,
    registrationDraft,
  } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {

    if (loading) return;

    setError('');

    if (password.length < 8) {

      setError(t('passwordMinLength'));
      return;

    }

    if (password !== confirm) {

      setError(t('passwordMismatch'));
      return;

    }

    if (
      !registrationDraft.full_name ||
      !registrationDraft.email
    ) {

      setError(t('registrationFailed'));
      return;

    }

    const language: 'kk' | 'ru' | 'en' =
      i18n.resolvedLanguage === 'ru'
        ? 'ru'
        : i18n.resolvedLanguage === 'en'
        ? 'en'
        : 'kk';

    try {

      setLoading(true);

      await register({

        ...registrationDraft,

        password,

        language,

      });

      setPassword('');
      setConfirm('');

      onDone?.();

    } catch (err) {

      const message =
        err instanceof Error
          ? err.message
          : '';

      setError(
        message === 'Unable to connect to server'
          ? t('serverConnectionError')
          : message === 'Unable to register with this email'
          ? t('emailAlreadyUsed')
          : t('registrationFailed')
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <Page>

      <Back
        title={t('setPassword')}
        onPress={onBack}
      />

      <Text style={S.title}>
        {t('setPassword')}
      </Text>

      <Text style={S.sub}>
        {t('passwordMinLength')}
      </Text>

      <Field
        label={t('password')}
        placeholder={t('password')}
        value={password}
        onChangeText={setPassword}
        secure
      />

      <Field
        label={t('confirmPassword')}
        placeholder={t('confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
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
          title={t('createAccount')}
          onPress={handleRegister}
        />

      )}

    </Page>
  );
}
