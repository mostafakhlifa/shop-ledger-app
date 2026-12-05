// التبويبات الخمسة بتاعة الدفتر (التنقل السفلي).
import { Tabs } from 'expo-router';
import { C } from '../../components/ui';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6, backgroundColor: '#fff' },
        tabBarLabelStyle: { fontSize: 13, fontWeight: '700' },
        tabBarIcon: () => null,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'الرئيسية' }} />
      <Tabs.Screen name="sales" options={{ title: 'المبيعات' }} />
      <Tabs.Screen name="debts" options={{ title: 'الديون' }} />
      <Tabs.Screen name="inventory" options={{ title: 'المخزون' }} />
      <Tabs.Screen name="reports" options={{ title: 'التقارير' }} />
    </Tabs>
  );
}
