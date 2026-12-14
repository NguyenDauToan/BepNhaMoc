import {
  ActiveOrder,
  CartItem,
  ChatMessage,
  DeliveryAddress,
  Dish,
  PastOrder,
  StoreBranch,
  UserProfile,
  Voucher,
} from '../types';

export const IMAGES = {
  comTamSuon: '/src/assets/images/com_tam_suon_1797094130491.jpg',
  bunThitNuong: '/src/assets/images/bun_thit_nuong_1797094130967.jpg',
  banhMiChao: '/src/assets/images/banh_mi_chao_1797094130897.jpg',
  traTacMatOng: '/src/assets/images/tra_tac_mat_ong_1797094131737.jpg',
  storeVoVanTan: '/src/assets/images/store_vo_van_tan_1797094132523.jpg',
  driverAvatar: '/src/assets/images/driver_avatar_1797094132660.jpg',
  cskhAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrCfGLeFRX9ZNEGrtxiDB_ONuzVYuWVx25k-JxSaPok4jg7a6Euv7lJMSgs3yDtDICKfMH8HOGAivgBelTv7NHc7YIHx0k-ZwSQISYDa231OqxnLhdwElQYo5w84zOGaJpsfRvOIKZ8lNtYTf4SUAUEB3Xk0rYwbWcPKUARPnnBC68_RQ3HmfB6fRDMdEshlmtAejQ0sIdtH0RtQa6nqjLC_ietSPf5aBsCh2PlC8q0n6JEMZSo',
  userAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrAVvyjg4QGx7NqRdKsekNuQiAgE2AqbNbna2kUyjeKrjm2MfuBRm5IqGnysQxWp2eeXlUkwIGy2alBWwiQ6IsT1vfqi9sZKjKT0c4UmybCKJQcf70uVAjyn5AX6qmVhemOqiku_Ui4K13UBHTALaZNahihFGywH1h1FWE1XHmFEs-5R01oQEdUPlFWeFUBelqct8SnVWqdrCSSOvSNUdHzEI9aAjuvkqvCPHrJQ3o2iJAMeKvuB',
  loginHero:
    'https://lh3.googleusercontent.com/aida/ALJJyrDMF62bwuBGwUoTBz6wq_TPQYJ5rDUMvUuBFSkk9IU1086Sz-ZWS__NwJsTRxn8NvYR-NkYukChrrLyCzyYPGZj9tsNE73yXptXI9x8FPaeeTBKqCHFa7xheWR2sXz6Xx5MI6Etqwg7MFJ2u-Y3xUne122bZqqjGLPCooRZe8Q3TMOxZ6sH2VkjKeun48bj9M27K1JEWdeAX1vPnfYNRhld8n-A4aTSn9HCKDj021kgdzKWQgRcKZ6AJUGn',
};

export function formatVND(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
}

export const DISHES: Dish[] = [
  {
    id: 'com-tam-suon-bi-cha',
    name: 'Cơm tấm sườn bì chả',
    shortDesc: 'Sườn cốt lết nướng mật ong, chả trứng hấp & mỡ hành',
    price: 55000,
    category: 'com',
    image: IMAGES.comTamSuon,
    rating: 4.9,
    prepMinutes: 8,
    featured: true,
    badge: 'Bán chạy #1',
    branchStatusNote: 'Còn nóng • Chuẩn bị 8 phút',
    availableAt: ['vvt', 'hbt', 'lvs'],
    extras: [
      { id: 'trung-op-la', label: 'Thêm trứng ốp la lòng đào', price: 8000 },
      { id: 'cha-hap', label: 'Thêm chả trứng hấp', price: 12000 },
      { id: 'canh-rong-bien', label: 'Kèm chén canh cải ngọt', price: 7000 },
    ],
  },
  {
    id: 'bun-thit-nuong-cha-gio',
    name: 'Bún thịt nướng chả giò',
    shortDesc: 'Thịt nạc vai nướng than, chả giò rế giòn rụm',
    price: 49000,
    category: 'bun',
    image: IMAGES.bunThitNuong,
    rating: 4.8,
    prepMinutes: 7,
    branchStatusNote: 'Sẵn sàng • Kèm nước mắm pha',
    availableAt: ['vvt', 'hbt', 'lvs'],
    extras: [
      { id: 'them-cha-gio', label: 'Thêm 2 cuốn chả giò rế', price: 14000 },
      { id: 'them-thit', label: 'Thêm thịt nạc vai nướng', price: 18000 },
    ],
  },
  {
    id: 'banh-mi-chao-dac-biet',
    name: 'Bánh mì chảo đặc biệt',
    shortDesc: 'Trứng ốp la, pa-tê gan nhà làm & xíu mại sốt cà',
    price: 45000,
    category: 'bun',
    image: IMAGES.banhMiChao,
    rating: 4.8,
    prepMinutes: 9,
    branchStatusNote: 'Nóng hổi • Kèm bánh mì giòn',
    availableAt: ['vvt', 'hbt'],
    extras: [
      { id: 'them-banh-mi', label: 'Thêm 1 ổ bánh mì giòn', price: 6000 },
      { id: 'them-pate', label: 'Thêm phần pa-tê nhà làm', price: 12000 },
    ],
  },
  {
    id: 'tra-tac-mat-ong',
    name: 'Trà tắc mật ong',
    shortDesc: 'Trà lài ủ lạnh pha mật ong rừng và tắc tươi',
    price: 22000,
    category: 'drink',
    image: IMAGES.traTacMatOng,
    rating: 4.9,
    prepMinutes: 3,
    branchStatusNote: 'Pha tươi • Đá riêng giữ vị',
    availableAt: ['vvt', 'hbt', 'lvs'],
    extras: [
      { id: 'thach-nha-dam', label: 'Thêm thạch nha đam giòn', price: 6000 },
      { id: 'it-da', label: 'Ít đá, thêm cốt tắc mật ong', price: 5000 },
    ],
  },
];

export const STORES: StoreBranch[] = [
  {
    id: 'vvt',
    shortName: 'Bếp Võ Văn Tần',
    name: 'Bếp Nhà Mộc — Võ Văn Tần',
    address: '214 Võ Văn Tần, P.5, Quận 3, TP.HCM',
    distanceLabel: '850 m',
    distanceMeters: 850,
    etaLabel: '15 phút',
    etaRangeLabel: '15–20 phút',
    isOpen: true,
    hasSeating: true,
    readyCount: 12,
    image: IMAGES.storeVoVanTan,
    pinCoords: { xPct: 45, yPct: 38 },
    mapSvgPos: { x: 185, y: 135 },
  },
  {
    id: 'hbt',
    shortName: 'Bếp Hai Bà Trưng',
    name: 'Bếp Nhà Mộc — Hai Bà Trưng',
    address: '162 Hai Bà Trưng, Đa Kao, Quận 1, TP.HCM',
    distanceLabel: '1,4 km',
    distanceMeters: 1400,
    etaLabel: '18 phút',
    etaRangeLabel: '18–22 phút',
    isOpen: true,
    hasSeating: true,
    readyCount: 10,
    image: IMAGES.storeVoVanTan,
    pinCoords: { xPct: 74, yPct: 33 },
    mapSvgPos: { x: 295, y: 112 },
  },
  {
    id: 'lvs',
    shortName: 'Bếp Lê Văn Sỹ',
    name: 'Bếp Nhà Mộc — Lê Văn Sỹ',
    address: '310 Lê Văn Sỹ, P.14, Quận 3, TP.HCM',
    distanceLabel: '2,1 km',
    distanceMeters: 2100,
    etaLabel: '22 phút',
    etaRangeLabel: '20–25 phút',
    isOpen: true,
    hasSeating: false,
    readyCount: 9,
    image: IMAGES.storeVoVanTan,
    pinCoords: { xPct: 16, yPct: 52 },
    mapSvgPos: { x: 64, y: 180 },
  },
];

export const SAVED_ADDRESSES: DeliveryAddress[] = [
  {
    id: 'office-ndc',
    label: 'Văn phòng công ty',
    shortAddress: '128 Nguyễn Đình Chiểu, Q.3',
    fullAddress: 'Tầng 6, 128 Nguyễn Đình Chiểu, P. Võ Thị Sáu, Q.3 • Cách Bếp Võ Văn Tần 850 m',
    coords: '10.7798° N, 106.6901° E',
    distanceNote: 'Cách Bếp Võ Văn Tần 850 m',
    driverNote: 'Giao tại sảnh A, gọi điện khi đến cổng',
    icon: 'work',
    mapPercent: { x: 50, y: 56 },
  },
  {
    id: 'home-lvs',
    label: 'Nhà riêng',
    shortAddress: '45/12 Lê Văn Sỹ, Phú Nhuận',
    fullAddress: '45/12 Lê Văn Sỹ, P.13, Phú Nhuận, TP.HCM • Cách Bếp Lê Văn Sỹ 620 m',
    coords: '10.7912° N, 106.6784° E',
    distanceNote: 'Cách Bếp Lê Văn Sỹ 620 m',
    driverNote: 'Gõ cửa cổng xanh đầu hẻm 45',
    icon: 'home',
    mapPercent: { x: 26, y: 40 },
  },
];

export const SUGGESTED_MAP_SPOTS: DeliveryAddress[] = [
  ...SAVED_ADDRESSES,
  {
    id: 'pasteur-72',
    label: '72 Pasteur, Quận 1',
    shortAddress: '72 Pasteur, Bến Nghé, Q.1',
    fullAddress: '72 Pasteur, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh • Cách Bếp Hai Bà Trưng 920 m',
    coords: '10.7765° N, 106.6994° E',
    distanceNote: 'Cách Bếp Hai Bà Trưng 920 m',
    driverNote: 'Nhận tại bàn lễ tân tầng trệt',
    icon: 'location_on',
    mapPercent: { x: 68, y: 52 },
  },
  {
    id: 'tao-dan-park',
    label: 'Cổng Công viên Tao Đàn',
    shortAddress: '55 Trương Định, P.6, Q.3',
    fullAddress: '55 Trương Định, P. Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 480 m',
    coords: '10.7753° N, 106.6915° E',
    distanceNote: 'Cách Bếp Võ Văn Tần 480 m',
    driverNote: 'Chờ tại cổng đường Trương Định',
    icon: 'location_on',
    mapPercent: { x: 34, y: 66 },
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    key: 'com-tam-suon-bi-cha::base',
    dishId: 'com-tam-suon-bi-cha',
    name: 'Cơm tấm sườn bì chả',
    image: IMAGES.comTamSuon,
    basePrice: 55000,
    extras: [],
    note: '',
    quantity: 1,
  },
  {
    key: 'bun-thit-nuong-cha-gio::base',
    dishId: 'bun-thit-nuong-cha-gio',
    name: 'Bún thịt nướng chả giò',
    image: IMAGES.bunThitNuong,
    basePrice: 49000,
    extras: [],
    note: '',
    quantity: 1,
  },
];

export const INITIAL_ACTIVE_ORDER: ActiveOrder = {
  id: '#BNM-4829',
  stage: 2,
  etaMinutes: 8,
  distanceMeters: 650,
  etaClock: '12:18',
  storeId: 'vvt',
  storeShortName: 'Bếp Võ Văn Tần',
  deliveryShortAddress: '128 Nguyễn Đình Chiểu',
  itemsSummary: '2x Cơm tấm sườn bì chả • 1x Trà tắc mật ong',
  total: 132000,
  paymentMethod: 'COD',
  driver: {
    name: 'Nguyễn Minh Tuấn',
    rating: 4.9,
    plate: '59X3-482.19',
    phone: '0908 482 190',
    avatar: IMAGES.driverAvatar,
  },
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'agent',
    text: 'Chào bạn! Thảo Vy từ Bếp Nhà Mộc rất vui được hỗ trợ riêng cho đơn hàng #BNM-4829 của bạn ạ.',
    time: '12:08',
  },
  {
    id: 'm2',
    sender: 'user',
    text: 'Nhờ bếp cho mình xin thêm 2 bịch nước mắm ớt với nhắn tài xế gọi trước khi tới sảnh A nha.',
    time: '12:09',
  },
  {
    id: 'm3',
    sender: 'agent',
    text: 'Dạ mình đã báo Bếp Võ Văn Tần thêm 2 phần nước mắm ớt và gửi ghi chú sảnh A cho anh Minh Tuấn rồi ạ. Bạn yên tâm nhé!',
    time: '12:10',
  },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Nguyễn Minh Anh',
  phone: '0908 412 889',
  tier: 'Thành viên Thân Thiết',
  points: 340,
  avatar: IMAGES.userAvatar,
  signedIn: true,
};

export const AVAILABLE_VOUCHERS: Voucher[] = [
  {
    id: 'v-nhamoc20',
    code: 'NHAMOC20',
    title: 'Giảm 20.000đ cho bữa trưa',
    desc: 'Áp dụng cho đơn từ 80.000đ tại mọi chi nhánh Bếp Nhà Mộc',
    discount: 20000,
    minOrder: 80000,
    expiry: 'HSD: 31/12/2026',
  },
  {
    id: 'v-thanthiet20',
    code: 'THANTHIET20',
    title: 'Ưu đãi Thành viên Thân Thiết 20.000đ',
    desc: 'Áp dụng cho đơn từ 60.000đ khi đặt giao tận nơi',
    discount: 20000,
    minOrder: 60000,
    expiry: 'HSD: 15/01/2027',
  },
];

export const PAST_ORDERS: PastOrder[] = [
  {
    id: '#BNM-4792',
    date: 'Hôm qua • 11:52',
    storeShortName: 'Bếp Võ Văn Tần',
    itemsSummary: '1x Cơm tấm sườn bì chả • 1x Trà tắc mật ong',
    total: 89000,
    dishIds: ['com-tam-suon-bi-cha', 'tra-tac-mat-ong'],
  },
  {
    id: '#BNM-4718',
    date: '09/12 • 12:15',
    storeShortName: 'Bếp Võ Văn Tần',
    itemsSummary: '1x Bún thịt nướng chả giò • 1x Bánh mì chảo đặc biệt',
    total: 106000,
    dishIds: ['bun-thit-nuong-cha-gio', 'banh-mi-chao-dac-biet'],
  },
  {
    id: '#BNM-4650',
    date: '05/12 • 18:20',
    storeShortName: 'Bếp Hai Bà Trưng',
    itemsSummary: '2x Bún thịt nướng chả giò • 2x Trà tắc mật ong',
    total: 154000,
    dishIds: ['bun-thit-nuong-cha-gio', 'tra-tac-mat-ong'],
  },
];
