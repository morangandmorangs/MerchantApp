import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { appConfig } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { isShopPhotoTime, SHOP_PHOTO_HOURS_LABEL } from '@/data/shop-photo';
import { useNow } from '@/hooks/use-now';
import { useShop } from '@/hooks/use-shop';

import { ShopCamera } from './shop-camera';

const takenAt = (iso: string) =>
  new Date(iso).toLocaleString(appConfig.locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** The shop front and where it is, on the Shop tab, with the button that opens the camera. */
export function ShopPhotoCard() {
  const { shop } = useShop();
  const [cameraOpen, setCameraOpen] = useState(false);
  const open = isShopPhotoTime(useNow(60_000));
  const location = shop.location;

  return (
    <Card>
      {shop.photoUrl ? (
        <Image source={{ uri: shop.photoUrl }} style={styles.photo} resizeMode="cover" accessibilityLabel="Your shop front" />
      ) : (
        <View style={[styles.photo, styles.empty]}>
          <Icon name="camera" size={32} color="textMuted" />
          <AppText variant="caption" color="textMuted">
            No shop photo yet
          </AppText>
        </View>
      )}

      <View style={styles.row}>
        <IconBadge name="locate" tone={location ? 'success' : 'neutral'} size={40} round />
        <View style={styles.fill}>
          <AppText variant="bodyBold">{location ? 'Location saved' : 'Location not set'}</AppText>
          <AppText variant="caption" color="textMuted">
            {location
              ? [shop.photoTakenAt ? `Taken ${takenAt(shop.photoTakenAt)}` : null, location.accuracyM != null ? `±${location.accuracyM} m` : null]
                  .filter(Boolean)
                  .join(' · ')
              : 'Drivers use it to find your shop and to work out delivery times.'}
          </AppText>
        </View>
      </View>

      <Button
        label={shop.photoUrl ? 'Retake shop photo' : 'Take shop photo'}
        leadingIcon="camera"
        variant={shop.photoUrl ? 'secondary' : 'primary'}
        size="lg"
        disabled={!open}
        onPress={() => setCameraOpen(true)}
      />
      <AppText variant="caption" color="textMuted" style={styles.center}>
        {open
          ? 'Stand outside your shop. The camera saves where you are as the shop’s location.'
          : `Shop photos can be taken from ${SHOP_PHOTO_HOURS_LABEL}, India time.`}
      </AppText>

      <ShopCamera visible={cameraOpen} onClose={() => setCameraOpen(false)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.control, backgroundColor: palette.neutralTint },
  empty: { alignItems: 'center', justifyContent: 'center', gap: space.sm },
});
