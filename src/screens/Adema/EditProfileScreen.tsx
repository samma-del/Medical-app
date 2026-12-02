
import React, { useState } from 'react';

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

import { useProfile } from '../../context/ProfileContext';

type Props = {
  onBack?: () => void;
};

export default function EditProfileScreen({
  onBack,
}: Props) {

  const { t } = useTranslation();

  const { profile, updateProfile } = useProfile();

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {

    if (loading) return;

    setError('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (
      cleanName.length < 2 ||
      cleanName.length > 150
    ) {
      setError('invalidName');
      return;
    }

    if (
      cleanPhone &&
      !/^\+?[\d\s()-]{7,20}$/.test(cleanPhone)
    ) {
      setError('invalidPhone');
      return;
    }

    try {

      setLoading(true);

      await updateProfile({
        name: cleanName,
        phone: cleanPhone,
      });

      onBack?.();

    } catch {

      setError('profileUpdateFailed');

    } finally {

      setLoading(false);

    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >

      {/* HEADER */}

      <View style={styles.header}>

        <Pressable
          onPress={onBack}
          disabled={loading}
          style={styles.backButton}
        >
          <Ionicons
            name="chevron-back"
            size={26}
            color="#2463FF"
          />
        </Pressable>

        <Text style={styles.title}>
          {t('editProfile')}
        </Text>

        <View style={{ width: 40 }} />

      </View>

      {/* AVATAR */}

      <View style={styles.avatarContainer}>

        <View style={styles.avatar}>

          <Text style={styles.avatarText}>
            {name.trim().charAt(0).toUpperCase() || 'U'}
          </Text>

        </View>

        <Text style={styles.userName}>
          {name || t('guestUser')}
        </Text>

      </View>

      {/* NAME */}

      <Text style={styles.label}>
        {t('fullName')}
      </Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('fullName')}
        placeholderTextColor="#8291AA"
        editable={!loading}
        maxLength={150}
        style={styles.input}
      />

      {/* EMAIL */}

      <Text style={styles.label}>
        {t('email')}
      </Text>

      <TextInput
        value={profile.email}
        editable={false}
        style={[
          styles.input,
          styles.disabledInput,
        ]}
      />

      {/* PHONE */}

      <Text style={styles.label}>
        {t('phone')}
      </Text>

      <TextInput
        value={phone}
        onChangeText={setPhone}
        placeholder={t('optional')}
        placeholderTextColor="#8291AA"
        keyboardType="phone-pad"
        editable={!loading}
        maxLength={20}
        style={styles.input}
      />

      {/* ERROR */}

      {!!error && (

        <Text style={styles.error}>
          {t(error)}
        </Text>

      )}

      {/* SAVE BUTTON */}

      <Pressable
        onPress={handleSave}
        disabled={loading}
        style={[
          styles.saveButton,
          loading && { opacity: 0.6 },
        ]}
      >

        {loading ? (

          <ActivityIndicator color="#FFFFFF" />

        ) : (

          <Text style={styles.saveButtonText}>
            {t('saveChanges')}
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
    padding: 20,
    paddingTop: 45,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    flex: 1,
    fontSize: 21,
    fontWeight: '700',
    color: '#2463FF',
    textAlign: 'center',
  },

  avatarContainer: {
    alignItems: 'center',
    marginBottom: 35,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 45,
    fontWeight: '700',
    color: '#2463FF',
  },

  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#18213D',
    marginTop: 15,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#18213D',
    marginBottom: 9,
  },

  input: {
    backgroundColor: '#E8EEFF',
    borderRadius: 15,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    color: '#18213D',
    fontSize: 15,
  },

  disabledInput: {
    backgroundColor: '#F0F2F5',
    color: '#8793A8',
  },

  error: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 15,
  },

  saveButton: {
    backgroundColor: '#2463FF',
    minHeight: 52,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

});
