
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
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

  onSubmit?: (
    rating: number,
    comment: string
  ) => void;
};

export default function Review({
  onBack,
  onSubmit,
}: Props) {

  const { t } = useTranslation();

  const {
    selectedAppointment,
    addReview,
    processing,
    error,
  } = useBooking();

  const [rating, setRating] = useState(
    selectedAppointment?.review?.rating ?? 0
  );

  const [comment, setComment] = useState(
    selectedAppointment?.review?.comment ?? ''
  );

  const handleSubmit = async () => {

    if (
      !selectedAppointment ||
      rating === 0 ||
      processing
    ) return;

    const success = await addReview(
      selectedAppointment.id,
      rating,
      comment
    );

    if (success) {
      onSubmit?.(rating, comment);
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
            color="#2463FF"
            size={27}
          />
        </Pressable>

        <Text style={styles.title}>
          {t('review')}
        </Text>

      </View>

      {selectedAppointment?.status === 'completed' ? (

        <>

          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={50}
              color="#2463FF"
            />
          </View>

          <Text style={styles.name}>
            {selectedAppointment.doctor.name}
          </Text>

          <Text style={styles.subtitle}>
            {t('rateAppointment')}
          </Text>

          <View style={styles.stars}>

            {[1, 2, 3, 4, 5].map(value => (

              <Pressable
                key={value}
                onPress={() => setRating(value)}
                disabled={processing}
              >

                <Ionicons
                  name={
                    value <= rating
                      ? 'star'
                      : 'star-outline'
                  }
                  color="#F5A623"
                  size={36}
                />

              </Pressable>

            ))}

          </View>

          <Text style={styles.label}>
            {t('reviewComment')}
          </Text>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder={t('testReview')}
            multiline
            maxLength={500}
            editable={!processing}
            style={styles.input}
          />

          <Text style={styles.counter}>
            {comment.length}/500
          </Text>

          {!!error && (
            <Text style={styles.error}>
              {t(error)}
            </Text>
          )}

          <Pressable
            onPress={handleSubmit}
            disabled={!rating || processing}
            style={[
              styles.button,
              (!rating || processing) &&
                { opacity: 0.5 },
            ]}
          >

            {processing ? (

              <ActivityIndicator
                color="#FFFFFF"
              />

            ) : (

              <Text style={styles.buttonText}>
                {t('submitReview')}
              </Text>

            )}

          </Pressable>

        </>

      ) : (

        <Text style={styles.subtitle}>
          {t('reviewUnavailable')}
        </Text>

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
    marginBottom: 35,
  },

  title: {
    color: '#2463FF',
    fontSize: 22,
    fontWeight: '700',
  },

  avatar: {
    backgroundColor: '#E8EEFF',
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },

  name: {
    color: '#18213D',
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
    marginTop: 18,
  },

  subtitle: {
    color: '#64748B',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 15,
  },

  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 30,
  },

  label: {
    color: '#18213D',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },

  input: {
    minHeight: 130,
    borderRadius: 18,
    backgroundColor: '#E8EEFF',
    padding: 17,
    textAlignVertical: 'top',
    fontSize: 15,
  },

  counter: {
    color: '#64748B',
    textAlign: 'right',
    marginTop: 5,
    fontSize: 12,
  },

  button: {
    borderRadius: 27,
    backgroundColor: '#2463FF',
    padding: 17,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  error: {
    color: '#DC2626',
    marginTop: 15,
  },

});
