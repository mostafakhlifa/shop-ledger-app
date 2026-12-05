// دفتر الديون: كل زبون ورصيده، كشف حساب (مبيعات آجلة + دفعات)،
// تسجيل دفعة جديدة أو سداد كامل، وإضافة زبون جديد.
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedgerStore } from '../../ledger-context';
import { Badge, Btn, C, Card, Empty, Field, Row, SectionTitle } from '../../components/ui';
import { customerBalance, dateLabel, fmt, totalDebts } from '../../utils';

export default function DebtsScreen() {
  const { customers, sales, payments, addCustomer, addPayment } = useLedgerStore();
  const [openId, setOpenId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payNote, setPayNote] = useState('');

  const withBalance = customers
    .map((c) => ({ ...c, balance: customerBalance(c.id, sales, payments) }))
    .sort((a, b) => b.balance - a.balance);
  const total = totalDebts(customers, sales, payments);

  function saveCustomer() {
    if (name.trim() === '') {
      Alert.alert('ناقص بيانات', 'اكتب اسم الزبون.');
      return;
    }
    addCustomer({ name: name.trim(), phone: phone.trim() });
    setName('');
    setPhone('');
    setShowAdd(false);
  }

  function savePayment(cust) {
    const amount = Number(payAmount);
    if (!amount || amount <= 0) {
      Alert.alert('ناقص بيانات', 'اكتب مبلغ الدفعة.');
      return;
    }
    addPayment({ customerId: cust.id, amount, note: payNote.trim() });
    setPayAmount('');
    setPayNote('');
    Alert.alert('تم', 'الدفعة اتسجلت — باقي على ' + cust.name + ': ' + fmt(Math.max(0, cust.balance - amount)));
  }

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>دفتر الديون</Text>
        <Card style={{ backgroundColor: total > 0 ? '#fdf3e0' : '#e6f4ea' }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>إجمالي الديون المستحقة</Text>
            <Text style={{ fontWeight: '900', fontSize: 18, color: total > 0 ? C.amber : C.green }}>{fmt(total)}</Text>
          </Row>
        </Card>

        {!showAdd ? (
          <Btn title="+ زبون جديد" kind="secondary" onPress={() => setShowAdd(true)} style={{ marginBottom: 14 }} />
        ) : (
          <Card>
            <Field label="اسم الزبون" value={name} onChangeText={setName} placeholder="مثال: محمد أحمد" />
            <Field label="التليفون (اختياري)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="01xxxxxxxxx" />
            <Row style={{ gap: 8 }}>
              <Btn title="حفظ الزبون" onPress={saveCustomer} style={{ flex: 1 }} />
              <Btn title="إلغاء" kind="secondary" onPress={() => setShowAdd(false)} style={{ flex: 1 }} />
            </Row>
          </Card>
        )}

        <SectionTitle>الزباين</SectionTitle>
        {withBalance.length === 0 ? (
          <Card><Empty text="لسه مفيش زباين — الزبون بيتضاف تلقائياً مع أول بيعة آجلة، أو ضيفه من هنا" /></Card>
        ) : (
          withBalance.map((c) => {
            const open = openId === c.id;
            const custSales = sales.filter((s) => s.customerId === c.id);
            const custPays = payments.filter((p) => p.customerId === c.id);
            return (
              <Card key={c.id}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', fontSize: 16 }}>{c.name}</Text>
                    {c.phone ? <Text style={{ color: C.muted, fontSize: 13 }}>{c.phone}</Text> : null}
                  </View>
                  <Badge
                    label={c.balance > 0 ? 'عليه ' + fmt(c.balance) : 'حسابه خالص'}
                    color={c.balance > 0 ? C.danger : C.green}
                    bg={c.balance > 0 ? '#fdeceb' : '#e6f4ea'}
                  />
                </Row>
                <Btn
                  title={open ? 'إخفاء كشف الحساب ▲' : 'كشف الحساب وتسجيل دفعة ▼'}
                  kind="secondary"
                  onPress={() => { setOpenId(open ? null : c.id); setPayAmount(''); setPayNote(''); }}
                  style={{ marginTop: 10, paddingVertical: 9 }}
                />
                {open && (
                  <View style={{ marginTop: 12 }}>
                    <Text style={{ fontWeight: '700', marginBottom: 6 }}>مبيعات آجلة:</Text>
                    {custSales.length === 0 ? (
                      <Text style={{ color: C.muted, marginBottom: 8 }}>مفيش مبيعات آجلة.</Text>
                    ) : (
                      custSales.map((s) => (
                        <Row key={s.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                          <Text style={{ fontSize: 13 }}>{dateLabel(s.date)} — {s.items.map((it) => it.name).join('، ')}</Text>
                          <Text style={{ fontSize: 13, fontWeight: '700' }}>{fmt(s.total)} (دفع {fmt(s.paid || 0)})</Text>
                        </Row>
                      ))
                    )}
                    <Text style={{ fontWeight: '700', marginBottom: 6, marginTop: 8 }}>الدفعات:</Text>
                    {custPays.length === 0 ? (
                      <Text style={{ color: C.muted, marginBottom: 8 }}>لسه مدفعش حاجة.</Text>
                    ) : (
                      custPays.map((p) => (
                        <Row key={p.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                          <Text style={{ fontSize: 13 }}>{dateLabel(p.date)}{p.note ? ' — ' + p.note : ''}</Text>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: C.green }}>− {fmt(p.amount)}</Text>
                        </Row>
                      ))
                    )}
                    {c.balance > 0 && (
                      <>
                        <Field label="مبلغ الدفعة" value={payAmount} onChangeText={setPayAmount} keyboardType="numeric" placeholder={String(c.balance)} />
                        <Field label="ملاحظة (اختياري)" value={payNote} onChangeText={setPayNote} placeholder="مثال: دفعة نقدية" />
                        <Row style={{ gap: 8 }}>
                          <Btn title="تسجيل الدفعة" onPress={() => savePayment(c)} style={{ flex: 1 }} />
                          <Btn title="سداد كامل" kind="secondary" onPress={() => { setPayAmount(String(c.balance)); }} style={{ flex: 1 }} />
                        </Row>
                      </>
                    )}
                  </View>
                )}
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  title: { fontSize: 22, fontWeight: '900', color: C.primaryDark, textAlign: 'right', marginBottom: 12 },
});
