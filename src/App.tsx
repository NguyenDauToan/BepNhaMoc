import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import { COLORS, FONTS, RADII, SHADOWS } from './theme';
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

const STORAGE_KEY = 'bep_nha_moc_rn_state_v1';

function readStoredState(): Record<string, unknown> | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredState(payload: Record<string, unknown>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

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
  if (
    lower.includes('đũa') ||
    lower.includes('muỗng') ||
    lower.includes('nước mắm')
  ) {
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
  const [windowDims, setWindowDims] = useState(() => {
    const win = Dimensions.get('window');
    return { width: win.width, height: win.height };
  });

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setWindowDims({ width: window.width, height: window.height });
    });
    return () => sub.remove();
  }, []);

  const [activeScreen, setActiveScreen] = useState<ScreenId>('login');

  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = readStoredState();
    if (stored && Array.isArray(stored.cart)) {
      return stored.cart as CartItem[];
    }
    return INITIAL_CART;
  });

  const [selectedStore, setSelectedStore] = useState<StoreBranch>(() => {
    const stored = readStoredState();
    if (stored && typeof stored.storeId === 'string') {
      const found = STORES.find((s) => s.id === stored.storeId);
      if (found) return found;
    }
    return STORES[0];
  });

  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(
    () => {
      const stored = readStoredState();
      const addr = stored?.deliveryAddress as DeliveryAddress | undefined;
      if (addr?.shortAddress) return addr;
      return buildInitialAddress();
    },
  );

  const [activeOrder, setActiveOrder] = useState<ActiveOrder>(() => {
    const stored = readStoredState();
    const order = stored?.activeOrder as ActiveOrder | undefined;
    if (order?.id) return order;
    return INITIAL_ACTIVE_ORDER;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const stored = readStoredState();
    if (
      stored &&
      Array.isArray(stored.chatMessages) &&
      stored.chatMessages.length > 0
    ) {
      return stored.chatMessages as ChatMessage[];
    }
    return INITIAL_CHAT_MESSAGES;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const stored = readStoredState();
    const prof = stored?.userProfile as UserProfile | undefined;
    if (prof?.name) return prof;
    return INITIAL_USER_PROFILE;
  });

  const [deliveryNotifEnabled, setDeliveryNotifEnabled] = useState<boolean>(
    () => {
      const stored = readStoredState();
      if (stored && typeof stored.deliveryNotifEnabled === 'boolean') {
        return stored.deliveryNotifEnabled;
      }
      return true;
    },
  );

  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [agentTyping, setAgentTyping] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [detailDish, setDetailDish] = useState<Dish | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    writeStoredState({
      cart,
      storeId: selectedStore.id,
      deliveryAddress,
      activeOrder,
      chatMessages,
      userProfile,
      deliveryNotifEnabled,
    });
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
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item,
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

  const isDesktopPreview = windowDims.width >= 500;
  const frameHeight = isDesktopPreview
    ? Math.min(860, Math.max(580, windowDims.height - 32))
    : windowDims.height;

  return (
    <View
      style={[
        styles.viewport,
        isDesktopPreview && styles.viewportDesktop,
      ]}
    >
      <SafeAreaView
        style={[
          styles.phoneFrame,
          isDesktopPreview
            ? {
                width: 412,
                height: frameHeight,
                borderRadius: 32,
                borderWidth: 1,
                borderColor: COLORS.outlineVariant,
                ...SHADOWS.lg,
              }
            : styles.phoneFrameFull,
        ]}
      >
        {/* Active Screen Viewport */}
        <View style={styles.screenViewport}>
          {activeScreen === 'login' ? (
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
          ) : null}

          {activeScreen === 'home' ? (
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
          ) : null}

          {activeScreen === 'store-map' ? (
            <StoreMapScreen
              selectedStore={selectedStore}
              onSelectStore={(store) => {
                setSelectedStore(store);
                showToast(`Đã chọn ${store.shortName}`);
              }}
              onNavigate={setActiveScreen}
              onQuickAdd={handleQuickAdd}
            />
          ) : null}

          {activeScreen === 'address-picker' ? (
            <AddressPickerScreen
              currentAddress={deliveryAddress}
              onConfirmAddress={(addr) => {
                setDeliveryAddress(addr);
                showToast(`Giao đến ${addr.shortAddress}`);
              }}
              onNavigate={setActiveScreen}
            />
          ) : null}

          {activeScreen === 'order-tracking' ? (
            <OrderTrackingScreen
              order={activeOrder}
              onUpdateStage={(stage: OrderStage) =>
                setActiveOrder((prev) => ({ ...prev, stage }))
              }
              onNavigate={setActiveScreen}
            />
          ) : null}

          {activeScreen === 'support-chat' ? (
            <SupportChatScreen
              order={activeOrder}
              messages={chatMessages}
              agentTyping={agentTyping}
              onSendMessage={handleSendChatMessage}
              onNavigate={setActiveScreen}
            />
          ) : null}

          {activeScreen === 'profile' ? (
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
          ) : null}
        </View>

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
        {toastMsg ? (
          <View pointerEvents="none" style={styles.toastWrapper}>
            <View style={styles.toastPill}>
              <Icon
                name="check_circle"
                size={16}
                color={COLORS.inversePrimary}
                filled
              />
              <Text numberOfLines={1} style={styles.toastText}>
                {toastMsg}
              </Text>
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.studioBackdrop,
  },
  viewportDesktop: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  phoneFrame: {
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    position: 'relative',
    flexDirection: 'column',
  },
  phoneFrameFull: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  screenViewport: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  toastWrapper: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 60,
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.inverseSurface,
    borderRadius: RADII.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
    maxWidth: '94%',
    ...SHADOWS.lg,
  },
  toastText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.inverseOnSurface,
  },
});
