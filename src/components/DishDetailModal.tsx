import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { formatVND } from '../data/bepNhaMocData';
import { Dish, DishOption } from '../types';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface DishDetailModalProps {
  dish: Dish | null;
  onClose: () => void;
  onAddConfigured: (dish: Dish, extras: DishOption[], note: string, quantity: number) => void;
}

export const DishDetailModal: React.FC<DishDetailModalProps> = ({
  dish,
  onClose,
  onAddConfigured,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (dish) {
      setSelectedIds([]);
      setNote('');
      setQuantity(1);
    }
  }, [dish?.id]);

  const toggleExtra = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedExtras = dish
    ? dish.extras.filter((ex) => selectedIds.includes(ex.id))
    : [];
  const unitPrice = dish
    ? dish.price + selectedExtras.reduce((sum, ex) => sum + ex.price, 0)
    : 0;
  const totalPrice = unitPrice * quantity;

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 360 }}
            className="w-full max-h-[88%] bg-light-surface rounded-t-3xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 w-full shrink-0">
              <SafeImage
                src={dish.image}
                alt={dish.name}
                className="w-full h-full object-cover"
                fallbackLabel={dish.name}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng chi tiết món"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-light-surface-container-lowest/90 text-light-on-surface shadow-md flex items-center justify-center active:scale-95 cursor-pointer"
              >
                <Icon name="close" className="text-xl" />
              </button>
              {dish.badge && (
                <span className="absolute bottom-3 left-3 rounded-full bg-light-tertiary text-light-on-tertiary px-3 py-1 text-xs font-medium shadow-sm">
                  {dish.badge}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2
                    id="dish-modal-title"
                    className="font-title text-lg font-semibold text-light-on-surface"
                  >
                    {dish.name}
                  </h2>
                  <p className="text-xs text-light-on-surface-variant mt-0.5">
                    {dish.shortDesc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-light-surface-container-low px-2.5 py-1 text-xs font-medium shrink-0 tabular-nums">
                  <Icon name="star" filled className="text-sm text-warning" />
                  {dish.rating}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-light-on-surface-variant">
                <span>{dish.branchStatusNote}</span>
                <span className="font-mono text-sm font-semibold text-light-primary tabular-nums">
                  {formatVND(dish.price)}
                </span>
              </div>

              {dish.extras.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Thêm món ăn kèm
                  </span>
                  {dish.extras.map((extra) => {
                    const checked = selectedIds.includes(extra.id);
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        onClick={() => toggleExtra(extra.id)}
                        className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-left border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-light-primary-container/50 border-light-primary text-light-on-surface'
                            : 'bg-light-surface-container-lowest border-light-outline-variant/60 text-light-on-surface'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-sm">
                          <Icon
                            name={checked ? 'check_box' : 'check_box_outline_blank'}
                            filled={checked}
                            className={`text-lg ${
                              checked ? 'text-light-primary' : 'text-light-outline'
                            }`}
                          />
                          <span>{extra.label}</span>
                        </span>
                        <span className="font-mono text-xs text-light-primary font-medium tabular-nums">
                          +{formatVND(extra.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-light-on-surface">
                  Ghi chú cho bếp
                </span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ít mỡ hành, không ớt, thêm nước mắm..."
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>
            </div>

            <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-light-surface-container-lowest border-t border-light-outline-variant/40 flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-light-surface-container-low rounded-full px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="w-9 h-9 rounded-full bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
                >
                  <Icon name="remove" className="text-lg" />
                </button>
                <span className="font-mono text-sm font-semibold w-5 text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Tăng số lượng"
                  className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center active:scale-95 cursor-pointer"
                >
                  <Icon name="add" className="text-lg" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddConfigured(dish, selectedExtras, note.trim(), quantity);
                  onClose();
                }}
                className="flex-1 rounded-full bg-light-primary text-light-on-primary px-4 py-3 text-sm font-semibold shadow-md flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer"
              >
                <span>Thêm vào giỏ</span>
                <span className="font-mono tabular-nums">{formatVND(totalPrice)}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
