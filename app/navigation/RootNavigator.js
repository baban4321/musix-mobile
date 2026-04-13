// Musix Mobile — Root Navigator
// Stack with MainTabs + Full Player Modal + Auth Modal
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainTabs from './MainTabs';
import FullPlayerScreen from '../screens/FullPlayerScreen';
import AuthScreen from '../screens/AuthScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.dark[900] },
      }}
    >
      {/* Main tabs (contains nested stacks for detail screens) */}
      <Stack.Screen name="MainTabs" component={MainTabs} />

      {/* Modal screens */}
      <Stack.Screen
        name="FullPlayer"
        component={FullPlayerScreen}
        options={{
          presentation: 'transparentModal',
          animation: 'slide_from_bottom',
          gestureEnabled: true,
          gestureDirection: 'vertical',
        }}
      />
      <Stack.Screen
        name="Auth"
        component={AuthScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
