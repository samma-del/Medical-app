
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { languageReady } from './src/i18n';

import {
  AuthProvider,
  useAuth,
} from './src/context/AuthContext';

import {
  ProfileProvider,
} from './src/context/ProfileContext';

import {
  FavoritesProvider,
} from './src/context/FavoritesContext';

import {
  MessagesProvider,
} from './src/context/MessagesContext';

import {
  BookingProvider,
  useBooking,
} from './src/context/BookingContext';

import {
  DoctorsProvider,
  useDoctors,
} from './src/context/DoctorsContext';


import SplashScreen from './src/screens/Aiau/SplashScreen';
import WelcomeScreen from './src/screens/Aiau/WelcomeScreen';
import LoginScreen from './src/screens/Aiau/LoginScreen';
import SignUpScreen from './src/screens/Aiau/SignUpScreen';
import SetPasswordScreen from './src/screens/Aiau/SetPasswordScreen';
import HomeScreen from './src/screens/Aiau/HomeScreen';
import DoctorsScreen from './src/screens/Aiau/DoctorsScreen';
import DoctorInfoScreen from './src/screens/Aiau/DoctorSearchScreen';

import AdemaFlow from './src/screens/Adema/AdemaFlow';

import AppointmentDetails from './src/screens/Samal/AppointmentDetails';
import AllAppointments from './src/screens/Samal/AllAppointments';
import CancelAppointment from './src/screens/Samal/CancelAppointment';
import Review from './src/screens/Samal/Review';
import PaymentMethod from './src/screens/Samal/PaymentMethod';
import AddCard from './src/screens/Samal/AddCard';
import PaymentSummary from './src/screens/Samal/PaymentSummary';
import PaymentSuccess from './src/screens/Samal/PaymentSuccess';

import DermacareNavigator from './src/components/dermacare/DermacareNavigator';

type Screen =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'signup'
  | 'password'
  | 'home'
  | 'doctors'
  | 'doctorInfo'
  | 'adema'
  | 'dermacare'
  | 'appointments'
  | 'appointmentDetails'
  | 'cancelAppointment'
  | 'review'
  | 'paymentMethod'
  | 'addCard'
  | 'paymentSummary'
  | 'paymentSuccess';

function AppContent() {

  const { isAuthenticated } = useAuth();

  const { doctors } = useDoctors();

  const {
    setSelectedDoctor,
    setPaymentMethod,
  } = useBooking();

  const [screen, setScreen] =
    useState<Screen>(
      isAuthenticated ? 'home' : 'splash'
    );

  const [doctor, setDoctor] =
    useState<string>('');

  const [dermaStart, setDermaStart] =
    useState<'Profile' | 'Schedule'>('Profile');

  const go = (next: Screen) => {
    setScreen(next);
  };

  const publicScreens: Screen[] = [
    'splash',
    'welcome',
    'login',
    'signup',
    'password',
  ];

  const currentScreen = isAuthenticated
    ? publicScreens.includes(screen)
      ? 'home'
      : screen
    : publicScreens.includes(screen)
      ? screen
      : 'welcome';

  return (
    <View style={styles.app}>

      {currentScreen === 'splash' && (
        <SplashScreen
          onNext={() => go('welcome')}
        />
      )}

      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onLogin={() => go('login')}
          onSignUp={() => go('signup')}
        />
      )}

      {currentScreen === 'login' && (
        <LoginScreen
          onBack={() => go('welcome')}
          onLogin={() => go('home')}
          onAlternate={() => go('signup')}
          onSignUp={() => go('signup')}
        />
      )}

      {currentScreen === 'signup' && (
        <SignUpScreen
          onBack={() => go('welcome')}
          onNext={() => go('password')}
          onLogin={() => go('login')}
        />
      )}

      {currentScreen === 'password' && (
        <SetPasswordScreen
          onBack={() => go('signup')}
          onDone={() => go('home')}
        />
      )}

      {currentScreen === 'home' && (
        <HomeScreen
          onDoctors={() => go('doctors')}
          onProfile={() => go('adema')}

          onDermacare={() => {
            setDermaStart('Profile');
            go('dermacare');
          }}
        />
      )}

      {currentScreen === 'doctors' && (
        <DoctorsScreen
          onBack={() => go('home')}

          onDoctor={(name) => {
            setDoctor(name);
            go('doctorInfo');
          }}
        />
      )}

      {currentScreen === 'doctorInfo' && (
        <DoctorInfoScreen
          doctorName={doctor}

          onBack={() => go('doctors')}

          onHome={() => go('home')}

          onBook={() => {

            const currentDoctor = doctors.find(
              item => item.name === doctor
            );

            if (!currentDoctor) return;

            setSelectedDoctor(currentDoctor);

            setDermaStart('Schedule');

            go('dermacare');
          }}
        />
      )}

      {currentScreen === 'adema' && (
        <AdemaFlow
          onExit={() => go('home')}
        />
      )}

      {currentScreen === 'dermacare' && (
        <DermacareNavigator
          initialRoute={dermaStart}
          onExit={() => go('home')}
        />
      )}

      {currentScreen === 'appointments' && (
        <AllAppointments
          onBack={() => go('home')}

          onDetails={() =>
            go('appointmentDetails')
          }

          onCancel={() =>
            go('cancelAppointment')
          }

          onReview={() =>
            go('review')
          }

          onRebook={() => {
            setDermaStart('Schedule');
            go('dermacare');
          }}
        />
      )}

      {currentScreen === 'appointmentDetails' && (
        <AppointmentDetails
          onBack={() => go('appointments')}
        />
      )}

      {currentScreen === 'cancelAppointment' && (
        <CancelAppointment
          onBack={() => go('appointments')}
          onConfirm={() => go('appointments')}
        />
      )}

      {currentScreen === 'review' && (
        <Review
          onBack={() => go('appointments')}
          onSubmit={() => go('appointments')}
        />
      )}

      {currentScreen === 'paymentMethod' && (
        <PaymentMethod
          onBack={() => go('home')}
          onAddCard={() => go('addCard')}
          onContinue={() => go('paymentSummary')}
        />
      )}

      {currentScreen === 'addCard' && (
        <AddCard
          onBack={() => go('paymentMethod')}

          onSave={() => {
            setPaymentMethod('card');
            go('paymentMethod');
          }}
        />
      )}

      {currentScreen === 'paymentSummary' && (
        <PaymentSummary
          onBack={() => go('paymentMethod')}

          onChangeMethod={() =>
            go('paymentMethod')
          }

          onPay={() =>
            go('paymentSuccess')
          }
        />
      )}

      {currentScreen === 'paymentSuccess' && (
        <PaymentSuccess
          onBack={() => go('paymentSummary')}
          onDone={() => go('appointments')}
        />
      )}

    </View>
  );
}


function AppProviders() {

  const { user } = useAuth();

  return (
    <DoctorsProvider>
      <ProfileProvider>
        <FavoritesProvider key={user?.id ?? 'guest'}>
          <MessagesProvider>
            <BookingProvider>
              <AppContent />
            </BookingProvider>
          </MessagesProvider>
        </FavoritesProvider>
      </ProfileProvider>
    </DoctorsProvider>
  );
}


export default function App() {

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {

    let active = true;

    languageReady
      .then(() => {

        if (active) {
          setReady(true);
        }

      })
      .catch(() => {

        if (active) {
          setFailed(true);
        }

      });

    return () => {
      active = false;
    };

  }, []);

  if (failed) {

    return (
      <View style={styles.loadingContainer}>

        <Text style={styles.errorText}>
          Language initialization error
        </Text>

      </View>
    );

  }

  if (!ready) {

    return (
      <View style={styles.loadingContainer}>

        <ActivityIndicator
          size="large"
          color="#2463FF"
        />

      </View>
    );

  }

  return (
    <AuthProvider>
      <AppProviders />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({

  app: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },

});
