// المخزون: إضافة وتعديل الأصناف (اسم، سعر شراء، سعر بيع، كمية، حد التنبيه)،
// تزويد أو تقليل الكمية بسرعة، وحذف الصنف.
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedgerStore } from '../../ledger-context';
import { Badge, Btn, C, Card, Empty, Field, Row, SectionTitle, Stepper } from '../../components/ui';
import { fmt } from '../../utils';

export default function InventoryScreen() {
  const { products, addProduct, updateProduct, deleteProduct } = useLedgerStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [qty, setQty] = useState('');
  const [lowAt, setLowAt] = useState('5');

  function openAdd() {
    setEditing(null);
    setName(''); setBuyPrice(''); setSellPrice(''); setQty(''); setLowAt('5');
    setShowForm(true);
  }
  function openEdit(p) {
    setEditing(p);
    setName(p.name); setBuyPrice(String(p.buyPrice)); setSellPrice(String(p.sellPrice));
    setQty(String(p.qty)); setLowAt(String(p.lowAt));
    setShowForm(true);
  }
  function save() {
    if (name.trim() === '') { Alert.alert('ناقص بيانات', 'اكتب اسم الصنف.'); return; }
    if (Number(sellPrice) <= 0) { Alert.alert('ناقص بيانات', 'اكتب سعر البيع.'); return; }
    const data = {
      name: name.trim(),
      buyPrice: Number(buyPrice) || 0,
      sellPrice: Number(sellPrice),
      qty: Math.max(0, Number(qty) || 0),
      lowAt: Math.max(0, Number(lowAt) || 0),
    };
    if (editing) updateProduct(editing.id, data);
    else addProduct(data);
    setShowForm(false);
    setEditing(null);
  }
  function confirmDelete(p) {
    Alert.alert('حذف الصنف؟', 'هيتمسح من المخزون (المبيعات القديمة هتفضل محفوظة).', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'احذف', style: 'destructive', onPress: () => deleteProduct(p.id) },
    ]);
  }

  const lowCount = products.filter((p) => p.qty <= p.lowAt).length;

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>المخزون</Text>
        <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ color: C.muted }}>{products.length} صنف • {lowCount} صنف قرب يخلص</Text>
          {!showForm && <Btn title="+ صنف جديد" onPress={openAdd} style={{ paddingVertical: 9 }} />}
        </Row>

        {showForm && (
          <Card>
            <SectionTitle>{editing ? 'تعديل صنف' : 'صنف جديد'}</SectionTitle>
            <Field label="اسم الصنف" value={name} onChangeText={setName} placeholder="مثال: سكر 1كجم" />
            <Row style={{ gap: 8 }}>
              <View style={{ flex: 1 }}><Field label="سعر الشراء" value={buyPrice} onChangeText={setBuyPrice} keyboardType="numeric" placeholder="0" /></View>
              <View style={{ flex: 1 }}><Field label="سعر البيع" value={sellPrice} onChangeText={setSellPrice} keyboardType="numeric" placeholder="0" /></View>
            </Row>
            <Row style={{ gap: 8 }}>
              <View style={{ flex: 1 }}><Field label="الكمية" value={qty} onChangeText={setQty} keyboardType="numeric" placeholder="0" /></View>
              <View style={{ flex: 1 }}><Field label="نبّهني لما يقل عن" value={lowAt} onChangeText={setLowAt} keyboardType="numeric" placeholder="5" /></View>
            </Row>
            <Row style={{ gap: 8 }}>
              <Btn title={editing ? 'حفظ التعديل' : 'إضافة الصنف'} onPress={save} style={{ flex: 1 }} />
              <Btn title="إلغاء" kind="secondary" onPress={() => setShowForm(false)} style={{ flex: 1 }} />
            </Row>
          </Card>
        )}

        {products.length === 0 ? (
          <Card><Empty text="المخزون فاضي — ضيف أول صنف عشان تقدر تبيع منه" /></Card>
        ) : (
          products.map((p) => {
            const low = p.qty <= p.lowAt;
            return (
              <Card key={p.id} style={low ? { borderColor: '#f5c6a5', backgroundColor: '#fff7f0' } : null}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', fontSize: 16 }}>{p.name}</Text>
                    <Text style={{ color: C.muted, fontSize: 13 }}>
                      شراء {fmt(p.buyPrice)} • بيع {fmt(p.sellPrice)} • ربح القطعة {fmt(p.sellPrice - p.buyPrice)}
                    </Text>
                  </View>
                  <Badge label={low ? 'باقي ' + p.qty + ' — قرب يخلص' : 'باقي ' + p.qty} color={low ? C.danger : C.green} bg={low ? '#fdeceb' : '#e6f4ea'} />
                </Row>
                <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
                  <Stepper value={p.qty} onChange={(v) => updateProduct(p.id, { qty: v })} />
                  <Row style={{ gap: 8 }}>
                    <Btn title="تعديل" kind="secondary" onPress={() => openEdit(p)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
                    <Btn title="حذف" kind="danger" onPress={() => confirmDelete(p)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
                  </Row>
                </Row>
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
