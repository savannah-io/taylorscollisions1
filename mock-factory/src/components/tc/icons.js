import {
  WrenchScrewdriverIcon, WrenchIcon, PaintBrushIcon, ScaleIcon, ClipboardDocumentCheckIcon, SparklesIcon, TruckIcon,
  BoltIcon, Cog6ToothIcon, CurrencyDollarIcon, CheckBadgeIcon, SwatchIcon, HeartIcon, StarIcon, ScissorsIcon,
  FaceSmileIcon, FireIcon, CakeIcon, ShoppingBagIcon, UserGroupIcon, HomeModernIcon, ShieldCheckIcon,
  BuildingStorefrontIcon, CalendarDaysIcon, TrophyIcon, GiftIcon, TagIcon, MapPinIcon, PhoneArrowUpRightIcon,
  KeyIcon, ClockIcon, CameraIcon, ChatBubbleLeftRightIcon, SunIcon, BeakerIcon, MusicalNoteIcon, GlobeAmericasIcon,
  RocketLaunchIcon, HandThumbUpIcon,
} from '@heroicons/react/24/outline'

/** Icon names a mock JSON may use (services[].icon, process.steps[].icon). */
export const ICONS = {
  'wrench-screwdriver': WrenchScrewdriverIcon, wrench: WrenchIcon, 'paint-brush': PaintBrushIcon, scale: ScaleIcon,
  'clipboard-check': ClipboardDocumentCheckIcon, sparkles: SparklesIcon, truck: TruckIcon, bolt: BoltIcon,
  cog: Cog6ToothIcon, currency: CurrencyDollarIcon, 'check-badge': CheckBadgeIcon, swatch: SwatchIcon, heart: HeartIcon,
  star: StarIcon, scissors: ScissorsIcon, 'face-smile': FaceSmileIcon, fire: FireIcon, cake: CakeIcon,
  'shopping-bag': ShoppingBagIcon, 'user-group': UserGroupIcon, home: HomeModernIcon, 'shield-check': ShieldCheckIcon,
  building: BuildingStorefrontIcon, calendar: CalendarDaysIcon, trophy: TrophyIcon, gift: GiftIcon, tag: TagIcon,
  'map-pin': MapPinIcon, phone: PhoneArrowUpRightIcon, key: KeyIcon, clock: ClockIcon, camera: CameraIcon,
  chat: ChatBubbleLeftRightIcon, sun: SunIcon, beaker: BeakerIcon, 'musical-note': MusicalNoteIcon,
  globe: GlobeAmericasIcon, rocket: RocketLaunchIcon, 'hand-thumb-up': HandThumbUpIcon,
}
export const Icon = ({ name, ...p }) => { const C = ICONS[name] || CheckBadgeIcon; return <C {...p} /> }
