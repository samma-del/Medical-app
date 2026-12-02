
import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';

import { useTranslation } from 'react-i18next';

import { useAuth } from '../../../context/AuthContext';
import { useDoctors } from '../../../context/DoctorsContext';
import { useMessages } from '../../../context/MessagesContext';

import DoctorAvatar from '../../dermacare/DoctorAvatar';


import {
  ServerNotification,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../../api/notifications';

import { BottomNav } from '../ui';

const BLUE = '#2463FF';

// HEADER

function Header({
  title,
  onBack,
  onRefresh,
}: {
  title: string;
  onBack: () => void;
  onRefresh?: () => void;
}) {

  return (
    <View style={styles.header}>

      <Pressable onPress={onBack}>

        <Ionicons
          name="chevron-back"
          size={26}
          color={BLUE}
        />

      </Pressable>

      <Text style={styles.title}>
        {title}
      </Text>

      {onRefresh && (

        <Pressable onPress={onRefresh}>

          <Ionicons
            name="refresh"
            size={24}
            color={BLUE}
          />

        </Pressable>

      )}

    </View>
  );
}

// NOTIFICATIONS

export function NotificationScreen() {

  const navigation = useNavigation<any>();

  const { t } = useTranslation();

  const { token } = useAuth();

  const [notifications, setNotifications] =
    useState<ServerNotification[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [onlyNew, setOnlyNew] =
    useState(false);

  const loadNotifications = useCallback(
    async () => {

      if (!token) {

        setNotifications([]);
        return;

      }

      try {

        setLoading(true);
        setError('');

        const result =
          await fetchNotifications(token);

        setNotifications(result);

      } catch (err) {

        console.error('Notifications error:', err);

        setError('notificationsLoadFailed');

      } finally {

        setLoading(false);

      }

    },
    [token]
  );

  useFocusEffect(

    useCallback(() => {

      void loadNotifications();

    }, [loadNotifications])

  );

  const markRead = async (id: number) => {

    if (!token) return;

    try {

      await markNotificationRead(token, id);

      setNotifications(previous =>
        previous.map(item =>
          item.id === id
            ? { ...item, is_read: true }
            : item
        )
      );

    } catch {

      setError('notificationsLoadFailed');

    }

  };

  const markAll = async () => {

    if (!token) return;

    try {

      await markAllNotificationsRead(token);

      setNotifications(previous =>
        previous.map(item => ({
          ...item,
          is_read: true,
        }))
      );

    } catch {

      setError('notificationsLoadFailed');

    }

  };

  const list = notifications.filter(
    item => !onlyNew || !item.is_read
  );

  return (
    <View style={styles.container}>

      <Header
        title={t('notifications')}
        onBack={() => navigation.goBack()}
        onRefresh={() => {
          void loadNotifications();
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
      >

        <Text style={styles.notice}>
          {t('demoNotificationNotice')}
        </Text>

        <View style={styles.row}>

          <Pressable
            style={styles.chip}
            onPress={() => setOnlyNew(!onlyNew)}
          >

            <Text style={styles.link}>
              {t(onlyNew ? 'newNotifications' : 'all')}
            </Text>

          </Pressable>

          <Pressable onPress={() => void markAll()}>

            <Text style={styles.link}>
              {t('markAllRead')}
            </Text>

          </Pressable>

        </View>

        {loading && (

          <ActivityIndicator
            size="large"
            color={BLUE}
          />

        )}

        {!!error && (

          <Text style={styles.error}>
            {t(error)}
          </Text>

        )}

        {!loading && !list.length && (

          <View style={styles.empty}>

            <Ionicons
              name="notifications-outline"
              size={65}
              color="#A9BFFF"
            />

            <Text style={styles.description}>
              {t('noNotifications')}
            </Text>

          </View>

        )}

        {list.map(item => (

          <Pressable
            key={item.id}
            onPress={() => void markRead(item.id)}
            style={[
              styles.card,
              item.is_read && { opacity: 0.65 },
            ]}
          >

            <View style={styles.avatar}>

              <Ionicons
                name="calendar-outline"
                color={BLUE}
                size={25}
              />

            </View>

            <View style={{ flex: 1 }}>

              <Text style={styles.name}>
                {t(item.title_key)}
              </Text>

              {item.doctor_name && (

                <Text style={styles.description}>
                  {item.doctor_name}
                </Text>

              )}

              {item.message_key && (

                <Text style={styles.description}>
                  {t(item.message_key)}
                </Text>

              )}

              <Text style={styles.description}>
                {new Date(item.created_at)
                  .toLocaleString()}
              </Text>

            </View>

            {!item.is_read && (
              <View style={styles.dot} />
            )}

          </Pressable>

        ))}

      </ScrollView>

      <BottomNav active={1} />

    </View>
  );
}

// MESSAGES

export function MessageScreen() {

  const navigation = useNavigation<any>();

  const route = useRoute<any>();

  const { t } = useTranslation();

  const { doctors } = useDoctors();

  const {
    loading,
    sending,
    error,
    sendMessage,
    getMessages,
    getLastMessage,
    refreshMessages,
  } = useMessages();

  const [query, setQuery] =
    useState('');

  const [text, setText] =
    useState('');

  const [doctorId, setDoctorId] =
    useState<number | null>(null);

  const routeDoctorId =
    route.params?.doctorId;

  useEffect(() => {

    if (typeof routeDoctorId === 'number') {

      setDoctorId(routeDoctorId);
      setText('');

    }

  }, [routeDoctorId]);

  useFocusEffect(

    useCallback(() => {

      void refreshMessages();

    }, [refreshMessages])

  );

  const doctor = doctors.find(
    item => item.id === doctorId
  );

  const filteredDoctors = doctors.filter(
    item => {

      const value = query.trim().toLowerCase();

      return (
        item.name.toLowerCase().includes(value) ||
        item.specialty.toLowerCase().includes(value)
      );

    }
  );

  const messages = doctor
    ? getMessages(doctor.id)
    : [];

  const handleSend = async () => {

    if (
      !doctor ||
      !text.trim() ||
      sending
    ) return;

    const success = await sendMessage(
      doctor.id,
      text.trim()
    );

    if (success) {

      setText('');

    }

  };

  const handleBack = () => {

    if (doctorId !== null) {

      setDoctorId(null);
      setText('');

      return;

    }

    navigation.goBack();

  };

  return (
    <View style={styles.container}>

      <Header
        title={doctor?.name || t('messages')}
        onBack={handleBack}
        onRefresh={() => {
          void refreshMessages();
        }}
      />

      <Text style={[
        styles.notice,
        { marginHorizontal: 20 },
      ]}>
        {t('demoChatNotice')}
      </Text>

      {!!error && (

        <Text style={styles.error}>
          {t(error)}
        </Text>

      )}

      {loading && (

        <ActivityIndicator color={BLUE} />

      )}

      {!doctor ? (

        <>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchDoctors')}
            placeholderTextColor="#8798B7"
            style={styles.search}
          />

          <ScrollView
            contentContainerStyle={styles.content}
          >

            <Text style={styles.heading}>
              {t('conversations')}
            </Text>

            {filteredDoctors.map(item => {

              const last =
                getLastMessage(item.id);

              return (

                <Pressable
                  key={item.id}
                  style={styles.card}
                  onPress={() => {

                    setDoctorId(item.id);
                    setText('');

                  }}
                >

                  <View style={styles.avatar}>

                    {item.image ? (

                      <Image
                        source={{ uri: item.image }}
                        style={styles.image}
                      />

                    ) : (

                      <Ionicons
                        name="person-outline"
                        size={25}
                        color={BLUE}
                      />

                    )}

                  </View>

                  <View style={{ flex: 1 }}>

                    <Text style={styles.name}>
                      {item.name}
                    </Text>

                    <Text style={styles.description}>
                      {item.specialty}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={styles.description}
                    >
                      {last?.text || t('startConversation')}
                    </Text>

                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={BLUE}
                  />

                </Pressable>

              );

            })}

            {!filteredDoctors.length && (

              <Text style={styles.description}>
                {t('noDoctorsFound')}
              </Text>

            )}

          </ScrollView>

        </>

      ) : (

        <>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.content}
          >

            {!messages.length && !loading && (

              <View style={styles.empty}>

                <Ionicons
                  name="chatbubbles-outline"
                  color="#A9BFFF"
                  size={65}
                />

                <Text style={styles.description}>
                  {t('noMessages')}
                </Text>

              </View>

            )}

            {messages.map(item => (

              <View
                key={item.id}
                style={styles.bubble}
              >

                <Text style={styles.messageText}>
                  {item.text}
                </Text>

                <Text style={styles.messageTime}>
                  {item.time}
                </Text>

              </View>

            ))}

          </ScrollView>

          <View style={styles.composer}>

            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t('writeMessage')}
              placeholderTextColor="#8798B7"
              maxLength={500}
              editable={!sending}
              onSubmitEditing={() => {
                void handleSend();
              }}
              style={styles.input}
            />

            <Pressable
              onPress={() => {
                void handleSend();
              }}
              disabled={
                sending ||
                loading ||
                !text.trim()
              }
              style={[
                styles.send,
                (
                  sending ||
                  loading ||
                  !text.trim()
                ) && { opacity: 0.5 },
              ]}
            >

              {sending ? (

                <ActivityIndicator
                  color="#FFFFFF"
                />

              ) : (

                <Ionicons
                  name="send"
                  color="#FFFFFF"
                  size={21}
                />

              )}

            </Pressable>

          </View>

        </>

      )}

      <BottomNav active={1} />

    </View>
  );
}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    paddingTop: 40,
  },

  title: {
    flex: 1,
    color: BLUE,
    fontSize: 21,
    fontWeight: '700',
  },

  content: {
    padding: 20,
    width: '100%',
    maxWidth: 550,
    alignSelf: 'center',
  },

  notice: {
    color: BLUE,
    backgroundColor: '#E8EEFF',
    padding: 14,
    borderRadius: 15,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 10,
  },

  chip: {
    backgroundColor: '#E8EEFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },

  link: {
    color: BLUE,
    fontWeight: '700',
    fontSize: 13,
  },

  card: {
    backgroundColor: '#E8EEFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  image: {
    width: 50,
    height: 50,
  },

  name: {
    color: '#18213D',
    fontSize: 15,
    fontWeight: '700',
  },

  description: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },

  heading: {
    color: '#18213D',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 50,
    gap: 12,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BLUE,
  },

  search: {
    marginHorizontal: 20,
    backgroundColor: '#E8EEFF',
    borderRadius: 25,
    padding: 15,
    color: '#18213D',
  },

  bubble: {
    alignSelf: 'flex-end',
    backgroundColor: BLUE,
    borderRadius: 18,
    borderBottomRightRadius: 5,
    padding: 15,
    marginBottom: 12,
    maxWidth: '85%',
  },

  messageText: {
    color: '#FFFFFF',
    fontSize: 14,
  },

  messageTime: {
    color: '#DCE6FF',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 6,
  },

  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 15,
    paddingBottom: 10,
  },

  input: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: '#E8EEFF',
    padding: 15,
    color: '#18213D',
  },

  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  error: {
    color: '#DC2626',
    margin: 15,
    fontSize: 13,
  },

});
