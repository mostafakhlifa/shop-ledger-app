// التخزين المحلي — كل البيانات بتتحفظ على الموبايل نفسه (Offline-first)
// مفيش سيرفر ولا إنترنت مطلوب. بنستخدم AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'ledger:v1:';
const KEYS = {
  products: PREFIX + 'products',
  customers: PREFIX + 'customers',
  sales: PREFIX + 'sales',
  payments: PREFIX + 'payments',
  expenses: PREFIX + 'expenses',
};

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

async function loadList(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function saveList(key, list) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(list));
  } catch {
    // التخزين ممتلئ أو غير متاح — البيانات بتفضل في الذاكرة لحد ما التطبيق يتقفل
  }
}

// هوك واحد بيشيل كل بيانات الدفتر وبيعرض دوال للتعديل عليها.
// أي شاشة بتستدعيه من خلال App.js وبتاخد نفس النسخة من البيانات.
export function useLedger() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    (async () => {
      const [p, c, s, pay, e] = await Promise.all([
        loadList(KEYS.products),
        loadList(KEYS.customers),
        loadList(KEYS.sales),
        loadList(KEYS.payments),
        loadList(KEYS.expenses),
      ]);
      setProducts(p);
      setCustomers(c);
      setSales(s);
      setPayments(pay);
      setExpenses(e);
      setLoading(false);
    })();
  }, []);

  useEffect(() => { if (!loading) saveList(KEYS.products, products); }, [products, loading]);
  useEffect(() => { if (!loading) saveList(KEYS.customers, customers); }, [customers, loading]);
  useEffect(() => { if (!loading) saveList(KEYS.sales, sales); }, [sales, loading]);
  useEffect(() => { if (!loading) saveList(KEYS.payments, payments); }, [payments, loading]);
  useEffect(() => { if (!loading) saveList(KEYS.expenses, expenses); }, [expenses, loading]);

  // ---- المخزون ----
  const addProduct = useCallback((p) => {
    setProducts((prev) => [{ id: newId(), ...p }, ...prev]);
  }, []);
  const updateProduct = useCallback((id, patch) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);
  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);
  const adjustQty = useCallback((id, delta) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(0, p.qty + delta) } : p)),
    );
  }, []);

  // ---- الزباين ----
  const addCustomer = useCallback((c) => {
    const cust = { id: newId(), ...c };
    setCustomers((prev) => [cust, ...prev]);
    return cust;
  }, []);

  // ---- المبيعات ----
  // sale = { type: 'cash' | 'credit', customerId, customerName, items: [{productId,name,qty,price,buyPrice}], total, paid }
  // عند الحفظ: المخزون بينقص تلقائياً بالكميات المباعة.
  const addSale = useCallback((sale) => {
    const full = { id: newId(), date: new Date().toISOString(), ...sale };
    setSales((prev) => [full, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const item = sale.items.find((it) => it.productId === p.id);
        return item ? { ...p, qty: Math.max(0, p.qty - item.qty) } : p;
      }),
    );
    return full;
  }, []);
  const deleteSale = useCallback((sale) => {
    setSales((prev) => prev.filter((s) => s.id !== sale.id));
    // رجّع الكميات للمخزون
    setProducts((prev) =>
      prev.map((p) => {
        const item = sale.items.find((it) => it.productId === p.id);
        return item ? { ...p, qty: p.qty + item.qty } : p;
      }),
    );
  }, []);

  // ---- الدفعات (سداد ديون) ----
  const addPayment = useCallback((pay) => {
    setPayments((prev) => [{ id: newId(), date: new Date().toISOString(), ...pay }, ...prev]);
  }, []);

  // ---- المصاريف ----
  const addExpense = useCallback((ex) => {
    setExpenses((prev) => [{ id: newId(), date: new Date().toISOString(), ...ex }, ...prev]);
  }, []);
  const deleteExpense = useCallback((id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return {
    loading,
    products, customers, sales, payments, expenses,
    addProduct, updateProduct, deleteProduct, adjustQty,
    addCustomer, addSale, deleteSale, addPayment, addExpense, deleteExpense,
  };
}
