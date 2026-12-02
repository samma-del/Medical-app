
import React from 'react';

import {
  Text,
  View,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import {
  Page,
  Button,
  colors,
  styles,
} from './AdemaUI';

import { useProfile } from '../../context/ProfileContext';

type Props = {
  onBack?: () => void;
  onEdit?: () => void;
  onSettings?: () => void;
};

export default function ProfileScreen({
  onBack,
  onEdit,
  onSettings,
}: Props) {

  const { t } = useTranslation();

  const { profile } = useProfile();

  const displayName =
    profile.name.trim() || t('guestUser');

  const initial =
    displayName.charAt(0).toUpperCase();

  const information = [
    {
      label: t('name'),
      value: profile.name,
    },
    {
      label: t('email'),
      value: profile.email,
    },
    {
      label: t('phone'),
      value: profile.phone,
    },
  ];

  return (
    <Page>

      {/* HEADER */}

      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 25,
      }}>

        <Pressable onPress={onBack}>
          <Ionicons
            name="chevron-back"
            size={27}
            color={colors.blue}
          />
        </Pressable>

        <Text style={{
          color: colors.blue,
          fontSize: 22,
          fontWeight: '800',
          flex: 1,
        }}>
          {t('myProfile')}
        </Text>

      </View>

      {/* PROFILE AVATAR */}

      <View style={{
        alignItems: 'center',
        marginBottom: 25,
      }}>

        <Pressable
          onPress={onEdit}
          style={{
            width: 105,
            height: 105,
            borderRadius: 53,
            backgroundColor: colors.light,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >

          <Text style={{
            fontSize: 40,
            color: colors.blue,
            fontWeight: '800',
          }}>
            {initial}
          </Text>

          <View style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: colors.blue,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: '#FFFFFF',
          }}>

            <Ionicons
              name="pencil"
              size={15}
              color="#FFFFFF"
            />

          </View>

        </Pressable>

        <Text style={{
          fontSize: 24,
          fontWeight: '800',
          color: colors.ink,
          textAlign: 'center',
          marginTop: 15,
        }}>
          {displayName}
        </Text>

        <Text style={{
          color: colors.muted,
          fontSize: 14,
          marginTop: 7,
        }}>
          Skin First
        </Text>

      </View>

      {/* PERSONAL INFORMATION */}

      <Text style={{
        color: colors.ink,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 15,
      }}>
        {t('personalInformation')}
      </Text>

      {information.map((item) => (

        <View
          key={item.label}
          style={styles.card}
        >

          <Text style={{
            color: colors.muted,
            fontSize: 12,
          }}>
            {item.label}
          </Text>

          <Text style={{
            color: colors.ink,
            fontSize: 16,
            fontWeight: '700',
            marginTop: 7,
          }}>
            {item.value || t('notProvided')}
          </Text>

        </View>

      ))}

      <Button
        title={t('editProfile')}
        onPress={onEdit}
      />

      <Button
        title={t('settings')}
        onPress={onSettings}
        secondary
      />

    </Page>
  );
}
