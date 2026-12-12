import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { formatVND } from '../data/bepNhaMocData';
import { ActiveOrder, OrderStage, ScreenId } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface OrderTrackingScreenProps {
  order: ActiveOrder;
  onUpdateStage: (stage: OrderStage) => void;
  onNavigate: (screen: ScreenId) => void;
}

const STAGE_META: Array<{ label: string; headline: string }> = [
  { label: 'Đã nhận', headline: 'Bếp đã tiếp nhận đơn hàng' },
  { label: 'Đang nấu', headline: 'Đầu bếp đang chế biến nóng' },
  { label: 'Đang giao', headline: 'Tài xế đang trên đường giao' },
  { label: 'Hoàn tất', headline: 'Đơn hàng đã giao thành công' },
];

const ROUTE_POINTS = [
  { x: 90, y: 190 },
  { x: 110, y: 165 },
  { x: 175, y: 165 },
  { x: 240, y: 165 },
  { x: 240, y: 105 },
  { x: 295, y: 105 },
];

function getPointAtProgress(progress: number) {
  if (progress <= 0) return ROUTE_POINTS[0];
  if (progress >= 1) return ROUTE_POINTS[ROUTE_POINTS.length - 1];
  const segments = ROUTE_POINTS.length - 1;
  const scaled = progress * segments;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const p1 = ROUTE_POINTS[idx];
  const p2 = ROUTE_POINTS[Math.min(idx + 1, segments)];
  return {
    x: p1.x + (p2.x - p1.x) * frac,
    y: p1.y + (p2.y - p1.y) * frac,
  };
}

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({
  order,
  onUpdateStage,
  onNavigate,
}) => {
  const [routeProgress, setRouteProgress] = useState(() =>
    order.stage === 3 ? 1 : order.stage === 2 ? 0.42 : 0.04,
  );
  const [showCallSheet, setShowCallSheet] = useState(false);

  useEffect(() => {
    if (order.stage === 3) {
      setRouteProgress(1);
      return;
    }
    if (order.stage < 2) {
      setRouteProgress(0.05);
      return;
    }
    const timer = setInterval(() => {
      setRouteProgress((prev) => {
        if (prev >= 0.92) return 0.42;
        return Number((prev + 0.015).toFixed(3));
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [order.stage]);

  const driverPoint = getPointAtProgress(routeProgress);
  const remainingMinutes =
    order.stage === 3
      ? 0
      : order.stage === 2
        ? Math.max(1, Math.round((1 - routeProgress) * 14))
        : order.etaMinutes;
  const remainingMeters =
    order.stage === 3
      ? 0
      : order.stage === 2
        ? Math.max(80, Math.round((1 - routeProgress) * 1100))
        : order.distanceMeters;

  const etaPillText =
    order.stage === 3
      ? 'Đã giao tận nơi'
      : order.stage < 2
        ? `Đang chuẩn bị • ${order.etaMinutes + 6} phút`
        : `Còn ${remainingMinutes} phút • ${remainingMeters} m`;

  return (
    <div className="relative h-full flex flex-col bg-light-surface">
      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col pb-6">
        {/* Top Half: Live Route on Google Maps */}
        <section
          aria-label="Bản đồ theo dõi tài xế trực tiếp"
          className="relative w-full h-[315px] shrink-0 bg-light-surface-variant overflow-hidden"
        >
          <svg
            viewBox="0 0 390 320"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full object-cover absolute inset-0"
            aria-hidden="true"
          >
            <rect width="390" height="320" fill="#EAE6DA" />
            <rect x="28" y="42" width="76" height="54" rx="8" fill="#D5E5C5" />
            <rect x="275" y="195" width="84" height="60" rx="8" fill="#D5E5C5" />
            <path
              d="M0 78 L390 78 M0 165 L390 165 M0 245 L390 245"
              stroke="#FFFFFF"
              strokeWidth="7"
            />
            <path d="M110 0 L110 320 M240 0 L240 320" stroke="#FFFFFF" strokeWidth="7" />
            <path
              d="M90 190 L110 165 L240 165 L240 105 L295 105"
              stroke="#496811"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d={`M90 190 L110 165 ${
                routeProgress > 0.25 ? `L ${Math.min(driverPoint.x, 240)} 165` : ''
              } ${driverPoint.y < 165 ? `L 240 ${driverPoint.y}` : ''} ${
                driverPoint.x > 240 ? `L ${driverPoint.x} 105` : ''
              }`}
              stroke="#AFD472"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>

          {/* Top Floating ETA Pill & Order ID */}
          <div className="relative z-10 p-4 flex items-center justify-between gap-2">
            <div className="rounded-full bg-light-surface-container-lowest px-4 py-2 shadow-md flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-success shrink-0" />
              <span className="font-body text-[14px] font-semibold text-light-on-surface tabular-nums">
                {etaPillText}
              </span>
            </div>
            <span className="rounded-full bg-light-surface-container-lowest px-3 py-2 font-mono text-[12px] font-medium text-light-primary shadow-md tabular-nums">
              {order.id}
            </span>
          </div>

          {/* Store Origin Pin */}
          <div
            style={{ left: `${(90 / 390) * 100}%`, top: `${(190 / 320) * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
          >
            <span className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-primary shadow-md flex items-center justify-center border border-light-primary">
              <Icon name="storefront" filled className="text-[16px]" />
            </span>
          </div>

          {/* Live Moving Driver Scooter Pin */}
          <div
            style={{
              left: `${(driverPoint.x / 390) * 100}%`,
              top: `${(driverPoint.y / 320) * 100}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-700 ease-linear"
          >
            <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary shadow-lg flex items-center justify-center ring-4 ring-light-primary-container">
              <Icon name="two_wheeler" filled className="text-[20px]" />
            </span>
          </div>

          {/* Customer Destination Pin */}
          <div
            style={{ left: `${(295 / 390) * 100}%`, top: `${(105 / 320) * 100}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
          >
            <span className="w-8 h-8 rounded-full bg-light-tertiary text-light-on-tertiary shadow-md flex items-center justify-center">
              <Icon name="home" filled className="text-[16px]" />
            </span>
          </div>

          <div className="absolute bottom-5 left-4 z-10 rounded-lg bg-light-surface-container-lowest/90 px-2 py-0.5 shadow-sm">
            <span className="font-body text-[12px] font-medium text-light-on-surface-variant">
              Google Maps Live
            </span>
          </div>
        </section>

        {/* Bottom Sheet: Live Order Progress & Driver Info */}
        <main className="flex flex-col gap-4 px-4 pt-3.5 -mt-4 rounded-t-3xl bg-light-surface relative z-10">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto" />

          {/* Status Header & 4-step Progress */}
          <section className="rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
                  {STAGE_META[order.stage].headline}
                </h1>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  {order.stage === 3
                    ? `Đã giao tới ${order.deliveryShortAddress}`
                    : `Dự kiến đến ${order.deliveryShortAddress} lúc ${order.etaClock}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateStage(((order.stage + 1) % 4) as OrderStage)}
                className="rounded-full bg-light-surface-container-low px-3 py-1.5 text-[11px] font-semibold text-light-primary shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                {order.stage === 3 ? 'Xem lại' : 'Chặng kế'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {STAGE_META.map((step, idx) => {
                const reached = idx <= order.stage;
                return (
                  <button
                    key={step.label}
                    type="button"
                    onClick={() => onUpdateStage(idx as OrderStage)}
                    className="flex flex-col gap-1 text-left cursor-pointer"
                  >
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        reached ? 'bg-light-primary' : 'bg-light-surface-variant'
                      }`}
                    />
                    <span
                      className={`font-body text-[12px] font-medium ${
                        reached ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Driver Info Card */}
          <section className="rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={order.driver.avatar}
                alt={`Tài xế ${order.driver.name}`}
                fallbackType="avatar"
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <h2 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                  {order.driver.name}
                </h2>
                <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                  {order.driver.rating} ★ • Biển số {order.driver.plate}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowCallSheet(true)}
                aria-label="Gọi điện cho tài xế"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container active:scale-95 transition-transform cursor-pointer"
              >
                <Icon name="call" className="text-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support-chat')}
                aria-label="Nhắn tin CSKH về đơn hàng"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container active:scale-95 transition-transform cursor-pointer"
              >
                <Icon name="chat" className="text-[18px]" />
              </button>
            </div>
          </section>

          {/* Order Summary + CSKH Escalation */}
          <section className="rounded-2xl bg-light-surface-container-low p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-body text-[16px] font-semibold text-light-on-surface">
                Chi tiết đơn hàng
              </span>
              <span className="font-mono text-[13px] font-medium text-light-primary tabular-nums">
                {formatVND(order.total)}
              </span>
            </div>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              {order.itemsSummary}
            </p>
            <div className="text-xs text-light-on-surface-variant flex items-center gap-2">
              <span>{order.storeShortName}</span>
              <span aria-hidden="true">·</span>
              <span>
                {order.paymentMethod === 'COD'
                  ? 'Thanh toán tiền mặt'
                  : 'Chuyển khoản QR'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('support-chat')}
              className="inline-flex items-center gap-1.5 text-light-primary font-body text-[14px] font-semibold pt-1 text-left cursor-pointer"
            >
              <Icon name="support_agent" className="text-[18px]" />
              <span>Cần hỗ trợ đơn này? Nhắn riêng cho CSKH</span>
            </button>
          </section>

          {order.stage === 3 && (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-3.5 text-sm font-semibold shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
            >
              Đặt thêm món mới
            </button>
          )}
        </main>
      </div>

      {/* In-frame Mobile Call Driver Bottom Sheet */}
      <AnimatePresence>
        {showCallSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowCallSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 360 }}
              className="w-full bg-light-surface-container-lowest rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col items-center text-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-light-outline-variant mb-1" />
              <SafeImage
                src={order.driver.avatar}
                alt={order.driver.name}
                fallbackType="avatar"
                className="w-16 h-16 rounded-full object-cover"
              />
              <div>
                <h3 className="font-title text-lg font-semibold text-light-on-surface">
                  Gọi tài xế {order.driver.name}
                </h3>
                <p className="font-mono text-sm text-light-primary mt-0.5 tabular-nums">
                  {order.driver.phone}
                </p>
              </div>
              <p className="text-xs text-light-on-surface-variant">
                Số điện thoại đã được bảo mật qua tổng đài Bếp Nhà Mộc.
              </p>
              <div className="grid grid-cols-2 gap-2.5 w-full pt-2">
                <button
                  type="button"
                  onClick={() => setShowCallSheet(false)}
                  className="rounded-full bg-light-surface-container-low text-light-on-surface py-3 text-sm font-semibold active:scale-95 cursor-pointer"
                >
                  Đóng
                </button>
                <a
                  href={`tel:${order.driver.phone.replace(/\s+/g, '')}`}
                  onClick={() => setShowCallSheet(false)}
                  className="rounded-full bg-light-primary text-light-on-primary py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Icon name="call" className="text-base" />
                  <span>Gọi ngay</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
