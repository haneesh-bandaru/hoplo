import { linearTiming, springTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { Composition } from 'remotion';
import { C } from './parts';
import { Agents, Feature, Intro, Outro } from './scenes';

// 30 fps. Seven scenes minus six 15-frame transitions = 900 frames (30 s).
const T = 15;

export const HoploHighlight = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={90}>
      <Intro />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Customer" durationInFrames={150}>
      <Feature
        kicker="Customer"
        title="Send it across town or across India."
        line="Same-day Express in the city, or Standard to any pincode with the price up front."
        screens={['home', 'ship']}
        bg={C.white}
        chips={[{ text: '✓ Fort, Mumbai 400001', x: 360, y: 800 }]}
      />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springTiming({ config: { damping: 200 }, durationInFrames: T })} />
    <TransitionSeries.Sequence name="Tracking" durationInFrames={150}>
      <Feature
        kicker="Tracking"
        title="Watch it come to your door."
        line="Every hub scan on the way, then a live map once it's out for delivery: the stops before yours and when it arrives."
        screens={['drop-map', 'tracking']}
        bg={C.yellow}
        chips={[
          { text: '2 stops before yours', x: 430, y: 130 },
          { text: 'Arriving in ~36 min', dark: true, x: 0, y: 820 },
        ]}
      />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springTiming({ config: { damping: 200 }, durationInFrames: T })} />
    <TransitionSeries.Sequence name="Seller" durationInFrames={150}>
      <Feature
        kicker="Seller"
        title="Ship a whole sheet of orders."
        line="Paste your orders, see every row checked, and book them all with cash on delivery."
        screens={['seller', 'bulk']}
        bg={C.grey}
        chips={[{ text: '₹1,299 cash to collect', dark: true, x: 480, y: 780 }]}
      />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springTiming({ config: { damping: 200 }, durationInFrames: T })} />
    <TransitionSeries.Sequence name="Partner" durationInFrames={150}>
      <Feature
        kicker="Delivery partner"
        title="A clear route for the day."
        line="Drops in order, an OTP check at every door, cash collected and pay so far."
        screens={['route']}
        bg={C.yellow}
        chips={[
          { text: '✓ Delivered · ₹649 collected', x: 40, y: 700 },
          { text: '7 drops today', dark: true, x: 560, y: 200 },
        ]}
      />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Agents" durationInFrames={180}>
      <Agents />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Outro" durationInFrames={120}>
      <Outro />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);

export const MyComposition = () => (
  <>
    <Composition id="HoploHighlight" component={HoploHighlight} durationInFrames={900} fps={30} width={1920} height={1080} />
  </>
);
