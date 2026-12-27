import { useCallback, useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import {
  InterstitialAd,
  AdEventType,
  BannerAd,
  BannerAdSize,
  TestIds,
  useForeground,
} from 'react-native-google-mobile-ads';
import { useFocusEffect } from 'expo-router';

const USE_TEST_ADS = false; // set to true to force test ads in release builds
const useTest = __DEV__ || USE_TEST_ADS;

const INTERSTITIAL_ID = useTest
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-6741963315615698/3164586788';

const BANNER_ID = useTest
  ? TestIds.ADAPTIVE_BANNER
  : 'ca-app-pub-6741963315615698/3164586788'; 

const MyAds = () => {
  const interstitial = useRef<InterstitialAd | null>(null);
  const banner = useRef<BannerAd>(null);
  const isLoaded = useRef(false);
  const isFocused = useRef(false);
  const pendingShow = useRef(false);

  // iOS can blank a banner while the app is in the background
  useForeground(() => {
    if (Platform.OS === 'ios') banner.current?.load();
  });

  useEffect(() => {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_ID, {
      requestNonPersonalizedAdsOnly: true,
    });
    interstitial.current = ad;

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      isLoaded.current = true;

      if (isFocused.current && pendingShow.current) {
        pendingShow.current = false;
        isLoaded.current = false;
        ad.show();
      }
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      isLoaded.current = false;
      ad.load(); // preload the next ad
    });

    const unsubError = ad.addAdEventListener(AdEventType.ERROR, (error) => {
      console.log('Interstitial error:', error);
      isLoaded.current = false;
      pendingShow.current = false;
    });

    ad.load();

    return () => {
      unsubLoaded();
      unsubClosed();
      unsubError();
      interstitial.current = null;
      isLoaded.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      isFocused.current = true;
      const ad = interstitial.current;

      if (ad && isLoaded.current) {
        isLoaded.current = false;
        ad.show();
      } else {
        pendingShow.current = true;
        ad?.load(); // retries if an earlier load failed
      }

      return () => {
        isFocused.current = false;
        pendingShow.current = false;
      };
    }, [])
  );

  return (
    <View style={{ alignItems: 'center' }}>
      <BannerAd
        ref={banner}
        unitId={BANNER_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={(error) => console.log('Banner error:', error)}
      />
    </View>
  );
};

export default MyAds;