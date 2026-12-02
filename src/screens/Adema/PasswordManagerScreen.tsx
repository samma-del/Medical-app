
import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from 'react-i18next';

import { useAuth } from '../../context/AuthContext';

import {
  changeServerPassword,
} from '../../api/password';

type Props = {
  onBack?: () => void;
};

const BLUE = '#2463FF';

type PasswordFieldProps = {

  label: string;

  value: string;

  onChangeText: (value: string) => void;

  editable: boolean;

};

function PasswordField({

  label,

  value,

  onChangeText,

  editable,

}: PasswordFieldProps) {

  const { t } = useTranslation();

  const [visible, setVisible] =
    useState(false);

  return (
    <View style={styles.field}>

      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.inputContainer}>

        <Ionicons
          name="lock-closed-outline"
          size={21}
          color={BLUE}
        />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          editable={editable}
          placeholder={label}
          placeholderTextColor="#8798B7"
        />

        <Pressable
          accessibilityLabel={
            t(visible ? 'hidePassword' : 'showPassword')
          }
          onPress={() =>
            setVisible(previous => !previous)
          }
        >

          <Ionicons
            name={
              visible
                ? 'eye-off-outline'
                : 'eye-outline'
            }
            color={BLUE}
            size={22}
          />

        </Pressable>

      </View>

    </View>
  );

}

export default function PasswordManagerScreen({
  onBack,
}: Props) {

  const { t } = useTranslation();

  const {
    token,
    logout,
  } = useAuth();

  const [currentPassword, setCurrentPassword] =
    useState('');

  const [newPassword, setNewPassword] =
    useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [success, setSuccess] =
    useState(false);

  const busy = useRef(false);

  const handleChangePassword = async () => {

    if (busy.current) return;

    setError('');

    if (!token) {

      setError('loginFailed');
      return;

    }

    if (!currentPassword) {

      setError('enterCurrentPassword');
      return;

    }

    if (newPassword.length < 8) {

      setError('passwordMinLength');
      return;

    }

    if (newPassword !== confirmPassword) {

      setError('passwordMismatch');
      return;

    }

    if (newPassword === currentPassword) {

      setError('passwordMustBeDifferent');
      return;

    }

    busy.current = true;

    setLoading(true);

    try {

      await changeServerPassword(

        token,

        currentPassword,

        newPassword

      );

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setSuccess(true);

    } catch (err) {

      const message =
        err instanceof Error
          ? err.message
          : '';

      if (message === 'Incorrect current password') {

        setError('incorrectCurrentPassword');

      } else if (
        message === 'Too many attempts. Try again later.'
      ) {

        setError('tooManyPasswordAttempts');

      } else {

        setError('passwordChangeFailed');

      }

    } finally {

      busy.current = false;

      setLoading(false);

    }

  };

  if (success) {

    return (
      <View style={styles.successContainer}>

        <View style={styles.successCircle}>

          <Ionicons
            name="checkmark"
            size={60}
            color="#FFFFFF"
          />

        </View>

        <Text style={styles.title}>
          {t('passwordChanged')}
        </Text>

        <Text style={styles.description}>
          {t('loginAgainAfterPasswordChange')}
        </Text>

        <Pressable
          style={styles.button}
          onPress={logout}
        >

          <Text style={styles.buttonText}>
            {t('login')}
          </Text>

        </Pressable>

      </View>
    );

  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>

        <Pressable
          onPress={onBack}
          disabled={loading}
        >

          <Ionicons
            name="chevron-back"
            size={27}
            color={BLUE}
          />

        </Pressable>

        <Text style={styles.title}>
          {t('passwordManager')}
        </Text>

      </View>

      <View style={styles.lockCircle}>

        <Ionicons
          name="shield-checkmark-outline"
          size={55}
          color={BLUE}
        />

      </View>

      <Text style={styles.description}>
        {t('passwordSecurityNotice')}
      </Text>

      <PasswordField

        label={t('currentPassword')}

        value={currentPassword}

        onChangeText={setCurrentPassword}

        editable={!loading}

      />

      <PasswordField

        label={t('newPassword')}

        value={newPassword}

        onChangeText={setNewPassword}

        editable={!loading}

      />

      <PasswordField

        label={t('confirmPassword')}

        value={confirmPassword}

        onChangeText={setConfirmPassword}

        editable={!loading}

      />

      <Text style={styles.hint}>
        {t('passwordMinLength')}
      </Text>

      {!!error && (

        <Text style={styles.error}>
          {t(error)}
        </Text>

      )}

      <Pressable

        style={[
          styles.button,
          loading && { opacity: 0.5 },
        ]}

        onPress={handleChangePassword}

        disabled={loading}

      >

        {loading ? (

          <ActivityIndicator
            color="#FFFFFF"
          />

        ) : (

          <Text style={styles.buttonText}>
            {t('changePassword')}
          </Text>

        )}

      </Pressable>

    </ScrollView>
  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
    padding: 22,
    paddingTop: 45,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 30,
  },

  title: {
    fontSize: 23,
    fontWeight: '700',
    color: BLUE,
    textAlign: 'center',
    flexShrink: 1,
  },

  lockCircle: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
  },

  field: {
    marginBottom: 20,
  },

  label: {
    color: '#18213D',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EEFF',
    borderRadius: 25,
    paddingHorizontal: 15,
    minHeight: 55,
    gap: 12,
  },

  input: {
    flex: 1,
    color: '#18213D',
    fontSize: 15,
    paddingVertical: 15,
  },

  hint: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 12,
  },

  error: {
    fontSize: 14,
    color: '#DC2626',
    lineHeight: 20,
    marginBottom: 10,
  },

  button: {
    backgroundColor: BLUE,
    borderRadius: 27,
    padding: 17,
    alignItems: 'center',
    width: '100%',
    marginTop: 20,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  successContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 20,
  },

  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

});
