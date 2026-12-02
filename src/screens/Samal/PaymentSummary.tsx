
import React from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from 'react-i18next';

import {
  useBooking,
} from '../../context/BookingContext';

type Props = {
  onBack?: () => void;
  onPay?: () => void;
  onChangeMethod?: () => void;
};

export default function PaymentSummary({
  onBack,
  onPay,
  onChangeMethod,
}: Props) {

  const { t, i18n } = useTranslation();

  const {
    booking,
    paymentMethod,
    confirmBooking,
    processing,
    error,
  } = useBooking();

  const handlePayment = async () => {

    if (processing) return;

    const success = await confirmBooking();

    if (success) {
      onPay?.();
    }

  };

  const locale =
    i18n.resolvedLanguage === 'kk'
      ? 'kk-KZ'
      : i18n.resolvedLanguage === 'ru'
      ? 'ru-KZ'
      : 'en-US';

  if (!booking) {

    return (
      <View style={styles.empty}>

        <Text style={styles.title}>
          {t('noActiveBooking')}
        </Text>

        <Pressable onPress={onBack}>
          <Text style={styles.link}>
            {t('back')}
          </Text>
        </Pressable>

      </View>
    );

  }

  const amount = booking.price === null
    ? t('priceOnRequest')
    : `${booking.price.toLocaleString(locale)} ₸`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>

        <Pressable
          onPress={onBack}
          disabled={processing}
        >
          <Ionicons
            name="chevron-back"
            color="#2463FF"
            size={27}
          />
        </Pressable>

        <Text style={styles.title}>
          {t('paymentSummary')}
        </Text>

        <View style={{ width: 27 }} />

      </View>

      <View style={styles.card}>

        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={35}
            color="#2463FF"
          />
        </View>

        <Text style={styles.doctorName}>
          {booking.doctor.name}
        </Text>

        <Text style={styles.description}>
          {booking.doctor.specialty}
        </Text>

        <Text style={styles.description}>
          {booking.doctor.clinic}
        </Text>

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          {t('appointmentDetails')}
        </Text>

        <View style={styles.row}>
          <Text style={styles.label}>
            {t('date')}
          </Text>

          <Text style={styles.value}>
            {booking.date}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>
            {t('time')}
          </Text>

          <Text style={styles.value}>
            {booking.time}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>
            {t('consultationPrice')}
          </Text>

          <Text style={styles.value}>
            {amount}
          </Text>
        </View>

      </View>

      <View style={styles.card}>

        <View style={styles.row}>

          <Text style={styles.sectionTitle}>
            {t('paymentMethod')}
          </Text>

          <Pressable
            onPress={onChangeMethod}
            disabled={processing}
          >
            <Text style={styles.link}>
              {t('change')}
            </Text>
          </Pressable>

        </View>

        <View style={styles.method}>

          <Ionicons
            name="card-outline"
            color="#2463FF"
            size={28}
          />

          <Text style={styles.value}>
            {paymentMethod
              ? t(paymentMethod, {
                  defaultValue: paymentMethod,
                })
              : t('notProvided')}
          </Text>

        </View>

      </View>

      <Text style={styles.notice}>
        {t('demoPaymentNotice')}
      </Text>

      <View style={styles.row}>

        <Text style={styles.totalLabel}>
          {t('total')}
        </Text>

        <Text style={styles.total}>
          {amount}
        </Text>

      </View>

      {!!error && (
        <Text style={styles.error}>
          {t(error)}
        </Text>
      )}

      <Pressable
        onPress={handlePayment}
        disabled={
          processing ||
          !paymentMethod ||
          booking.price === null ||
          booking.status !== 'pending'
        }
        style={[
          styles.payButton,
          (
            processing ||
            !paymentMethod ||
            booking.price === null ||
            booking.status !== 'pending'
          ) && { opacity: 0.5 },
        ]}
      >

        {processing ? (

          <ActivityIndicator
            color="#FFFFFF"
          />

        ) : (

          <Text style={styles.payText}>
            {t('payNow')}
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
    padding: 22,
    paddingTop: 45,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  title: {
    color: '#2463FF',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
  },

  avatar: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },

  doctorName: {
    color: '#18213D',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
  },

  sectionTitle: {
    color: '#18213D',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginVertical: 10,
  },

  label: {
    color: '#64748B',
    fontSize: 14,
    flexShrink: 1,
  },

  value: {
    color: '#18213D',
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },

  link: {
    color: '#2463FF',
    fontWeight: '700',
  },

  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
  },

  notice: {
    fontSize: 12,
    lineHeight: 18,
    color: '#64748B',
    marginBottom: 20,
  },

  totalLabel: {
    color: '#18213D',
    fontSize: 20,
    fontWeight: '700',
  },

  total: {
    color: '#2463FF',
    fontSize: 23,
    fontWeight: '800',
  },

  payButton: {
    backgroundColor: '#2463FF',
    borderRadius: 27,
    padding: 17,
    alignItems: 'center',
    marginTop: 20,
  },

  payText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  error: {
    color: '#DC2626',
    fontSize: 13,
    marginTop: 10,
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    padding: 20,
  },

});
