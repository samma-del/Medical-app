
import React, { useState } from 'react';

import {
  Pressable,
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import {
  Page,
  PillButton,
  T,
} from '../ui';

import { colors } from '../theme';

import {
  useProfile,
} from '../../../context/ProfileContext';

// PASSWORD MANAGER

export function PasswordManagerScreen() {

  const nav = useNavigation<any>();
  const { t } = useTranslation();

  const [current, setCurrent] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [confirm, setConfirm] =
    useState('');

  const valid =
    current.length > 0 &&
    password.length >= 8 &&
    password === confirm;

  return (
    <Page title={t('passwordManager')}>

      <Text style={styles.notice}>
        {t('demoPasswordNotice')}
      </Text>

      <Text style={styles.label}>
        {t('currentPassword')}
      </Text>

      <TextInput
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        placeholder={t('currentPassword')}
        style={styles.input}
      />

      <Text style={styles.label}>
        {t('newPassword')}
      </Text>

      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder={t('passwordMinLength')}
        style={styles.input}
      />

      <Text style={styles.label}>
        {t('confirmPassword')}
      </Text>

      <TextInput
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        placeholder={t('confirmPassword')}
        style={styles.input}
      />

      {confirm.length > 0 &&
        confirm !== password && (
          <Text style={styles.error}>
            {t('passwordMismatch')}
          </Text>
        )}

      <PillButton
        title={t('changePassword')}
        disabled={!valid}
        onPress={() => {

          setCurrent('');
          setPassword('');
          setConfirm('');

          nav.goBack();

        }}
      />

    </Page>
  );
}

// PRIVACY POLICY

export function PrivacyPolicyScreen() {

  const { t } = useTranslation();

  const sections = [
    {
      title: 'demoData',
      text: 'demoDataDescription',
    },
    {
      title: 'payment',
      text: 'demoPaymentNotice',
    },
    {
      title: 'messages',
      text: 'demoChatNotice',
    },
    {
      title: 'appointments',
      text: 'demoHistoryNotice',
    },
    {
      title: 'dataStorage',
      text: 'demoStorageDescription',
    },
  ];

  return (
    <Page title={t('privacyPolicy')}>

      <Text style={styles.notice}>
        {t('demoPolicyNotice')}
      </Text>

      {sections.map((section) => (

        <View
          key={section.title}
          style={styles.policyCard}
        >

          <Text style={styles.heading}>
            {t(section.title)}
          </Text>

          <Text style={styles.description}>
            {t(section.text)}
          </Text>

        </View>

      ))}

    </Page>
  );
}

// PROFILE MENU

const rows: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  to: string;
}[] = [

  {
    icon: 'person-circle-outline',
    label: 'editProfile',
    to: 'EditProfile',
  },

  {
    icon: 'calendar-outline',
    label: 'allAppointments',
    to: 'AllAppointments',
  },

  {
    icon: 'person',
    label: 'doctorProfile',
    to: 'DoctorProfile',
  },

  {
    icon: 'calendar',
    label: 'schedule',
    to: 'Schedule',
  },

  {
    icon: 'chatbubble-ellipses',
    label: 'messages',
    to: 'Message',
  },

  {
    icon: 'notifications',
    label: 'notifications',
    to: 'Notification',
  },

  {
    icon: 'lock-closed',
    label: 'passwordManager',
    to: 'PasswordManager',
  },

  {
    icon: 'shield-checkmark',
    label: 'privacyPolicy',
    to: 'PrivacyPolicy',
  },

  {
    icon: 'help-circle-outline',
    label: 'helpCenter',
    to: 'HelpFAQ',
  },

  {
    icon: 'log-out',
    label: 'logout',
    to: 'Logout',
  },

];

// MY PROFILE

export function ProfileScreen({
  onBack,
}: {
  onBack: () => void;
  navigation?: unknown;
  route?: unknown;
}) {

  const nav = useNavigation<any>();

  const { t } = useTranslation();

  const { profile } = useProfile();

  const displayName =
    profile.name.trim() || t('guestUser');

  const initial =
    displayName.charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.profilePage} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.profileHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('back', { defaultValue: 'Back' })}
          onPress={onBack}
          style={styles.profileBack}
        >
          <Ionicons name="chevron-back" size={28} color={colors.primary} />
        </Pressable>
        <Text style={styles.profileHeaderTitle}>
          {t('myProfile')}
        </Text>
        <View style={styles.profileBack} />
      </View>
      <ScrollView contentContainerStyle={styles.profileContent}>

      {/* USER INFORMATION */}

      <View style={styles.profile}>

        <Pressable
          onPress={() =>
            nav.navigate('EditProfile')
          }
          style={styles.avatar}
        >

          <Text style={styles.initial}>
            {initial}
          </Text>

          <View style={styles.editIcon}>

            <Ionicons
              name="pencil"
              size={13}
              color="#FFFFFF"
            />

          </View>

        </Pressable>

        <Text style={styles.name}>
          {displayName}
        </Text>

        {profile.email ? (
          <Text style={styles.description}>
            {profile.email}
          </Text>
        ) : null}

        {profile.phone ? (
          <Text style={styles.description}>
            {profile.phone}
          </Text>
        ) : null}

      </View>

      {/* MENU */}

      {rows.map((item) => (

        <Pressable
          key={item.to}
          onPress={() => nav.navigate(item.to)}
          style={styles.menuRow}
        >

          <View style={styles.menuIcon}>
            <Ionicons
              name={item.icon}
              size={20}
              color={colors.primary}
            />
          </View>

          <T style={styles.menuText}>
            {t(item.label)}
          </T>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.grey}
          />

        </Pressable>

      ))}

      </ScrollView>
    </SafeAreaView>
  );
}

// LOGOUT

export function LogoutScreen() {

  const nav = useNavigation<any>();

  const { t } = useTranslation();

  const { resetProfile } = useProfile();

  const handleLogout = () => {

    resetProfile();

    nav.popToTop();

  };

  return (
    <View style={styles.overlay}>

      <Pressable
        style={{ flex: 1 }}
        onPress={() => nav.goBack()}
      />

      <View style={styles.logoutSheet}>

        <Ionicons
          name="log-out-outline"
          size={45}
          color={colors.primary}
        />

        <Text style={styles.name}>
          {t('logout')}
        </Text>

        <Text style={{
          ...styles.description,
          textAlign: 'center',
          marginVertical: 18,
        }}>
          {t('logoutConfirmation')}
        </Text>

        <Text style={styles.notice}>
          {t('demoLogoutNotice')}
        </Text>

        <View style={{
          flexDirection: 'row',
          gap: 12,
          width: '100%',
        }}>

          <View style={{ flex: 1 }}>
            <PillButton
              title={t('cancel')}
              light
              onPress={() => nav.goBack()}
            />
          </View>

          <View style={{ flex: 1 }}>
            <PillButton
              title={t('yesLogout')}
              onPress={handleLogout}
            />
          </View>

        </View>

      </View>

    </View>
  );
}

// STYLES

const styles = StyleSheet.create({
  profilePage: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  profileBack: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeaderTitle: {
    flex: 1,
    textAlign: 'center',
    color: colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  profileContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },

  profile: {
    alignItems: 'center',
    marginVertical: 20,
    marginBottom: 30,
    gap: 7,
  },

  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  initial: {
    color: colors.primary,
    fontSize: 42,
    fontWeight: '800',
  },

  editIcon: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
  },

  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    marginBottom: 8,
  },

  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuText: {
    flex: 1,
    color: '#18213D',
    fontSize: 14,
    fontWeight: '600',
  },

  label: {
    color: '#18213D',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#E8EEFF',
    borderRadius: 15,
    padding: 16,
    color: '#18213D',
    marginBottom: 20,
    fontSize: 15,
  },

  notice: {
    backgroundColor: '#E8EEFF',
    color: colors.primary,
    padding: 15,
    borderRadius: 15,
    lineHeight: 20,
    fontSize: 12,
    marginBottom: 22,
  },

  error: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 20,
  },

  policyCard: {
    backgroundColor: '#F2F5FF',
    borderRadius: 18,
    padding: 17,
    marginBottom: 16,
    gap: 9,
  },

  heading: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.primary,
  },

  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(31,91,255,0.55)',
  },

  logoutSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 25,
    paddingBottom: 35,
    alignItems: 'center',
  },

});
