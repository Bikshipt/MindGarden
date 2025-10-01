import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, Button } from 'react-native';
import VocalCheckScreen from './modules/VocalCheck/VocalCheckScreen';
import MotionQuestScreen from './modules/MotionQuest/MotionQuestScreen';
import PharmaTrustScreen from './modules/PharmaTrust/PharmaTrustScreen';

const Tab = createBottomTabNavigator();

const Garden = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>Garden</Text>
  </View>
);
const Tasks = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>Tasks</Text>
    <Button title="Demo Login" onPress={async () => {
      const res = await fetch('http://localhost:3000/api/auth/demo', { method: 'POST' });
      const json = await res.json();
      (global as any).accessToken = json.accessToken;
      (global as any).patientId = json.patientId;
    }} />
  </View>
);
const Progress = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>Progress</Text>
  </View>
);
const Profile = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>Profile</Text>
  </View>
);

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Garden" component={Garden} />
        <Tab.Screen name="Tasks" component={Tasks} />
        <Tab.Screen name="VocalCheck" component={VocalCheckScreen} />
        <Tab.Screen name="MotionQuest" component={MotionQuestScreen} />
        <Tab.Screen name="PharmaTrust" component={PharmaTrustScreen} />
        <Tab.Screen name="Progress" component={Progress} />
        <Tab.Screen name="Profile" component={Profile} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

