// الرئيسية: مبيعات اليوم، ربح اليوم، الديون المستحقة، مصاريف الشهر،
/// تنبيهات قرب النفاد، وآخر المبيعات.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedgerStore } from '../../ledger-context';
import { Badge, Btn, C, Card, Empty, Row, SectionTitle } from '../../components/ui';
import {
  dateLabel, fmt, monthKey, saleProfit, thisMonthKey, totalDebts,
} from '../../utils';

export default function DashboardScreen() {
  const router = useRouter();
  const { loading, products, customers, sales, payments, expenses } = useLedgerStore();

  if (loading) {
    return (
      <SafeAreaView style={styles.wrap}>
        <Text style={{ textAlign: 'center', marginTop: 60, color: C.muted }}>جارٍ تحميل الدفتر...</Text>
      </SafeAreaView>
    );
  }

  const mk = thisMonthKey();
  // مقارنة بالتاريخ المحلي بدل UTC:
  const todayLocal = sales.filter((s) => {
    const d = new Date(s.date);
    const n = new Date();
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  });
  const todayTotal = todayLocal.reduce((sum, s) => sum + Number(s.total), 0);
  const todayCash = todayLocal.filter((s) => s.type === 'cash').reduce((sum, s) => sum + Number(s.total), 0);
  const todayCredit = todayLocal.filter((s) => s.type === 'credit').reduce((sum, s) => sum + Number(s.total), 0);
  const todayProfit = todayLocal.reduce((sum, s) => sum + saleProfit(s), 0);
  const debts = totalDebts(customers, sales, payments);
  const monthExpenses = expenses
    .filter((e) => monthKey(e.date) === mk)
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const lowStock = products.filter((p) => p.qty <= p.lowAt);
  const recent = [...sales].slice(0, 5);

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>دفتر حسابات المحلات</Text>
        <Text style={styles.sub}>محل عام — كل حساباتك في مكان واحد</Text>

        <View style={styles.grid}>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>مبيعات اليوم</Text>
            <Text style={styles.statValue}>{fmt(todayTotal)}</Text>
            <Text style={styles.statHint}>كاش {fmt(todayCash)} • آجل {fmt(todayCredit)}</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>ربح اليوم</Text>
            <Text style={[styles.statValue, { color: C.green }]}>{fmt(todayProfit)}</Text>
            <Text style={styles.statHint}>بعد خصم سعر الشراء</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>ديون مستحقة</Text>
            <Text style={[styles.statValue, { color: debts > 0 ? C.danger : C.green }]}>{fmt(debts)}</Text>
            <Text style={styles.statHint}>على الزباين (آجل)</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>مصاريف الشهر</Text>
            <Text style={styles.statValue}>{fmt(monthExpenses)}</Text>
            <Text style={styles.statHint}>إيجار وكهرباء وغيرها</Text>
          </Card>
        </View>

        <Row style={{ gap: 8, marginBottom: 12 }}>
          <Btn title="+ بيعة جديدة" onPress={() => router.push('/sales')} style={{ flex: 1 }} />
          <Btn title="تسجيل دفعة" kind="secondary" onPress={() => router.push('/debts')} style={{ flex: 1 }} />
          <Btn title="+ صنف" kind="secondary" onPress={() => router.push('/inventory')} style={{ flex: 1 }} />
        </Row>

        {lowStock.length > 0 && (
          <>
            <SectionTitle>تنبيه: أصناف قربت تخلص</SectionTitle>
            {lowStock.map((p) => (
              <Card key={p.id} style={{ borderColor: '#f5c6a5', backgroundColor: '#fff7f0' }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '700', fontSize: 15 }}>{p.name}</Text>
                  <Badge label={'باقي ' + p.qty} color={C.danger} bg="#fdeceb" />
                </Row>
              </Card>
            ))}
          </>
        )}

        <SectionTitle>آخر المبيعات</SectionTitle>
        {recent.length === 0 ? (
          <Card><Empty text="لسه مفيش مبيعات — ابدأ بأول بيعة من تبويب المبيعات" /></Card>
        ) : (
          recent.map((s) => (
            <Card key={s.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', fontSize: 15 }}>
                  {s.items.map((it) => it.name).join('، ') || 'بيعة سريعة'}
                </Text>
                <Text style={{ fontWeight: '800' }}>{fmt(s.total)}</Text>
              </Row>
              <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
                <Text style={{ color: C.muted, fontSize: 13 }}>{dateLabel(s.date)}{s.customerName ? ' • ' + s.customerName : ''}</Text>
                <Badge
                  label={s.type === 'cash' ? 'كاش' : 'آجل — باقي ' + fmt(Number(s.total) - Number(s.paid || 0))}
                  color={s.type === 'cash' ? C.green : C.amber}
                  bg={s.type === 'cash' ? '#e6f4ea' : '#fdf3e0'}
                />
              </Row>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  title: { fontSize: 24, fontWeight: '900', color: C.primaryDark, textAlign: 'right' },
  sub: { color: C.muted, marginBottom: 14, textAlign: 'right' },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  stat: { width: '48%' },
  statLabel: { color: C.muted, fontSize: 13, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '900' },
  statHint: { color: C.muted, fontSize: 12, marginTop: 4 },
});
