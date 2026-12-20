import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { ShopHeader } from '@/components/shop-header';
import { ShopPhotoCard } from '@/components/shop-photo/shop-photo-card';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Hero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { StatTile } from '@/components/ui/stat-tile';
import { appConfig } from '@/config/app-config';
import { palette, space } from '@/constants/tokens';
import { setShopOpen } from '@/data/merchant-api';
import { signOut, useSession } from '@/data/session';
import { confirmDeleteAccount } from '@/lib/delete-account';
import { sendTestAlert } from '@/lib/push';
import { useShop } from '@/hooks/use-shop';

export default function ShopScreen() {
  const { open, products } = useShop();
  const { email, name } = useSession();
  const listed = products.filter((p) => p.available).length;
  const low = products.filter((p) => p.stock <= appConfig.lowStockThreshold).length;
  const [testing, setTesting] = useState(false);

  async function testAlerts() {
    setTesting(true);
    try {
      Alert.alert('Test alert', await sendTestAlert());
    } catch (e) {
      Alert.alert('Test alert', errorMessage(e, 'Could not send a test alert. Try again.'));
    } finally {
      setTesting(false);
    }
  }

  return (
    <Screen
      top={
        <Hero>
          <ShopHeader />
        </Hero>
      }>
      <View style={styles.row}>
        <StatTile icon="package" value={String(listed)} label="Listed" />
        <StatTile icon="eye-off" value={String(products.length - listed)} label="Hidden" />
        <StatTile icon="warning" value={String(low)} label="Running low" />
      </View>

      <SectionHeader title="Shop photo and location" />
      <ShopPhotoCard />

      <Card style={styles.toggleRow}>
        <IconBadge name="power" tone={open ? 'success' : 'neutral'} size={44} />
        <View style={styles.fill}>
          <AppText variant="bodyBold">Accepting orders</AppText>
          <AppText variant="caption" color="textMuted">
            Turn off to pause new orders. Orders you already accepted stay on your list.
          </AppText>
        </View>
        <Switch
          accessibilityLabel="Accepting orders"
          value={open}
          onValueChange={setShopOpen}
          trackColor={{ true: palette.brand, false: palette.border }}
        />
      </Card>

      <Link href="/wallet" asChild>
        <Pressable accessibilityRole="link" className="active:opacity-70">
          <Card style={styles.toggleRow}>
            <IconBadge name="wallet" tone="brand" size={44} />
            <View style={styles.fill}>
              <AppText variant="bodyBold">Wallet</AppText>
              <AppText variant="caption" color="textMuted">
                Earnings are held 48 hours after delivery, then paid to your bank.
              </AppText>
            </View>
            <Icon name="chevron-right" size={20} color="textMuted" />
          </Card>
        </Pressable>
      </Link>

      <Card style={styles.toggleRow}>
        <IconBadge name="bell" tone="brand" size={44} />
        <View style={styles.fill}>
          <AppText variant="bodyBold">Test alerts</AppText>
          <AppText variant="caption" color="textMuted">
            Check that new orders will ring this phone.
          </AppText>
        </View>
        <Button label="Send" variant="secondary" loading={testing} onPress={() => void testAlerts()} />
      </Card>

      <SectionHeader title="Account" />
      <Card>
        <View style={styles.toggleRow}>
          <IconBadge name="user" tone="brand" size={44} round />
          <View style={styles.fill}>
            <AppText variant="bodyBold" numberOfLines={1}>
              {name || 'Shop owner'}
            </AppText>
            {email ? (
              <AppText variant="caption" color="textMuted" numberOfLines={1}>
                {email}
              </AppText>
            ) : null}
          </View>
        </View>
        <Button label="Sign out" variant="danger" icon="logout" onPress={() => void signOut()} />
        <Button label="Delete account" variant="ghost" onPress={confirmDeleteAccount} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', gap: space.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
