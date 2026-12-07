import { useState } from 'react';
import { View } from 'react-native';

import { CURRENCY, HOME_CITY, POSTAL_CODE, SAMPLE_PINS } from '@/config/market';
import { TAX } from '@/config/rates';
import { CUSTOMER_NAME } from '@/components/roles';
import { NumericText } from '@/components/motion';
import { Text } from '@/components/text';
import { Button, card, Chip, Field } from '@/components/ui';
import { colors } from '@/theme';
import { formatMoney } from '@/utils/money';
import { chargeableKg, checkPin, deliveryBy, placeFor, standardRate, ZONES, zoneFor, type PinCheck } from '@/utils/shipping';
import type { ShipmentInput } from '@/components/booking-context';

const WEIGHTS = [0.5, 1, 2, 5, 10];

/** Codes to try, skipping the home city, as "400001 (Mumbai)". */
const SUGGESTED = SAMPLE_PINS.slice(1)
  .map((pin) => `${pin} (${placeFor(pin)?.city})`)
  .join(', ');

export const formatDay = (time: number) => new Date(time).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

function PinStatus({ check, value }: { check: PinCheck; value: string }) {
  if (check.status === 'ok') {
    return <Text style={{ fontSize: 14, color: colors.green }}>✓ {check.place.area}, {check.place.city}, {check.place.state}</Text>;
  }
  if (check.status === 'unserviceable') {
    return <Text style={{ fontSize: 14, color: colors.red }}>We don’t deliver to {check.place.city} yet.</Text>;
  }
  if (check.status === 'unknown') {
    return <Text style={{ fontSize: 14, color: colors.muted }}>Not in this demo. Try {SUGGESTED}.</Text>;
  }
  return value ? null : <Text style={{ fontSize: 14, color: colors.muted }}>{POSTAL_CODE.length}-digit {POSTAL_CODE.label}</Text>;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text style={{ fontSize: strong ? 17 : 15, color: strong ? colors.ink : colors.muted }}>{label}</Text>
      <NumericText value={value} style={{ fontSize: strong ? 26 : 15, fontWeight: strong ? '700' : '400' }} />
    </View>
  );
}

/** Booking form for Standard shipping between cities, with a pincode check and rate card. */
export function StandardForm({ seller, onBook }: { seller?: boolean; onBook: (input: ShipmentInput) => void }) {
  const [item, setItem] = useState('');
  const [fromPin, setFromPin] = useState(seller ? HOME_CITY.warehousePin : HOME_CITY.homePin);
  const [toPin, setToPin] = useState('');
  const [consignee, setConsignee] = useState('');
  const [address, setAddress] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [cod, setCod] = useState(false);
  const [codAmount, setCodAmount] = useState('');
  const [openedAt] = useState(Date.now);

  const from = checkPin(fromPin);
  const to = checkPin(toPin);
  const zone = from.status === 'ok' && to.status === 'ok' ? zoneFor(from.place, to.place) : null;
  const amount = cod ? Number(codAmount) || 0 : 0;
  const rate = zone ? standardRate(weightKg, zone, amount) : null;
  const ready = Boolean(zone && item.trim() && consignee.trim() && (!cod || amount > 0));

  return (
    <View style={{ gap: 18 }}>
      <Field label="Item" value={item} onChangeText={setItem} placeholder={seller ? 'What did they order?' : 'What are you sending?'} />
      <View style={{ gap: 6 }}>
        <Field label={seller ? `Pickup ${POSTAL_CODE.label} (your warehouse)` : `Pickup ${POSTAL_CODE.label}`} value={fromPin} onChangeText={setFromPin} keyboardType="number-pad" maxLength={POSTAL_CODE.length} />
        <PinStatus check={from} value={fromPin} />
      </View>
      <View style={{ gap: 6 }}>
        <Field label={`Delivery ${POSTAL_CODE.label}`} value={toPin} onChangeText={setToPin} keyboardType="number-pad" maxLength={POSTAL_CODE.length} placeholder={`e.g. ${SAMPLE_PINS[1]}`} />
        <PinStatus check={to} value={toPin} />
      </View>
      <Field label={seller ? 'Customer name' : 'Receiver’s name'} value={consignee} onChangeText={setConsignee} placeholder={seller ? 'Who ordered it?' : `Who gets it? (not ${CUSTOMER_NAME})`} />
      <Field label="Delivery address (optional)" value={address} onChangeText={setAddress} placeholder="House, street, area" />

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>Weight</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {WEIGHTS.map((kg) => (
            <Chip key={kg} title={`${kg} kg`} selected={kg === weightKg} onPress={() => setWeightKg(kg)} />
          ))}
        </View>
      </View>

      {seller && (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>Payment</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip title="Prepaid" selected={!cod} onPress={() => setCod(false)} />
            <Chip title="Cash on delivery" selected={cod} onPress={() => setCod(true)} />
          </View>
          {cod && <Field label={`Cash to collect (${CURRENCY.symbol})`} value={codAmount} onChangeText={setCodAmount} keyboardType="number-pad" placeholder="e.g. 1299" />}
        </View>
      )}

      <View style={card}>
        {rate && zone ? (
          <>
            <Row label={`Freight, ${ZONES[zone].label}, ${chargeableKg(weightKg)} kg`} value={formatMoney(rate.freight)} />
            {rate.codFee > 0 && <Row label="Cash on delivery fee" value={formatMoney(rate.codFee)} />}
            {TAX.rate > 0 && <Row label={`${TAX.label} (${Math.round(TAX.rate * 100)}%)`} value={formatMoney(rate.gst)} />}
            <Row label="Total" value={formatMoney(rate.total)} strong />
            <Text style={{ fontSize: 14, color: colors.muted }}>
              Delivery by {formatDay(deliveryBy(zone, openedAt))} ({ZONES[zone].days[0] === ZONES[zone].days[1] ? `${ZONES[zone].days[0]} day` : `${ZONES[zone].days.join('–')} days`}). Sample rates. No payment is taken.
            </Text>
          </>
        ) : (
          <Text style={{ fontSize: 15, color: colors.muted }}>Enter both {POSTAL_CODE.label}s to check delivery and see the price.</Text>
        )}
        <Button
          title="Book shipment"
          disabled={!ready}
          onPress={() => onBook({ item: item.trim(), fromPin, toPin, weightKg, consignee: consignee.trim(), address, cod: amount || undefined, seller })}
        />
      </View>
    </View>
  );
}
