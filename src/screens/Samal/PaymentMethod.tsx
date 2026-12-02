
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from 'react-i18next';

import {
  useBooking,
} from '../../context/BookingContext';

import type {
  PaymentMethod as PaymentMethodType,
} from '../../context/BookingContext';

type Props = {
  onBack?: () => void;
  onAddCard?: () => void;
  onContinue?: (method: string) => void;
};

const BLUE = '#2864F6';

const options: {
  id: PaymentMethodType;
  label: string;
  icon: string;
}[] = [
  {
    id: 'kaspi',
    label: 'Kaspi',
    icon: 'K',
  },
  {
    id: 'applePay',
    label: 'Apple Pay',
    icon: '◉',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    icon: 'P',
  },
  {
    id: 'googlePay',
    label: 'Google Pay',
    icon: 'G',
  },
];

export default function PaymentMethod({
  onBack,
  onAddCard,
  onContinue,
}: Props) {

  const { t, i18n } = useTranslation();

  const {
    booking,
    paymentMethod,
    setPaymentMethod,
  } = useBooking();

  const locale =
    i18n.resolvedLanguage === 'kk'
      ? 'kk-KZ'
      : i18n.resolvedLanguage === 'ru'
      ? 'ru-KZ'
      : 'en-US';

  const validBooking =
    booking !== null &&
    booking.status === 'pending' &&
    booking.price !== null;

  const canContinue =
    validBooking &&
    paymentMethod !== null;

  const handleContinue = () => {
    if (!canContinue || !paymentMethod) {
      return;
    }

    onContinue?.(paymentMethod);
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons
            name="chevron-back"
            size={27}
            color={BLUE}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          {t('paymentMethod')}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
      >

        {/* DEMO NOTICE */}

        <View style={styles.notice}>
          <Ionicons
            name="information-circle-outline"
            size={23}
            color={BLUE}
          />

          <Text style={styles.noticeText}>
            {t('demoPaymentNotice')}
          </Text>
        </View>

        {/* BOOKING INFORMATION */}

        {booking && validBooking ? (
          <View style={styles.bookingCard}>

            <Text style={styles.section}>
              {t('selectedAppointment')}
            </Text>

            <Text style={styles.doctorName}>
              {booking.doctor.name}
            </Text>

            <Text style={styles.description}>
              {booking.doctor.specialty}
            </Text>

            <Text style={styles.description}>
              {t('date')}: {booking.date}
            </Text>

            <Text style={styles.description}>
              {t('time')}: {booking.time}
            </Text>

            <View style={styles.line} />

            <Text style={styles.description}>
              {t('total')}
            </Text>

            <Text style={styles.price}>
              {booking.price !== null
                ? `${booking.price.toLocaleString(locale)} ₸`
                : t('priceOnRequest')}
            </Text>

          </View>
        ) : (
          <View style={styles.empty}>
            <Ionicons
              name="calendar-outline"
              size={45}
              color={BLUE}
            />

            <Text style={styles.emptyText}>
              {t('noActiveBooking')}
            </Text>
          </View>
        )}

        {/* CARD */}

        <Text style={styles.section}>
          {t('creditDebitCard')}
        </Text>

        <TouchableOpacity
          disabled={!validBooking}
          style={[
            styles.option,
            paymentMethod === 'card' &&
              styles.selectedOption,
            !validBooking && styles.disabled,
          ]}
          onPress={() => setPaymentMethod('card')}
        >
          <Ionicons
            name="card-outline"
            size={24}
            color={BLUE}
          />

          <Text style={styles.optionText}>
            {t('demoCard')}
          </Text>

          <View style={styles.radio}>
            {paymentMethod === 'card' && (
              <View style={styles.dot} />
            )}
          </View>
        </TouchableOpacity>

        {/* OTHER PAYMENT OPTIONS */}

  <TouchableOpacity
  disabled={!validBooking}
  onPress={onAddCard}
  style={[
    styles.option,
    !validBooking && styles.disabled,
  ]}
>
  <Ionicons
    name="add-circle-outline"
    size={25}
    color={BLUE}
  />

  <Text style={styles.optionText}>
    {t('addCard')}
  </Text>

  <Ionicons
    name="chevron-forward"
    size={20}
    color={BLUE}
  />
</TouchableOpacity>

        <Text
          style={[
            styles.section,
            { marginTop: 25 },
          ]}
        >
          {t('morePaymentOptions')}
        </Text>

        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            disabled={!validBooking}
            onPress={() =>
              setPaymentMethod(option.id)
            }
            style={[
              styles.option,
              paymentMethod === option.id &&
                styles.selectedOption,
              !validBooking && styles.disabled,
            ]}
          >
            <Text style={styles.icon}>
              {option.icon}
            </Text>

            <Text style={styles.optionText}>
              {option.label}
            </Text>

            <View style={styles.radio}>
              {paymentMethod === option.id && (
                <View style={styles.dot} />
              )}
            </View>

          </TouchableOpacity>
        ))}

      </ScrollView>

      {/* CONTINUE BUTTON */}

      <TouchableOpacity
        disabled={!canContinue}
        style={[
          styles.button,
          !canContinue && styles.disabled,
        ]}
        onPress={handleContinue}
      >
        <Text style={styles.buttonText}>
          {t('continue')}
        </Text>
      </TouchableOpacity>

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
    gap: 15,
  },

  title: {
    flex: 1,
    color: BLUE,
    fontSize: 22,
    fontWeight: '800',
  },

  content: {
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
    padding: 25,
    paddingBottom: 30,
    flexGrow: 1,
  },

  notice: {
    backgroundColor: '#E8EEFF',
    borderRadius: 15,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },

  noticeText: {
    flex: 1,
    fontSize: 12,
    color: BLUE,
    lineHeight: 18,
  },

  bookingCard: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 25,
    gap: 7,
  },

  doctorName: {
    color: '#18213D',
    fontSize: 17,
    fontWeight: '800',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 20,
  },

  line: {
    height: 1,
    backgroundColor: '#C6D3FF',
    marginVertical: 8,
  },

  price: {
    color: BLUE,
    fontSize: 28,
    fontWeight: '800',
  },

  section: {
    color: '#18213D',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF2FF',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 15,
    marginBottom: 12,
    gap: 12,
  },

  selectedOption: {
    borderColor: BLUE,
    backgroundColor: '#DCE4FF',
  },

  icon: {
    fontSize: 22,
    color: BLUE,
    width: 25,
    fontWeight: '700',
  },

  optionText: {
    flex: 1,
    color: '#18213D',
    fontSize: 15,
    fontWeight: '600',
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: BLUE,
  },

  button: {
    backgroundColor: BLUE,
    padding: 17,
    borderRadius: 30,
    alignItems: 'center',
    marginHorizontal: 25,
    marginBottom: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },

  disabled: {
    opacity: 0.4,
  },

  empty: {
    alignItems: 'center',
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 25,
    gap: 12,
    marginBottom: 25,
  },

  emptyText: {
    color: '#64748B',
    fontSize: 15,
    textAlign: 'center',
  },

});
