
import React, { useState } from 'react';

import {
  Text,
  View,
  TextInput,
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
  onConfirm?: (reason: string) => void;
};

const reasons = [
  'reasonSchedule',
  'reasonPersonal',
  'reasonAnotherDoctor',
  'reasonOther',
];

export default function CancelAppointment({
  onBack,
  onConfirm,
}: Props) {

  const { t } = useTranslation();

  const {
    selectedAppointment,
    cancelAppointment,
    processing,
    error,
  } = useBooking();

  const [reason, setReason] = useState('');

  const [customReason, setCustomReason] =
    useState('');

  const handleCancel = async () => {

    if (
      !selectedAppointment ||
      !reason ||
      processing
    ) return;

    const value = reason === 'reasonOther'
      ? customReason.trim()
      : reason;

    if (!value) return;

    const success =
      await cancelAppointment(
        selectedAppointment.id,
        value
      );

    if (success) {
      onConfirm?.(value);
    }

  };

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
            size={26}
            color="#2463FF"
          />
        </Pressable>

        <Text style={styles.title}>
          {t('cancelAppointment')}
        </Text>

      </View>

      {selectedAppointment && (

        <View style={styles.card}>

          <Text style={styles.doctorName}>
            {selectedAppointment.doctor.name}
          </Text>

          <Text style={styles.description}>
            {selectedAppointment.date}
            {' · '}
            {selectedAppointment.time}
          </Text>

        </View>

      )}

      <Text style={styles.description}>
        {t('demoCancellationNotice')}
      </Text>

      <Text style={styles.heading}>
        {t('chooseCancellationReason')}
      </Text>

      {reasons.map(item => (

        <Pressable
          key={item}
          onPress={() => setReason(item)}
          disabled={processing}
          style={[
            styles.option,
            reason === item &&
              styles.activeOption,
          ]}
        >

          <Ionicons
            name={
              reason === item
                ? 'radio-button-on'
                : 'radio-button-off'
            }
            size={23}
            color="#2463FF"
          />

          <Text style={styles.optionText}>
            {t(item)}
          </Text>

        </Pressable>

      ))}

      {reason === 'reasonOther' && (

        <TextInput
          value={customReason}
          onChangeText={setCustomReason}
          placeholder={t('enterReason')}
          multiline
          maxLength={500}
          editable={!processing}
          style={styles.input}
        />

      )}

      {!!error && (
        <Text style={styles.error}>
          {t(error)}
        </Text>
      )}

      <Pressable
        onPress={handleCancel}
        disabled={
          processing ||
          !selectedAppointment ||
          !reason ||
          (
            reason === 'reasonOther' &&
            !customReason.trim()
          )
        }
        style={[
          styles.button,
          (
            processing ||
            !selectedAppointment ||
            !reason ||
            (
              reason === 'reasonOther' &&
              !customReason.trim()
            )
          ) && { opacity: 0.5 },
        ]}
      >

        {processing ? (

          <ActivityIndicator
            color="#FFFFFF"
          />

        ) : (

          <Text style={styles.buttonText}>
            {t('confirmCancellation')}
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
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2463FF',
    flexShrink: 1,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },

  doctorName: {
    color: '#18213D',
    fontWeight: '700',
    fontSize: 17,
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#18213D',
    marginVertical: 20,
  },

  option: {
    backgroundColor: '#E8EEFF',
    padding: 16,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  activeOption: {
    borderColor: '#2463FF',
  },

  optionText: {
    fontSize: 14,
    color: '#18213D',
    flex: 1,
  },

  input: {
    backgroundColor: '#E8EEFF',
    borderRadius: 15,
    padding: 15,
    minHeight: 100,
    textAlignVertical: 'top',
  },

  button: {
    backgroundColor: '#2463FF',
    padding: 17,
    borderRadius: 27,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },

  error: {
    color: '#DC2626',
    marginTop: 15,
  },

});
