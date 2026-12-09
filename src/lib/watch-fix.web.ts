import type { ShutterFix } from '@/data/shop-photo';

/**
 * The browser's own watch. expo-location's web `watchPositionAsync` (SDK 58) emits each update under the
 * browser's watch id instead of its own, so its callback never runs on web.
 */
export async function watchFix(onFix: (fix: ShutterFix) => void, onError: () => void): Promise<() => void> {
  const id = navigator.geolocation.watchPosition(
    (p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyM: p.coords.accuracy ?? null, mocked: false }),
    onError,
    { enableHighAccuracy: true, maximumAge: 0 },
  );
  return () => navigator.geolocation.clearWatch(id);
}
