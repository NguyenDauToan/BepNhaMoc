import React, { useEffect, useRef, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  ScrollViewMethods,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { IMAGES } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { ActiveOrder, ChatMessage, ScreenId } from '../types';

interface SupportChatScreenProps {
  order: ActiveOrder;
  messages: ChatMessage[];
  agentTyping: boolean;
  onSendMessage: (text: string, attachmentImage?: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const ORDER_STAGE_NAMES = ['Đã nhận', 'Đang nấu', 'Đang giao', 'Hoàn tất'];

const QUICK_REPLIES = [
  { label: 'Thêm đũa muỗng', payload: 'Cho mình xin thêm đũa muỗng' },
  { label: 'Đổi địa chỉ giao', payload: 'Đổi địa chỉ giao trên map' },
  { label: 'Kiểm tra hóa đơn', payload: 'Kiểm tra hóa đơn' },
];

const QUICK_ATTACH_PHOTOS = [
  {
    id: 'photo-meal',
    label: 'Ảnh phần cơm đã nhận',
    caption: 'Mình gửi ảnh kiểm tra phần Cơm Tấm Sườn Bì Chả',
    uri: IMAGES.comTamSuon,
  },
  {
    id: 'photo-drink',
    label: 'Ảnh trà tắc kèm đơn',
    caption: 'Mình gửi ảnh món Trà Tắc Mật Ong Nhà Làm',
    uri: IMAGES.traTacMatOng,
  },
  {
    id: 'photo-store',
    label: 'Ảnh vị trí nhận hàng',
    caption: 'Mình gửi ảnh mặt tiền vị trí giao hàng',
    uri: IMAGES.storeVoVanTan,
  },
];

export const SupportChatScreen: React.FC<SupportChatScreenProps> = ({
  order,
  messages,
  agentTyping,
  onSendMessage,
  onNavigate,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showHotlineModal, setShowHotlineModal] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const scrollRef = useRef<ScrollViewMethods | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [messages.length, agentTyping]);

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputValue('');
  };

  const handleCallHotline = () => {
    setShowHotlineModal(false);
    Linking.openURL('tel:1900636882').catch(() => {
      // ignore if dialer unavailable
    });
  };

  return (
    <View style={styles.root}>
      {/* CSKH Agent Header */}
      <View style={styles.header}>
        <View style={styles.agentLeft}>
          <View style={styles.avatarWrap}>
            <SafeImage
              uri={IMAGES.cskhAvatar}
              alt="Chuyên viên CSKH Thảo Vy"
              fallbackType="avatar"
              style={styles.agentAvatar}
            />
            <View style={styles.onlineDot} />
          </View>
          <View style={styles.agentMeta}>
            <Text numberOfLines={1} style={styles.agentName}>
              Thảo Vy — CSKH Nhà Mộc
            </Text>
            <Text numberOfLines={1} style={styles.agentStatus}>
              Đang trực tuyến • Phản hồi trong 1 phút
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setShowHotlineModal(true)}
          accessibilityLabel="Gọi tổng đài CSKH"
          style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]}
        >
          <Icon name="call" size={18} color={COLORS.onPrimaryContainer} />
        </Pressable>
      </View>

      {/* Linked Active Order Context */}
      <View style={styles.orderBannerWrap}>
        <Pressable
          onPress={() => onNavigate('order-tracking')}
          style={({ pressed }) => [
            styles.orderBanner,
            pressed && styles.pressedSoft,
          ]}
        >
          <View style={styles.orderBannerLeft}>
            <Icon name="receipt_long" size={20} color={COLORS.primary} />
            <View style={styles.orderBannerTextCol}>
              <Text numberOfLines={1} style={styles.orderBannerTitle}>
                Đơn {order.id} • {ORDER_STAGE_NAMES[order.stage]}
              </Text>
              <Text numberOfLines={1} style={styles.orderBannerSub}>
                {order.storeShortName} → {order.deliveryShortAddress}
              </Text>
            </View>
          </View>
          <Icon
            name="chevron_right"
            size={18}
            color={COLORS.onSurfaceVariant}
          />
        </Pressable>
      </View>

      {/* Scrollable 1-1 Chat Thread */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.datePill}>
          <Text style={styles.datePillText}>Hôm nay • 12:08</Text>
        </View>

        {messages.map((msg) => {
          if (msg.sender === 'agent') {
            return (
              <View key={msg.id} style={styles.agentMsgRow}>
                <SafeImage
                  uri={IMAGES.cskhAvatar}
                  alt="Thảo Vy"
                  fallbackType="avatar"
                  style={styles.smallAvatar}
                />
                <View style={styles.agentBubble}>
                  <Text style={styles.agentBubbleText}>{msg.text}</Text>
                  <Text style={styles.agentTime}>{msg.time}</Text>
                </View>
              </View>
            );
          }

          return (
            <View key={msg.id} style={styles.userMsgRow}>
              <View style={styles.userBubble}>
                {msg.attachmentImage ? (
                  <SafeImage
                    uri={msg.attachmentImage}
                    alt="Hình ảnh đính kèm"
                    style={styles.attachmentImg}
                  />
                ) : null}
                <Text style={styles.userBubbleText}>{msg.text}</Text>
                <Text style={styles.userTime}>{msg.time}</Text>
              </View>
            </View>
          );
        })}

        {agentTyping ? (
          <View style={styles.agentMsgRow}>
            <SafeImage
              uri={IMAGES.cskhAvatar}
              alt="Thảo Vy"
              fallbackType="avatar"
              style={styles.smallAvatar}
            />
            <View style={styles.typingBubble}>
              <Text style={styles.typingText}>Thảo Vy đang phản hồi...</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Quick Reply Chips & Message Composer */}
      <View style={styles.composerBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
        >
          {QUICK_REPLIES.map((quick) => (
            <Pressable
              key={quick.label}
              onPress={() => onSendMessage(quick.payload)}
              style={({ pressed }) => [
                styles.quickChip,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.quickChipText}>{quick.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <Pressable
            onPress={() => setShowPhotoPicker(true)}
            accessibilityLabel="Đính kèm hình ảnh"
            style={({ pressed }) => [
              styles.attachBtn,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name="add_photo_alternate"
              size={20}
              color={COLORS.onSurfaceVariant}
            />
          </Pressable>

          <TextInput
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={handleSend}
            placeholder="Nhắn riêng cho CSKH..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            returnKeyType="send"
            style={styles.composerInput}
          />

          <Pressable
            onPress={handleSend}
            accessibilityLabel="Gửi tin nhắn"
            style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}
          >
            <Icon name="send" size={18} color={COLORS.onPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Photo Attachment Picker Bottom Sheet */}
      <BottomSheet
        visible={showPhotoPicker}
        title="Chọn ảnh gửi CSKH"
        subtitle={`Đính kèm nhanh cho đơn ${order.id}`}
        onClose={() => setShowPhotoPicker(false)}
      >
        <View style={styles.photoSheetBody}>
          {QUICK_ATTACH_PHOTOS.map((photo) => (
            <Pressable
              key={photo.id}
              onPress={() => {
                onSendMessage(photo.caption, photo.uri);
                setShowPhotoPicker(false);
              }}
              style={({ pressed }) => [
                styles.photoItem,
                pressed && styles.pressedSoft,
              ]}
            >
              <SafeImage
                uri={photo.uri}
                alt={photo.label}
                style={styles.photoThumb}
              />
              <View style={styles.photoInfo}>
                <Text style={styles.photoLabel}>{photo.label}</Text>
                <Text numberOfLines={1} style={styles.photoCaption}>
                  {photo.caption}
                </Text>
              </View>
              <Icon name="send" size={18} color={COLORS.primary} />
            </Pressable>
          ))}
        </View>
      </BottomSheet>

      {/* Hotline Bottom Sheet */}
      <BottomSheet
        visible={showHotlineModal}
        onClose={() => setShowHotlineModal(false)}
      >
        <View style={styles.hotlineBody}>
          <View style={styles.sheetHandle} />
          <View style={styles.hotlineIconCircle}>
            <Icon
              name="support_agent"
              size={28}
              color={COLORS.onPrimaryContainer}
            />
          </View>
          <View style={styles.hotlineHeader}>
            <Text style={styles.hotlineTitle}>Tổng đài Bếp Nhà Mộc</Text>
            <Text style={styles.hotlinePhone}>1900 636 882</Text>
          </View>
          <Text style={styles.hotlineDesc}>
            Hỗ trợ trực tiếp từ 07:00 – 22:00 hằng ngày cho đơn {order.id}.
          </Text>
          <View style={styles.hotlineBtns}>
            <Pressable
              onPress={() => setShowHotlineModal(false)}
              style={({ pressed }) => [
                styles.sheetCancelBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.sheetCancelText}>Đóng</Text>
            </Pressable>
            <Pressable
              onPress={handleCallHotline}
              style={({ pressed }) => [
                styles.sheetCallBtn,
                pressed && styles.pressed,
              ]}
            >
              <Icon name="call" size={16} color={COLORS.onPrimary} />
              <Text style={styles.sheetCallText}>Gọi ngay</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
    position: 'relative',
  },
  header: {
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  agentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarWrap: {
    position: 'relative',
  },
  agentAvatar: {
    width: 44,
    height: 44,
    borderRadius: RADII.full,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: RADII.full,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surfaceContainerLowest,
  },
  agentMeta: {
    flex: 1,
  },
  agentName: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  agentStatus: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.success,
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderBannerWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  orderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 12,
  },
  orderBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  orderBannerTextCol: {
    flex: 1,
  },
  orderBannerTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  orderBannerSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 12,
  },
  datePill: {
    alignSelf: 'center',
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  datePillText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  agentMsgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '86%',
  },
  smallAvatar: {
    width: 28,
    height: 28,
    borderRadius: RADII.full,
  },
  agentBubble: {
    flexShrink: 1,
    borderRadius: RADII.lg,
    borderBottomLeftRadius: 4,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 12,
    gap: 4,
    ...SHADOWS.sm,
  },
  agentBubbleText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.onSurface,
  },
  agentTime: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    alignSelf: 'flex-end',
    fontVariant: ['tabular-nums'],
  },
  userMsgRow: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
  },
  userBubble: {
    borderRadius: RADII.lg,
    borderBottomRightRadius: 4,
    backgroundColor: COLORS.primary,
    padding: 12,
    gap: 6,
    ...SHADOWS.sm,
  },
  attachmentImg: {
    width: 185,
    height: 125,
    borderRadius: RADII.md,
  },
  userBubbleText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.onPrimary,
  },
  userTime: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.82)',
    alignSelf: 'flex-end',
    fontVariant: ['tabular-nums'],
  },
  typingBubble: {
    borderRadius: RADII.lg,
    borderBottomLeftRadius: 4,
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...SHADOWS.sm,
  },
  typingText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  composerBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 2,
  },
  quickChip: {
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  quickChipText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attachBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerInput: {
    flex: 1,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    outlineStyle: 'none',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSheetBody: {
    padding: 16,
    gap: 10,
  },
  photoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 10,
    ...SHADOWS.sm,
  },
  photoThumb: {
    width: 56,
    height: 56,
    borderRadius: RADII.md,
  },
  photoInfo: {
    flex: 1,
  },
  photoLabel: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  photoCaption: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  hotlineBody: {
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    alignItems: 'center',
    gap: 12,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    backgroundColor: COLORS.outlineVariant,
    alignSelf: 'center',
  },
  hotlineIconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  hotlineHeader: {
    alignItems: 'center',
  },
  hotlineTitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  hotlinePhone: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  hotlineDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  hotlineBtns: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    paddingTop: 6,
  },
  sheetCancelBtn: {
    flex: 1,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  sheetCallBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCallText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  pressedSoft: {
    opacity: 0.82,
  },
});
