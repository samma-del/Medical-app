
import React, { useState } from 'react';

import {
  Text,
  View,
  Pressable,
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
  onNext?: () => void;
  onLogin?: () => void;
};

export default function SignUpScreen({
  onBack,
  onNext,
  onLogin,
}: Props) {

  const { t } = useTranslation();

  const {
    registrationDraft,
    setRegistrationDraft,
  } = useAuth();

  const [name, setName] =
    useState(registrationDraft.full_name);

  const [email, setEmail] =
    useState(registrationDraft.email);

  const [phone, setPhone] =
    useState(registrationDraft.phone);

  const [error, setError] = useState('');

  const handleNext = () => {

    setError('');

    if (
      name.trim().length < 2 ||
      name.trim().length > 150
    ) {

      setError('invalidName');
      return;

    }

    if (
      email.trim().length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {

      setError('invalidEmail');
      return;

    }

    if (
      phone.trim() &&
      !/^\+?[\d\s()-]{7,20}$/.test(
        phone.trim()
      )
    ) {

      setError('invalidPhone');
      return;

    }

    setRegistrationDraft({

      full_name: name.trim(),

      email: email.trim().toLowerCase(),

      phone: phone.trim(),

    });

    onNext?.();

  };

  return (
    <Page>

      <Back
        title={t('newAccount')}
        onPress={onBack}
      />

      <Text style={S.title}>
        {t('createAccount')}
      </Text>

      <Text style={S.sub}>
        {t('testAccountNotice')}
      </Text>

      <Field
        label={t('fullName')}
        placeholder="Demo User"
        value={name}
        onChangeText={setName}
      />

      <Field
        label={t('email')}
        placeholder="demo@example.com"
        value={email}
        onChangeText={setEmail}
      />

      <Field
        label={t('phone')}
        placeholder={t('optional')}
        value={phone}
        onChangeText={setPhone}
      />

      {!!error && (

        <Text style={{
          color: '#DC2626',
          marginBottom: 15,
        }}>
          {t(error)}
        </Text>

      )}

      <Btn
        title={t('continue')}
        onPress={handleNext}
      />

      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: 25,
        gap: 5,
      }}>

        <Text style={{ color: C.muted }}>
          {t('alreadyHaveAccount')}
        </Text>

        <Pressable onPress={onLogin}>
          <Text style={S.link}>
            {t('login')}
          </Text>
        </Pressable>

      </View>

    </Page>
  );
}
