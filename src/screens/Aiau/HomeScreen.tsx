
import React from 'react';

import {
  Text,
  View,
  Pressable,
  StyleSheet,
  Image,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import { Ionicons } from '@expo/vector-icons';

import { Page, S, C, Btn } from './ui';

import { useDoctors } from '../../context/DoctorsContext';

import { useProfile } from '../../context/ProfileContext';

import DoctorAvatar from '../../components/dermacare/DoctorAvatar';

type Props = {
  onDoctors?: () => void;
  onProfile?: () => void;
  onDermacare?: () => void;
};

const services = [
  {
    icon: '✚',
    name: 'dermatology',
  },
  {
    icon: '♡',
    name: 'skinCare',
  },
  {
    icon: '☼',
    name: 'consultation',
  },
  {
    icon: '✦',
    name: 'treatment',
  },
];

export default function HomeScreen({
  onDoctors,
  onProfile,
  onDermacare,
}: Props) {

  const { t, i18n } = useTranslation();

  const { profile } = useProfile();

  const displayName =
    profile.name.trim() || t('guestUser');

  const initial =
    displayName.charAt(0).toUpperCase();

  const locale =
    i18n.resolvedLanguage === 'kk'
      ? 'kk-KZ'
      : i18n.resolvedLanguage === 'ru'
      ? 'ru-KZ'
      : 'en-US';

      const {
  doctors,
  loading,
  error,
  refreshDoctors,
} = useDoctors();
  return (
    <Page>

      {/* HEADER */}

      <View style={styles.header}>

        <View style={{ flex: 1 }}>

          <Text style={S.small}>
            {t('hello')}
          </Text>

          <Text style={styles.userName}>
            {displayName}
          </Text>

          <View style={styles.location}>

            <Ionicons
              name="location-outline"
              size={15}
              color={C.blue}
            />

            <Text style={S.small}>
              {t('almatyKazakhstan')}
            </Text>

          </View>

        </View>

        <Pressable
          onPress={onProfile}
          style={styles.profile}
        >

          <Text style={styles.profileIcon}>
            {initial}
          </Text>

        </Pressable>

      </View>

      {/* BANNER */}

      <View style={styles.banner}>

        <Text style={styles.bannerTitle}>
          {t('skinCareBanner')}
        </Text>

        <Text style={styles.bannerText}>
          {t('skinCareDescription')}
        </Text>

        <Btn
          title={t('findADoctor')}
          onPress={onDoctors}
          secondary
        />

      </View>

      {/* SERVICES */}

      <Text style={styles.heading}>
        {t('ourServices')}
      </Text>

      <View style={styles.serviceGrid}>

        {services.map((service) => (

          <Pressable
            key={service.name}
            style={styles.serviceCard}
            onPress={onDoctors}
          >

            <Text style={styles.serviceIcon}>
              {service.icon}
            </Text>

            <Text style={styles.serviceName}>
              {t(service.name)}
            </Text>

          </Pressable>

        ))}

      </View>

      {/* DOCTORS */}

      <View style={styles.sectionRow}>

        <Text style={styles.heading}>
          {t('topDoctors')}
        </Text>

        <Text style={styles.doctorCount}>
          {doctors.length} · {t('doctors')}
        </Text>

      </View>

      {doctors.slice(0, 3).map((doctor) => (

        <Pressable
          key={doctor.id}
          style={styles.doctorCard}
          onPress={onDoctors}
        >

         <DoctorAvatar
  image={doctor.image}
  size={65}
/>

          <View style={{ flex: 1 }}>

            <Text style={styles.doctorName}>
              {doctor.name}
            </Text>

            <Text style={S.small}>
              {doctor.specialty}
            </Text>

            <Text style={S.small}>
              {t('experience')}:{' '}
              {doctor.experience}{' '}
              {t('years')}
            </Text>

            <View style={styles.ratingRow}>

              <Ionicons
                name="star"
                size={14}
                color="#F5A623"
              />

              <Text style={S.small}>
                {doctor.rating ?? t('noRating')}
              </Text>

            </View>

            <Text style={S.small}>
              {doctor.clinic}
            </Text>

            <Text style={styles.price}>
              {doctor.price !== null
                ? `${doctor.price.toLocaleString(locale)} ₸`
                : t('priceOnRequest')}
            </Text>

          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={C.blue}
          />

        </Pressable>

      ))}

      <Text style={styles.notice}>
        {t('confirmClinicInformation')}
      </Text>

      <Btn
        title={t('seeAllDoctors')}
        onPress={onDoctors}
      />

      {/* DERMACARE */}

      <Pressable
        onPress={onDermacare}
        style={styles.dermacareButton}
      >

        <Ionicons
          name="medical-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.dermacareButtonText}>
          {t('openDermacare')}
        </Text>

      </Pressable>

    </Page>
  );
}

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 25,
  },

  userName: {
    color: C.ink,
    fontSize: 25,
    fontWeight: '800',
    marginVertical: 5,
  },

  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  profile: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: C.light,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileIcon: {
    color: C.blue,
    fontSize: 25,
    fontWeight: '800',
  },

  banner: {
    backgroundColor: C.blue,
    borderRadius: 20,
    padding: 22,
    marginBottom: 20,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },

  bannerText: {
    color: '#E4EBFF',
    marginTop: 8,
    marginBottom: 12,
    lineHeight: 21,
  },

  heading: {
    color: C.ink,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 14,
  },

  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  serviceCard: {
    backgroundColor: C.light,
    width: '48%',
    borderRadius: 17,
    paddingVertical: 25,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginBottom: 12,
  },

  serviceIcon: {
    fontSize: 30,
    color: C.blue,
  },

  serviceName: {
    color: C.ink,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  doctorCount: {
    fontSize: 12,
    color: C.blue,
    fontWeight: '700',
  },

  doctorCard: {
    backgroundColor: C.light,
    borderRadius: 17,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  doctorName: {
    fontSize: 15,
    fontWeight: '700',
    color: C.ink,
    marginBottom: 5,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginVertical: 4,
  },

  price: {
    color: C.blue,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 6,
  },

  notice: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginVertical: 10,
  },

  dermacareButton: {
    backgroundColor: C.blue,
    borderRadius: 25,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
  },

  dermacareButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },

});
