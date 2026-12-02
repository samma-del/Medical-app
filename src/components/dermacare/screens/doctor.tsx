
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { useDoctors } from '../../../context/DoctorsContext';
import { useBooking } from '../../../context/BookingContext';
import { useFavorites } from '../../../context/FavoritesContext';
import { useProfile } from '../../../context/ProfileContext';

import DoctorAvatar from '../../dermacare/DoctorAvatar';


import {
  fetchDoctorSchedules,
  DoctorSchedule,
} from '../../../api/doctors';

import { BottomNav } from '../ui';

const BLUE = '#2463FF';


// DOCTOR PROFILE

export function DoctorProfileScreen() {

  const navigation = useNavigation<any>();

  const { t } = useTranslation();

  const { doctors } = useDoctors();

  const {
    selectedDoctor,
    setSelectedDoctor,
  } = useBooking();

  const {
    isFavorite,
    toggleFavorite,
    error,
  } = useFavorites();

  const doctor = doctors.find(
    item => item.id === selectedDoctor?.id
  );

  return (
    <View style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <View style={styles.header}>

          <Pressable
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="chevron-back"
              size={26}
              color={BLUE}
            />
          </Pressable>

          <Text style={styles.title}>
            {t('doctorProfile')}
          </Text>

        </View>

        {!doctor ? (

          doctors.map(item => (

            <Pressable
              key={item.id}
              style={styles.card}
              onPress={() =>
                setSelectedDoctor(item)
              }
            >

              <Text style={styles.name}>
                {item.name}
              </Text>

              <Text style={styles.description}>
                {item.specialty}
              </Text>

            </Pressable>

          ))

        ) : (

          <>

            <DoctorAvatar image={doctor.image} />

            <Text style={styles.centerName}>
              {doctor.name}
            </Text>

            <Text style={styles.centerText}>
              {doctor.specialty}
            </Text>

            <View style={styles.card}>

              <Text style={styles.heading}>
                {t('aboutDoctor')}
              </Text>

              <Text style={styles.description}>
                {t('experience')}:
                {' '}{doctor.experience}
                {' '}{t('years')}
              </Text>

              <Text style={styles.description}>
                {t('rating')}:
                {' '}
                {doctor.rating ?? t('noRating')}
              </Text>

              <Text style={styles.description}>
                {t('clinic')}: {doctor.clinic}
              </Text>

              <Text style={styles.description}>
                {t('address')}: {doctor.address}
              </Text>

              <Text style={styles.price}>
                {doctor.price !== null
                  ? `${doctor.price.toLocaleString()} ₸`
                  : t('priceOnRequest')}
              </Text>

            </View>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => {
                void toggleFavorite(doctor.id);
              }}
            >

              <Ionicons
                name={
                  isFavorite(doctor.id)
                    ? 'heart'
                    : 'heart-outline'
                }
                color={BLUE}
                size={24}
              />

              <Text style={styles.link}>
                {t(
                  isFavorite(doctor.id)
                    ? 'removeFavorite'
                    : 'addFavorite'
                )}
              </Text>

            </Pressable>

            {!!error && (
              <Text style={styles.error}>
                {t(error)}
              </Text>
            )}

            <Pressable
              style={styles.secondaryButton}
              onPress={() =>
                navigation.navigate('Message', {
                  doctorId: doctor.id,
                })
              }
            >

              <Ionicons
                name="chatbubble-outline"
                size={22}
                color={BLUE}
              />

              <Text style={styles.link}>
                {t('messages')}
              </Text>

            </Pressable>

            <Pressable
              style={styles.button}
              onPress={() =>
                navigation.navigate('Schedule')
              }
            >

              <Text style={styles.buttonText}>
                {t('bookAppointmentDemo')}
              </Text>

            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => setSelectedDoctor(null)}
            >

              <Text style={styles.link}>
                {t('changeDoctor')}
              </Text>

            </Pressable>

          </>

        )}

      </ScrollView>

      <BottomNav active={2} />

    </View>
  );
}

// SCHEDULE SCREEN

export function ScheduleScreen() {

  const navigation = useNavigation<any>();

  const { t } = useTranslation();

  const { doctors } = useDoctors();

  const { profile } = useProfile();

  const {
    selectedDoctor,
    setSelectedDoctor,
    setBooking,
  } = useBooking();

  const doctor = doctors.find(
    item => item.id === selectedDoctor?.id
  );

  const doctorId = doctor?.id;

  const [schedules, setSchedules] =
    useState<DoctorSchedule[]>([]);

  const [selectedDate, setSelectedDate] =
    useState('');

  const [selectedSlot, setSelectedSlot] =
    useState<DoctorSchedule | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [reload, setReload] =
    useState(0);

  // LOAD SCHEDULE FROM POSTGRESQL

  useEffect(() => {

    let active = true;

    setSchedules([]);
    setSelectedDate('');
    setSelectedSlot(null);
    setError('');

    if (!doctorId) {
      setLoading(false);
      return;
    }

    const loadSchedules = async () => {

      try {

        setLoading(true);

        const result =
          await fetchDoctorSchedules(doctorId);

        if (!active) return;

        setSchedules(result);

        if (result.length > 0) {

          setSelectedDate(
            result[0].appointment_date.slice(0, 10)
          );

        }

      } catch (err) {

        console.error('Schedule error:', err);

        if (active) {
          setError('scheduleLoadFailed');
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    };

    void loadSchedules();

    return () => {
      active = false;
    };

  }, [doctorId, reload]);

  const dates = Array.from(
    new Set(
      schedules.map(
        item => item.appointment_date.slice(0, 10)
      )
    )
  );

  const availableSlots = schedules.filter(
    item =>
      item.doctor_id === doctorId &&
      item.appointment_date.slice(0, 10)
        === selectedDate &&
      item.is_available
  );

  const formatDate = (value: string) => {

    const [year, month, day] =
      value.slice(0, 10).split('-');

    return `${day}/${month}/${year}`;

  };

  // CREATE BOOKING DRAFT

  const handleBooking = () => {

    if (
      !doctor ||
      !selectedSlot ||
      selectedSlot.doctor_id !== doctor.id ||
      !availableSlots.some(
        item => item.id === selectedSlot.id
      ) ||
      loading ||
      doctor.price === null
    ) {

      setError('selectDateAndTime');

      return;

    }

    setBooking({

      id: `demo-${Date.now()}`,

      doctor,

      scheduleId: selectedSlot.id,

      date: formatDate(selectedDate),

      time: selectedSlot.start_time.slice(0, 5),

      patientName: profile.name || 'Demo Patient',

      age: '',

      gender: '',

      description: '',

      price: doctor.price,

      status: 'pending',

    });

    navigation.navigate('PaymentMethod');

  };

  return (
    <View style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <View style={styles.header}>

          <Pressable
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="chevron-back"
              size={26}
              color={BLUE}
            />
          </Pressable>

          <Text style={styles.title}>
            {t('schedule')}
          </Text>

        </View>

        {!doctor ? (

          <>

            <Text style={styles.heading}>
              {t('selectDoctor')}
            </Text>

            {doctors.map(item => (

              <Pressable
                key={item.id}
                style={styles.card}
                onPress={() =>
                  setSelectedDoctor(item)
                }
              >

                <Text style={styles.name}>
                  {item.name}
                </Text>

                <Text style={styles.description}>
                  {item.specialty}
                </Text>

              </Pressable>

            ))}

          </>

        ) : (

          <>

            <View style={styles.card}>

              <Text style={styles.name}>
                {doctor.name}
              </Text>

              <Text style={styles.description}>
                {doctor.specialty}
              </Text>

              <Text style={styles.description}>
                {doctor.clinic}
              </Text>

              <Pressable
                onPress={() => {

                  setSelectedDoctor(null);

                  setSelectedSlot(null);

                }}
              >
                <Text style={styles.link}>
                  {t('changeDoctor')}
                </Text>
              </Pressable>

            </View>

            <Text style={styles.notice}>
              {t('demoBookingNotice')}
            </Text>

            {loading ? (

              <ActivityIndicator
                size="large"
                color={BLUE}
              />

            ) : (

              <>

                <Text style={styles.heading}>
                  {t('selectDate')}
                </Text>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                >

                  {dates.map(date => (

                    <Pressable
                      key={date}
                      onPress={() => {

                        setSelectedDate(date);

                        setSelectedSlot(null);

                      }}
                      style={[
                        styles.dateButton,
                        selectedDate === date &&
                          styles.active,
                      ]}
                    >

                      <Text style={[
                        styles.optionText,
                        selectedDate === date &&
                          styles.white,
                      ]}>
                        {formatDate(date)}
                      </Text>

                    </Pressable>

                  ))}

                </ScrollView>

                <Text style={styles.heading}>
                  {t('availableTime')}
                </Text>

                <View style={styles.slots}>

                  {availableSlots.map(slot => (

                    <Pressable
                      key={slot.id}
                      onPress={() =>
                        setSelectedSlot(slot)
                      }
                      style={[
                        styles.timeButton,
                        selectedSlot?.id === slot.id &&
                          styles.active,
                      ]}
                    >

                      <Text style={[
                        styles.optionText,
                        selectedSlot?.id === slot.id &&
                          styles.white,
                      ]}>
                        {slot.start_time.slice(0, 5)}
                      </Text>

                    </Pressable>

                  ))}

                </View>

                {availableSlots.length === 0 && (

                  <Text style={styles.description}>
                    {t('noAvailableSlots')}
                  </Text>

                )}

                <Pressable
                  style={styles.secondaryButton}
                  onPress={() =>
                    setReload(value => value + 1)
                  }
                >

                  <Ionicons
                    name="refresh"
                    size={20}
                    color={BLUE}
                  />

                  <Text style={styles.link}>
                    {t('refresh')}
                  </Text>

                </Pressable>

              </>

            )}

            <View style={styles.card}>

              <Text style={styles.heading}>
                {t('bookingFor')}
              </Text>

              <Text style={styles.name}>
                {profile.name || 'Demo Patient'}
              </Text>

              <Text style={styles.price}>
                {doctor.price === null
                  ? t('priceOnRequest')
                  : `${doctor.price.toLocaleString()} ₸`}
              </Text>

            </View>

            {!!error && (
              <Text style={styles.error}>
                {t(error)}
              </Text>
            )}

            <Pressable
              onPress={handleBooking}
              disabled={
                loading ||
                !selectedSlot ||
                doctor.price === null
              }
              style={[
                styles.button,
                (
                  loading ||
                  !selectedSlot ||
                  doctor.price === null
                ) && { opacity: 0.5 },
              ]}
            >

              <Text style={styles.buttonText}>
                {t('continuePayment')}
              </Text>

            </Pressable>

          </>

        )}

      </ScrollView>

      <BottomNav active={3} />

    </View>
  );
}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
    padding: 22,
    paddingTop: 40,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 30,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: BLUE,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E8EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: 110,
    height: 110,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 15,
  },

  name: {
    color: '#18213D',
    fontSize: 17,
    fontWeight: '700',
  },

  centerName: {
    color: '#18213D',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 15,
  },

  centerText: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },

  heading: {
    color: '#18213D',
    fontSize: 18,
    fontWeight: '700',
    marginVertical: 16,
  },

  price: {
    color: BLUE,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
  },

  button: {
    backgroundColor: BLUE,
    borderRadius: 27,
    padding: 17,
    alignItems: 'center',
    marginTop: 15,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },

  secondaryButton: {
    backgroundColor: '#E8EEFF',
    borderRadius: 25,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  link: {
    color: BLUE,
    fontWeight: '700',
    marginVertical: 5,
  },

  notice: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 15,
  },

  slots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },

  dateButton: {
    backgroundColor: '#E8EEFF',
    padding: 15,
    borderRadius: 18,
    marginRight: 10,
  },

  timeButton: {
    width: '30%',
    paddingVertical: 14,
    backgroundColor: '#E8EEFF',
    borderRadius: 18,
    alignItems: 'center',
  },

  active: {
    backgroundColor: BLUE,
  },

  optionText: {
    color: BLUE,
    fontWeight: '700',
  },

  white: {
    color: '#FFFFFF',
  },

  error: {
    color: '#DC2626',
    marginVertical: 12,
  },

});
