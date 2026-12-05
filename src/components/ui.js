// مكونات واجهة مشتركة — أزرار وكروت وحقول إدخال بنفس الشكل في كل الشاشات.
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export const C = {
  primary: '#0d7a6f',
  primaryDark: '#0a5c54',
  bg: '#f2f5f4',
  card: '#ffffff',
  text: '#1c2422',
  muted: '#6b7a76',
  border: '#dfe7e4',
  danger: '#c0392b',
  amber: '#b7791f',
  green: '#1e7d32',
  lightTeal: '#e0f2ef',
};

const s = StyleSheet.create({
  card: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: C.border,
  },
  btn: {
    backgroundColor: C.primary, borderRadius: 10, paddingVertical: 12,
    paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnSecondary: { backgroundColor: '#e8efed' },
  btnSecondaryText: { color: C.primaryDark },
  btnDanger: { backgroundColor: '#fdeceb' },
  btnDangerText: { color: C.danger },
  btnDisabled: { opacity: 0.5 },
  fieldLabel: { fontSize: 13, color: C.muted, marginBottom: 5, fontWeight: '600' },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: C.text, textAlign: 'right',
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: C.text, marginBottom: 10 },
  row: { flexDirection: 'row-reverse', alignItems: 'center' },
  chip: {
    borderWidth: 1, borderColor: C.border, borderRadius: 20,
    paddingVertical: 7, paddingHorizontal: 13, marginLeft: 8, marginBottom: 8,
    backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 14, color: C.text },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  empty: { textAlign: 'center', color: C.muted, paddingVertical: 18, fontSize: 14 },
  money: { fontWeight: '800', color: C.text },
  badge: { borderRadius: 20, paddingVertical: 3, paddingHorizontal: 9 },
  badgeText: { fontSize: 12, fontWeight: '700' },
});

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Btn({ title, onPress, kind, disabled, style }) {
  const kindStyle = kind === 'secondary' ? s.btnSecondary : kind === 'danger' ? s.btnDanger : null;
  const textStyle = kind === 'secondary' ? s.btnSecondaryText : kind === 'danger' ? s.btnDangerText : null;
  return (
    <TouchableOpacity
      style={[s.btn, kindStyle, disabled && s.btnDisabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[s.btnText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, value, onChangeText, keyboardType, placeholder }) {
  return (
    <View style={{ marginBottom: 10 }}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        placeholder={placeholder}
        placeholderTextColor="#9aa7a3"
      />
    </View>
  );
}

export function SectionTitle({ children }) {
  return <Text style={s.sectionTitle}>{children}</Text>;
}

export function Row({ children, style }) {
  return <View style={[s.row, style]}>{children}</View>;
}

export function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity style={[s.chip, active && s.chipActive]} onPress={onPress} activeOpacity={0.8}>
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Badge({ label, color, bg }) {
  return (
    <View style={[s.badge, { backgroundColor: bg || '#eef2f1' }]}>
      <Text style={[s.badgeText, { color: color || C.muted }]}>{label}</Text>
    </View>
  );
}

export function Empty({ text }) {
  return <Text style={s.empty}>{text}</Text>;
}

// زرار + و - للكمية
export function Stepper({ value, onChange, max }) {
  return (
    <View style={[s.row, { gap: 0 }]}>
      <TouchableOpacity
        onPress={() => onChange(Math.max(0, value - 1))}
        style={{ backgroundColor: '#e8efed', borderRadius: 8, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 18, color: C.primaryDark, fontWeight: '800' }}>−</Text>
      </TouchableOpacity>
      <Text style={{ minWidth: 34, textAlign: 'center', fontWeight: '800', fontSize: 15 }}>{value}</Text>
      <TouchableOpacity
        onPress={() => onChange(max == null ? value + 1 : Math.min(max, value + 1))}
        style={{ backgroundColor: C.lightTeal, borderRadius: 8, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 18, color: C.primaryDark, fontWeight: '800' }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export const styles = s;
