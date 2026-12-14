import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppShellNav } from './components/AppShellNav';
import { CartDrawer } from './components/CartDrawer';
import { DishDetailModal } from './components/DishDetailModal';
import { Icon } from './components/Icon';
import {
  DISHES,
  formatVND,
  IMAGES,
  INITIAL_ACTIVE_ORDER,
  INITIAL_CART,
  INITIAL_CHAT_MESSAGES,
  INITIAL_USER_PROFILE,
  SAVED_ADDRESSES,
  STORES,
} from './data/bepNhaMocData';
import { AddressPickerScreen } from './pages/AddressPickerScreen';
import { HomeScreen } from './pages/HomeScreen';
import { LoginScreen } from './pages/LoginScreen';
import { OrderTrackingScreen } from './pages/OrderTrackingScreen';
import { StoreMapScreen } from './pages/StoreMapScreen';
import { SupportChatScreen } from './pages/SupportChatScreen';
import { UserProfileScreen } from './pages/UserProfileScreen';
import {
  ActiveOrder,
  CartItem,
  ChatMessage,
  DeliveryAddress,
  Dish,
  DishOption,
  OrderStage,
  PastOrder,
  ScreenId,
  StoreBranch,
  UserProfile,
  Voucher,
} from './types';

const STORAGE_KEY = 'bep_nha_moc_state_v2';

function buildInitialAddress(): DeliveryAddress {
  return {
    ...SAVED_ADDRESSES[0],
    label: '128 Nguyễn Đình Chiểu',
    fullAddress:
      'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m',
  };
}

function getAgentAutoReply(userText: string, order: ActiveOrder): string {
  const lower = userText.toLowerCase();
  if (lower.includes('đũa') || lower.includes('muỗng') || lower.includes('nước mắm')) {
    return `Dạ Thảo Vy đã nhắn ngay cho ${order.storeShortName} chuẩn bị thêm đũa muỗng và nước chấm cho đơn ${order.id} rồi ạ!`;
  }
  if (lower.includes('địa chỉ') || lower.includes('map')) {
    return `Dạ đơn ${order.id} hiện giao tới ${order.deliveryShortAddress}. Nếu bạn cần điều chỉnh điểm giao gần hơn, mình sẽ báo trực tiếp cho anh ${order.driver.name} hỗ trợ nhé.`;
  }
  if (lower.includes('hóa đơn') || lower.includes('tiền')) {
    return `Đơn ${order.id} gồm ${order.itemsSummary}, tổng thanh toán ${formatVND(order.total)} (${
      order.paymentMethod === 'COD' ? 'Tiền mặt khi nhận' : 'Đã thanh toán QR'
    }) ạ.`;
  }
  return `Dạ mình đã ghi nhận yêu cầu cho đơn ${order.id} và chuyển thông tin tới ${order.storeShortName} cùng tài xế ${order.driver.name}. Bạn yên tâm chờ món nha!`;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('login');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.cart)) return parsed.cart;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_CART;
  });

  const [selectedStore, setSelectedStore] = useState<StoreBranch>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const found = STORES.find((s) => s.id === parsed.storeId);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    return STORES[0];
  });

  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.deliveryAddress?.shortAddress) return parsed.deliveryAddress;
      }
    } catch {
      // ignore
    }
    return buildInitialAddress();
  });

  const [activeOrder, setActiveOrder] = useState<ActiveOrder>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.activeOrder?.id) return parsed.activeOrder;
      }
    } catch {
      // ignore
    }
    return INITIAL_ACTIVE_ORDER;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0) {
          return parsed.chatMessages;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_CHAT_MESSAGES;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.userProfile?.name) return parsed.userProfile;
      }
    } catch {
      // ignore
    }
    return INITIAL_USER_PROFILE;
  });

  const [deliveryNotifEnabled, setDeliveryNotifEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.deliveryNotifEnabled === 'boolean') {
          return parsed.deliveryNotifEnabled;
        }
      }
    } catch {
      // ignore
    }
    return true;
  });

  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [agentTyping, setAgentTyping] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [detailDish, setDetailDish] = useState<Dish | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart,
          storeId: selectedStore.id,
          deliveryAddress,
          activeOrder,
          chatMessages,
          userProfile,
          deliveryNotifEnabled,
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    cart,
    selectedStore.id,
    deliveryAddress,
    activeOrder,
    chatMessages,
    userProfile,
    deliveryNotifEnabled,
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => {
    const extrasPrice = item.extras.reduce((s, e) => s + e.price, 0);
    return sum + (item.basePrice + extrasPrice) * item.quantity;
  }, 0);

  const handleQuickAdd = (dish: Dish) => {
    const key = `${dish.id}::base`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          dishId: dish.id,
          name: dish.name,
          image: dish.image,
          basePrice: dish.price,
          extras: [],
          note: '',
          quantity: 1,
        },
      ];
    });
    showToast(`Đã thêm ${dish.name} vào giỏ`);
  };

  const handleAddConfigured = (
    dish: Dish,
    extras: DishOption[],
    note: string,
    quantity: number,
  ) => {
    const extraKey = extras
      .map((e) => e.id)
      .sort()
      .join(',');
    const key = `${dish.id}::${extraKey || 'base'}::${note}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          dishId: dish.id,
          name: dish.name,
          image: dish.image,
          basePrice: dish.price,
          extras,
          note,
          quantity,
        },
      ];
    });
    showToast(`Đã thêm ${quantity}x ${dish.name} vào giỏ`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handlePlaceOrder = (paymentMethod: 'COD' | 'BANK', note: string) => {
    if (cart.length === 0) return;
    const summary = cart.map((i) => `${i.quantity}x ${i.name}`).join(' • ');
    const discount =
      appliedVoucher && cartTotal >= appliedVoucher.minOrder
        ? appliedVoucher.discount
        : 0;
    const orderTotal = Math.max(0, cartTotal + 12000 - discount);
    const newCode = `#BNM-${Math.floor(4830 + Math.random() * 500)}`;
    const now = new Date();
    const eta = new Date(now.getTime() + 18 * 60000);
    const etaClock = `${String(eta.getHours()).padStart(2, '0')}:${String(
      eta.getMinutes(),
    ).padStart(2, '0')}`;

    const nextOrder: ActiveOrder = {
      id: newCode,
      stage: 1,
      etaMinutes: 15,
      distanceMeters: selectedStore.distanceMeters,
      etaClock,
      storeId: selectedStore.id,
      storeShortName: selectedStore.shortName,
      deliveryShortAddress: deliveryAddress.shortAddress,
      itemsSummary: summary,
      total: orderTotal,
      paymentMethod,
      driver: {
        name: 'Nguyễn Minh Tuấn',
        rating: 4.9,
        plate: '59X3-482.19',
        phone: '0908 482 190',
        avatar: IMAGES.driverAvatar,
      },
    };

    if (note.trim()) {
      setDeliveryAddress((prev) => ({ ...prev, driverNote: note.trim() }));
    }

    setActiveOrder(nextOrder);
    setUserProfile((prev) => ({ ...prev, points: prev.points + 25 }));
    setAppliedVoucher(null);
    setCart([]);
    setCartOpen(false);
    setActiveScreen('order-tracking');
    showToast(`Đặt đơn ${newCode} thành công! (+25 điểm)`);
  };

  const handleReorderPastOrder = (past: PastOrder) => {
    const matched = past.dishIds
      .map((id) => DISHES.find((d) => d.id === id))
      .filter((d): d is Dish => Boolean(d));
    matched.forEach((dish) => {
      const key = `${dish.id}::base`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + 1 } : i,
          );
        }
        return [
          ...prev,
          {
            key,
            dishId: dish.id,
            name: dish.name,
            image: dish.image,
            basePrice: dish.price,
            extras: [],
            note: '',
            quantity: 1,
          },
        ];
      });
    });
    setActiveScreen('home');
    setCartOpen(true);
    showToast(`Đã thêm lại món từ đơn ${past.id}`);
  };

  const handleSendChatMessage = (text: string, attachmentImage?: string) => {
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: timeLabel,
      attachmentImage,
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setAgentTyping(true);

    setTimeout(() => {
      const replyTime = new Date();
      const replyTimeLabel = `${String(replyTime.getHours()).padStart(2, '0')}:${String(
        replyTime.getMinutes(),
      ).padStart(2, '0')}`;
      const agentMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'agent',
        text: getAgentAutoReply(text, activeOrder),
        time: replyTimeLabel,
      };
      setAgentTyping(false);
      setChatMessages((prev) => [...prev, agentMsg]);
    }, 850);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#EFE7D2] sm:py-4 sm:px-4 flex items-center justify-center">
      {/* Native Mobile App Shell */}
      <div className="relative w-full h-[100dvh] sm:w-[412px] sm:h-[min(860px,calc(100dvh-32px))] bg-light-surface text-light-on-surface flex flex-col overflow-hidden sm:rounded-[32px] sm:shadow-2xl sm:border sm:border-light-outline-variant/70">
        {/* Screen Viewport with smooth mobile transitions */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
              className="h-full w-full"
            >
              {activeScreen === 'login' && (
                <LoginScreen
                  defaultPhone={userProfile.phone}
                  onLoginSuccess={({ name, phone, method }) => {
                    setUserProfile((prev) => ({
                      ...prev,
                      name: name || prev.name,
                      phone: phone || prev.phone,
                      signedIn: true,
                    }));
                    setActiveScreen('home');
                    showToast(`Đăng nhập thành công (${method})`);
                  }}
                  onGuestBrowse={() => {
                    setUserProfile((prev) => ({ ...prev, signedIn: false }));
                    setActiveScreen('home');
                    showToast('Đang xem thực đơn với chế độ khách');
                  }}
                />
              )}

              {activeScreen === 'home' && (
                <HomeScreen
                  deliveryAddress={deliveryAddress}
                  selectedStore={selectedStore}
                  cartCount={cartCount}
                  cartTotal={cartTotal}
                  onNavigate={setActiveScreen}
                  onQuickAdd={handleQuickAdd}
                  onSelectDish={setDetailDish}
                  onOpenCart={() => setCartOpen(true)}
                />
              )}

              {activeScreen === 'store-map' && (
                <StoreMapScreen
                  selectedStore={selectedStore}
                  onSelectStore={(store) => {
                    setSelectedStore(store);
                    showToast(`Đã chọn ${store.shortName}`);
                  }}
                  onNavigate={setActiveScreen}
                  onQuickAdd={handleQuickAdd}
                />
              )}

              {activeScreen === 'address-picker' && (
                <AddressPickerScreen
                  currentAddress={deliveryAddress}
                  onConfirmAddress={(addr) => {
                    setDeliveryAddress(addr);
                    showToast(`Giao đến ${addr.shortAddress}`);
                  }}
                  onNavigate={setActiveScreen}
                />
              )}

              {activeScreen === 'order-tracking' && (
                <OrderTrackingScreen
                  order={activeOrder}
                  onUpdateStage={(stage: OrderStage) =>
                    setActiveOrder((prev) => ({ ...prev, stage }))
                  }
                  onNavigate={setActiveScreen}
                />
              )}

              {activeScreen === 'support-chat' && (
                <SupportChatScreen
                  order={activeOrder}
                  messages={chatMessages}
                  agentTyping={agentTyping}
                  onSendMessage={handleSendChatMessage}
                  onNavigate={setActiveScreen}
                />
              )}

              {activeScreen === 'profile' && (
                <UserProfileScreen
                  profile={userProfile}
                  deliveryAddress={deliveryAddress}
                  activeOrder={activeOrder}
                  deliveryNotifEnabled={deliveryNotifEnabled}
                  appliedVoucher={appliedVoucher}
                  onUpdateProfile={(next) => {
                    setUserProfile((prev) => ({ ...prev, ...next }));
                    if (next.signedIn === false) {
                      showToast('Đã đăng xuất tài khoản');
                    } else if (next.signedIn === true) {
                      showToast('Chào mừng bạn quay lại!');
                    } else {
                      showToast('Đã cập nhật hồ sơ');
                    }
                  }}
                  onSelectSavedAddress={(addr) => setDeliveryAddress(addr)}
                  onToggleDeliveryNotif={() => {
                    setDeliveryNotifEnabled((prev) => {
                      const next = !prev;
                      showToast(
                        next
                          ? 'Đã bật thông báo giao hàng'
                          : 'Đã tắt thông báo giao hàng',
                      );
                      return next;
                    });
                  }}
                  onApplyVoucher={(voucher) => {
                    setAppliedVoucher(voucher);
                    if (voucher) {
                      showToast(`Đã áp dụng mã ${voucher.code}`);
                    } else {
                      showToast('Đã bỏ mã giảm giá');
                    }
                  }}
                  onReorderPastOrder={handleReorderPastOrder}
                  onNavigate={setActiveScreen}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Shared 5-Tab Mobile Bottom Navigation */}
        <AppShellNav activeScreen={activeScreen} onNavigate={setActiveScreen} />

        {/* In-Frame Mobile Bottom Sheets */}
        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          onUpdateQty={handleUpdateQty}
          onClearCart={() => setCart([])}
          selectedStore={selectedStore}
          deliveryAddress={deliveryAddress}
          appliedVoucher={appliedVoucher}
          onRemoveVoucher={() => setAppliedVoucher(null)}
          onChangeAddress={() => setActiveScreen('address-picker')}
          onChangeStore={() => setActiveScreen('store-map')}
          onPlaceOrder={handlePlaceOrder}
        />

        <DishDetailModal
          dish={detailDish}
          onClose={() => setDetailDish(null)}
          onAddConfigured={handleAddConfigured}
        />

        {/* In-Frame Non-blocking Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              role="status"
              aria-live="polite"
              className="absolute top-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-4 py-2 text-xs font-medium shadow-lg flex items-center gap-2 pointer-events-none whitespace-nowrap"
            >
              <Icon
                name="check_circle"
                filled
                className="text-base text-light-inverse-primary"
              />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
