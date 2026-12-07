import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HOME_CITY } from '@/config/market';
import { TAX } from '@/config/rates';
import { useBooking } from '@/components/booking-context';
import { celebrate, NumericText } from '@/components/motion';
import { Text } from '@/components/text';
import { Button, card, Icon, icons, Press } from '@/components/ui';
import { colors, radius } from '@/theme';
import { parseSheet, SAMPLE_SHEET, SHEET_COLUMNS, sheetTotals } from '@/utils/bulk';
import { formatMoney } from '@/utils/money';
import { placeFor, ZONES } from '@/utils/shipping';

const WAREHOUSE = placeFor(HOME_CITY.warehousePin)!;

export default function BulkUpload() {
  const insets = useSafeAreaInsets();
  const { bookShipments } = useBooking();
  const [sheet, setSheet] = useState(SAMPLE_SHEET);
  const rows = parseSheet(sheet, WAREHOUSE);
  const totals = sheetTotals(rows);

  const book = () => {
    celebrate(`${totals.ready} shipment${totals.ready === 1 ? '' : 's'} booked`);
    bookShipments(
      rows.filter((r) => !r.error).map((r) => ({ item: r.item, fromPin: WAREHOUSE.pin, toPin: r.pin, weightKg: r.weightKg, consignee: r.consignee, cod: r.cod || undefined, seller: true })),
    );
    router.back();
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 18 }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 16 }}>Paste one order per line. Use 0 as the COD amount for prepaid orders.</Text>
        <Text selectable style={{ fontSize: 14, color: colors.muted }}>
          Columns: {SHEET_COLUMNS}
        </Text>
      </View>

      <TextInput
        accessibilityLabel="Order sheet"
        value={sheet}
        onChangeText={setSheet}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        style={{ minHeight: 180, padding: 14, fontSize: 14, lineHeight: 20, fontFamily: process.env.EXPO_OS === 'ios' ? 'Menlo' : 'monospace', color: colors.ink, backgroundColor: colors.grey, borderRadius: radius.small, textAlignVertical: 'top' }}
      />
      {sheet !== SAMPLE_SHEET && (
        <Press label="Use the sample sheet" onPress={() => setSheet(SAMPLE_SHEET)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <Text style={{ fontSize: 15, textDecorationLine: 'underline', color: colors.muted }}>Use the sample sheet</Text>
        </Press>
      )}

      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 21, fontWeight: '700', marginBottom: 6 }}>Check</Text>
        {rows.map((r) => (
          <View key={r.line} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: r.error ? '#FBE9E7' : colors.grey }}>
              {r.error ? <Text style={{ fontSize: 15, fontWeight: '700', color: colors.red }}>!</Text> : <Icon name={icons.check} size={14} color={colors.green} />}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: '600' }}>
                {r.consignee || `Line ${r.line}`}
                {r.item ? `, ${r.item}` : ''}
              </Text>
              {r.error ? (
                <Text style={{ fontSize: 14, color: colors.red }}>
                  Line {r.line}: {r.error}. It will be skipped.
                </Text>
              ) : (
                <Text style={{ fontSize: 14, color: colors.muted }}>
                  {r.place?.city} {r.pin} · {ZONES[r.zone!].label} · {r.weightKg} kg{r.cod ? ` · COD ${formatMoney(r.cod)}` : ''}
                </Text>
              )}
            </View>
            {!r.error && <Text style={{ fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{formatMoney(r.rate ?? 0)}</Text>}
          </View>
        ))}
      </View>

      <View style={card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, color: colors.muted }}>
            {totals.ready} ready{totals.skipped ? `, ${totals.skipped} skipped` : ''}
          </Text>
          <Text style={{ fontSize: 15, color: colors.muted }}>COD to collect {formatMoney(totals.cod)}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ fontSize: 17 }}>Shipping total</Text>
          <NumericText value={formatMoney(totals.cost)} style={{ fontSize: 26, fontWeight: '700' }} />
        </View>
        <Text style={{ fontSize: 14, color: colors.muted }}>{TAX.rate > 0 ? `Includes ${TAX.label}. ` : ''}Sample rates. No payment is taken.</Text>
        <Button title={totals.ready ? `Book ${totals.ready} shipment${totals.ready === 1 ? '' : 's'}` : 'Nothing to book'} onPress={book} disabled={!totals.ready} />
      </View>
    </ScrollView>
  );
}
