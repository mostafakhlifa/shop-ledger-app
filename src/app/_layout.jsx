// التخطيط الجذري: بيغلّف كل الشاشات بمزوّد البيانات + اتجاه RTL + شريط الحالة.
import { I18nManager, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LedgerProvider } from '../ledger-context';

// تفعيل الاتجاه من اليمين لليسار للواجهة العربية
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LedgerProvider>
        <View style={{ flex: 1, direction: 'rtl' }}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }} />
        </View>
      </LedgerProvider>
    </SafeAreaProvider>
  );
}
