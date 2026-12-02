
import React from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { useBooking } from '../../context/BookingContext';

type Props = {
  onBack?: () => void;
  onSave?: (
    name: string,
    lastFour: string
  ) => void;
};

const BLUE = '#2864F6';

export default function AddCard({
  onBack,
  onSave,
}: Props) {
  const { t } = useTranslation();

  const {
    booking,
    setPaymentMethod,
  } = useBooking();

  const validBooking =
    booking !== null &&
    booking.status === 'pending' &&
    booking.price !== null;

  const handleSave = () => {
    if (!validBooking) return;

    setPaymentMethod('card');

    onSave?.('DEMO CARD', '0000');
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Ionicons
            name="chevron-back"
            size={27}
            color={BLUE}
          />
        </Pressable>

        <Text style={styles.title}>
          {t('addCard')}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
      >

        {/* DEMO CARD */}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.bankName}>
              Skin First
            </Text>

            <Ionicons
              name="card-outline"
              size={35}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.chip} />

          <Text style={styles.cardNumber}>
            •••• •••• •••• 0000
          </Text>

          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.cardLabel}>
                {t('cardholder')}
              </Text>

              <Text style={styles.cardValue}>
                DEMO CARD
              </Text>
            </View>

            <Text style={styles.cardValue}>
              DEMO
            </Text>
          </View>
        </View>

        {/* NOTICE */}

        <View style={styles.notice}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color={BLUE}
          />

          <Text style={styles.noticeText}>
            {t('demoPaymentNotice')}
          </Text>
        </View>

        <Text style={styles.heading}>
          {t('demoCard')}
        </Text>

        <View style={styles.detail}>
          <Text style={styles.label}>
            {t('cardholder')}
          </Text>

          <Text style={styles.value}>
            DEMO CARD
          </Text>
        </View>

        <View style={styles.detail}>
          <Text style={styles.label}>
            {t('cardNumber')}
          </Text>

          <Text style={styles.value}>
            •••• •••• •••• 0000
          </Text>
        </View>

        {!validBooking && (
          <Text style={styles.error}>
            {t('noActiveBooking')}
          </Text>
        )}

        <Pressable
          disabled={!validBooking}
          onPress={handleSave}
          style={[
            styles.button,
            !validBooking && {
              opacity: 0.4,
            },
          ]}
        >
          <Text style={styles.buttonText}>
            {t('useDemoCard')}
          </Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 12,
  },

  title: {
    color: BLUE,
    fontSize: 22,
    fontWeight: '800',
  },

  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: 22,
  },

  card: {
    backgroundColor: BLUE,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    minHeight: 220,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  bankName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },

  chip: {
    width: 48,
    height: 36,
    backgroundColor: '#C6D6FF',
    borderRadius: 8,
    marginTop: 25,
  },

  cardNumber: {
    color: '#FFFFFF',
    fontSize: 23,
    letterSpacing: 2,
    marginVertical: 22,
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  cardLabel: {
    color: '#DCE6FF',
    fontSize: 11,
    marginBottom: 5,
  },

  cardValue: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EEFF',
    padding: 15,
    borderRadius: 17,
    gap: 10,
    marginBottom: 25,
  },

  noticeText: {
    flex: 1,
    color: BLUE,
    fontSize: 12,
    lineHeight: 19,
  },

  heading: {
    color: '#18213D',
    fontWeight: '800',
    fontSize: 20,
    marginBottom: 18,
  },

  detail: {
    backgroundColor: '#E8EEFF',
    padding: 16,
    borderRadius: 15,
    marginBottom: 14,
  },

  label: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 7,
  },

  value: {
    color: '#18213D',
    fontSize: 16,
    fontWeight: '700',
  },

  button: {
    backgroundColor: BLUE,
    borderRadius: 30,
    padding: 17,
    alignItems: 'center',
    marginVertical: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },

  error: {
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 12,
  },

});
