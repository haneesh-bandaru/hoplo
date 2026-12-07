import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {ActivityIndicator, Keyboard, ScrollView, TextInput, View} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ItemArt, type ArtName } from '@/components/art';
import { emptyDraft, useBooking } from '@/components/booking-context';
import { Button, card, Chip, Press } from '@/components/ui';
import { Text } from '@/components/text';
import { colors, fonts, radius } from '@/theme';
import { interpret, missingFields, type Draft, type Reply } from '@/utils/assistant';

const SAMPLES = [
  'Get a cake from the bakery to my mom by 5. Keep it flat.',
  'Send my signed papers from home to the office',
  'Move my sofa on Saturday',
];
const PHOTOS: ArtName[] = ['cake', 'documents', 'sofa', 'fireworks'];
const DROPOFFS = ["Mom's house", 'New flat', 'Office'];

export default function Assistant() {
  const insets = useSafeAreaInsets();
  const { setDraft } = useBooking();
  const [text, setText] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);

  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      setReply(interpret(pending));
      setPending(null);
    }, 900);
    return () => clearTimeout(timer);
  }, [pending]);

  const ask = (request: string) => {
    Keyboard.dismiss();
    setText(request);
    setReply(null);
    setPending(request);
  };
  const review = (draft: Draft) => {
    setDraft(draft);
    router.push('/booking');
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 20 }}>
      <Text style={{ fontSize: 14, color: colors.muted }}>
        Demo AI: it knows a few sample requests and fills in sample details. You can edit everything before booking.
      </Text>

      <TextInput
        accessibilityLabel="Describe your delivery"
        value={text}
        onChangeText={(value) => {
          setText(value);
          setReply(null);
          setPending(null);
        }}
        placeholder="What are you sending, and where?"
        placeholderTextColor={colors.muted}
        multiline
        style={{ minHeight: 96, padding: 16, paddingTop: 16, fontSize: 17, fontFamily: fonts.regular, textAlignVertical: 'top', color: colors.ink, backgroundColor: colors.grey, borderRadius: radius.medium, borderCurve: 'continuous' }}
      />
      <Button title="Draft my delivery" onPress={() => ask(text)} disabled={!text.trim() || pending !== null} />

      {pending !== null && (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <ActivityIndicator color={colors.ink} />
          <Text style={{ fontSize: 16, color: colors.muted }}>Working out the details…</Text>
        </View>
      )}

      {reply?.kind === 'blocked' && (
        <Animated.View entering={FadeIn.duration(200)} style={card}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.red }}>Can’t be delivered</Text>
          <Text selectable style={{ fontSize: 16, color: colors.ink }}>{reply.reason}</Text>
        </Animated.View>
      )}

      {reply?.kind === 'unknown' && (
        <Animated.View entering={FadeIn.duration(200)} style={card}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>Not in this demo yet</Text>
          <Text style={{ fontSize: 16, color: colors.muted }}>The demo understands cakes, documents and sofas. You can fill in the form instead.</Text>
          <Button title="Fill in the form" tone="quiet" onPress={() => review({ ...emptyDraft, item: text.trim() })} />
        </Animated.View>
      )}

      {reply?.kind === 'draft' && (
        <Animated.View entering={FadeIn.duration(200)} style={card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <ItemArt name={reply.draft.vehicle} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink }}>{reply.draft.item}</Text>
              <Text style={{ fontSize: 15, color: colors.muted }}>{reply.draft.size}, by {reply.draft.vehicle}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 16, color: colors.ink }}>From {reply.draft.pickup}</Text>
          {reply.draft.dropoff !== '' && <Text style={{ fontSize: 16, color: colors.ink }}>To {reply.draft.dropoff}</Text>}
          <Text style={{ fontSize: 16, color: colors.ink }}>{reply.draft.deadline}</Text>
          <Text style={{ fontSize: 16, color: colors.accentInk }}>{reply.draft.handling.join(', ')}</Text>
          {missingFields(reply.draft).includes('dropoff') ? (
            <View style={{ gap: 10 }}>
              <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>Where should it go?</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {DROPOFFS.map((place) => (
                  <Chip key={place} title={place} onPress={() => setReply({ kind: 'draft', draft: { ...reply.draft, dropoff: place } })} />
                ))}
                <Chip title="Another address" onPress={() => review(reply.draft)} />
              </View>
            </View>
          ) : (
            <Button title="Review and price" onPress={() => review(reply.draft)} />
          )}
        </Animated.View>
      )}

      {reply === null && pending === null && (
        <>
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>Try a request</Text>
            {SAMPLES.map((sample) => (
              <Press key={sample} onPress={() => ask(sample)} style={{ padding: 16, borderRadius: radius.medium, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
                <Text style={{ fontSize: 16, color: colors.ink }}>{sample}</Text>
              </Press>
            ))}
          </View>
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>Or a sample photo</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {PHOTOS.map((photo) => (
                <Press
                  key={photo}
                  label={`Sample photo: ${photo}`}
                  onPress={() => ask(`Photo of ${photo}`)}
                  style={{ flex: 1, height: 84, alignItems: 'center', justifyContent: 'center', borderRadius: radius.medium, backgroundColor: colors.grey }}>
                  <ItemArt name={photo} size={50} />
                </Press>
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}
