
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import { Btn, C } from './ui';

import {
  changeAppLanguage,
} from '../../i18n';

type Props = {
  onLogin?: () => void;
  onSignUp?: () => void;
};

const languages = [
  { code: 'kk', label: 'Қазақша' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
] as const;

export default function WelcomeScreen({
  onLogin,
  onSignUp,
}: Props) {

  const { t, i18n } = useTranslation();

  return (
    <View style={styles.page}>

      {/* LANGUAGE */}

      <View style={styles.languages}>

        {languages.map((item) => {

          const active =
            i18n.resolvedLanguage === item.code;

          return (
            <Pressable
              key={item.code}
              onPress={() => {
                changeAppLanguage(item.code)
                  .catch(console.warn);
              }}
              style={[
                styles.language,
                active && styles.activeLanguage,
              ]}
            >

              <Text style={[
                styles.languageText,
                active && styles.white,
              ]}>
                {item.label}
              </Text>

            </Pressable>
          );
        })}

      </View>

      {/* LOGO */}

      <View style={styles.center}>

        <Text style={styles.flower}>
          {'\u273F'}
        </Text>

        <Text style={styles.brand}>
          Skin First
        </Text>

        <Text style={styles.tag}>
          {t('healthPriority')}
        </Text>

      </View>

      {/* BUTTONS */}

      <View style={styles.bottom}>

        <Text style={styles.intro}>
          {t('welcomeIntro')}
        </Text>

        <Btn
          title={t('login')}
          onPress={onLogin}
        />

        <Btn
          title={t('signup')}
          onPress={onSignUp}
          secondary
        />

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 26,
  },

  languages: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 45,
    flexWrap: 'wrap',
  },

  language: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 15,
  },

  activeLanguage: {
    backgroundColor: C.blue,
  },

  languageText: {
    color: C.blue,
    fontSize: 13,
    fontWeight: '600',
  },

  white: {
    color: '#FFFFFF',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  flower: {
    fontSize: 76,
    color: C.blue,
  },

  brand: {
    fontSize: 32,
    fontWeight: '700',
    color: C.blue,
  },

  tag: {
    fontSize: 13,
    color: C.blue,
    marginTop: 5,
    textAlign: 'center',
  },

  bottom: {
    paddingBottom: 50,
  },

  intro: {
    textAlign: 'center',
    color: '#77839A',
    lineHeight: 23,
    marginBottom: 20,
  },

});
