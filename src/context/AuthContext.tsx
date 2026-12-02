
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

import {
  loginUser,
  registerUser,
  updateServerProfile,
  ServerUser,
  RegisterData,
} from '../api/auth';

type RegistrationDraft = {
  full_name: string;
  email: string;
  phone: string;
};

type AuthContextType = {

  user: ServerUser | null;

  token: string | null;

  isAuthenticated: boolean;

  registrationDraft: RegistrationDraft;

  setRegistrationDraft: (
    data: RegistrationDraft
  ) => void;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  register: (
    data: RegisterData
  ) => Promise<void>;

  updateUser: (
    data: {
      full_name: string;
      phone: string;
      language: 'kk' | 'ru' | 'en';
    }
  ) => Promise<void>;

  logout: () => void;
};

const emptyDraft: RegistrationDraft = {
  full_name: '',
  email: '',
  phone: '',
};

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [user, setUser] =
    useState<ServerUser | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [
    registrationDraft,
    setRegistrationDraft,
  ] = useState<RegistrationDraft>(
    emptyDraft
  );

  const login = async (
    email: string,
    password: string
  ) => {

    const response = await loginUser({
      email: email.trim().toLowerCase(),
      password,
    });

    setToken(response.token);
    setUser(response.user);
    setRegistrationDraft(emptyDraft);

  };

  const register = async (
    data: RegisterData
  ) => {

    const response =
      await registerUser(data);

    setToken(response.token);
    setUser(response.user);
    setRegistrationDraft(emptyDraft);

  };

  const updateUser = async (
    data: {
      full_name: string;
      phone: string;
      language: 'kk' | 'ru' | 'en';
    }
  ) => {

    if (!token) {
      throw new Error(
        'Authorization required'
      );
    }

    const response =
      await updateServerProfile(
        token,
        data
      );

    setUser(response.user);

  };

  const logout = () => {
  setUser(null);
  setToken(null);
};

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        registrationDraft,
        setRegistrationDraft,
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'AuthProvider is not connected'
    );
  }

  return context;
}
