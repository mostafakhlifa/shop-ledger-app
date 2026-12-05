// المبيعات: بيعة جديدة من المخزون (بتنقص الكمية تلقائياً) أو بيعة سريعة بمبلغ،
// كاش أو آجل لزبون، مع قائمة بكل المبيعات وحذف البيعة (بيرجّع المخزون).
import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedgerStore } from '../../ledger-context';
import { Badge, Btn, C, Card, Chip, Empty, Field, Row, SectionTitle, Stepper } from '../../components/ui';
import { dateLabel, fmt } from '../../utils';

export default function SalesScreen() {
  const { products, customers, sales, addCustomer, addSale, deleteSale } = useLedgerStore();
  const [showForm, setShowForm] = useState(false);
  const [picked, setPicked] = useState({}); // productId -> qty
  const [quickName, setQuickName] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickBuy, setQuickBuy] = useState('');
  const [saleType, setSaleType] = useState('cash');
  const [customerId, setCustomerId] = useState(null);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [paid, setPaid] = useState('');

  const pickedItems = useMemo(
    () =>
      Object.entries(picked)
        .filter(([, q]) => q > 0)
        .map(([id, qty]) => {
          const p = products.find((x) => x.id === id);
          return { productId: id, name: p.name, qty, price: p.sellPrice, buyPrice: p.buyPrice };
        }),
    [picked, products],
  );

  const quickItem =
    quickAmount !== '' && Number(quickAmount) > 0
      ? [{ productId: null, name: quickName.trim() || 'بيعة سريعة', qty: 1, price: Number(quickAmount), buyPrice: Number(quickBuy) || 0 }]
      : [];

  const items = [...pickedItems, ...quickItem];
  const total = items.reduce((sum, it) => sum + Number(it.price) * Number(it.qty), 0);

  function resetForm() {
    setPicked({});
    setQuickName('');
    setQuickAmount('');
    setQuickBuy('');
    setSaleType('cash');
    setCustomerId(null);
    setNewCustomerName('');
    setNewCustomerPhone('');
    setPaid('');
    setShowForm(false);
  }

  function saveSale() {
    if (items.length === 0) {
      Alert.alert('ناقص بيانات', 'اختار صنف من المخزون أو اكتب بيعة سريعة بمبلغ.');
      return;
    }
    if (saleType === 'credit' && !customerId && newCustomerName.trim() === '') {
      Alert.alert('ناقص بيانات', 'البيع الآجل لازم زبون — اختار زبون أو اكتب اسم زبون جديد.');
      return;
    }
    let cid = customerId;
    let cname = null;
    if (saleType === 'credit') {
      if (cid) {
        cname = customers.find((c) => c.id === cid)?.name || null;
      } else {
        const created = addCustomer({ name: newCustomerName.trim(), phone: newCustomerPhone.trim() });
        cid = created.id;
        cname = created.name;
      }
    }
    const paidAmount = saleType === 'cash' ? total : Math.min(total, Number(paid) || 0);
    addSale({ type: saleType, customerId: cid, customerName: cname, items, total, paid: paidAmount });
    Alert.alert('تم', 'البيعة اتسجلت' + (saleType === 'credit' ? ' — والباقي اتضاف على حساب ' + cname : ''));
    resetForm();
  }

  function confirmDelete(sale) {
    Alert.alert('حذف البيعة؟', 'هتتمسح من الدفتر والكميات هترجع المخزون.', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'احذف', style: 'destructive', onPress: () => deleteSale(sale) },
    ]);
  }

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>المبيعات</Text>

        {!showForm ? (
          <Btn title="+ بيعة جديدة" onPress={() => setShowForm(true)} style={{ marginBottom: 14 }} />
        ) : (
          <Card>
            <SectionTitle>بيعة جديدة</SectionTitle>

            <Text style={{ fontWeight: '700', marginBottom: 8 }}>من المخزون:</Text>
            {products.length === 0 ? (
              <Text style={{ color: C.muted, marginBottom: 8 }}>المخزون فاضي — ضيف أصناف الأول من تبويب المخزون.</Text>
            ) : (
              products.map((p) => (
                <Row key={p.id} style={{ justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f3f2' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700' }}>{p.name}</Text>
                    <Text style={{ color: C.muted, fontSize: 12 }}>{fmt(p.sellPrice)} • متاح {p.qty}</Text>
                  </View>
                  <Stepper
                    value={picked[p.id] || 0}
                    max={p.qty}
                    onChange={(v) => setPicked((prev) => ({ ...prev, [p.id]: v }))}
                  />
                </Row>
              ))
            )}

            <Text style={{ fontWeight: '700', marginTop: 12, marginBottom: 8 }}>أو بيعة سريعة (من غير مخزون):</Text>
            <Field label="اسم البيعة (اختياري)" value={quickName} onChangeText={setQuickName} placeholder="مثال: تصليح، خدمة..." />
            <Row style={{ gap: 8 }}>
              <View style={{ flex: 1 }}><Field label="المبلغ" value={quickAmount} onChangeText={setQuickAmount} keyboardType="numeric" placeholder="0" /></View>
              <View style={{ flex: 1 }}><Field label="التكلفة (للربح)" value={quickBuy} onChangeText={setQuickBuy} keyboardType="numeric" placeholder="0" /></View>
            </Row>

            <Text style={{ fontWeight: '700', marginBottom: 8 }}>نوع البيع:</Text>
            <Row style={{ marginBottom: 10 }}>
              <Chip label="كاش" active={saleType === 'cash'} onPress={() => setSaleType('cash')} />
              <Chip label="آجل (دين على زبون)" active={saleType === 'credit'} onPress={() => setSaleType('credit')} />
            </Row>

            {saleType === 'credit' && (
              <>
                <Text style={{ fontWeight: '700', marginBottom: 8 }}>الزبون:</Text>
                <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', marginBottom: 6 }}>
                  {customers.map((c) => (
                    <Chip key={c.id} label={c.name} active={customerId === c.id} onPress={() => setCustomerId(customerId === c.id ? null : c.id)} />
                  ))}
                </View>
                <Field label="أو زبون جديد — الاسم" value={newCustomerName} onChangeText={setNewCustomerName} placeholder="اسم الزبون" />
                <Field label="تليفون الزبون (اختياري)" value={newCustomerPhone} onChangeText={setNewCustomerPhone} keyboardType="phone-pad" placeholder="01xxxxxxxxx" />
                <Field label="المبلغ المدفوع دلوقتي (والباقي دين)" value={paid} onChangeText={setPaid} keyboardType="numeric" placeholder="0" />
              </>
            )}

            <Row style={{ justifyContent: 'space-between', marginVertical: 10 }}>
              <Text style={{ fontWeight: '800', fontSize: 16 }}>الإجمالي</Text>
              <Text style={{ fontWeight: '900', fontSize: 18, color: C.primaryDark }}>{fmt(total)}</Text>
            </Row>

            <Row style={{ gap: 8 }}>
              <Btn title="حفظ البيعة" onPress={saveSale} disabled={total <= 0} style={{ flex: 1 }} />
              <Btn title="إلغاء" kind="secondary" onPress={resetForm} style={{ flex: 1 }} />
            </Row>
          </Card>
        )}

        <SectionTitle>كل المبيعات</SectionTitle>
        {sales.length === 0 ? (
          <Card><Empty text="لسه مفيش مبيعات" /></Card>
        ) : (
          sales.map((s) => (
            <Card key={s.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700', fontSize: 15, flex: 1 }}>
                  {s.items.map((it) => it.name + ' ×' + it.qty).join('، ')}
                </Text>
                <Text style={{ fontWeight: '800' }}>{fmt(s.total)}</Text>
              </Row>
              <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
                <Text style={{ color: C.muted, fontSize: 13 }}>
                  {dateLabel(s.date)}{s.customerName ? ' • ' + s.customerName : ''}
                </Text>
                <Badge
                  label={s.type === 'cash' ? 'كاش' : 'آجل — باقي ' + fmt(Number(s.total) - Number(s.paid || 0))}
                  color={s.type === 'cash' ? C.green : C.amber}
                  bg={s.type === 'cash' ? '#e6f4ea' : '#fdf3e0'}
                />
              </Row>
              <Btn title="حذف" kind="danger" onPress={() => confirmDelete(s)} style={{ marginTop: 10, paddingVertical: 8 }} />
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
});
