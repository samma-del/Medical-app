
import React, {
  createContext,
  useContext,
  ReactNode,
} from 'react';

import { useAuth } from './AuthContext';

import i18n from '../i18n';

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
};

type ProfileContextType = {

  profile: UserProfile;

  updateProfile: (
    data: Partial<UserProfile>
  ) => Promise<void>;

  resetProfile: () => void;
};

const ProfileContext =
  createContext<ProfileContextType | undefined>(
    undefined
  );

export function ProfileProvider({
  children,
}: {
  children: ReactNode;
}) {

  const {
    user,
    updateUser,
    logout,
  } = useAuth();

  const profile: UserProfile = {

    name: user?.full_name || '',

    email: user?.email || '',

    phone: user?.phone || '',

  };

  const updateProfile = async (
    data: Partial<UserProfile>
  ) => {

    if (
      data.email !== undefined &&
      data.email.trim().toLowerCase() !==
      profile.email.toLowerCase()
    ) {

      throw new Error(
        'Email cannot be changed yet'
      );

    }

    const language: 'kk' | 'ru' | 'en' =
      i18n.resolvedLanguage === 'ru'
        ? 'ru'
        : i18n.resolvedLanguage === 'en'
        ? 'en'
        : 'kk';

    await updateUser({

      full_name:
        data.name ?? profile.name,

      phone:
        data.phone ?? profile.phone,

      language,

    });

  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        resetProfile: logout,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {

  const context =
    useContext(ProfileContext);

  if (!context) {

    throw new Error(
      'ProfileProvider is not connected'
    );

  }

  return context;
}
