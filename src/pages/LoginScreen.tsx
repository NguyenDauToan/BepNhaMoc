import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { IMAGES } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { BottomSheet } from '../components/BottomSheet';
import { Icon } from '../components/Icon';

interface LoginScreenProps {
  defaultPhone: string;
  onLoginSuccess: (payload: { name?: string; phone?: string; method: string }) => void;
  onGuestBrowse: () => void;
}

type AuthSheet = null | 'forgot' | 'otp' | 'signup';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  defaultPhone,
  onLoginSuccess,
  onGuestBrowse,
}) => {
  const [heroUri, setHeroUri] = useState(IMAGES.loginHero);
  const [identifier, setIdentifier] = useState(defaultPhone || '0908 412 889');
  const [password, setPassword] = useState('bepnhamoc');
  const [showPassword, setShowPassword] = useState(false);

  const [activeSheet, setActiveSheet] = useState<AuthSheet>(null);
  const [otpPhone, setOtpPhone] = useState(defaultPhone || '0908 412 889');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [forgotContact, setForgotContact] = useState(defaultPhone || '0908 412 889');
  const [forgotSent, setForgotSent] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const handleLoginSubmit = () => {
    const trimmed = identifier.trim();
    if (!trimmed || !password.trim()) return;
    onLoginSuccess({
      phone: trimmed.includes('@') ? defaultPhone : trimmed,
      method: 'tài khoản',
    });
  };

  const handleSendOtp = () => {
    if (!otpPhone.trim()) return;
    setOtpSent(true);
    setOtpCode('482910');
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length < 4) return;
    setActiveSheet(null);
    setOtpSent(false);
    onLoginSuccess({ phone: otpPhone.trim(), method: 'OTP SMS' });
  };

  const handleSignupSubmit = () => {
    if (!signupName.trim() || !signupPhone.trim()) return;
    setActiveSheet(null);
    onLoginSuccess({
      name: signupName.trim(),
      phone: signupPhone.trim(),
      method: 'đăng ký mới',
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Visual Hero */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: heroUri }}
            accessibilityLabel="Mâm cơm Việt ấm áp tại Bếp Nhà Mộc"
            resizeMode="cover"
            onError={() => {
              if (heroUri !== IMAGES.comTamSuon) {
                setHeroUri(IMAGES.comTamSuon);
              }
            }}
            style={styles.heroImg}
          />
          <View style={styles.heroScrim} />

          {/* Top Floating Brand & Location Pills */}
          <View style={styles.heroTopRow}>
            <View style={styles.brandPill}>
              <Icon name="restaurant" filled size={16} color={COLORS.primary} />
              <Text style={styles.brandPillText}>Bếp Nhà Mộc</Text>
            </View>

            <View style={styles.mapPill}>
              <Icon
                name="location_on"
                filled
                size={16}
                color={COLORS.onPrimaryContainer}
              />
              <Text style={styles.mapPillText}>Google Maps</Text>
            </View>
          </View>

          {/* Hero Bottom Tag */}
          <View style={styles.heroBottomTag}>
            <Text style={styles.heroBottomTagText}>Giao nóng trong 20 phút</Text>
          </View>
        </View>

        {/* Main Auth Content */}
        <View style={styles.main}>
          <View style={styles.introBlock}>
            <Text style={styles.headline}>Chào mừng bạn ghé Bếp</Text>
            <Text style={styles.subcopy}>
              Đăng nhập để đặt món ngon nấu mới và theo dõi tài xế trực tiếp trên Google Maps.
            </Text>
          </View>

          {/* Login Form Card */}
          <View style={styles.formCard}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Số điện thoại hoặc email</Text>
              <View style={styles.inputRow}>
                <Icon
                  name="phone_iphone"
                  size={18}
                  color={COLORS.primary}
                  style={styles.inputIconLeft}
                />
                <TextInput
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder="0908 412 889"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  autoCapitalize="none"
                  style={styles.inputField}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Mật khẩu</Text>
                <Pressable
                  onPress={() => {
                    setForgotSent(false);
                    setActiveSheet('forgot');
                  }}
                >
                  <Text style={styles.forgotLink}>Quên mật khẩu?</Text>
                </Pressable>
              </View>
              <View style={styles.inputRow}>
                <Icon
                  name="lock"
                  size={18}
                  color={COLORS.primary}
                  style={styles.inputIconLeft}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu của bạn"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  secureTextEntry={!showPassword}
                  onSubmitEditing={handleLoginSubmit}
                  style={styles.inputField}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  accessibilityLabel="Hiện hoặc ẩn mật khẩu"
                  style={styles.eyeBtn}
                >
                  <Icon
                    name={showPassword ? 'visibility_off' : 'visibility'}
                    size={18}
                    color={COLORS.onSurfaceVariant}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleLoginSubmit}
              style={({ pressed }) => [
                styles.primaryCta,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryCtaText}>Đăng nhập ngay</Text>
              <Icon name="arrow_forward" size={18} color={COLORS.onPrimary} />
            </Pressable>
          </View>

          {/* Quick Social Login */}
          <View style={styles.socialSection}>
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Hoặc tiếp tục nhanh với</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialGrid}>
              <Pressable
                onPress={() => onLoginSuccess({ method: 'Google' })}
                style={({ pressed }) => [
                  styles.socialBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="g_mobiledata" size={20} color={COLORS.primary} />
                <Text style={styles.socialBtnText}>Google</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setOtpSent(false);
                  setOtpCode('');
                  setActiveSheet('otp');
                }}
                style={({ pressed }) => [
                  styles.socialBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="phone_android" size={18} color={COLORS.onSurface} />
                <Text style={styles.socialBtnText}>OTP SMS</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Footer Sign Up & Guest Browse */}
        <View style={styles.footer}>
          <View style={styles.signupRow}>
            <Text style={styles.footerMuted}>Chưa có tài khoản? </Text>
            <Pressable onPress={() => setActiveSheet('signup')}>
              <Text style={styles.signupLink}>Đăng ký miễn phí</Text>
            </Pressable>
          </View>
          <Pressable onPress={onGuestBrowse} style={styles.guestBtn}>
            <Text style={styles.guestText}>
              Xem thực đơn trước, đăng nhập sau
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Forgot Password / OTP / Sign Up Bottom Sheets */}
      <BottomSheet
        visible={activeSheet !== null}
        title={
          activeSheet === 'forgot'
            ? 'Khôi phục mật khẩu'
            : activeSheet === 'otp'
              ? 'Đăng nhập nhanh bằng OTP'
              : 'Tạo tài khoản Bếp Nhà Mộc'
        }
        onClose={() => setActiveSheet(null)}
      >
        <View style={styles.sheetBody}>
          {activeSheet === 'forgot' ? (
            forgotSent ? (
              <View style={styles.successBox}>
                <Icon
                  name="mark_email_read"
                  size={30}
                  color={COLORS.primary}
                />
                <Text style={styles.successTitle}>
                  Đã gửi liên kết đặt lại mật khẩu
                </Text>
                <Text style={styles.successDesc}>
                  Vui lòng kiểm tra tin nhắn tại {forgotContact} để tạo mật khẩu mới.
                </Text>
                <Pressable
                  onPress={() => setActiveSheet(null)}
                  style={styles.sheetPrimaryBtn}
                >
                  <Text style={styles.sheetPrimaryBtnText}>
                    Quay lại đăng nhập
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.sheetForm}>
                <Text style={styles.sheetHint}>
                  Nhập số điện thoại hoặc email đã đăng ký để nhận mã khôi phục mật khẩu.
                </Text>
                <TextInput
                  value={forgotContact}
                  onChangeText={setForgotContact}
                  placeholder="0908 412 889"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  style={styles.sheetInput}
                />
                <Pressable
                  onPress={() => setForgotSent(true)}
                  style={styles.sheetPrimaryBtn}
                >
                  <Text style={styles.sheetPrimaryBtnText}>
                    Gửi mã khôi phục
                  </Text>
                </Pressable>
              </View>
            )
          ) : null}

          {activeSheet === 'otp' ? (
            <View style={styles.sheetForm}>
              <Text style={styles.sheetLabel}>Số điện thoại nhận mã OTP</Text>
              <TextInput
                value={otpPhone}
                onChangeText={setOtpPhone}
                keyboardType="phone-pad"
                placeholder="0908 412 889"
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={[styles.sheetInput, styles.monoText]}
              />
              {otpSent ? (
                <>
                  <Text style={styles.otpInfo}>
                    Đã gửi mã xác thực 6 số tới {otpPhone}
                  </Text>
                  <TextInput
                    value={otpCode}
                    onChangeText={setOtpCode}
                    keyboardType="number-pad"
                    placeholder="Nhập mã OTP"
                    placeholderTextColor={COLORS.onSurfaceVariant}
                    style={[styles.sheetInput, styles.otpInput]}
                  />
                </>
              ) : null}
              <Pressable
                onPress={otpSent ? handleVerifyOtp : handleSendOtp}
                style={styles.sheetPrimaryBtn}
              >
                <Text style={styles.sheetPrimaryBtnText}>
                  {otpSent ? 'Xác nhận & Đăng nhập' : 'Gửi mã OTP SMS'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {activeSheet === 'signup' ? (
            <View style={styles.sheetForm}>
              <Text style={styles.sheetLabel}>Họ và tên</Text>
              <TextInput
                value={signupName}
                onChangeText={setSignupName}
                placeholder="Nguyễn Minh Anh"
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={styles.sheetInput}
              />
              <Text style={styles.sheetLabel}>Số điện thoại</Text>
              <TextInput
                value={signupPhone}
                onChangeText={setSignupPhone}
                keyboardType="phone-pad"
                placeholder="0908 412 889"
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={[styles.sheetInput, styles.monoText]}
              />
              <Text style={styles.sheetLabel}>Mật khẩu</Text>
              <TextInput
                value={signupPassword}
                onChangeText={setSignupPassword}
                secureTextEntry
                placeholder="Tối thiểu 6 ký tự"
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={styles.sheetInput}
              />
              <Pressable
                onPress={handleSignupSubmit}
                style={[styles.sheetPrimaryBtn, { marginTop: 6 }]}
              >
                <Text style={styles.sheetPrimaryBtnText}>
                  Tạo tài khoản & Vào Bếp
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 28,
  },
  heroWrap: {
    width: '100%',
    height: 235,
    borderBottomLeftRadius: RADII.xxl,
    borderBottomRightRadius: RADII.xxl,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.sm,
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(33, 27, 0, 0.25)',
  },
  heroTopRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 6,
    ...SHADOWS.md,
  },
  brandPillText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  mapPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryContainer,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...SHADOWS.md,
  },
  mapPillText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onPrimaryContainer,
  },
  heroBottomTag: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    ...SHADOWS.sm,
  },
  heroBottomTagText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
  },
  main: {
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 18,
  },
  introBlock: {
    gap: 6,
  },
  headline: {
    fontFamily: FONTS.headline,
    fontSize: 28,
    lineHeight: 36,
    color: COLORS.onSurface,
  },
  subcopy: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.onSurfaceVariant,
  },
  formCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.xl,
    padding: 18,
    gap: 14,
    ...SHADOWS.md,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  forgotLink: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  inputIconLeft: {
    marginRight: 8,
  },
  inputField: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    paddingVertical: 10,
  },
  eyeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginTop: 4,
    ...SHADOWS.sm,
  },
  primaryCtaText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  socialSection: {
    gap: 12,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  dividerText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  socialGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineSoft,
    borderRadius: RADII.full,
    paddingVertical: 11,
    paddingHorizontal: 14,
    ...SHADOWS.sm,
  },
  socialBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 22,
    alignItems: 'center',
    gap: 10,
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerMuted: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
  },
  signupLink: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  guestBtn: {
    paddingVertical: 4,
  },
  guestText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
  sheetBody: {
    padding: 16,
    paddingBottom: 24,
  },
  sheetForm: {
    gap: 10,
  },
  sheetHint: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  sheetLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  sheetInput: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  monoText: {
    fontFamily: FONTS.mono,
  },
  otpInfo: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
  },
  otpInput: {
    fontFamily: FONTS.mono,
    fontSize: 18,
    letterSpacing: 6,
    textAlign: 'center',
    borderColor: COLORS.primary,
  },
  sheetPrimaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  sheetPrimaryBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  successBox: {
    backgroundColor: COLORS.primaryContainerSoft,
    borderRadius: RADII.lg,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  successTitle: {
    fontFamily: FONTS.body,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  successDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
