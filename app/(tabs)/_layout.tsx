import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../src/theme';

const icon = (name: any) => ({ color, size }: { color: string; size: number }) => <Ionicons name={name} color={color} size={size} />;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.white, tabBarInactiveTintColor: C.sage,
      tabBarActiveBackgroundColor: C.leaf, tabBarItemStyle: { borderRadius: 26, marginVertical: 6, marginHorizontal: 2 },
      tabBarStyle: { position: 'absolute', left: 14, right: 14, bottom: 14, height: 68, borderRadius: 34, backgroundColor: '#1E4634',
        borderTopWidth: 0, elevation: 10, paddingBottom: 0, paddingHorizontal: 6 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="farm" options={{ title: 'My Farm', tabBarIcon: icon('leaf') }} />
      <Tabs.Screen name="tracker" options={{ title: 'Daily', tabBarIcon: icon('create') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
