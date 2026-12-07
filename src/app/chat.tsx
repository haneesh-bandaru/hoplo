import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND, PEOPLE } from '@/config/brand';
import { useBooking } from '@/components/booking-context';
import { Text } from '@/components/text';
import { Chip, Icon, icons, Press } from '@/components/ui';
import { colors, fonts, radius } from '@/theme';
import { respond, SUGGESTIONS, type ChatAction } from '@/utils/chat';

type Message = { id: number; from: 'user' | 'bot'; text: string; actions?: ChatAction[] };

const WELCOME: Message = {
  id: 0,
  from: 'bot',
  text: `Hi ${PEOPLE.customer.split(' ')[0]}, I’m the ${BRAND.assistantName}. I can track parcels, explain prices and set up a delivery for you.`,
};

function TypingDots() {
  return (
    <View accessibilityLabel="Assistant is typing" style={{ flexDirection: 'row', gap: 5, paddingVertical: 6 }}>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.muted,
            animationName: { from: { opacity: 0.25 }, to: { opacity: 1 } },
            animationDuration: 500,
            animationDelay: i * 160,
            animationIterationCount: 'infinite',
            animationDirection: 'alternate',
          }}
        />
      ))}
    </View>
  );
}

function BotAvatar() {
  return (
    <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent }}>
      <Icon name={icons.sparkles} size={16} />
    </View>
  );
}

export default function Chat() {
  const insets = useSafeAreaInsets();
  const { orders, setDraft } = useBooking();
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [text, setText] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      const reply = respond(pending, orders, Date.now());
      setMessages((list) => [...list, { id: list.length, from: 'bot', text: reply.text, actions: reply.actions }]);
      setPending(null);
    }, 750);
    return () => clearTimeout(timer);
  }, [pending, orders]);

  const send = (message: string) => {
    const trimmed = message.trim();
    if (!trimmed || pending !== null) return;
    setMessages((list) => [...list, { id: list.length, from: 'user', text: trimmed }]);
    setText('');
    setPending(trimmed);
  };

  const act = (action: ChatAction) => {
    if ('orderId' in action) {
      router.push(action.kind === 'track' ? `/track/${action.orderId}` : `/package/${action.orderId}`);
      return;
    }
    setDraft(action.draft);
    router.push('/booking');
  };

  const last = messages[messages.length - 1];
  const showSuggestions = pending === null && last.from === 'bot';

  return (
    <KeyboardAvoidingView behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.canvas }}>
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <Press label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.grey }}>
          <Icon name={icons.back} />
        </Press>
        <BotAvatar />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>{BRAND.assistantName}</Text>
          <Text style={{ fontSize: 13, color: colors.muted }}>{pending !== null ? 'Typing…' : 'Demo AI, replies are scripted'}</Text>
        </View>
      </View>

      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16, gap: 14 }}>
        {messages.map((m) =>
          m.from === 'user' ? (
            <Animated.View key={m.id} entering={FadeIn.duration(180)} style={{ alignSelf: 'flex-end', maxWidth: '80%', paddingVertical: 11, paddingHorizontal: 15, borderRadius: radius.medium, borderBottomRightRadius: 4, backgroundColor: colors.ink }}>
              <Text selectable style={{ fontSize: 16, color: '#FFFFFF' }}>{m.text}</Text>
            </Animated.View>
          ) : (
            <Animated.View key={m.id} entering={FadeIn.duration(220)} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', maxWidth: '88%' }}>
              <BotAvatar />
              <View style={{ flexShrink: 1, gap: 8 }}>
                <View style={{ paddingVertical: 11, paddingHorizontal: 15, borderRadius: radius.medium, borderBottomLeftRadius: 4, backgroundColor: colors.grey }}>
                  <Text selectable style={{ fontSize: 16, lineHeight: 22 }}>{m.text}</Text>
                </View>
                {m.actions?.map((action) => (
                  <Press
                    key={action.label}
                    label={action.label}
                    onPress={() => act(action)}
                    style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1.5, borderColor: colors.ink, backgroundColor: colors.accent }}>
                    <Text style={{ fontSize: 15, fontWeight: '700' }}>{action.label}</Text>
                    <Icon name={icons.chevron} size={13} />
                  </Press>
                ))}
              </View>
            </Animated.View>
          ),
        )}
        {pending !== null && (
          <Animated.View entering={FadeIn.duration(150)} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <BotAvatar />
            <View style={{ paddingVertical: 8, paddingHorizontal: 15, borderRadius: radius.medium, borderBottomLeftRadius: 4, backgroundColor: colors.grey }}>
              <TypingDots />
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {showSuggestions && (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 10 }}>
          {SUGGESTIONS.map((s) => (
            <Chip key={s} title={s} onPress={() => send(s)} />
          ))}
        </ScrollView>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 8 }}>
        <TextInput
          accessibilityLabel="Message the assistant"
          value={text}
          onChangeText={setText}
          onSubmitEditing={(e) => send(e.nativeEvent.text)}
          returnKeyType="send"
          submitBehavior="submit"
          multiline
          placeholder="Ask about a parcel or a delivery"
          placeholderTextColor={colors.muted}
          style={{ flex: 1, minHeight: 48, maxHeight: 120, paddingHorizontal: 16, paddingTop: 13, paddingBottom: 13, fontSize: 16, fontFamily: fonts.regular, color: colors.ink, backgroundColor: colors.grey, borderRadius: 24, borderCurve: 'continuous' }}
        />
        <Press
          label="Send"
          disabled={!text.trim() || pending !== null}
          onPress={() => send(text)}
          style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink, opacity: !text.trim() || pending !== null ? 0.3 : 1 }}>
          <Icon name={icons.up} color={colors.accent} />
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}
