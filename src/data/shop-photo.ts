/**
 * The shop photo's rules, the same ones localMart-BE enforces (`shop.service.ts`): taken in the app's
 * camera from 10:00 up to 17:00 India time, with a GPS fix precise to 50 m. The server checks again with
 * its own clock; these only keep the camera from offering a photo it would refuse.
 */

export const SHOP_PHOTO_HOURS = { from: 10, to: 17 } as const;
export const SHOP_PHOTO_HOURS_LABEL = '10 am to 5 pm';

/** A fix less precise than this could put the shop on the wrong street. */
export const SHOP_FIX_MAX_ACCURACY_M = 50;

/** India Standard Time is UTC+05:30 all year, so the phone's own time zone doesn't matter. */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function isShopPhotoTime(now: number) {
  const ist = new Date(now + IST_OFFSET_MS);
  const minute = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return minute >= SHOP_PHOTO_HOURS.from * 60 && minute < SHOP_PHOTO_HOURS.to * 60;
}

/** The phone's position at the shutter, as sent with the photo. */
export type ShutterFix = {
  lat: number;
  lng: number;
  /** Metres; null when the phone didn't say (some browsers). */
  accuracyM: number | null;
  /** True when Android or iOS reports a mock-location app. */
  mocked: boolean;
};

/**
 * Why the camera can't take the shop photo with this fix yet, or null when it can. The fix is the latest
 * the GPS watch reported; a phone standing still gets no new ones, and needs none.
 */
export function fixProblem(fix: ShutterFix | null): string | null {
  if (!fix) return 'Finding your location…';
  if (fix.mocked) return 'A mock-location app is on. Turn it off to continue.';
  if (fix.accuracyM == null) return 'Waiting for an accurate location…';
  if (fix.accuracyM > SHOP_FIX_MAX_ACCURACY_M) {
    return `Location is ±${Math.round(fix.accuracyM)} m. Step outside for a better signal.`;
  }
  return null;
}
