import React from 'react';

import {
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

// DOCTOR SCREENS

import {
  DoctorProfileScreen,
  ScheduleScreen,
} from './screens/doctor';

// PROFILE SCREENS

import EditProfileScreen from '../../screens/Adema/EditProfileScreen';
import PasswordManagerScreen from '../../screens/Adema/PasswordManagerScreen';

// APPOINTMENT SCREENS

import AllAppointments from '../../screens/Samal/AllAppointments';
import AppointmentDetails from '../../screens/Samal/AppointmentDetails';
import CancelAppointment from '../../screens/Samal/CancelAppointment';
import Review from '../../screens/Samal/Review';

// PAYMENT SCREENS

import PaymentMethod from '../../screens/Samal/PaymentMethod';
import AddCard from '../../screens/Samal/AddCard';
import PaymentSummary from '../../screens/Samal/PaymentSummary';
import PaymentSuccess from '../../screens/Samal/PaymentSuccess';

// ACCOUNT SCREENS

import {
  ProfileScreen,
  PrivacyPolicyScreen,
  LogoutScreen,
} from './screens/account';

// HELP SCREENS

import {
  HelpFAQScreen,
  HelpContactScreen,
} from './screens/help';

// MESSAGES AND NOTIFICATIONS

import {
  NotificationScreen,
  MessageScreen,
} from './screens/inbox';

// NAVIGATION TYPES

export type RootStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  PasswordManager: undefined;
  PrivacyPolicy: undefined;
  DoctorProfile: undefined;
  Schedule: undefined;
  PaymentMethod: undefined;
  AddCard: undefined;
  PaymentSummary: undefined;
  PaymentSuccess: undefined;
  AllAppointments: undefined;
  AppointmentDetails: undefined;
  CancelAppointment: undefined;
  Review: undefined;
  HelpFAQ: undefined;
  HelpContact: undefined;
  Notification: undefined;
  Message: { doctorId?: number } | undefined;
  Logout: undefined;
};

const Stack =
  createNativeStackNavigator<RootStackParamList>();

type Props = {
  onExit: () => void;
  initialRoute?: 'Profile' | 'Schedule';
};

// MAIN NAVIGATOR

export default function DermacareNavigator({
  onExit,
  initialRoute = 'Profile',
}: Props) {

  // SAFE BACK NAVIGATION

  const handleBack = (navigation: {
    canGoBack: () => boolean;
    goBack: () => void;
  }) => {

    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      onExit();
    }

  };

  return (
    <NavigationIndependentTree>

      <NavigationContainer>

        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            headerShown: false,
          }}
        >

          {/* PROFILE */}

          <Stack.Screen name="Profile">

            {({ navigation, route }) => (

              <ProfileScreen
                navigation={navigation}
                route={route}
                onBack={() =>
                  handleBack(navigation)
                }
              />

            )}

          </Stack.Screen>

          {/* EDIT PROFILE */}

          <Stack.Screen name="EditProfile">

            {({ navigation }) => (

              <EditProfileScreen
                onBack={() =>
                  handleBack(navigation)
                }
              />

            )}

          </Stack.Screen>

          {/* PASSWORD MANAGER */}

          <Stack.Screen name="PasswordManager">

            {({ navigation }) => (

              <PasswordManagerScreen
                onBack={() =>
                  handleBack(navigation)
                }
              />

            )}

          </Stack.Screen>

          {/* PRIVACY POLICY */}

          <Stack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicyScreen}
          />

          {/* DOCTOR PROFILE */}

          <Stack.Screen
            name="DoctorProfile"
            component={DoctorProfileScreen}
          />

          {/* SCHEDULE */}

          <Stack.Screen
            name="Schedule"
            component={ScheduleScreen}
          />

          {/* PAYMENT METHOD */}

          <Stack.Screen name="PaymentMethod">

            {({ navigation }) => (

              <PaymentMethod

                onBack={() =>
                  handleBack(navigation)
                }

                onAddCard={() =>
                  navigation.navigate('AddCard')
                }

                onContinue={() =>
                  navigation.navigate('PaymentSummary')
                }

              />

            )}

          </Stack.Screen>

          {/* ADD DEMO CARD */}

          <Stack.Screen name="AddCard">

            {({ navigation }) => (

              <AddCard

                onBack={() =>
                  handleBack(navigation)
                }

                onSave={() =>
                  navigation.navigate('PaymentSummary')
                }

              />

            )}

          </Stack.Screen>

          {/* PAYMENT SUMMARY */}

          <Stack.Screen name="PaymentSummary">

            {({ navigation }) => (

              <PaymentSummary

                onBack={() =>
                  handleBack(navigation)
                }

                onChangeMethod={() =>
                  navigation.navigate('PaymentMethod')
                }

                onPay={() =>
                  navigation.replace('PaymentSuccess')
                }

              />

            )}

          </Stack.Screen>

          {/* PAYMENT SUCCESS */}

          <Stack.Screen name="PaymentSuccess">

            {({ navigation }) => (

              <PaymentSuccess

                onBack={() =>
                  navigation.replace('AllAppointments')
                }

                onDone={() =>
                  navigation.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'AllAppointments',
                      },
                    ],
                  })
                }

              />

            )}

          </Stack.Screen>

          {/* ALL APPOINTMENTS */}

          <Stack.Screen name="AllAppointments">

            {({ navigation }) => (

              <AllAppointments

                onBack={onExit}

                onDetails={() =>
                  navigation.navigate('AppointmentDetails')
                }

                onCancel={() =>
                  navigation.navigate('CancelAppointment')
                }

                onReview={() =>
                  navigation.navigate('Review')
                }

                onRebook={() =>
                  navigation.navigate('Schedule')
                }

              />

            )}

          </Stack.Screen>

          {/* APPOINTMENT DETAILS */}

          <Stack.Screen name="AppointmentDetails">

            {({ navigation }) => (

              <AppointmentDetails
                onBack={() =>
                  handleBack(navigation)
                }
              />

            )}

          </Stack.Screen>

          {/* CANCEL APPOINTMENT */}

          <Stack.Screen name="CancelAppointment">

            {({ navigation }) => (

              <CancelAppointment

                onBack={() =>
                  handleBack(navigation)
                }

                onConfirm={() =>
                  handleBack(navigation)
                }

              />

            )}

          </Stack.Screen>

          {/* REVIEW */}

          <Stack.Screen name="Review">

            {({ navigation }) => (

              <Review

                onBack={() =>
                  handleBack(navigation)
                }

                onSubmit={() =>
                  handleBack(navigation)
                }

              />

            )}

          </Stack.Screen>

          {/* HELP CENTER */}

          <Stack.Screen
            name="HelpFAQ"
            component={HelpFAQScreen}
          />

          {/* CONTACT US */}

          <Stack.Screen
            name="HelpContact"
            component={HelpContactScreen}
          />

          {/* NOTIFICATIONS */}

          <Stack.Screen
            name="Notification"
            component={NotificationScreen}
          />

          {/* MESSAGES */}

          <Stack.Screen
            name="Message"
            component={MessageScreen}
          />

          {/* LOGOUT */}

          <Stack.Screen
            name="Logout"
            component={LogoutScreen}
          />

        </Stack.Navigator>

      </NavigationContainer>

    </NavigationIndependentTree>
  );
}