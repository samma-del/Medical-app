
import React, { useEffect, useState } from 'react';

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
  Booking,
} from '../../context/BookingContext';

type Props = {

  onBack?: () => void;

  onDetails?: () => void;

  onCancel?: () => void;

  onReview?: () => void;

  onRebook?: () => void;

};

type Tab =
  | 'upcoming'
  | 'completed'
  | 'cancelled';

const BLUE = '#2463FF';

export default function AllAppointments({
  onBack,
  onDetails,
  onCancel,
  onReview,
  onRebook,
}: Props) {

  const { t } = useTranslation();

  const {
    upcomingAppointments,
    completedAppointments,
    cancelledAppointments,
    selectAppointment,
    rebookAppointment,
    completeAppointment,
    refreshAppointments,
    loading,
    processing,
    error,
  } = useBooking();

  const [tab, setTab] =
    useState<Tab>('upcoming');

  useEffect(() => {

    void refreshAppointments();

  }, [refreshAppointments]);

  const appointments: Booking[] =
    tab === 'upcoming'
      ? upcomingAppointments
      : tab === 'completed'
      ? completedAppointments
      : cancelledAppointments;

  const handleDetails = (item: Booking) => {

    selectAppointment(item.id);

    onDetails?.();

  };

  const handleCancel = (item: Booking) => {

    selectAppointment(item.id);

    onCancel?.();

  };

  const handleReview = (item: Booking) => {

    selectAppointment(item.id);

    onReview?.();

  };

  const handleRebook = (item: Booking) => {

    rebookAppointment(item.id);

    onRebook?.();

  };

  const handleComplete = async (
    item: Booking
  ) => {

    if (processing) return;

    const success =
      await completeAppointment(item.id);

    if (success) {

      setTab('completed');

    }

  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <View style={styles.header}>

        <Pressable onPress={onBack}>
          <Ionicons
            name="chevron-back"
            size={26}
            color={BLUE}
          />
        </Pressable>

        <Text style={styles.title}>
          {t('allAppointments')}
        </Text>

        <Pressable
          onPress={() =>
            void refreshAppointments()
          }
          disabled={loading || processing}
        >
          <Ionicons
            name="refresh"
            size={23}
            color={BLUE}
          />
        </Pressable>

      </View>

      {/* TABS */}

      <View style={styles.tabs}>

        {(
          [
            'upcoming',
            'completed',
            'cancelled',
          ] as const
        ).map(item => (

          <Pressable
            key={item}
            onPress={() => setTab(item)}
            style={[
              styles.tab,
              tab === item &&
                styles.activeTab,
            ]}
          >

            <Text style={[
              styles.tabText,
              tab === item &&
                styles.white,
            ]}>
              {t(item)}
            </Text>

          </Pressable>

        ))}

      </View>

      <Text style={styles.notice}>
        {t('demoHistoryNotice')}
      </Text>

      {!!error && (

        <Text style={styles.error}>
          {t(error)}
        </Text>

      )}

      {loading && (

        <ActivityIndicator
          size="large"
          color={BLUE}
        />

      )}

      {!loading &&
        appointments.length === 0 && (

        <View style={styles.empty}>

          <Ionicons
            name="calendar-outline"
            size={70}
            color="#A9BFFF"
          />

          <Text style={styles.description}>
            {t('noAppointments')}
          </Text>

        </View>

      )}

      {appointments.map(item => (

        <View
          key={item.id}
          style={styles.card}
        >

          <View style={styles.row}>

            <View style={styles.avatar}>

              <Ionicons
                name="person-outline"
                size={30}
                color={BLUE}
              />

            </View>

            <View style={{ flex: 1 }}>

              <Text style={styles.name}>
                {item.doctor.name}
              </Text>

              <Text style={styles.description}>
                {item.doctor.specialty}
              </Text>

            </View>

          </View>

          <Text style={styles.description}>
            {item.doctor.clinic}
          </Text>

          <Text style={styles.description}>
            {item.date} · {item.time}
          </Text>

          <Text style={styles.price}>
            {item.price === null
              ? t('priceOnRequest')
              : `${item.price.toLocaleString()} ₸`}
          </Text>

          <Text style={styles.status}>
            {t('status')}: {t(item.status)}
          </Text>

          {!!item.cancellationReason && (

            <Text style={styles.description}>
              {t('cancellationReason')}:
              {' '}
              {t(item.cancellationReason, {
                defaultValue: item.cancellationReason,
              })}
            </Text>

          )}

          {item.review && (

            <Text style={styles.description}>
              ★ {item.review.rating}/5
              {'\n'}
              {item.review.comment}
            </Text>

          )}

          <Pressable
            style={styles.secondaryButton}
            onPress={() =>
              handleDetails(item)
            }
          >

            <Text style={styles.link}>
              {t('details')}
            </Text>

          </Pressable>

          {(item.status === 'confirmed' ||
            item.status === 'pending') && (

            <Pressable
              style={styles.secondaryButton}
              disabled={processing}
              onPress={() =>
                handleCancel(item)
              }
            >

              <Text style={styles.cancelText}>
                {t('cancelAppointment')}
              </Text>

            </Pressable>

          )}

          {item.status === 'confirmed' && (

            <Pressable
              disabled={processing}
              style={styles.button}
              onPress={() =>
                void handleComplete(item)
              }
            >

              <Text style={styles.buttonText}>
                {t('completeAppointment')}
              </Text>

            </Pressable>

          )}

          {item.status === 'completed' && (

            <Pressable
              style={styles.button}
              onPress={() =>
                handleReview(item)
              }
            >

              <Text style={styles.buttonText}>
                {t(
                  item.review
                    ? 'editReview'
                    : 'addReview'
                )}
              </Text>

            </Pressable>

          )}

          {(item.status === 'completed' ||
            item.status === 'cancelled') && (

            <Pressable
              style={styles.secondaryButton}
              onPress={() =>
                handleRebook(item)
              }
            >

              <Text style={styles.link}>
                {t('rebook')}
              </Text>

            </Pressable>

          )}

        </View>

      ))}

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
    paddingBottom: 35,
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
  },

  title: {
    flex: 1,
    fontSize: 21,
    fontWeight: '700',
    color: BLUE,
  },

  tabs: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 20,
  },

  tab: {
    flex: 1,
    backgroundColor: '#E8EEFF',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderRadius: 25,
    alignItems: 'center',
  },

  activeTab: {
    backgroundColor: BLUE,
  },

  tabText: {
    color: BLUE,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },

  white: {
    color: '#FFFFFF',
  },

  notice: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 15,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 17,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  name: {
    color: '#18213D',
    fontSize: 17,
    fontWeight: '700',
  },

  description: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 7,
  },

  price: {
    color: BLUE,
    fontSize: 19,
    fontWeight: '800',
    marginVertical: 10,
  },

  status: {
    color: BLUE,
    fontWeight: '700',
    marginBottom: 10,
  },

  button: {
    backgroundColor: BLUE,
    borderRadius: 25,
    padding: 13,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },

  secondaryButton: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },

  link: {
    color: BLUE,
    fontWeight: '700',
  },

  cancelText: {
    color: '#DC2626',
    fontWeight: '700',
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 55,
    gap: 15,
  },

  error: {
    color: '#DC2626',
    marginBottom: 15,
  },

});
