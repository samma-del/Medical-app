
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { colors } from '../theme';

type HelpTab = 'faq' | 'contact';

// HEADER

function HelpHeader({
  active,
  query,
  setQuery,
}: {
  active: HelpTab;
  query: string;
  setQuery: (value: string) => void;
}) {

  const navigation = useNavigation<any>();

  const insets = useSafeAreaInsets();

  const { t } = useTranslation();

  return (
    <View>

      <View style={[
        styles.header,
        { paddingTop: insets.top + 14 },
      ]}>

        <View style={styles.headerRow}>

          <Pressable
            onPress={() => navigation.goBack()}
          >

            <Ionicons
              name="chevron-back"
              color="#FFFFFF"
              size={27}
            />

          </Pressable>

          <Text style={styles.title}>
            {t('helpCenter')}
          </Text>

        </View>

        <Text style={styles.subtitle}>
          {t('howCanWeHelp')}
        </Text>

        {active === 'faq' && (
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('search')}
            placeholderTextColor="#8798B7"
            style={styles.search}
          />
        )}

      </View>

      <View style={styles.tabs}>

        {(['faq', 'contact'] as const).map(
          (item) => (

            <Pressable
              key={item}
              onPress={() => {

                if (active !== item) {

                  navigation.replace(
                    item === 'faq'
                      ? 'HelpFAQ'
                      : 'HelpContact'
                  );

                }

              }}
              style={[
                styles.tab,
                active === item && styles.activeTab,
              ]}
            >

              <Text style={[
                styles.tabText,
                active === item && styles.white,
              ]}>
                {t(
                  item === 'faq'
                    ? 'faq'
                    : 'contactUs'
                )}
              </Text>

            </Pressable>

          )
        )}

      </View>

    </View>
  );
}

// FAQ DATA

const questions = [
  {
    id: 1,
    category: 'services',
    question: 'faqBookingQuestion',
    answer: 'faqBookingAnswer',
  },

  {
    id: 2,
    category: 'services',
    question: 'faqCancelQuestion',
    answer: 'faqCancelAnswer',
  },

  {
    id: 3,
    category: 'general',
    question: 'faqLanguageQuestion',
    answer: 'faqLanguageAnswer',
  },

  {
    id: 4,
    category: 'general',
    question: 'faqPaymentQuestion',
    answer: 'faqPaymentAnswer',
  },

  {
    id: 5,
    category: 'services',
    question: 'faqMessageQuestion',
    answer: 'faqMessageAnswer',
  },

  {
    id: 6,
    category: 'general',
    question: 'faqProfileQuestion',
    answer: 'faqProfileAnswer',
  },
];

const topics = [
  'all',
  'general',
  'services',
] as const;

// FAQ SCREEN

export function HelpFAQScreen() {

  const { t } = useTranslation();

  const [query, setQuery] = useState('');

  const [topic, setTopic] =
    useState<string>('all');

  const [opened, setOpened] =
    useState<number | null>(null);

  const filtered = questions.filter((item) => {

    const value = query.toLowerCase().trim();

    const matchesTopic =
      topic === 'all' ||
      topic === item.category;

    const matchesSearch =
      t(item.question).toLowerCase().includes(value) ||
      t(item.answer).toLowerCase().includes(value);

    return matchesTopic && matchesSearch;

  });

  return (
    <View style={styles.container}>

      <HelpHeader
        active="faq"
        query={query}
        setQuery={setQuery}
      />

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <View style={styles.topics}>

          {topics.map((item) => (

            <Pressable
              key={item}
              onPress={() => setTopic(item)}
              style={[
                styles.topic,
                topic === item && styles.activeTab,
              ]}
            >

              <Text style={[
                styles.tabText,
                topic === item && styles.white,
              ]}>
                {t(item)}
              </Text>

            </Pressable>

          ))}

        </View>

        {filtered.map((item) => (

          <Pressable
            key={item.id}
            onPress={() =>
              setOpened(
                opened === item.id
                  ? null
                  : item.id
              )
            }
            style={styles.card}
          >

            <View style={styles.questionRow}>

              <Text style={styles.question}>
                {t(item.question)}
              </Text>

              <Ionicons
                name={
                  opened === item.id
                    ? 'chevron-up'
                    : 'chevron-down'
                }
                color={colors.primary}
                size={21}
              />

            </View>

            {opened === item.id && (

              <Text style={styles.answer}>
                {t(item.answer)}
              </Text>

            )}

          </Pressable>

        ))}

        {filtered.length === 0 && (
          <Text style={styles.answer}>
            {t('noResults')}
          </Text>
        )}

      </ScrollView>

    </View>
  );
}

// CONTACT SCREEN

export function HelpContactScreen() {

  const { t } = useTranslation();

  const [query, setQuery] = useState('');

  return (
    <View style={styles.container}>

      <HelpHeader
        active="contact"
        query={query}
        setQuery={setQuery}
      />

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <View style={styles.contactCard}>

          <View style={styles.contactIcon}>

            <Ionicons
              name="headset-outline"
              size={45}
              color={colors.primary}
            />

          </View>

          <Text style={styles.contactTitle}>
            {t('customerService')}
          </Text>

          <Text style={[
            styles.answer,
            { textAlign: 'center' },
          ]}>
            {t('supportUnavailable')}
          </Text>

        </View>

        <View style={styles.card}>

          <Text style={styles.question}>
            {t('clinicInformation')}
          </Text>

          <Text style={styles.answer}>
            {t('confirmClinicInformation')}
          </Text>

        </View>

      </ScrollView>

    </View>
  );
}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  title: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },

  subtitle: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 16,
    marginVertical: 20,
  },

  search: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 13,
    color: '#18213D',
    fontSize: 14,
  },

  tabs: {
    flexDirection: 'row',
    gap: 10,
    padding: 20,
  },

  tab: {
    flex: 1,
    backgroundColor: '#E8EEFF',
    borderRadius: 25,
    padding: 13,
    alignItems: 'center',
  },

  activeTab: {
    backgroundColor: colors.primary,
  },

  tabText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },

  white: {
    color: '#FFFFFF',
  },

  content: {
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  topics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },

  topic: {
    backgroundColor: '#E8EEFF',
    paddingVertical: 9,
    paddingHorizontal: 17,
    borderRadius: 20,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 13,
  },

  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  question: {
    flex: 1,
    color: '#18213D',
    fontSize: 15,
    fontWeight: '700',
  },

  answer: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },

  contactCard: {
    backgroundColor: '#E8EEFF',
    borderRadius: 22,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
  },

  contactIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  contactTitle: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },

});
