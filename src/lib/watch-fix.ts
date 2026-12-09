import * as Location from 'expo-location';

import type { ShutterFix } from '@/data/shop-photo';

/** Follows the phone's GPS at its best accuracy until the returned function is called. */
export async function watchFix(onFix: (fix: ShutterFix) => void, onError: () => void): Promise<() => void> {
  const subscription = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Highest, timeInterval: 1000, distanceInterval: 0 },
    (p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyM: p.coords.accuracy ?? null, mocked: p.mocked === true }),
    onError,
  );
  return () => subscription.remove();
}
