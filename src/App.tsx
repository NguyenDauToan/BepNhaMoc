import React, { useEffect, useState, useRef } from 'react';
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

import { api, setToken, toOrder, toPast, toChat } from './services/api';
import { AuthForm } from './components/AuthForm';
const STORAGE_KEY = 'bep_nha_moc_cart_v3';

function buildInitialAddress(): DeliveryAddress {
  return {
    ...SAVED_ADDRESSES[0],
    label: '128 Nguyễn Đình Chiểu',
    fullAddress:
      'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m',
  };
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
    return [];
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

  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({...INITIAL_USER_PROFILE,name:'Khách',phone:'',points:0,tier:'',signedIn:false});
  const [dishes,setDishes]=useState<Dish[]>([]);
  const [stores,setStores]=useState<StoreBranch[]>([]);
  const [pastOrders,setPastOrders]=useState<PastOrder[]>([]);
  const [authOpen,setAuthOpen]=useState(false);
  const [catalogError,setCatalogError]=useState('');
  const [catalogLoading,setCatalogLoading]=useState(true);
  const [checkoutBusy,setCheckoutBusy]=useState(false);
  const pending=useRef<{body:string;key:string}|null>(null);
  const busy=useRef(false);
  const loadCatalog=async()=>{setCatalogLoading(true);setCatalogError('');try{const [d,s]=await Promise.all([api.products(),api.stores()]);setDishes(d);setStores(s);if(s.length)setSelectedStore(old=>s.find(x=>x.id===old.id)??s[0]);}catch(e){setCatalogError(String(e));}finally{setCatalogLoading(false);}};
  useEffect(()=>{void loadCatalog();},[]);
  useEffect(()=>{if(!userProfile.signedIn)return;let alive=true;let running=false;const refresh=async()=>{if(running||document.hidden)return;running=true;try{const [orders,messages]=await Promise.all([api.orders(),api.messages()]);if(!alive)return;setPastOrders(orders.map(toPast));setActiveOrder(orders.length?toOrder(orders[0]):null);setChatMessages(messages.map(toChat).reverse());}catch(e){if(alive)showToast(String(e));}finally{running=false;}};void refresh();const timer=setInterval(refresh,10000);return()=>{alive=false;clearInterval(timer);};},[userProfile.signedIn]);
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

  const handlePlaceOrder = async (paymentMethod: 'COD' | 'BANK', note: string) => {
    if(busy.current || !cart.length)return;
    if(!userProfile.signedIn){setAuthOpen(true);return;}
    if(paymentMethod==='BANK'){showToast('Thanh toán online chưa tích hợp. Vui lòng chọn COD.');return;}
    if(!stores.some(s=>s.id===selectedStore.id)){showToast('Vui lòng chọn cửa hàng hợp lệ');return;}
    const payload={storeId:selectedStore.id,items:cart.map(c=>({dishId:c.dishId,quantity:c.quantity,extraIds:c.extras.map(e=>e.id),note:c.note})),address:{fullAddress:deliveryAddress.fullAddress,note:deliveryAddress.driverNote},note,paymentMethod};
    const body=JSON.stringify(payload);if(pending.current?.body!==body)pending.current={body,key:crypto.randomUUID()};
    busy.current=true;setCheckoutBusy(true);
    try{const result=await api.checkout({...payload,idempotencyKey:pending.current.key});setActiveOrder(toOrder(result.order));setCart([]);pending.current=null;setCartOpen(false);setActiveScreen('order-tracking');showToast('Đặt hàng thành công');}catch(e){showToast(String(e));}finally{busy.current=false;setCheckoutBusy(false);}
  };
  const handleReorderPastOrder = (past: PastOrder) => {
    const matched = past.dishIds
      .map((id) => dishes.find((d) => d.id === id))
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

  const handleSendChatMessage = async (text:string, attachmentImage?:string)=>{if(!userProfile.signedIn){setAuthOpen(true);return;}if(attachmentImage){showToast('API chưa hỗ trợ gửi ảnh');return;}try{const msg=await api.send(text);setChatMessages(old=>old.some(m=>m.id===msg._id)?old:[...old,toChat(msg)]);}catch(e){showToast(String(e));}};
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
                  dishes={dishes} stores={stores}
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
                  dishes={dishes} stores={stores}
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

              {activeScreen === 'order-tracking' && !activeOrder && <p className="p-6">Chưa có đơn hàng. Vui lòng đăng nhập và đặt hàng.</p>}
              {activeScreen === 'order-tracking' && activeOrder && (
                <OrderTrackingScreen
                  order={activeOrder}
                  onUpdateStage={() => {}}
                  onNavigate={setActiveScreen}
                />
              )}

              {activeScreen === 'support-chat' && (
                <SupportChatScreen
                  order={activeOrder ?? {...INITIAL_ACTIVE_ORDER,id:"—",storeShortName:"Chưa có đơn",deliveryShortAddress:"—"}}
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
                  pastOrders={pastOrders}
                  activeOrder={activeOrder ?? {...INITIAL_ACTIVE_ORDER,id:"—",stage:3}}
                  deliveryNotifEnabled={deliveryNotifEnabled}
                  appliedVoucher={appliedVoucher}
                  onUpdateProfile={(next)=>{if(next.signedIn===true){setAuthOpen(true);}else if(next.signedIn===false){setToken(null);setUserProfile({...INITIAL_USER_PROFILE,name:'Khách',phone:'',points:0,tier:'',signedIn:false});setActiveOrder(null);setPastOrders([]);setChatMessages([]);setCart([]);pending.current=null;}else{showToast('API chưa hỗ trợ cập nhật hồ sơ');}}}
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

        {catalogLoading && <p className="p-2 text-center">Đang tải menu...</p>}
        {catalogError && <button className="p-2 text-red-700" onClick={loadCatalog}>Không tải được menu. Thử lại</button>}
        {authOpen && <AuthForm onClose={()=>setAuthOpen(false)} onSuccess={u=>{setUserProfile({...INITIAL_USER_PROFILE,name:u.name,phone:'',points:0,tier:'',signedIn:true});setAuthOpen(false);}}/>}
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
          checkoutBusy={checkoutBusy}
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
