import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IMAGES } from '../data/bepNhaMocData';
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
  const [heroSrc, setHeroSrc] = useState(IMAGES.loginHero);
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

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed || !password.trim()) return;
    onLoginSuccess({
      phone: trimmed.includes('@') ? defaultPhone : trimmed,
      method: 'tài khoản',
    });
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpPhone.trim()) return;
    setOtpSent(true);
    setOtpCode('482910');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) return;
    setActiveSheet(null);
    setOtpSent(false);
    onLoginSuccess({ phone: otpPhone.trim(), method: 'OTP SMS' });
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupPhone.trim()) return;
    setActiveSheet(null);
    onLoginSuccess({
      name: signupName.trim(),
      phone: signupPhone.trim(),
      method: 'đăng ký mới',
    });
  };

  return (
    <div className="relative h-full flex flex-col bg-light-surface">
      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div>
          {/* Top Visual Hero */}
          <header className="relative w-full h-60 overflow-hidden rounded-b-3xl shadow-sm">
            <img
              src={heroSrc}
              alt="Mâm cơm Việt ấm áp tại Bếp Nhà Mộc"
              referrerPolicy="no-referrer"
              onError={() => {
                if (heroSrc !== IMAGES.comTamSuon) {
                  setHeroSrc(IMAGES.comTamSuon);
                }
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/70 via-light-inverse-surface/20 to-transparent" />

            {/* Top Floating Location & Brand Badge */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-lowest/95 px-3.5 py-1.5 shadow-md">
                <Icon
                  name="restaurant"
                  filled
                  className="text-[16px] text-light-primary"
                />
                <span className="font-body text-[14px] font-semibold text-light-on-surface">
                  Bếp Nhà Mộc
                </span>
              </div>

              <div className="inline-flex items-center gap-1 rounded-full bg-light-primary-container px-3 py-1.5 shadow-md">
                <Icon
                  name="location_on"
                  filled
                  className="text-[16px] text-light-on-primary-container"
                />
                <span className="font-body text-[12px] font-medium text-light-on-primary-container">
                  Google Maps
                </span>
              </div>
            </div>

            {/* Hero Bottom Greeting */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-1">
              <span className="self-start rounded-full bg-light-surface-container-lowest/95 text-light-primary px-3 py-0.5 font-body text-[12px] font-medium shadow-sm">
                Giao nóng trong 20 phút
              </span>
            </div>
          </header>

          {/* Main Auth Content */}
          <main className="flex flex-col gap-5 px-4 pt-5">
            <section className="flex flex-col gap-1.5">
              <h1 className="font-headline text-[28px] leading-[36px] text-light-on-surface text-balance">
                Chào mừng bạn ghé Bếp
              </h1>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
                Đăng nhập để đặt món ngon nấu mới và theo dõi tài xế trực tiếp trên Google Maps.
              </p>
            </section>

            {/* Login Card */}
            <form
              onSubmit={handleLoginSubmit}
              className="rounded-[20px] bg-light-surface-container-lowest p-5 shadow-md flex flex-col gap-4"
            >
              {/* Phone / Email Input */}
              <label className="flex flex-col gap-1.5 w-full">
                <span className="font-body text-[12px] font-medium text-light-on-surface">
                  Số điện thoại hoặc email
                </span>
                <div className="relative flex items-center">
                  <Icon
                    name="phone_iphone"
                    className="text-[18px] text-light-primary absolute left-3.5 pointer-events-none"
                  />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="0908 412 889"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                </div>
              </label>

              {/* Password Input with Reveal */}
              <label className="flex flex-col gap-1.5 w-full">
                <div className="flex items-center justify-between">
                  <span className="font-body text-[12px] font-medium text-light-on-surface">
                    Mật khẩu
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotSent(false);
                      setActiveSheet('forgot');
                    }}
                    className="font-body text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Icon
                    name="lock"
                    className="text-[18px] text-light-primary absolute left-3.5 pointer-events-none"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu của bạn"
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-10 pr-11 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Hiện hoặc ẩn mật khẩu"
                    className="absolute right-3 inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    <Icon
                      name={showPassword ? 'visibility_off' : 'visibility'}
                      className="text-[18px]"
                    />
                  </button>
                </div>
              </label>

              {/* Primary Submit CTA */}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 font-body text-[14px] font-semibold shadow-sm transition-all duration-120 hover:opacity-95 active:scale-[0.98] mt-1 cursor-pointer"
              >
                <span>Đăng nhập ngay</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </button>
            </form>

            {/* Quick Social Login */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-light-outline-variant" />
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  Hoặc tiếp tục nhanh với
                </span>
                <div className="h-px flex-1 bg-light-outline-variant" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onLoginSuccess({ method: 'Google' })}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 px-4 py-2.5 shadow-sm transition-colors duration-120 hover:bg-light-surface-container-low active:scale-95 cursor-pointer"
                >
                  <Icon name="g_mobiledata" className="text-[20px] text-light-primary" />
                  <span className="font-body text-[14px] font-semibold text-light-on-surface">
                    Google
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setActiveSheet('otp');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 px-4 py-2.5 shadow-sm transition-colors duration-120 hover:bg-light-surface-container-low active:scale-95 cursor-pointer"
                >
                  <Icon
                    name="phone_android"
                    className="text-[18px] text-light-on-surface"
                  />
                  <span className="font-body text-[14px] font-semibold text-light-on-surface">
                    OTP SMS
                  </span>
                </button>
              </div>
            </section>
          </main>
        </div>

        {/* Footer Sign Up & Guest Browse */}
        <footer className="px-4 pt-6 flex flex-col items-center gap-2.5">
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Chưa có tài khoản?{' '}
            <button
              type="button"
              onClick={() => setActiveSheet('signup')}
              className="font-body text-[14px] font-semibold text-light-primary hover:underline cursor-pointer"
            >
              Đăng ký miễn phí
            </button>
          </p>
          <button
            type="button"
            onClick={onGuestBrowse}
            className="font-body text-[12px] font-medium text-light-on-surface-variant hover:text-light-primary underline cursor-pointer py-1"
          >
            Xem thực đơn trước, đăng nhập sau
          </button>
        </footer>
      </div>

      {/* In-Frame Auth Bottom Sheets (Forgot Password, OTP SMS, Sign Up) */}
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveSheet(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full bg-light-surface rounded-t-3xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 pt-3 pb-3 border-b border-light-outline-variant/40 bg-light-surface-container-lowest">
                <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-lg text-light-on-surface">
                    {activeSheet === 'forgot' && 'Khôi phục mật khẩu'}
                    {activeSheet === 'otp' && 'Đăng nhập nhanh bằng OTP'}
                    {activeSheet === 'signup' && 'Tạo tài khoản Bếp Nhà Mộc'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Đóng"
                    className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center active:scale-95 cursor-pointer"
                  >
                    <Icon name="close" className="text-lg" />
                  </button>
                </div>
              </div>

              <div className="p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                {activeSheet === 'forgot' && (
                  <div className="flex flex-col gap-3.5">
                    {forgotSent ? (
                      <div className="rounded-2xl bg-light-primary-container/50 p-4 flex flex-col gap-2 text-center">
                        <Icon
                          name="mark_email_read"
                          className="text-3xl text-light-primary mx-auto"
                        />
                        <p className="text-sm font-semibold text-light-on-surface">
                          Đã gửi liên kết đặt lại mật khẩu
                        </p>
                        <p className="text-xs text-light-on-surface-variant">
                          Vui lòng kiểm tra tin nhắn tại {forgotContact} để tạo mật khẩu mới.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSheet(null)}
                          className="mt-2 rounded-full bg-light-primary text-light-on-primary py-2.5 text-sm font-semibold cursor-pointer"
                        >
                          Quay lại đăng nhập
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-light-on-surface-variant">
                          Nhập số điện thoại hoặc email đã đăng ký để nhận mã khôi phục mật khẩu.
                        </p>
                        <input
                          type="text"
                          value={forgotContact}
                          onChange={(e) => setForgotContact(e.target.value)}
                          placeholder="0908 412 889"
                          className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setForgotSent(true)}
                          className="w-full rounded-full bg-light-primary text-light-on-primary py-3 text-sm font-semibold active:scale-[0.98] cursor-pointer"
                        >
                          Gửi mã khôi phục
                        </button>
                      </>
                    )}
                  </div>
                )}

                {activeSheet === 'otp' && (
                  <form
                    onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
                    className="flex flex-col gap-3.5"
                  >
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Số điện thoại nhận mã OTP
                      </span>
                      <input
                        type="tel"
                        required
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        placeholder="0908 412 889"
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>

                    {otpSent && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-light-primary">
                          Đã gửi mã xác thực 6 số tới {otpPhone}
                        </span>
                        <input
                          type="text"
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="Nhập mã OTP"
                          className="w-full rounded-xl border border-light-primary bg-light-surface-container-lowest px-4 py-2.5 font-mono text-base tracking-widest text-center text-light-on-surface focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                        />
                      </label>
                    )}

                    <button
                      type="submit"
                      className="w-full rounded-full bg-light-primary text-light-on-primary py-3 text-sm font-semibold active:scale-[0.98] cursor-pointer"
                    >
                      {otpSent ? 'Xác nhận & Đăng nhập' : 'Gửi mã OTP SMS'}
                    </button>
                  </form>
                )}

                {activeSheet === 'signup' && (
                  <form onSubmit={handleSignupSubmit} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Họ và tên
                      </span>
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Nguyễn Minh Anh"
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Số điện thoại
                      </span>
                      <input
                        type="tel"
                        required
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        placeholder="0908 412 889"
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Mật khẩu
                      </span>
                      <input
                        type="password"
                        required
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Tối thiểu 6 ký tự"
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>
                    <button
                      type="submit"
                      className="mt-1 w-full rounded-full bg-light-primary text-light-on-primary py-3 text-sm font-semibold active:scale-[0.98] cursor-pointer"
                    >
                      Tạo tài khoản & Vào Bếp
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
