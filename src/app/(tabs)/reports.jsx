// التقارير: ملخص الشهر (مبيعات، ربح، مصاريف، صافي)، رسم بياني يومي بسيط،
// أكثر الأصناف مبيعاً، أكبر المدينين، وتسجيل المصاريف وعرضها.
import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedgerStore } from '../../ledger-context';
import { Badge, Btn, C, Card, Chip, Empty, Field, Row, SectionTitle } from '../../components/ui';
import {
  EXPENSE_CATEGORIES, customerBalance, dateLabel, fmt, fmtNum, monthKey,
  monthLabel, saleProfit, shiftMonth, thisMonthKey,
} from '../../utils';

export default function ReportsScreen() {
  const { customers, sales, payments, expenses, addExpense, deleteExpense } = useLedgerStore();
  const [month, setMonth] = useState(thisMonthKey());
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [exCategory, setExCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [exAmount, setExAmount] = useState('');
  const [exNote, setExNote] = useState('');

  const monthSales = useMemo(() => sales.filter((s) => monthKey(s.date) === month), [sales, month]);
  const monthExpenses = useMemo(() => expenses.filter((e) => monthKey(e.date) === month), [expenses, month]);

  const totalSales = monthSales.reduce((sum, s) => sum + Number(s.total), 0);
  const profit = monthSales.reduce((sum, s) => sum + saleProfit(s), 0);
  const totalExp = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const net = profit - totalExp;

  // مبيعات كل يوم في الشهر (للرسم البياني)
  const byDay = {};
  monthSales.forEach((s) => {
    const d = new Date(s.date).getDate();
    byDay[d] = (byDay[d] || 0) + Number(s.total);
  });
  const days = Object.keys(byDay).map(Number).sort((a, b) => a - b);
  const maxDay = Math.max(1, ...Object.values(byDay));

  // أكثر الأصناف مبيعاً في الشهر
  const byProduct = {};
  monthSales.forEach((s) => {
    (s.items || []).forEach((it) => {
      if (!byProduct[it.name]) byProduct[it.name] = { qty: 0, total: 0 };
      byProduct[it.name].qty += Number(it.qty);
      byProduct[it.name].total += Number(it.price) * Number(it.qty);
    });
  });
  const topProducts = Object.entries(byProduct)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const debtors = customers
    .map((c) => ({ ...c, balance: customerBalance(c.id, sales, payments) }))
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);

  function saveExpense() {
    const amount = Number(exAmount);
    if (!amount || amount <= 0) { Alert.alert('ناقص بيانات', 'اكتب مبلغ المصروف.'); return; }
    addExpense({ category: exCategory, amount, note: exNote.trim() });
    setExAmount(''); setExNote(''); setShowExpenseForm(false);
  }

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>التقارير والمصاريف</Text>

        <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <Btn title="الشهر اللي بعده ‹" kind="secondary" onPress={() => setMonth(shiftMonth(month, 1))} style={{ paddingVertical: 8 }} />
          <Text style={{ fontWeight: '800', fontSize: 16 }}>{monthLabel(month)}</Text>
          <Btn title="› الشهر اللي قبله" kind="secondary" onPress={() => setMonth(shiftMonth(month, -1))} style={{ paddingVertical: 8 }} />
        </Row>

        <View style={styles.grid}>
          <Card style={styles.stat}><Text style={styles.statLabel}>مبيعات الشهر</Text><Text style={styles.statValue}>{fmt(totalSales)}</Text></Card>
          <Card style={styles.stat}><Text style={styles.statLabel}>ربح الشهر</Text><Text style={[styles.statValue, { color: C.green }]}>{fmt(profit)}</Text></Card>
          <Card style={styles.stat}><Text style={styles.statLabel}>مصاريف الشهر</Text><Text style={[styles.statValue, { color: C.danger }]}>{fmt(totalExp)}</Text></Card>
          <Card style={[styles.stat, { backgroundColor: net >= 0 ? '#e6f4ea' : '#fdeceb' }]}>
            <Text style={styles.statLabel}>الصافي (ربح − مصاريف)</Text>
            <Text style={[styles.statValue, { color: net >= 0 ? C.green : C.danger }]}>{fmt(net)}</Text>
          </Card>
        </View>

        <SectionTitle>مبيعات كل يوم</SectionTitle>
        <Card>
          {days.length === 0 ? (
            <Empty text="مفيش مبيعات في الشهر ده" />
          ) : (
            <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', height: 130 }}>
              {days.map((d) => (
                <View key={d} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <Text style={{ fontSize: 9, color: C.muted }}>{fmtNum(byDay[d])}</Text>
                  <View style={{ width: '70%', height: Math.max(6, (byDay[d] / maxDay) * 90), backgroundColor: C.primary, borderRadius: 4 }} />
                  <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{d}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>

        <SectionTitle>أكثر الأصناف مبيعاً</SectionTitle>
        {topProducts.length === 0 ? (
          <Card><Empty text="لسه مفيش مبيعات في الشهر ده" /></Card>
        ) : (
          topProducts.map((p, i) => (
            <Card key={p.name}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700' }}>{i + 1}. {p.name}</Text>
                <Text>{p.qty} قطعة • {fmt(p.total)}</Text>
              </Row>
            </Card>
          ))
        )}

        <SectionTitle>أكبر المدينين</SectionTitle>
        {debtors.length === 0 ? (
          <Card><Empty text="مفيش ديون مستحقة — كل الحسابات خالصة" /></Card>
        ) : (
          debtors.map((c) => (
            <Card key={c.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700' }}>{c.name}</Text>
                <Badge label={'عليه ' + fmt(c.balance)} color={C.danger} bg="#fdeceb" />
              </Row>
            </Card>
          ))
        )}

        <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 10 }}>
          <SectionTitle>مصاريف الشهر</SectionTitle>
          {!showExpenseForm && <Btn title="+ مصروف" onPress={() => setShowExpenseForm(true)} style={{ paddingVertical: 8 }} />}
        </Row>
        {showExpenseForm && (
          <Card>
            <Text style={{ fontWeight: '700', marginBottom: 8 }}>نوع المصروف:</Text>
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', marginBottom: 6 }}>
              {EXPENSE_CATEGORIES.map((cat) => (
                <Chip key={cat} label={cat} active={exCategory === cat} onPress={() => setExCategory(cat)} />
              ))}
            </View>
            <Field label="المبلغ" value={exAmount} onChangeText={setExAmount} keyboardType="numeric" placeholder="0" />
            <Field label="ملاحظة (اختياري)" value={exNote} onChangeText={setExNote} placeholder="مثال: إيجار شهر ديسمبر" />
            <Row style={{ gap: 8 }}>
              <Btn title="حفظ المصروف" onPress={saveExpense} style={{ flex: 1 }} />
              <Btn title="إلغاء" kind="secondary" onPress={() => setShowExpenseForm(false)} style={{ flex: 1 }} />
            </Row>
          </Card>
        )}
        {monthExpenses.length === 0 ? (
          <Card><Empty text="مفيش مصاريف متسجلة في الشهر ده" /></Card>
        ) : (
          monthExpenses.map((e) => (
            <Card key={e.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700' }}>{e.category}{e.note ? ' — ' + e.note : ''}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{dateLabel(e.date)}</Text>
                </View>
                <Text style={{ fontWeight: '800', color: C.danger }}>{fmt(e.amount)}</Text>
              </Row>
              <Btn title="حذف" kind="danger" onPress={() => deleteExpense(e.id)} style={{ marginTop: 8, paddingVertical: 7 }} />
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  title: { fontSize: 22, fontWeight: '900', color: C.primaryDark, textAlign: 'right', marginBottom: 12 },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  stat: { width: '48%' },
  statLabel: { color: C.muted, fontSize: 13, marginBottom: 4 },
  statValue: { fontSize: 17, fontWeight: '900' },
});
