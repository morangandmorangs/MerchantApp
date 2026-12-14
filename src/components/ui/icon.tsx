import {
  ArrowRight,
  Banknote,
  Bell,
  Camera,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  Hourglass,
  House,
  Info,
  LayoutDashboard,
  Leaf,
  LocateFixed,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Minus,
  Package,
  Phone,
  PackageOpen,
  Plus,
  Power,
  Receipt,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  Star,
  Store,
  TriangleAlert,
  Truck,
  User,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react-native';

import { palette, sizes, type PaletteColor } from '@/constants/tokens';

/** Add new icons here; screens refer to them by name. */
const icons = {
  'arrow-right': ArrowRight,
  banknote: Banknote,
  bell: Bell,
  camera: Camera,
  cart: ShoppingCart,
  chart: ChartNoAxesColumnIncreasing,
  check: Check,
  'check-circle': CircleCheck,
  'chevron-right': ChevronRight,
  clock: Clock,
  close: X,
  dashboard: LayoutDashboard,
  eye: Eye,
  'eye-off': EyeOff,
  home: House,
  hourglass: Hourglass,
  info: Info,
  leaf: Leaf,
  locate: LocateFixed,
  lock: Lock,
  logout: LogOut,
  mail: Mail,
  minus: Minus,
  note: MessageSquareText,
  orders: ClipboardList,
  package: Package,
  'package-open': PackageOpen,
  pin: MapPin,
  phone: Phone,
  plus: Plus,
  power: Power,
  receipt: Receipt,
  retake: RotateCcw,
  shield: ShieldCheck,
  sprout: Sprout,
  star: Star,
  store: Store,
  truck: Truck,
  user: User,
  wallet: Wallet,
  warning: TriangleAlert,
  'x-circle': CircleX,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  size = sizes.tabIcon,
  color = 'text',
  strokeWidth = sizes.iconStroke,
}: {
  name: IconName;
  size?: number;
  color?: PaletteColor | (string & {});
  strokeWidth?: number;
}) {
  const LucideComponent = icons[name];
  const resolved = color in palette ? palette[color as PaletteColor] : color;
  return <LucideComponent size={size} color={resolved} strokeWidth={strokeWidth} />;
}
