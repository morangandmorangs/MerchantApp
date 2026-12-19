import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { palette, radii, sizes, space } from '@/constants/tokens';
import { saveShopPhoto } from '@/data/merchant-api';
import { fixProblem, isShopPhotoTime, SHOP_PHOTO_HOURS_LABEL, type ShutterFix } from '@/data/shop-photo';
import { useNow } from '@/hooks/use-now';
import { watchFix } from '@/lib/watch-fix';

/**
 * The shop photo camera, full screen. There is no gallery: the photo can only be taken here, and the
 * phone's GPS fix at the shutter goes with it as the shop's location.
 */
export function ShopCamera({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={onClose}>
      {visible ? <CameraFlow onClose={onClose} /> : null}
    </Modal>
  );
}

function CameraFlow({ onClose }: { onClose: () => void }) {
  const [camera, requestCamera] = useCameraPermissions();
  const [location, requestLocation] = Location.useForegroundPermissions();

  if (!camera || !location) {
    return (
      <View style={[styles.fill, styles.center]}>
        <ActivityIndicator color={palette.onBrand} />
      </View>
    );
  }
  if (camera.granted && location.granted) return <Capture onClose={onClose} />;

  // Once a permission is refused for good, only the phone's settings can turn it back on.
  const stuck = (!camera.granted && !camera.canAskAgain) || (!location.granted && !location.canAskAgain);
  async function ask() {
    if (!camera?.granted) await requestCamera();
    if (!location?.granted) await requestLocation();
  }

  return (
    <View style={[styles.fill, styles.center, styles.ask]}>
      <Icon name="camera" size={40} color="onBrand" />
      <AppText variant="h2" color="onBrand" style={styles.centerText}>
        Allow the camera and your location
      </AppText>
      <AppText variant="body" color="onBrandMuted" style={styles.centerText}>
        The shop photo is taken in this camera, and your location at that moment becomes the shop&apos;s location, so
        drivers can find you.
      </AppText>
      <Button label={stuck ? 'Open settings' : 'Allow'} size="lg" variant="accent" onPress={() => void (stuck ? Linking.openSettings() : ask())} />
      <Button label="Not now" variant="ghost" onPress={onClose} />
    </View>
  );
}

function Capture({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [fix, setFix] = useState<ShutterFix | null>(null);
  const [shot, setShot] = useState<{ uri: string; fix: ShutterFix } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const now = useNow(1000);

  // Follow the GPS while the camera is open, so the fix at the shutter is where the phone is.
  useEffect(() => {
    let stop: (() => void) | undefined;
    let closed = false;
    const lost = () => setError('Could not read your location. Turn on location and try again.');
    watchFix(setFix, lost)
      .then((s) => (closed ? s() : (stop = s)))
      .catch(lost);
    return () => {
      closed = true;
      stop?.();
    };
  }, []);

  const problem = isShopPhotoTime(now) ? fixProblem(fix) : `Shop photos can be taken from ${SHOP_PHOTO_HOURS_LABEL}.`;

  async function capture() {
    // Re-checked at the press itself: the fix the photo gets is the one in hand right now.
    if (!cameraRef.current || !fix || !isShopPhotoTime(Date.now()) || fixProblem(fix)) return;
    const atShutter = fix;
    setBusy(true);
    setError(null);
    try {
      const picture = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        exif: true,
        // Written into the photo's own EXIF, so the file says where it was taken.
        additionalExif: {
          GPSLatitude: atShutter.lat,
          GPSLongitude: atShutter.lng,
          ...(atShutter.accuracyM != null ? { GPSHPositioningError: atShutter.accuracyM } : {}),
        },
      });
      setShot({ uri: picture.uri, fix: atShutter });
    } catch {
      setError('The camera could not take the photo. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!shot) return;
    setBusy(true);
    setError(null);
    try {
      await saveShopPhoto(shot.uri, shot.fix);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the photo. Try again.');
      setBusy(false);
    }
  }

  const errorBox = error ? (
    <View style={styles.error} accessibilityRole="alert">
      <Icon name="warning" size={18} color="danger" />
      <AppText variant="caption" color="danger" style={styles.fillText}>
        {error}
      </AppText>
    </View>
  ) : null;

  if (shot) {
    return (
      <View style={styles.fill}>
        <Image source={{ uri: shot.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="The shop photo you took" />
        <View style={[styles.panel, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.chip}>
            <Icon name="locate" size={16} color="live" />
            <AppText variant="captionBold" color="onBrand">
              {shot.fix.lat.toFixed(5)}, {shot.fix.lng.toFixed(5)}
              {shot.fix.accuracyM != null ? ` · ±${Math.round(shot.fix.accuracyM)} m` : ''}
            </AppText>
          </View>
          {errorBox}
          <View style={styles.actions}>
            <Button label="Retake" variant="secondary" leadingIcon="retake" disabled={busy} onPress={() => setShot(null)} flex />
            <Button label="Use photo" variant="accent" icon="check" loading={busy} onPress={() => void save()} flex />
          </View>
        </View>
      </View>
    );
  }

  const canShoot = ready && !busy && problem === null;
  return (
    <View style={styles.fill}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setReady(true)} />
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close the camera" onPress={onClose} className="active:opacity-70" style={styles.round}>
          <Icon name="close" size={22} color="onBrand" />
        </Pressable>
        <View style={styles.topText}>
          <AppText variant="bodyBold" color="onBrand">
            Photograph your shop front
          </AppText>
          <AppText variant="caption" color="onBrandMuted">
            Stand outside, facing the shop, with its name board in the frame.
          </AppText>
        </View>
      </View>
      <View style={[styles.panel, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.chip} accessibilityLiveRegion="polite">
          <View style={[styles.dot, { backgroundColor: problem ? palette.caution : palette.live }]} />
          <AppText variant="captionBold" color="onBrand" style={styles.fillText}>
            {problem ?? `Location ready · ±${Math.round(fix?.accuracyM ?? 0)} m`}
          </AppText>
        </View>
        {errorBox}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take the shop photo"
          accessibilityState={{ disabled: !canShoot, busy }}
          disabled={!canShoot}
          onPress={() => void capture()}
          className="active:opacity-70"
          style={[styles.shutter, !canShoot && styles.shutterOff]}>
          {busy ? <ActivityIndicator color={palette.brandDeep} /> : <View style={styles.shutterInner} />}
        </Pressable>
      </View>
    </View>
  );
}

const SHUTTER = 76;

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: palette.camera },
  fillText: { flex: 1, minWidth: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
  ask: { gap: space.lg, padding: space.xl, backgroundColor: palette.brandDeep },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.gutter,
    paddingBottom: space.md,
    backgroundColor: palette.scrim,
  },
  topText: { flex: 1, minWidth: 0 },
  round: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radii.full,
    backgroundColor: palette.onBrandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.lg,
    paddingHorizontal: space.gutter,
    backgroundColor: palette.scrim,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    maxWidth: '100%',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.full,
    backgroundColor: palette.onBrandSubtle,
  },
  dot: { width: 8, height: 8, borderRadius: radii.full },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    alignSelf: 'stretch',
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.dangerTint,
  },
  actions: { flexDirection: 'row', gap: space.sm, alignSelf: 'stretch' },
  shutter: {
    width: SHUTTER,
    height: SHUTTER,
    borderRadius: radii.full,
    borderWidth: 4,
    borderColor: palette.onBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterOff: { opacity: 0.4 },
  shutterInner: { width: SHUTTER - 16, height: SHUTTER - 16, borderRadius: radii.full, backgroundColor: palette.onBrand },
});
