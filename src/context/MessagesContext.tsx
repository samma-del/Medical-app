
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  ReactNode,
} from 'react';

import { useAuth } from './AuthContext';

import {
  ServerMessage,
  fetchMessages,
  sendServerMessage,
  clearServerMessages,
} from '../api/messages';

export type Message = {

  id: string;

  doctorId: number;

  text: string;

  time: string;

  createdAt: number;

  sender: 'user' | 'doctor';

};

type MessagesContextType = {

  messages: Message[];

  loading: boolean;

  sending: boolean;

  error: string | null;

  sendMessage: (
    doctorId: number,
    text: string
  ) => Promise<boolean>;

  getMessages: (
    doctorId: number
  ) => Message[];

  getLastMessage: (
    doctorId: number
  ) => Message | undefined;

  refreshMessages: () => Promise<void>;

  clearMessages: () => Promise<void>;

};

const MessagesContext =
  createContext<MessagesContextType | undefined>(
    undefined
  );

function mapMessage(item: ServerMessage): Message {

  const date = new Date(item.created_at);

  return {

    id: String(item.id),

    doctorId: item.doctor_id,

    text: item.message,

    time: date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),

    createdAt: date.getTime(),

    sender: item.sender,

  };

}

export function MessagesProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { token } = useAuth();

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const busy = useRef(false);

  const activeToken = useRef(token);

  activeToken.current = token;

  const refreshMessages = useCallback(
    async () => {

      if (!token) {

        setMessages([]);
        return;

      }

      try {

        setLoading(true);
        setError(null);

        const data =
          await fetchMessages(token);

        if (activeToken.current === token) {

          setMessages(
            data.map(mapMessage)
          );

        }

      } catch (err) {

        console.error('Messages error:', err);

        if (activeToken.current === token) {

          setError('messagesLoadFailed');

        }

      } finally {

        if (activeToken.current === token) {

          setLoading(false);

        }

      }

    },
    [token]
  );

  useEffect(() => {

    setMessages([]);
    setError(null);

    void refreshMessages();

  }, [refreshMessages]);

  const sendMessage = async (
    doctorId: number,
    text: string
  ): Promise<boolean> => {

    const cleanText = text.trim();

    if (
      !token ||
      busy.current ||
      loading ||
      !cleanText ||
      cleanText.length > 500
    ) {

      return false;

    }

    busy.current = true;

    setSending(true);
    setError(null);

    try {

      const result = await sendServerMessage(
        token,
        doctorId,
        cleanText
      );

      if (activeToken.current !== token) {

        return false;

      }

      const message = mapMessage(result);

      setMessages(previous => [

        ...previous.filter(
          item => item.id !== message.id
        ),

        message,

      ]);

      return true;

    } catch (err) {

      console.error('Send message error:', err);

      if (activeToken.current === token) {

        setError('messageSendFailed');

      }

      return false;

    } finally {

      busy.current = false;

      setSending(false);

    }

  };

  const getMessages = (doctorId: number) => {

    return messages.filter(
      item => item.doctorId === doctorId
    );

  };

  const getLastMessage = (doctorId: number) => {

    const list = getMessages(doctorId);

    return list[list.length - 1];

  };

  const clearMessages = async () => {

    if (!token || busy.current || loading) return;

    busy.current = true;

    try {

      await clearServerMessages(token);

      if (activeToken.current === token) {

        setMessages([]);

      }

    } catch (err) {

      console.error('Clear messages error:', err);

      if (activeToken.current === token) {

        setError('messagesLoadFailed');

      }

    } finally {

      busy.current = false;

    }

  };

  return (
    <MessagesContext.Provider
      value={{
        messages,
        loading,
        sending,
        error,
        sendMessage,
        getMessages,
        getLastMessage,
        refreshMessages,
        clearMessages,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {

  const context = useContext(MessagesContext);

  if (!context) {

    throw new Error(
      'MessagesProvider is not connected'
    );

  }

  return context;
}
