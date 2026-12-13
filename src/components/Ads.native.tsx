
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';

import {
  AdEventType,
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const adUnitId = __DEV__
  ? TestIds.ADAPTIVE_BANNER
  : 'ca-app-pub-9796516490923072/1179577964';

const adUnitId2 = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-9796516490923072/6085641473';

const adUnitId3 = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-9796516490923072/8943739103';

const interstitial = InterstitialAd.createForAdRequest(adUnitId2);
const rewarded = RewardedAd.createForAdRequest(adUnitId3);

const Ads = () => {
  const [loaded, setLoaded] = useState(false);
  const [loaded2f, setLoaded2] = useState(false);

  // Interstitial Ad
  useEffect(() => {
    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => setLoaded(true)
    );

    const unsubscribeOpened = interstitial.addAdEventListener(
      AdEventType.OPENED,
      () => {
        if (Platform.OS === 'ios') StatusBar.setHidden(true);
      }
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setLoaded(false);
        if (Platform.OS === 'ios') StatusBar.setHidden(false);
        interstitial.load();
      }
    );

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeOpened();
      unsubscribeClosed();
    };
  }, []);

  // Rewarded Ad
  useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => setLoaded2(true)
    );

    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => console.log('User earned reward:', reward)
    );

    const unsubscribeClosed = rewarded.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setLoaded2(false);
        rewarded.load();
      }
    );

    rewarded.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
    };
  }, []);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {/* Banner Ad */}
      <BannerAd
        unitId={adUnitId}
        size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        onPaid={event => {
          console.log('Banner revenue:', event.value, event.currency);
        }}
      />

      {/* Interstitial Ad */}
      <TouchableOpacity
        style={{
          width: '80%',
          height: 50,
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 20,
        }}
        disabled={!loaded}
        onPress={() => {
          if (loaded) interstitial.show().catch(console.warn);
        }}
      >
        <Text>Show Interstitial Ads</Text>
      </TouchableOpacity>

      {/* Rewarded Ad */}
      <TouchableOpacity
        style={{
          width: '80%',
          height: 50,
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 20,
        }}
        disabled={!loaded2f}
        onPress={() => {
          if (loaded2f) rewarded.show().catch(console.warn);
        }}
      >
        <Text>Show Rewarded Ads</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Ads;
