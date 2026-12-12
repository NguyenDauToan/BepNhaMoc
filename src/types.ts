export type ScreenId =
  | 'home'
  | 'store-map'
  | 'address-picker'
  | 'order-tracking'
  | 'support-chat';

export type DishCategory = 'all' | 'com' | 'bun' | 'drink';

export interface DishOption {
  id: string;
  label: string;
  price: number;
}

export interface Dish {
  id: string;
  name: string;
  shortDesc: string;
  price: number;
  category: Exclude<DishCategory, 'all'>;
  image: string;
  rating: number;
  prepMinutes: number;
  featured?: boolean;
  badge?: string;
  branchStatusNote: string;
  availableAt: string[];
  extras: DishOption[];
}

export interface CartItem {
  key: string;
  dishId: string;
  name: string;
  image: string;
  basePrice: number;
  extras: DishOption[];
  note: string;
  quantity: number;
}

export interface StoreBranch {
  id: 'vvt' | 'hbt' | 'lvs';
  shortName: string;
  name: string;
  address: string;
  distanceLabel: string;
  distanceMeters: number;
  etaLabel: string;
  etaRangeLabel: string;
  isOpen: boolean;
  hasSeating: boolean;
  readyCount: number;
  image: string;
  pinCoords: { xPct: number; yPct: number };
  mapSvgPos: { x: number; y: number };
}

export interface DeliveryAddress {
  id: string;
  label: string;
  shortAddress: string;
  fullAddress: string;
  coords: string;
  distanceNote: string;
  driverNote: string;
  icon: 'work' | 'home' | 'location_on';
  mapPercent: { x: number; y: number };
}

export type OrderStage = 0 | 1 | 2 | 3; // 0: Đã nhận, 1: Đang nấu, 2: Đang giao, 3: Hoàn tất

export interface ActiveOrder {
  id: string;
  stage: OrderStage;
  etaMinutes: number;
  distanceMeters: number;
  etaClock: string;
  storeId: StoreBranch['id'];
  storeShortName: string;
  deliveryShortAddress: string;
  itemsSummary: string;
  total: number;
  paymentMethod: 'COD' | 'BANK';
  driver: {
    name: string;
    rating: number;
    plate: string;
    phone: string;
    avatar: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  time: string;
  attachmentImage?: string;
}
