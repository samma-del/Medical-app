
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
  onDone?: () => void;
};

export default function PaymentSuccess({
  onBack,
  onDone,
}: Props) {

  const { t } = useTranslation();

  const {
    booking,
    clearBooking,
    processing,
  } = useBooking();

  const successful =

    booking?.status === 'confirmed' &&

    booking?.paymentStatus === 'paid' &&

    booking?.serverId !== undefined;

  const handleDone = () => {

    if (processing) return;

    clearBooking();

    onDone?.();

  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      {successful && booking ? (

        <>

          <View style={styles.circle}>

            <Ionicons
              name="checkmark"
              size={75}
              color="#FFFFFF"
            />

          </View>

          <Text style={styles.title}>
            {t('congratulations')}
          </Text>

          <Text style={styles.subtitle}>
            {t('demoPaymentSuccess')}
          </Text>

          <View style={styles.card}>

            <Text style={styles.name}>
              {booking.doctor.name}
            </Text>

            <Text style={styles.description}>
              {booking.doctor.specialty}
            </Text>

            <View style={styles.row}>

              <Text style={styles.description}>
                {t('date')}
              </Text>

              <Text style={styles.value}>
                {booking.date}
              </Text>

            </View>

            <View style={styles.row}>

              <Text style={styles.description}>
                {t('time')}
              </Text>

              <Text style={styles.value}>
                {booking.time}
              </Text>

            </View>

            <View style={styles.row}>

              <Text style={styles.description}>
                {t('total')}
              </Text>

              <Text style={styles.price}>
                {booking.price?.toLocaleString()} ₸
              </Text>

            </View>

            <Text style={styles.confirmed}>
              {t('appointmentConfirmed')}
            </Text>

          </View>

          <Text style={styles.notice}>
            {t('demoBookingSuccess')}
          </Text>

          <Pressable
            onPress={handleDone}
            disabled={processing}
            style={styles.button}
          >

            <Text style={styles.buttonText}>
              {t('allAppointments')}
            </Text>

          </Pressable>

        </>

      ) : (

        <>

          <Ionicons
            name="alert-circle-outline"
            size={80}
            color="#2463FF"
          />

          <Text style={styles.title}>
            {t('noActiveBooking')}
          </Text>

          <Pressable
            style={styles.button}
            onPress={onBack}
          >

            <Text style={styles.buttonText}>
              {t('back')}
            </Text>

          </Pressable>

        </>

      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
    padding: 25,
    paddingVertical: 45,
  },

  circle: {
    width: 135,
    height: 135,
    borderRadius: 68,
    backgroundColor: '#2463FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },

  title: {
    color: '#2463FF',
    fontSize: 27,
    fontWeight: '800',
    textAlign: 'center',
  },

  subtitle: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#E8EEFF',
    width: '100%',
    borderRadius: 22,
    padding: 22,
  },

  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#18213D',
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
  },

  value: {
    color: '#18213D',
    fontWeight: '700',
  },

  price: {
    color: '#2463FF',
    fontSize: 20,
    fontWeight: '800',
  },

  confirmed: {
    color: '#15803D',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 25,
  },

  notice: {
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 12,
    marginTop: 20,
  },

  button: {
    backgroundColor: '#2463FF',
    borderRadius: 27,
    padding: 17,
    width: '100%',
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

});
