
import React from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from 'react-i18next';

import { useBooking } from '../../context/BookingContext';

type Props = {
  onBack?: () => void;
};

const BLUE = '#2463FF';

export default function AppointmentDetails({
  onBack,
}: Props) {

  const { t } = useTranslation();

  const { selectedAppointment } = useBooking();

  const item = selectedAppointment;

  const details = item ? [

    {
      label: 'fullName',
      value: item.patientName,
    },

    {
      label: 'date',
      value: item.date,
    },

    {
      label: 'time',
      value: item.time,
    },

    {
      label: 'clinic',
      value: item.doctor.clinic,
    },

    {
      label: 'status',
      value: t(item.status),
    },

    {
      label: 'paymentMethod',
      value: item.paymentMethod
        ? t(item.paymentMethod, {
            defaultValue: item.paymentMethod,
          })
        : t('notProvided'),
    },

    {
      label: 'paymentStatus',
      value: item.paymentStatus
        ? t(item.paymentStatus)
        : t('notProvided'),
    },

    {
      label: 'total',
      value: item.price === null
        ? t('priceOnRequest')
        : `${item.price.toLocaleString()} ₸`,
    },

  ] : [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>

        <Pressable onPress={onBack}>

          <Ionicons
            name="chevron-back"
            color={BLUE}
            size={27}
          />

        </Pressable>

        <Text style={styles.title}>
          {t('appointmentDetails')}
        </Text>

      </View>

      {!item ? (

        <Text style={styles.description}>
          {t('noActiveBooking')}
        </Text>

      ) : (

        <>

          <View style={styles.card}>

            <View style={styles.avatar}>

              <Ionicons
                name="person-outline"
                size={45}
                color={BLUE}
              />

            </View>

            <Text style={styles.name}>
              {item.doctor.name}
            </Text>

            <Text style={styles.description}>
              {item.doctor.specialty}
            </Text>

          </View>

          <View style={styles.card}>

            {details.map(detail => (

              <View
                key={detail.label}
                style={styles.row}
              >

                <Text style={styles.label}>
                  {t(detail.label)}
                </Text>

                <Text style={styles.value}>
                  {detail.value}
                </Text>

              </View>

            ))}

          </View>

          {!!item.cancellationReason && (

            <View style={styles.card}>

              <Text style={styles.heading}>
                {t('cancellationReason')}
              </Text>

              <Text style={styles.description}>
                {t(item.cancellationReason, {
                  defaultValue: item.cancellationReason,
                })}
              </Text>

            </View>

          )}

          {item.review && (

            <View style={styles.card}>

              <Text style={styles.heading}>
                {t('review')}
              </Text>

              <Text style={styles.rating}>
                {'★'.repeat(item.review.rating)}
                {'☆'.repeat(5 - item.review.rating)}
              </Text>

              <Text style={styles.description}>
                {item.review.comment}
              </Text>

            </View>

          )}

          <Text style={styles.notice}>
            {t('demoHistoryNotice')}
          </Text>

        </>

      )}

      <Pressable
        style={styles.button}
        onPress={onBack}
      >

        <Text style={styles.buttonText}>
          {t('back')}
        </Text>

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
    alignItems: 'center',
    gap: 15,
    marginBottom: 25,
  },

  title: {
    color: BLUE,
    fontWeight: '700',
    fontSize: 22,
    flexShrink: 1,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },

  name: {
    fontSize: 19,
    fontWeight: '700',
    color: '#18213D',
    textAlign: 'center',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
    marginVertical: 10,
  },

  label: {
    color: '#64748B',
    fontSize: 14,
    flex: 1,
  },

  value: {
    color: '#18213D',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  heading: {
    color: '#18213D',
    fontSize: 17,
    fontWeight: '700',
  },

  rating: {
    fontSize: 25,
    color: '#F5A623',
    marginTop: 10,
  },

  notice: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },

  button: {
    backgroundColor: BLUE,
    borderRadius: 27,
    padding: 17,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },

});
