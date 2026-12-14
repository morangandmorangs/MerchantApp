import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/icon';
import { palette, radii, space, typography } from '@/constants/tokens';
import { useDashboard, useShopSync } from '@/hooks/use-shop';
import { usePushRegistration } from '@/lib/push';

/** Height of the tab bar above the home indicator. */
const BAR_HEIGHT = 64;

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  return <Icon name={name} size={22} color={focused ? 'brand' : 'textMuted'} strokeWidth={focused ? 2.2 : 1.8} />;
}

/** Every tab draws its own green band (`Hero` / `PageHero`), so none shows a navigation header. */
export default function TabsLayout() {
  useShopSync();
  usePushRegistration();
  const { newOrders } = useDashboard();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.brand,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: typography.label,
        // The chosen tab sits on a tinted pill. The item clips the button's background to its rounded corners.
        tabBarActiveBackgroundColor: palette.brandTint,
        tabBarItemStyle: { borderRadius: radii.card, overflow: 'hidden', marginVertical: space.xs, marginHorizontal: space.xxs },
        tabBarStyle: {
          height: BAR_HEIGHT + insets.bottom,
          paddingHorizontal: space.sm,
          backgroundColor: palette.surface,
          borderTopColor: palette.hairline,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} /> }} />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ focused }) => <TabIcon name="cart" focused={focused} />,
          tabBarBadge: newOrders.length > 0 ? newOrders.length : undefined,
          tabBarBadgeStyle: { backgroundColor: palette.danger, ...typography.pill },
        }}
      />
      <Tabs.Screen name="products" options={{ title: 'Products', tabBarIcon: ({ focused }) => <TabIcon name="package" focused={focused} /> }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics', tabBarIcon: ({ focused }) => <TabIcon name="chart" focused={focused} /> }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: ({ focused }) => <TabIcon name="store" focused={focused} /> }} />
    </Tabs>
  );
}
