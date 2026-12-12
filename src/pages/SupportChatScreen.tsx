import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IMAGES } from '../data/bepNhaMocData';
import { ActiveOrder, ChatMessage, ScreenId } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface SupportChatScreenProps {
  order: ActiveOrder;
  messages: ChatMessage[];
  agentTyping: boolean;
  onSendMessage: (text: string, attachmentImage?: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const ORDER_STAGE_NAMES = ['Đã nhận', 'Đang nấu', 'Đang giao', 'Hoàn tất'];

export const SupportChatScreen: React.FC<SupportChatScreenProps> = ({
  order,
  messages,
  agentTyping,
  onSendMessage,
  onNavigate,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showHotlineModal, setShowHotlineModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, agentTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputValue('');
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage(`Đã gửi ảnh: ${file.name}`, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="relative h-full flex flex-col bg-light-surface">
      {/* CSKH Agent Header */}
      <header className="shrink-0 z-20 bg-light-surface-container-lowest/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 border-b border-light-outline-variant/40">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <SafeImage
              src={IMAGES.cskhAvatar}
              alt="Chuyên viên CSKH Thảo Vy"
              fallbackType="avatar"
              className="w-11 h-11 rounded-full object-cover"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-light-surface-container-lowest" />
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
              Thảo Vy — CSKH Nhà Mộc
            </h1>
            <span className="font-body text-[12px] text-success">
              Đang trực tuyến • Phản hồi trong 1 phút
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowHotlineModal(true)}
          aria-label="Gọi tổng đài CSKH"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container shrink-0 active:scale-95 transition-transform cursor-pointer"
        >
          <Icon name="call" className="text-[18px]" />
        </button>
      </header>

      {/* Linked Active Order Context */}
      <div className="shrink-0 px-4 pt-3">
        <button
          type="button"
          onClick={() => onNavigate('order-tracking')}
          className="w-full rounded-2xl bg-light-surface-container-low p-3 flex items-center justify-between gap-2 transition-colors duration-120 active:scale-[0.99] hover:bg-light-surface-container text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon name="receipt_long" className="text-[20px] text-light-primary shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="font-body text-[14px] font-semibold text-light-on-surface tabular-nums">
                Đơn {order.id} • {ORDER_STAGE_NAMES[order.stage]}
              </span>
              <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                {order.storeShortName} → {order.deliveryShortAddress}
              </span>
            </div>
          </div>
          <Icon
            name="chevron_right"
            className="text-[18px] text-light-on-surface-variant shrink-0"
          />
        </button>
      </div>

      {/* Scrollable 1-1 Chat Thread */}
      <main className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-3 px-4 pt-4 pb-4">
        <div className="mx-auto rounded-full bg-light-surface-container px-3 py-1">
          <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
            Hôm nay • 12:08
          </span>
        </div>

        {messages.map((msg) => {
          if (msg.sender === 'agent') {
            return (
              <div key={msg.id} className="flex items-end gap-2 max-w-[85%]">
                <SafeImage
                  src={IMAGES.cskhAvatar}
                  alt="Thảo Vy"
                  fallbackType="avatar"
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
                <div className="rounded-2xl rounded-bl-sm bg-light-surface-container-lowest p-3 shadow-sm flex flex-col gap-1">
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface">
                    {msg.text}
                  </p>
                  <span className="font-mono text-[11px] font-medium text-light-on-surface-variant tabular-nums self-end">
                    {msg.time}
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className="flex flex-col items-end gap-1 max-w-[85%] self-end"
            >
              <div className="rounded-2xl rounded-br-sm bg-light-primary text-light-on-primary p-3 shadow-sm flex flex-col gap-1.5">
                {msg.attachmentImage && (
                  <img
                    src={msg.attachmentImage}
                    alt="Hình ảnh đính kèm"
                    className="max-w-[200px] rounded-xl object-cover"
                  />
                )}
                <p className="font-body text-[14px] leading-[20px]">{msg.text}</p>
                <span className="font-mono text-[11px] font-medium text-light-on-primary/80 tabular-nums self-end">
                  {msg.time}
                </span>
              </div>
            </div>
          );
        })}

        {agentTyping && (
          <div className="flex items-end gap-2 max-w-[80%]">
            <SafeImage
              src={IMAGES.cskhAvatar}
              alt="Thảo Vy"
              fallbackType="avatar"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <div className="rounded-2xl rounded-bl-sm bg-light-surface-container-lowest px-3.5 py-2.5 shadow-sm text-xs text-light-on-surface-variant">
              Thảo Vy đang phản hồi...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      {/* Quick Reply Chips & Message Composer pinned cleanly above bottom nav */}
      <div className="shrink-0 w-full bg-light-surface border-t border-light-outline-variant/40 px-4 pt-2.5 pb-3 flex flex-col gap-2.5 z-20">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {[
            { label: 'Thêm đũa muỗng', payload: 'Cho mình xin thêm đũa muỗng' },
            { label: 'Đổi địa chỉ giao', payload: 'Đổi địa chỉ giao trên map' },
            { label: 'Kiểm tra hóa đơn', payload: 'Kiểm tra hóa đơn' },
          ].map((quick) => (
            <button
              key={quick.label}
              type="button"
              onClick={() => onSendMessage(quick.payload)}
              className="rounded-full bg-light-surface-container-low text-light-on-surface px-3 py-1.5 font-body text-[12px] font-medium shrink-0 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              {quick.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFilePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Đính kèm hình ảnh"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="add_photo_alternate" className="text-[20px]" />
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Nhắn riêng cho CSKH..."
            className="flex-1 min-w-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Gửi tin nhắn"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="send" className="text-[18px]" />
          </button>
        </form>
      </div>

      {/* In-frame Mobile Hotline Bottom Sheet */}
      <AnimatePresence>
        {showHotlineModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowHotlineModal(false)}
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
              <div className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                <Icon name="support_agent" className="text-3xl" />
              </div>
              <div>
                <h2 className="font-title text-lg font-semibold text-light-on-surface">
                  Tổng đài Bếp Nhà Mộc
                </h2>
                <p className="font-mono text-base font-medium text-light-primary mt-0.5 tabular-nums">
                  1900 636 882
                </p>
              </div>
              <p className="text-xs text-light-on-surface-variant">
                Hỗ trợ trực tiếp từ 07:00 – 22:00 hằng ngày cho đơn {order.id}.
              </p>
              <div className="grid grid-cols-2 gap-2.5 w-full pt-2">
                <button
                  type="button"
                  onClick={() => setShowHotlineModal(false)}
                  className="rounded-full bg-light-surface-container-low text-light-on-surface py-3 text-sm font-semibold active:scale-95 cursor-pointer"
                >
                  Đóng
                </button>
                <a
                  href="tel:1900636882"
                  onClick={() => setShowHotlineModal(false)}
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
