import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from "react-native-google-mobile-ads";

const adUnitId = TestIds.ADAPTIVE_BANNER;

const Ads = () => {
  return (
    <BannerAd
      unitId={adUnitId}
      size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
      onPaid={(event) => {
        console.log("Banner revenue:", event.value, event.currency);
      }}
      onAdFailedToLoad={(error) => {
        console.log("BANNER AD ERROR:", error);
      }}
    />
  );
};

export default Ads;
