// DriverSafe OS v2.4 - Shared Modular UI Components (JSX)
const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;

const I18nContext = createContext({
  lang: 'en',
  theme: 'default',
  t: createTranslator('en'),
  savingPreference: false,
  onChangeLanguage: () => { },
  onChangeTheme: () => { }
});

const useI18n = () => useContext(I18nContext);

// --- SHARED COMPACT LANGUAGE & TWO-THEME APPEARANCE CONTROLS ---
const PreferencesControls = ({ compact = false }) => {
  const { lang, theme, t, savingPreference, onChangeLanguage, onChangeTheme } = useI18n();

  return (
    <div className="space-y-3.5">
      {/* Language Segmented Selector */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#64748B] uppercase tracking-wider">{t('Language')}</span>
          <span className="font-semibold text-[#2563EB]">{lang === 'hi' ? 'हिंदी (HI)' : 'English (EN)'}</span>
        </div>
        <div className="relative grid grid-cols-2 p-1 rounded-xl bg-[#F5F7FB] border border-[#E2E8F0]">
          <div
            aria-hidden="true"
            className="ds-lang-thumb absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white border border-[#E2E8F0] shadow-sm pointer-events-none"
            style={{ transform: lang === 'hi' ? 'translateX(100%)' : 'translateX(0%)' }}
          />
          <button
            type="button"
            id="pref-lang-en"
            onClick={() => onChangeLanguage('en')}
            className={`relative z-10 py-1.5 px-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${lang === 'en' ? 'text-[#2563EB]' : 'text-[#64748B] hover:text-[#172033]'}`}
          >
            English (EN)
          </button>
          <button
            type="button"
            id="pref-lang-hi"
            onClick={() => onChangeLanguage('hi')}
            className={`relative z-10 py-1.5 px-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${lang === 'hi' ? 'text-[#2563EB]' : 'text-[#64748B] hover:text-[#172033]'}`}
          >
            हिंदी (HI)
          </button>
        </div>
      </div>

      {/* Two-Mode Appearance Selector (Default Theme vs Dark Mode ONLY) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#64748B] uppercase tracking-wider">{t('Appearance')}</span>
          <span className="font-semibold text-[#2563EB]">{theme === 'dark' ? t('Dark Mode') : t('Default Theme')}</span>
        </div>
        <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-2.5'}`}>
          {/* Option 1: Default Theme */}
          <button
            type="button"
            id="pref-theme-default"
            data-theme-option="default"
            onClick={() => onChangeTheme('default')}
            className={`ds-theme-card text-left p-2 rounded-xl border cursor-pointer ${theme === 'default'
              ? 'border-[#2563EB] bg-blue-50/80 ring-1 ring-[#2563EB]'
              : 'border-[#E2E8F0] bg-[#F5F7FB] hover:border-slate-300'}`}
          >
            {/* Mini Visual Light Preview */}
            <div className="w-full h-9 rounded-lg border border-[#E2E8F0] overflow-hidden flex mb-2" style={{ backgroundColor: '#F5F7FB' }}>
              <div className="w-4 h-full border-r border-[#E2E8F0]" style={{ backgroundColor: '#FFFFFF' }}>
                <div className="w-2 h-2 rounded-sm mx-auto mt-1.5" style={{ backgroundColor: '#2563EB' }} />
              </div>
              <div className="flex-1 p-1.5 space-y-1">
                <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: '#2563EB' }} />
                <div className="h-3 w-full rounded border border-[#E2E8F0]" style={{ backgroundColor: '#FFFFFF' }} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center space-x-1 min-w-0">
                <Icon name="sun" className={`w-3.5 h-3.5 flex-shrink-0 ds-icon-transition ${theme === 'default' ? 'text-[#2563EB] scale-110' : 'text-[#64748B]'}`} />
                <span className={`${compact ? 'text-[10.5px]' : 'text-[11px]'} font-bold text-[#172033] truncate`}>{t('Default Theme')}</span>
              </div>
              {theme === 'default' && (
                <span className="w-3.5 h-3.5 rounded-full bg-[#2563EB] text-white flex items-center justify-center flex-shrink-0">
                  <Icon name="check" className="w-2.5 h-2.5" strokeWidth={3} />
                </span>
              )}
            </div>
          </button>

          {/* Option 2: Dark Mode */}
          <button
            type="button"
            id="pref-theme-dark"
            data-theme-option="dark"
            onClick={() => onChangeTheme('dark')}
            className={`ds-theme-card text-left p-2 rounded-xl border cursor-pointer ${theme === 'dark'
              ? 'border-[#3B82F6] bg-blue-50/80 ring-1 ring-[#3B82F6]'
              : 'border-[#E2E8F0] bg-[#F5F7FB] hover:border-slate-300'}`}
          >
            {/* Mini Visual Dark Preview */}
            <div className="w-full h-9 rounded-lg border overflow-hidden flex mb-2" style={{ backgroundColor: '#0B1220', borderColor: '#263244' }}>
              <div className="w-4 h-full border-r" style={{ backgroundColor: '#0F172A', borderColor: '#263244' }}>
                <div className="w-2 h-2 rounded-sm mx-auto mt-1.5" style={{ backgroundColor: '#3B82F6' }} />
              </div>
              <div className="flex-1 p-1.5 space-y-1">
                <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: '#3B82F6' }} />
                <div className="h-3 w-full rounded border" style={{ backgroundColor: '#111827', borderColor: '#263244' }} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center space-x-1 min-w-0">
                <Icon name="moon" className={`w-3.5 h-3.5 flex-shrink-0 ds-icon-transition ${theme === 'dark' ? 'text-[#2563EB] scale-110' : 'text-[#64748B]'}`} />
                <span className={`${compact ? 'text-[10.5px]' : 'text-[11px]'} font-bold text-[#172033] truncate`}>{t('Dark Mode')}</span>
              </div>
              {theme === 'dark' && (
                <span className="w-3.5 h-3.5 rounded-full bg-[#2563EB] text-white flex items-center justify-center flex-shrink-0">
                  <Icon name="check" className="w-2.5 h-2.5" strokeWidth={3} />
                </span>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

// --- SIDEBAR PROFILE TRIGGER & COMPACT SETTINGS PANEL (ADMIN & OPERATOR) ---
const AdminSidebarProfile = ({
  user,
  isOpen,
  onToggle,
  onClose,
  onOpenProfile,
  onOpenSettings,
  onLogout,
  collapsed = false,
  inDrawer = false
}) => {
  const { t } = useI18n();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!user) return null;
  const isAdminUser = user.role === 'ADMIN';
  const roleLabel = isAdminUser ? t('Administrator') : t('Operator');
  const triggerId = inDrawer
    ? (isAdminUser ? 'admin-drawer-profile-trigger' : 'operator-drawer-profile-trigger')
    : (isAdminUser ? 'admin-sidebar-profile-trigger' : 'operator-sidebar-profile-trigger');

  return (
    <div className="relative flex-1 min-w-0">
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={onToggle}
        title={collapsed ? `${user.full_name} (${roleLabel})` : `${user.full_name} — ${t('Account')}`}
        className={`w-full flex items-center rounded-xl border transition-all duration-150 cursor-pointer group ${collapsed ? 'justify-center p-1.5' : 'px-2.5 py-1.5 gap-2 text-left'
          } ${isOpen
            ? 'bg-blue-50/90 border-blue-200 text-[#172033] shadow-sm'
            : 'bg-[#F5F7FB] border-[#E2E8F0] hover:border-slate-300 hover:bg-slate-100/80 text-[#172033]'
          }`}
      >
        <UserAvatar user={user} size="sm" />
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-xs font-bold text-[#172033] truncate">{user.full_name}</div>
              <div className={`text-[10px] font-semibold truncate ${isAdminUser ? 'text-[#2563EB]' : 'text-[#64748B]'}`}>{roleLabel}</div>
            </div>
            <Icon
              name={isOpen ? 'chevron-down' : 'chevron-right'}
              className={`w-3.5 h-3.5 flex-shrink-0 text-[#64748B] ds-icon-transition ${isOpen ? 'text-[#2563EB]' : 'group-hover:text-[#172033]'}`}
            />
          </>
        )}
      </button>

      {isOpen && (
        <>
          <div
            id={inDrawer ? 'admin-drawer-profile-backdrop' : 'admin-profile-backdrop'}
            className={`fixed inset-0 ${inDrawer ? 'z-50' : 'z-40'}`}
            onClick={onClose}
          />
          <div
            id="admin-profile-panel"
            role="dialog"
            aria-label={roleLabel}
            className={`fixed ${inDrawer
              ? 'left-4 right-4 sm:right-auto bottom-4 z-[60] w-auto sm:w-[308px]'
              : `bottom-4 z-50 w-[308px] ${collapsed ? 'left-[80px]' : 'left-[248px]'}`
              } max-h-[calc(100vh-2rem)] overflow-y-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden ds-panel-animate`}
          >
            {/* User Identity Header (No passwords or internal DB IDs) */}
            <div className="px-3.5 py-3 bg-[#F5F7FB] border-b border-[#E2E8F0] flex items-center space-x-2.5">
              <UserAvatar user={user} size="md" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#172033] truncate">{user.full_name}</div>
                <div className="text-[11px] font-mono text-[#64748B] truncate">{user.user_id}</div>
                <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${isAdminUser ? 'bg-blue-50 text-[#2563EB] border-blue-200' : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'}`}>
                  {roleLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-200/60 transition cursor-pointer"
                title={t('Close')}
              >
                <Icon name="x" className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Language & Two-Mode Theme Preferences */}
            <div className="p-3.5 border-b border-[#E2E8F0]">
              <PreferencesControls compact={true} />
            </div>

            {/* Navigation & Sign Out Actions */}
            <div className="p-1.5 text-xs space-y-0.5">
              <button
                id="admin-panel-my-profile"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProfile();
                }}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-left text-[#172033] hover:bg-[#F5F7FB] font-semibold transition cursor-pointer"
              >
                <Icon name="user" className="w-4 h-4 text-[#64748B]" />
                <span>{t('My Profile')}</span>
              </button>

              {onOpenSettings && (
                <button
                  id="admin-panel-settings"
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-left text-[#172033] hover:bg-[#F5F7FB] font-semibold transition cursor-pointer"
                >
                  <Icon name="settings" className="w-4 h-4 text-[#64748B]" />
                  <span>{t('General Settings')}</span>
                </button>
              )}

              <button
                id="admin-panel-logout"
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-left text-[#DC2626] hover:bg-red-50 font-semibold transition cursor-pointer"
              >
                <Icon name="log-out" className="w-4 h-4" />
                <span>{t('Logout')}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// --- AUTOMOTIVE ENGINEERING SVG ICON SYSTEM (1.5px Stroke, Zero Emojis) ---
const Icon = ({ name, className = "w-5 h-5", strokeWidth = 1.6, ...props }) => {
  switch (name) {
    case 'brand-emblem':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" d="M12 3v6m0 6v6M3 12h6m6 0h6" />
          <path strokeLinecap="round" d="M5.636 5.636l4.243 4.243m4.242 4.242l4.243 4.243M5.636 18.364l4.243-4.243m4.242-4.242l4.243-4.243" />
        </svg>
      );
    case 'layout-grid':
    case 'dashboard':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case 'radar':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          <circle cx="12" cy="11" r="4" strokeDasharray="3 3" />
        </svg>
      );
    case 'cpu':
    case 'sensors':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path strokeLinecap="round" d="M9 1v3m6-3v3m-6 17v3m6-3v3M1 9h3m-3 6h3m17-6h3m-3 6h3" />
        </svg>
      );
    case 'shield-check':
    case 'safety':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      );
    case 'activity':
    case 'analytics':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case 'file-text':
    case 'logs':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    case 'circuit-board':
    case 'pinouts':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <path strokeLinecap="round" d="M8 2v4m8-4v4M8 18v4m8-4v4M2 8h4m-4 8h4m14-8h4m-14 8h4" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case 'sliders':
    case 'thresholds':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      );
    case 'settings':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'terminal':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'server':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="2" y="3" width="20" height="7" rx="2" />
          <rect x="2" y="14" width="20" height="7" rx="2" />
          <path strokeLinecap="round" d="M6 6.5h.01M6 17.5h.01" />
        </svg>
      );
    case 'eye':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      );
    case 'eye-off':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
        </svg>
      );
    case 'motor':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" d="M12 3v3m0 12v3M3 12h3m12 0h3" />
        </svg>
      );
    case 'usb':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      );
    case 'bell':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      );
    case 'volume-2':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M17.95 6.05a8 8 0 010 11.9M6.5 9H4a1 1 0 00-1 1v4a1 1 0 001 1h2.5l4.5 4.5V4.5L6.5 9z" />
        </svg>
      );
    case 'volume-x':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 9H4a1 1 0 00-1 1v4a1 1 0 001 1h2.5l4.5 4.5V4.5L6.5 9zm10.5 2l4 4m0-4l-4 4" />
        </svg>
      );
    case 'alert-triangle':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
    case 'arrow-left':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      );
    case 'chevron-left':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      );
    case 'chevron-right':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      );
    case 'menu':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case 'x':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    case 'download':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      );
    case 'map-pin':
    case 'location':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'navigation':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <polygon points="3 11 22 2 13 21 11 13 3 11" strokeLinejoin="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" strokeLinejoin="round" />
        </svg>
      );
    case 'satellite':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 3l2 2-7 7-2-2 7-7zm-4 4l-2 2m9-3l2 2m-8 6l2 2m4-4l2 2M3 21l3-3m0 0a5 5 0 017-7l2 2a5 5 0 01-7 7l-2-2z" />
        </svg>
      );
    case 'bell-ring':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          <path strokeLinecap="round" d="M4 4l2 2m14-2l-2 2" />
        </svg>
      );
    case 'check-circle':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'check-check':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L7 17l-5-5m16-5l-8 8" />
        </svg>
      );
    case 'filter':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" strokeLinejoin="round" />
        </svg>
      );
    case 'radio':
    case 'wifi':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="2" />
          <path strokeLinecap="round" d="M16.24 7.76a6 6 0 010 8.49m-8.48-.01a6 6 0 010-8.49m12.72-4.24a10 10 0 010 16.98m-16.96 0a10 10 0 010-16.98" />
        </svg>
      );
    case 'info':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" strokeWidth={strokeWidth * 1.5} strokeLinecap="round" />
        </svg>
      );
    case 'rotate-cw':
    case 'refresh-cw':
    case 'refresh':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <polyline points="23 4 23 10 17 10" strokeLinejoin="round" />
          <path strokeLinecap="round" d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
        </svg>
      );
    case 'check':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'user':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case 'users':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M23 21v-2a4 4 0 00-3-3.87m-4-12a4 4 0 010 7.75" />
        </svg>
      );
    case 'lock':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" />
        </svg>
      );
    case 'log-out':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4m7 14l5-5-5-5m5 5H9" />
        </svg>
      );
    case 'camera':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case 'play':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <polygon points="5 3 19 12 5 21 5 3" strokeLinejoin="round" />
        </svg>
      );
    case 'square':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
        </svg>
      );
    case 'chevron-down':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      );
    case 'external-link':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3" />
        </svg>
      );
    case 'hand':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V4.5a1.5 1.5 0 013 0v7m0-7a1.5 1.5 0 013 0v7" />
        </svg>
      );
    case 'sun':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="4" />
          <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
        </svg>
      );
    case 'moon':
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
      );
    default:
      return (
        <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
};

// --- CENTRALIZED STATUS RESOLUTION & REUSABLE INDICATORS ---
const _resolveStatusKey = (rawStatus) => {
  const upper = String(rawStatus || 'OFFLINE').toUpperCase().trim();
  if (['SAFE', 'ACTIVE', 'CONFIRMED', 'NORMAL', 'OPEN', 'CLEAR', 'RUNNING', 'CONNECTED', 'READY', 'RECOVERY', 'OK', 'LOCKED', 'SAFE DISTANCE'].includes(upper)) {
    return 'SAFE';
  }
  if (['WARNING', 'WARN', 'REDUCED', 'CAUTION', 'CLOSED', 'DROWSINESS WARNING', 'ALCOHOL WARNING', 'GAS WARNING', 'VIBRATION WARNING', 'WARNING DISTANCE', 'UNDER TESTING', 'OPTIONAL', 'ALCOHOL', 'GAS', 'AWAITING', 'ATTENTION REQUIRED', 'REQUIRES CONFIGURATION', 'THRESHOLD REQUIRES CONFIG'].includes(upper)) {
    return 'WARNING';
  }
  if (['CRITICAL', 'DANGER', 'CRITICAL DISTANCE', 'STOPPED', 'PROLONGED CLOSURE', 'OBSTACLE', 'EYE_CLOSED', 'ACCIDENT', 'IMPACT', 'OBJECT DETECTED', 'OBJECT AHEAD', 'ACTIVE (ON)', 'ERROR', 'CRITICAL ALERT'].includes(upper)) {
    return 'CRITICAL';
  }
  if (['CONNECTING', 'RECONNECTING', 'AWAITING SENSOR DATA', 'WAITING FOR DATA'].includes(upper)) {
    return 'CONNECTING';
  }
  return 'OFFLINE';
};

// --- LIVE ANIMATION HOOKS & REUSABLE VISUAL PRIMITIVES ---
const useDocumentVisibility = () => {
  const [isVisible, setIsVisible] = useState(() => (typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true));

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncVisibility = () => {
      const visible = document.visibilityState !== 'hidden';
      setIsVisible(visible);
      document.body.classList.toggle('ds-page-hidden', !visible);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      document.body.classList.remove('ds-page-hidden');
    };
  }, []);

  return isVisible;
};

const useValueChangeHighlight = (value, active = true, durationMs = 520) => {
  const [highlighted, setHighlighted] = useState(false);
  const prevRef = useRef(undefined);
  const timerRef = useRef(null);

  useEffect(() => {
    const isValid = value !== null && value !== undefined && !Number.isNaN(value);
    const reduced = window.DriverSafeCore?.isReducedMotionPreferred
      ? window.DriverSafeCore.isReducedMotionPreferred()
      : false;

    if (!active || !isValid) {
      prevRef.current = undefined;
      setHighlighted(false);
      return;
    }

    if (prevRef.current !== undefined && prevRef.current !== value && !reduced) {
      setHighlighted(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setHighlighted(false);
      }, durationMs);
    }
    prevRef.current = value;
  }, [value, active, durationMs]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return highlighted;
};

// Displays real updated values cleanly with a brief non-distracting highlight (no artificial counting)
const AnimatedNumber = React.memo(({ value, formatter, active = true, fallback = '--', className = '' }) => {
  const highlighted = useValueChangeHighlight(value, active);
  const hasVal = active && value !== null && value !== undefined && !(typeof value === 'number' && !Number.isFinite(value));
  const text = hasVal ? (formatter ? formatter(value) : String(value)) : fallback;
  return (
    <span className={`inline-block transition-colors duration-200 ${highlighted ? 'ds-value-highlight px-1 -mx-1' : ''} ${className}`}>
      {text}
    </span>
  );
});

// Smooth progress bar driven strictly by real readings and centralized statusColors
const AnimatedSensorBar = React.memo(({
  value,
  max = 1023,
  threshold = null,
  evaluation,
  percentOverride = null,
  active = true,
  heightClass = 'h-1.5',
  className = ''
}) => {
  const paletteMap = (window.DriverSafeCore && window.DriverSafeCore.statusColors) || statusColors;
  const calcPct = (window.DriverSafeCore && window.DriverSafeCore.computeNormalizedPercent) || computeNormalizedPercent;
  const token = evaluation?.palette || paletteMap.OFFLINE;
  const isOffline = !active || !evaluation || evaluation.state === 'OFFLINE' || evaluation.state === 'CONNECTING';

  let widthPct = 0;
  if (!isOffline) {
    if (percentOverride !== null && percentOverride !== undefined && Number.isFinite(Number(percentOverride))) {
      widthPct = Math.max(0, Math.min(100, Number(percentOverride)));
    } else {
      const normalized = calcPct(value, max);
      widthPct = normalized !== null ? normalized : 0;
    }
  }

  const threshPct = threshold !== null && threshold !== undefined && Number.isFinite(Number(threshold)) && max > 0
    ? Math.max(2, Math.min(98, (Number(threshold) / Number(max)) * 100))
    : null;

  return (
    <div className={`relative w-full bg-slate-200 rounded-full overflow-hidden ${heightClass} ${className}`}>
      <div
        className={`h-full rounded-full ds-bar-fill ${isOffline ? paletteMap.OFFLINE.barClass : token.barClass}`}
        style={{ width: `${widthPct}%` }}
      />
      {threshPct !== null && (
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-slate-500/45 pointer-events-none"
          style={{ left: `${threshPct}%` }}
        />
      )}
    </div>
  );
});

// Reusable Smart Status Indicator component driven by centralized statusColors
const StatusIndicator = React.memo(({
  state,
  status,
  evaluation,
  label,
  showDot = true,
  animate = false,
  size = 'sm',
  variant = 'pill',
  className = '',
  title
}) => {
  const { t } = useI18n();
  const paletteMap = (window.DriverSafeCore && window.DriverSafeCore.statusColors) || statusColors;
  const resolvedKey = evaluation?.state && paletteMap[evaluation.state]
    ? evaluation.state
    : _resolveStatusKey(state || status || 'OFFLINE');
  const token = paletteMap[resolvedKey] || paletteMap.OFFLINE;
  const displayLabel = label || evaluation?.badgeLabel || evaluation?.label || status || token.label;

  const sizeCls = size === 'xs'
    ? 'px-2 py-0.5 text-[11px]'
    : size === 'md'
      ? 'px-3 py-1 text-xs'
      : 'px-2.5 py-0.5 text-xs';

  const pulseCls = resolvedKey === 'CONNECTING'
    ? 'ds-pulse-connecting'
    : (animate && resolvedKey === 'SAFE' ? 'ds-pulse-live' : '');

  const resolvedTitle = title || (evaluation?.configRequired && evaluation?.configNote ? t(evaluation.configNote) : undefined);

  if (variant === 'dot') {
    return (
      <span
        data-status={resolvedKey}
        title={resolvedTitle}
        className={`inline-flex items-center space-x-1.5 ds-status-pill ${className}`}
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ds-status-dot ${token.dotClass} ${pulseCls}`}></span>
        {displayLabel ? <span className={`text-xs font-semibold ${token.textClass}`}>{t(displayLabel)}</span> : null}
      </span>
    );
  }

  return (
    <span
      data-status={resolvedKey}
      title={resolvedTitle}
      className={`inline-flex items-center rounded-full font-semibold border whitespace-nowrap shrink-0 ds-status-pill ${sizeCls} ${token.badgeClass} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 mr-1.5 rounded-full shrink-0 ds-status-dot ${token.dotClass} ${pulseCls}`}></span>}
      <span>{t(displayLabel)}</span>
    </span>
  );
});

// --- STATUS BADGE (Centralized Smart Color backed) ---
const StatusBadge = React.memo(({ status, evaluation, label, size = 'xs', showDot = true, animate = false, className = '' }) => {
  if (evaluation) {
    return (
      <StatusIndicator
        evaluation={evaluation}
        label={label}
        size={size}
        showDot={showDot}
        animate={animate}
        className={className}
      />
    );
  }
  const normalizedLabel = status === 'Confirmed'
    ? 'Active'
    : status === 'Under Testing'
      ? 'Optional'
      : status === 'Pending Integration'
        ? 'Not Connected'
        : status;
  return (
    <StatusIndicator
      status={status}
      label={label || normalizedLabel || 'Not Connected'}
      size={size}
      showDot={showDot}
      animate={animate}
      className={className}
    />
  );
});

// --- OPERATIONAL STATE PILL (Centralized Smart Color backed) ---
const OpStatePill = React.memo(({ state, evaluation, label, animate = false }) => {
  if (evaluation) {
    return <StatusIndicator evaluation={evaluation} label={label} showDot={true} animate={animate} size="sm" />;
  }
  const upper = String(state || 'STANDBY').toUpperCase().trim();
  let resolvedState = _resolveStatusKey(upper);
  let resolvedLabel = label || state;

  if (upper === 'SAFE' || upper === 'SAFE DISTANCE') resolvedLabel = label || (upper === 'SAFE DISTANCE' ? 'Safe Distance' : 'Safe');
  else if (upper === 'RUNNING') resolvedLabel = label || 'Running';
  else if (upper === 'ACTIVE (ON)') { resolvedState = 'SAFE'; resolvedLabel = label || 'Active'; }
  else if (upper === 'OPEN') { resolvedState = 'SAFE'; resolvedLabel = label || 'Normal'; }
  else if (upper === 'CLEAR') { resolvedState = 'SAFE'; resolvedLabel = label || 'Clear'; }
  else if (upper === 'STANDBY') resolvedLabel = label || 'Standby';
  else if (upper === 'NO DATA') resolvedLabel = label || 'No Data';
  else if (upper === 'OFF' || upper === 'STANDBY (OFF)') resolvedLabel = label || 'Off';
  else if (upper === 'DISCONNECTED' || upper === 'NOT CONNECTED') resolvedLabel = label || 'Not Connected';
  else if (upper === 'STOPPED') resolvedLabel = label || 'Stopped';
  else if (upper === 'CRITICAL') resolvedLabel = label || 'Critical Alert';
  else if (upper === 'DANGER') resolvedLabel = label || 'Danger';
  else if (upper === 'PROLONGED CLOSURE') resolvedLabel = label || 'Drowsiness Alert';
  else if (upper === 'WARNING') resolvedLabel = label || 'Warning';
  else if (upper === 'CAUTION' || upper === 'NO ECHO') resolvedLabel = label || 'Caution';
  else if (upper === 'REDUCED') resolvedLabel = label || 'Reduced';
  else if (upper === 'CLOSED') resolvedLabel = label || 'Eyes Closed';
  else if (upper === 'CONNECTING' || upper === 'RECONNECTING') resolvedLabel = label || 'Connecting';

  return <StatusIndicator state={resolvedState} label={resolvedLabel} showDot={true} animate={animate} size="sm" />;
});

// --- ALERT PRIORITY & SMS DELIVERY BADGES (Intelligent Alert System) ---
const AlertPriorityBadge = React.memo(({ priority, size = 'xs' }) => {
  const p = String(priority || 'INFO').toUpperCase();
  const mappedState = p === 'CRITICAL' ? 'CRITICAL' : (p === 'WARNING' || p === 'WARN' ? 'WARNING' : 'CONNECTING');
  const label = p === 'CRITICAL' ? 'Critical' : (p === 'WARNING' || p === 'WARN' ? 'Warning' : 'Info');
  return <StatusIndicator state={mappedState} label={label} size={size} showDot={true} />;
});

const SmsDeliveryBadge = React.memo(({ status, size = 'xs' }) => {
  const getMeta = (window.DriverSafeCore && window.DriverSafeCore.getSmsStatusBadgeMeta) || getSmsStatusBadgeMeta;
  const meta = getMeta(status);
  if (meta.key === 'NOT_REQUIRED') return null;
  return (
    <StatusIndicator
      state={meta.state}
      label={meta.label}
      size={size}
      animate={meta.key === 'PENDING'}
    />
  );
});

// --- SENSOR HEALTH MONITORING & DIAGNOSTICS COMPONENTS (Improvement 4) ---
const SensorHealthBadge = React.memo(({ healthState = 'OFFLINE', size = 'xs' }) => {
  const map = (window.DriverSafeCore && window.DriverSafeCore.HEALTH_STATE_COLOR_MAP) || {
    ONLINE: { colorKey: 'SAFE', label: 'ONLINE' },
    OFFLINE: { colorKey: 'OFFLINE', label: 'OFFLINE' },
    STALE: { colorKey: 'WARNING', label: 'STALE' },
    'INVALID DATA': { colorKey: 'CRITICAL', label: 'INVALID DATA' },
    CONNECTING: { colorKey: 'CONNECTING', label: 'CONNECTING' },
    'NOT CONFIGURED': { colorKey: 'OFFLINE', label: 'NOT CONFIGURED' }
  };
  const key = String(healthState || 'OFFLINE').toUpperCase();
  const meta = map[key] || map.OFFLINE;
  return (
    <StatusIndicator
      state={meta.colorKey}
      label={key}
      size={size}
      animate={key === 'CONNECTING'}
      showDot={true}
    />
  );
});

const _formatAgeRelative = (ms) => {
  if (ms === null || ms === undefined || !Number.isFinite(Number(ms))) return '--';
  const sec = Math.max(0, Number(ms) / 1000);
  if (sec < 1) return `${Math.round(Number(ms))}ms`;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const min = Math.floor(sec / 60);
  const rem = Math.round(sec % 60);
  return `${min}m ${rem}s`;
};

const _formatTimestampLocal = (tsMs) => {
  if (!tsMs || !Number.isFinite(Number(tsMs))) return null;
  try {
    return new Date(Number(tsMs)).toLocaleTimeString();
  } catch (e) {
    return null;
  }
};

const HardwareHealthOverviewPanel = React.memo(({
  diagnostics,
  serialConnected = false,
  selectedPort = 'COM5',
  onOpenDiagnostics = null,
  compact = false
}) => {
  const { t } = useI18n();
  const core = window.DriverSafeCore || {};
  const paletteMap = core.statusColors || statusColors;
  const diag = diagnostics || { controller: { state: 'OFFLINE', badgeLabel: 'Disconnected' }, sensors: [], summary: {}, now: Date.now() };
  const summary = diag.summary || {};
  const controller = diag.controller || { state: 'OFFLINE', badgeLabel: 'Disconnected' };
  const sensors = Array.isArray(diag.sensors) ? diag.sensors : [];
  const totalConfigured = summary.totalConfigured ?? 0;
  const onlineCount = summary.onlineCount ?? 0;
  const offlineCount = summary.offlineCount ?? 0;
  const staleCount = summary.staleCount ?? 0;
  const invalidCount = summary.invalidCount ?? 0;
  const availabilityPct = summary.availabilityPct ?? 0;
  const lastSuccessStr = _formatTimestampLocal(summary.lastSuccessfulAt);
  const lastSuccessAge = summary.lastSuccessfulAt ? _formatAgeRelative(Math.max(0, (diag.now || Date.now()) - summary.lastSuccessfulAt)) : null;

  const availState = totalConfigured > 0 && onlineCount === totalConfigured
    ? 'SAFE'
    : (invalidCount > 0 || (onlineCount === 0 && totalConfigured > 0 && controller.state === 'SAFE'))
      ? 'CRITICAL'
      : (staleCount > 0 || (onlineCount > 0 && onlineCount < totalConfigured))
        ? 'WARNING'
        : controller.state === 'CONNECTING'
          ? 'CONNECTING'
          : 'OFFLINE';
  const availPal = paletteMap[availState] || paletteMap.OFFLINE;

  return (
    <div id="hardware-health-overview-panel" className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg border ds-status-icon ${availPal.iconClass}`}>
            <Icon name="activity" className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[#172033]">{t('Hardware Health Overview')}</h3>
            <p className="text-xs text-[#64748B]">
              {serialConnected
                ? `${t('Controller USB Connected')} (${selectedPort || 'USB'})`
                : t('Controller USB Disconnected')} • {t('Last Successful Communication')}:{' '}
              <span className="font-mono font-medium text-[#172033]">
                {lastSuccessStr ? `${lastSuccessStr} (${lastSuccessAge})` : t('No Communication Yet')}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <StatusIndicator
            state={availState}
            label={`${t('Availability')}: ${availabilityPct}%`}
            size="sm"
            animate={controller.state === 'SAFE' && availabilityPct > 0}
          />
          {onOpenDiagnostics && (
            <button
              type="button"
              id="btn-open-diagnostics"
              onClick={onOpenDiagnostics}
              className="px-3 py-1.5 rounded-lg bg-[#F5F7FB] hover:bg-slate-200/70 border border-[#E2E8F0] text-xs font-semibold text-[#172033] transition cursor-pointer"
            >
              {t('Open Diagnostics')} →
            </button>
          )}
        </div>
      </div>

      {/* Health Summary KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
        <div className="bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg p-3" data-health-kpi="configured">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Configured Sensors')}</div>
          <div className="text-lg font-bold text-[#172033] mt-0.5 tabular-nums">{totalConfigured}</div>
        </div>
        <div className={`rounded-lg p-3 border ds-status-surface ${onlineCount > 0 ? paletteMap.SAFE.surfaceClass : 'bg-[#F5F7FB] border-[#E2E8F0]'}`} data-health-kpi="online">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Online Sensors')}</div>
          <div className={`text-lg font-bold mt-0.5 tabular-nums ${onlineCount > 0 ? paletteMap.SAFE.textClass : 'text-[#64748B]'}`}>{onlineCount}</div>
        </div>
        <div className="bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg p-3" data-health-kpi="offline">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Offline Sensors')}</div>
          <div className="text-lg font-bold text-[#64748B] mt-0.5 tabular-nums">{offlineCount}</div>
        </div>
        <div className={`rounded-lg p-3 border ds-status-surface ${staleCount > 0 ? paletteMap.WARNING.surfaceClass : 'bg-[#F5F7FB] border-[#E2E8F0]'}`} data-health-kpi="stale">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Stale Sensors')}</div>
          <div className={`text-lg font-bold mt-0.5 tabular-nums ${staleCount > 0 ? paletteMap.WARNING.textClass : 'text-[#64748B]'}`}>{staleCount}</div>
        </div>
        <div className={`rounded-lg p-3 border ds-status-surface ${invalidCount > 0 ? paletteMap.CRITICAL.surfaceClass : 'bg-[#F5F7FB] border-[#E2E8F0]'}`} data-health-kpi="invalid">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Invalid Sensors')}</div>
          <div className={`text-lg font-bold mt-0.5 tabular-nums ${invalidCount > 0 ? paletteMap.CRITICAL.textClass : 'text-[#64748B]'}`}>{invalidCount}</div>
        </div>
        <div className={`rounded-lg p-3 border ds-status-surface ${availPal.surfaceClass}`} data-health-kpi="availability">
          <div className="text-[11px] font-medium text-[#64748B]">{t('Sensor Availability')}</div>
          <div className={`text-lg font-bold mt-0.5 tabular-nums ${availPal.textClass}`}>{availabilityPct}%</div>
        </div>
      </div>

      {/* Quick Per-Sensor Strip in Compact Overview */}
      {compact && sensors.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {sensors.map(s => (
            <button
              key={s.key}
              type="button"
              onClick={onOpenDiagnostics || undefined}
              data-overview-sensor-health={s.key}
              data-health-state={s.healthState}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition ${onOpenDiagnostics ? 'cursor-pointer hover:border-blue-300' : ''} bg-[#F5F7FB] border-[#E2E8F0]`}
            >
              <span className="font-semibold text-[#172033]">{t(s.name)}</span>
              <span className="font-mono text-[10px] text-[#64748B]">({s.pin})</span>
              <SensorHealthBadge healthState={s.healthState} size="xs" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

const SensorDiagnosticsView = React.memo(({
  diagnostics,
  serialConnected = false,
  serialState = 'DISCONNECTED',
  selectedPort = 'COM5',
  baudRate = 115200,
  packetsReceived = 0,
  droppedPackets = 0,
  diagnosticsConfig = { staleTimeoutMs: 3500, offlineTimeoutMs: 7000, ultrasonicConfigured: false },
  isAdmin = false,
  savingConfig = false,
  onSaveDiagnosticsConfig
}) => {
  const { t } = useI18n();
  const [healthFilter, setHealthFilter] = useState('ALL');
  const [draftStaleMs, setDraftStaleMs] = useState(diagnosticsConfig?.staleTimeoutMs || 3500);
  const [draftOfflineMs, setDraftOfflineMs] = useState(diagnosticsConfig?.offlineTimeoutMs || 7000);
  const [draftUsCfg, setDraftUsCfg] = useState(Boolean(diagnosticsConfig?.ultrasonicConfigured));
  const staleInputRef = useRef(null);
  const offlineInputRef = useRef(null);
  const usCheckRef = useRef(null);

  useEffect(() => {
    setDraftStaleMs(diagnosticsConfig?.staleTimeoutMs || 3500);
    setDraftOfflineMs(diagnosticsConfig?.offlineTimeoutMs || 7000);
    setDraftUsCfg(Boolean(diagnosticsConfig?.ultrasonicConfigured));
  }, [diagnosticsConfig?.staleTimeoutMs, diagnosticsConfig?.offlineTimeoutMs, diagnosticsConfig?.ultrasonicConfigured]);

  const sensors = Array.isArray(diagnostics?.sensors) ? diagnostics.sensors : [];
  const filteredSensors = useMemo(() => {
    if (healthFilter === 'ALL') return sensors;
    return sensors.filter(s => s.healthState === healthFilter);
  }, [sensors, healthFilter]);

  const formatLastValidDisplay = (s) => {
    if (s.lastValidValue === null || s.lastValidValue === undefined) return t('No Data');
    if (s.key === 'ir') {
      return Number(s.lastValidValue) === 1 ? `1 (${t('Object Detected')})` : `0 (${t('Clear')})`;
    }
    if (s.key === 'vibration') {
      return Number(s.lastValidValue) === 1 ? `1 (${t('Impact')})` : `0 (${t('Normal')})`;
    }
    if (s.key === 'ultrasonic') {
      return `${Number(s.lastValidValue).toFixed(1)} cm`;
    }
    return `${s.lastValidValue}`;
  };

  return (
    <div id="sensor-diagnostics-view" className="space-y-6">
      <HardwareHealthOverviewPanel
        diagnostics={diagnostics}
        serialConnected={serialConnected}
        selectedPort={selectedPort}
        compact={false}
      />

      {/* Controller Link vs Sensor Telemetry Distinction Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-base font-bold text-[#172033]">{t('Sensor Diagnostics')}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              USB Link: <span className="font-semibold text-[#172033]">{serialConnected ? `${t('Connected')} (${selectedPort} @ ${baudRate})` : `${serialState}`}</span> • Valid Packets: <span className="font-mono">{packetsReceived}</span> • Malformed Frames: <span className="font-mono">{droppedPackets}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {['ALL', 'ONLINE', 'OFFLINE', 'STALE', 'INVALID DATA', 'NOT CONFIGURED'].map(fKey => (
              <button
                key={fKey}
                type="button"
                onClick={() => setHealthFilter(fKey)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${healthFilter === fKey ? 'bg-[#2563EB] text-white' : 'bg-[#F5F7FB] text-[#64748B] hover:text-[#172033] border border-[#E2E8F0]'}`}
              >
                {fKey === 'ALL' ? t('All') : t(fKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Per-Sensor Diagnostic Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          {filteredSensors.map(s => {
            const lastRxStr = _formatTimestampLocal(s.lastReceivedAt);
            const lastValidStr = _formatTimestampLocal(s.lastValidAt);
            const ageStr = s.ageMs !== null && s.ageMs !== undefined ? _formatAgeRelative(s.ageMs) : null;
            return (
              <div
                key={s.key}
                data-diag-sensor={s.key}
                data-health-state={s.healthState}
                className={`p-4 rounded-xl border ds-status-surface ${s.palette?.surfaceClass || 'bg-[#F5F7FB] border-[#E2E8F0]'}`}
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-[#172033]">{t(s.name)}</h4>
                      <span className="px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[11px] font-mono font-bold text-[#2563EB]">
                        {s.pin}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      {s.signalType} • Domain: <span className="font-mono">{s.validDomain}</span>
                    </div>
                  </div>
                  <SensorHealthBadge healthState={s.healthState} size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs">
                  <div>
                    <div className="text-[11px] text-[#64748B]">{t('Last Received')}</div>
                    <div className="font-mono font-semibold text-[#172033] mt-0.5">
                      {lastRxStr || t('Never')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">{t('Last Valid Reading')}</div>
                    <div className="font-mono font-semibold text-[#172033] mt-0.5" data-last-valid={s.key}>
                      {formatLastValidDisplay(s)}
                      {lastValidStr && (
                        <span className="block text-[10px] font-normal text-[#64748B]">
                          {lastValidStr}{ageStr ? ` (${ageStr})` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">{t('Data Timeout Status')}</div>
                    <div className={`font-semibold mt-0.5 ${s.healthState === 'INVALID DATA' ? 'text-[#DC2626]' : s.healthState === 'STALE' ? 'text-[#EA580C]' : 'text-[#172033]'}`}>
                      {t(s.timeoutStatus)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">{t('Error Count')}</div>
                    <div className="font-mono font-semibold text-[#172033] mt-0.5" data-error-count={s.key}>
                      {s.errorCount}
                      {s.lastErrorReason && (
                        <span className="block text-[10px] font-sans font-normal text-[#DC2626] truncate" title={s.lastErrorReason}>
                          {s.lastErrorReason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
                  <span className="font-semibold text-[#172033]">{t('Troubleshooting Guidance')}: </span>
                  <span>{s.troubleshooting}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configurable Diagnostic Timeouts & Optional Ultrasonic Setting */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">{t('Timeout & Module Configuration')}</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isAdmin
                ? t('Adjust stale and offline timeout thresholds and mark optional Ultrasonic hardware active when installed.')
                : t('Administrator privileges required to alter timeout and hardware configuration.')}
            </p>
          </div>
          {!isAdmin && (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[#64748B] border border-[#E2E8F0] text-[11px] font-semibold">
              {t('Read-Only')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs">
          <div className="bg-[#F5F7FB] p-3.5 rounded-xl border border-[#E2E8F0]">
            <label htmlFor="diag-stale-ms" className="block font-semibold text-[#172033] mb-1">
              {t('Stale Timeout')} (ms)
            </label>
            <input
              ref={staleInputRef}
              id="diag-stale-ms"
              type="number"
              min="1000"
              max="60000"
              step="500"
              disabled={!isAdmin}
              value={draftStaleMs}
              onChange={(e) => setDraftStaleMs(Math.max(1000, parseInt(e.target.value || '3500', 10)))}
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-mono disabled:opacity-60"
            />
          </div>

          <div className="bg-[#F5F7FB] p-3.5 rounded-xl border border-[#E2E8F0]">
            <label htmlFor="diag-offline-ms" className="block font-semibold text-[#172033] mb-1">
              {t('Offline Timeout')} (ms)
            </label>
            <input
              ref={offlineInputRef}
              id="diag-offline-ms"
              type="number"
              min="2000"
              max="120000"
              step="500"
              disabled={!isAdmin}
              value={draftOfflineMs}
              onChange={(e) => setDraftOfflineMs(Math.max(2000, parseInt(e.target.value || '7000', 10)))}
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-mono disabled:opacity-60"
            />
          </div>

          <div className="bg-[#F5F7FB] p-3.5 rounded-xl border border-[#E2E8F0] flex flex-col justify-between">
            <div>
              <div className="font-semibold text-[#172033] mb-1">{t('Ultrasonic Module Configured')}</div>
              <div className="text-[11px] text-[#64748B]">HC-SR04 (D11 / D12)</div>
            </div>
            <label className="mt-2 inline-flex items-center space-x-2 cursor-pointer">
              <input
                ref={usCheckRef}
                id="diag-us-configured"
                type="checkbox"
                disabled={!isAdmin}
                checked={Boolean(draftUsCfg)}
                onChange={(e) => setDraftUsCfg(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] disabled:opacity-60"
              />
              <span className="font-semibold text-[#172033]">
                {draftUsCfg ? t('Configured') : t('Not Configured')}
              </span>
            </label>
          </div>
        </div>

        {isAdmin && onSaveDiagnosticsConfig && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              id="btn-save-diag-config"
              disabled={savingConfig}
              onClick={() => {
                const liveStale = Math.max(1000, parseInt(staleInputRef.current?.value || draftStaleMs || '3500', 10));
                const liveOffline = Math.max(liveStale + 500, parseInt(offlineInputRef.current?.value || draftOfflineMs || '7000', 10));
                const liveUs = usCheckRef.current ? Boolean(usCheckRef.current.checked) : Boolean(draftUsCfg);
                onSaveDiagnosticsConfig({
                  staleTimeoutMs: liveStale,
                  offlineTimeoutMs: liveOffline,
                  ultrasonicConfigured: liveUs
                });
              }}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              {savingConfig ? t('Saving...') : t('Save Diagnostic Settings')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

// --- CLEAN DRIVE SYSTEM & CORE SAFETY SENSORS SECTION ---
const LiveHardwareActivitySection = React.memo(({
  telemetry,
  serialConnected = false,
  serialState = 'DISCONNECTED',
  dataState = 'NO_DATA',
  lastPacketTime = null,
  sensorHealth = null,
  thresholds = { mq3Alcohol: 400, mq135Gas: 400, eyeBlink: 300, ultrasonicWarnCm: 60, ultrasonicDangerCm: 30 },
  onTestBuzzer,
  onToggleMotorEnable = null
}) => {
  const { t } = useI18n();
  const isEsp32 = Boolean(
    String(telemetry?.controller_type || telemetry?.device || '').toUpperCase().includes('ESP32') ||
    Number(telemetry?.adc_max) === 4095
  );
  const maxAdc = isEsp32 ? 4095 : 1023;
  const paletteMap = (window.DriverSafeCore && window.DriverSafeCore.statusColors) || statusColors;
  const evalSensor = (window.DriverSafeCore && window.DriverSafeCore.getSensorStatus) || getSensorStatus;

  const sensorCtx = {
    telemetry,
    thresholds,
    serialConnected,
    serialState: serialState || (serialConnected ? 'CONNECTED' : 'DISCONNECTED'),
    dataState,
    lastPacketTime,
    sensorHealth
  };

  const activeChannels = [
    telemetry.eye_raw,
    telemetry.ir_obstacle,
    telemetry.mq3_raw,
    telemetry.mq135_raw,
    telemetry.vibration_raw,
    telemetry.ultrasonic?.connected ? telemetry.ultrasonic.distance_cm : null
  ].filter(v => v !== null && v !== undefined).length;

  const overallEval = evalSensor('overall', sensorCtx);
  const arduinoEval = evalSensor('arduino', sensorCtx);
  const motorEval = evalSensor('motor', sensorCtx);
  const buzzerEval = evalSensor('buzzer', sensorCtx);
  const eyeEval = evalSensor('eye', sensorCtx);
  const irEval = evalSensor('ir', sensorCtx);
  const mq3Eval = evalSensor('mq3', sensorCtx);
  const mq135Eval = evalSensor('mq135', sensorCtx);
  const vibEval = evalSensor('vibration', sensorCtx);
  const usEval = evalSensor('ultrasonic', sensorCtx);

  const motorPct = telemetry.motor_speed !== null && telemetry.motor_speed !== undefined
    ? Math.min(100, Math.round((telemetry.motor_speed / 150) * 100))
    : 0;
  const headerBadgeLabel = overallEval.state === 'CONNECTING'
    ? t('Connecting')
    : overallEval.state === 'OFFLINE'
      ? (serialConnected ? t('Waiting for Data') : t('Not Connected'))
      : t(formatSafetyConditionLabel(telemetry.alert, telemetry.motor_state));

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-5">
      {/* Clean Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-3 min-w-0">
          <div className={`p-2.5 rounded-lg border shrink-0 ds-status-icon ${overallEval.palette.iconClass}`}>
            <Icon name="shield-check" className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-base text-[#172033]">
              {t('Drive System & Safety Sensors')}
            </h3>
            <p className="text-xs text-[#64748B]">
              {t('Live vehicle protection status and active hardware sensor readings')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <StatusIndicator
            evaluation={overallEval}
            label={headerBadgeLabel}
            animate={arduinoEval.state === 'SAFE' || arduinoEval.state === 'CONNECTING'}
            size="md"
          />
        </div>
      </div>

      {/* Row 1: Drive Motor & Cabin Alert Buzzer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Drive Motor Card */}
        <div className="lg:col-span-2 bg-[#F5F7FB] rounded-xl p-4 sm:p-5 border border-[#E2E8F0] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="flex items-start space-x-3 min-w-0">
              <div className={`p-2.5 rounded-xl border shrink-0 ds-status-icon ${motorEval.palette.iconClass}`}>
                <Icon name="motor" className={`w-5 h-5 ${telemetry.motor_state === 'RUNNING' ? 'spin-motor' : ''}`} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-semibold text-sm text-[#172033]">{t('Drive Motor')}</h4>
                  <StatusIndicator evaluation={motorEval} />
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {t('Automatic safety speed & stop control')}
                </p>
              </div>
            </div>

            <div className="flex sm:block items-baseline justify-between sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B] font-medium">{t('Drive Output')}</div>
              <div className="text-2xl font-bold text-[#172033] tabular-nums">
                <AnimatedNumber
                  value={telemetry.motor_speed !== null && telemetry.motor_speed !== undefined ? motorPct : null}
                  active={arduinoEval.state === 'SAFE'}
                  formatter={(v) => `${v}%`}
                  fallback={t('No Data')}
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full ds-bar-fill ${motorEval.palette.barClass}`}
                style={{ width: `${motorPct}%` }}
              ></div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#64748B]">{t('Safety Reason')}:</span>
              <span className={`font-medium ${overallEval.state === 'CRITICAL' ? paletteMap.CRITICAL.textClass : overallEval.state === 'WARNING' ? paletteMap.WARNING.textClass : 'text-[#172033]'}`}>
                {t(formatFriendlyReason(telemetry.motor_reason, telemetry.alert, telemetry.motor_state))}
              </span>
            </div>
            {onToggleMotorEnable && arduinoEval.state === 'SAFE' && (
              <button
                id="btn-safe-motor-enable"
                type="button"
                disabled={overallEval.state === 'CRITICAL' && !telemetry.motor_enabled}
                onClick={() => onToggleMotorEnable(!telemetry.motor_enabled)}
                className={`px-3 py-1 rounded-lg font-semibold border transition cursor-pointer ${
                  telemetry.motor_enabled || telemetry.motor_state === 'RUNNING'
                    ? 'bg-slate-800 hover:bg-slate-900 text-white border-slate-700'
                    : overallEval.state === 'CRITICAL'
                      ? 'bg-red-50 text-red-400 border-red-200 cursor-not-allowed'
                      : 'bg-[#16A34A] hover:bg-emerald-700 text-white border-emerald-600'
                }`}
              >
                {(telemetry.motor_enabled || telemetry.motor_state === 'RUNNING') ? t('Disable Motor') : t('Safe Motor Enable')}
              </button>
            )}
          </div>
        </div>

        {/* Cabin Alert Buzzer Card */}
        <div className="bg-[#F5F7FB] rounded-xl p-4 sm:p-5 border border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${buzzerEval.palette.iconClass}`}>
                  <Icon name="bell" className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-[#172033]">{t('Cabin Alert Buzzer')}</h4>
                  <div className="text-xs text-[#64748B]">{t('Audible warning alarm')}</div>
                </div>
              </div>
              <StatusIndicator evaluation={buzzerEval} />
            </div>

            <div className="mt-4">
              <div className={`p-3 rounded-lg border text-center text-xs font-semibold ds-status-pill ${buzzerEval.palette.badgeClass}`}>
                {telemetry.buzzer === null || telemetry.buzzer === undefined || buzzerEval.state === 'OFFLINE' || buzzerEval.state === 'CONNECTING'
                  ? t(buzzerEval.badgeLabel)
                  : (telemetry.buzzer ? t('Audible Alarm Active') : t('Silent — Normal'))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="text-[#64748B]">{t('Audio Check')}</span>
            {onTestBuzzer ? (
              <button
                type="button"
                onClick={onTestBuzzer}
                className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-[#E2E8F0] text-[#172033] font-medium transition cursor-pointer"
              >
                {t('Test Sound')}
              </button>
            ) : (
              <span className="font-medium text-[#172033]">{t('Ready')}</span>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: 6 Standardized User-Friendly Safety Sensor Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {t('Safety Monitoring Channels')}
          </span>
          <span className="text-xs text-[#64748B] font-medium">
            {activeChannels > 0 && overallEval.state !== 'OFFLINE'
              ? t(`${activeChannels} of 6 Active`)
              : (serialState === 'CONNECTING' ? t('Connecting...') : serialConnected ? t('Waiting for Data') : t('Not Connected'))}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* 1. Driver Eye Monitoring */}
          {(() => {
            const hasLiveValue = eyeEval.state !== 'OFFLINE' && eyeEval.state !== 'CONNECTING' && telemetry.eye_raw !== null && telemetry.eye_raw !== undefined;
            return (
              <div data-sensor-card="eye" data-status={eyeEval.state} className={`p-4 rounded-xl border ds-status-surface ${eyeEval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${eyeEval.palette.iconClass}`}>
                      <Icon name={eyeEval.state === 'CRITICAL' || eyeEval.state === 'WARNING' ? 'eye-off' : 'eye'} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Driver Eye Monitoring')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Fatigue & drowsiness detection')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={eyeEval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold tabular-nums ${eyeEval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    {!hasLiveValue ? t(eyeEval.badgeLabel) : t(eyeEval.detail || eyeEval.label)}
                  </div>
                  <div className="text-xs font-mono text-[#64748B] tabular-nums">
                    <AnimatedNumber
                      value={hasLiveValue ? telemetry.eye_raw : null}
                      active={hasLiveValue}
                      formatter={(v) => t(`Level: ${v}`)}
                      fallback="--"
                    />
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar value={telemetry.eye_raw} max={maxAdc} threshold={thresholds.eyeBlink} evaluation={eyeEval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}

          {/* 2. Object Detection (IR) */}
          {(() => {
            const hasLiveValue = irEval.state !== 'OFFLINE' && irEval.state !== 'CONNECTING' && telemetry.ir_obstacle !== null && telemetry.ir_obstacle !== undefined;
            return (
              <div data-sensor-card="ir" data-status={irEval.state} className={`p-4 rounded-xl border ds-status-surface ${irEval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${irEval.palette.iconClass}`}>
                      <Icon name="radar" className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Object Detection')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Forward path collision check')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={irEval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold ${irEval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    <AnimatedNumber
                      value={hasLiveValue ? telemetry.ir_obstacle : null}
                      active={hasLiveValue}
                      formatter={() => t(irEval.detail)}
                      fallback={t(irEval.badgeLabel)}
                    />
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {!hasLiveValue ? '--' : (irEval.state === 'CRITICAL' ? t('Stop active') : t('Safe'))}
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar value={telemetry.ir_obstacle} max={1} percentOverride={hasLiveValue ? (irEval.state === 'CRITICAL' ? 100 : 12) : 0} evaluation={irEval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}

          {/* 3. Alcohol Detection (MQ-3) */}
          {(() => {
            const hasLiveValue = mq3Eval.state !== 'OFFLINE' && mq3Eval.state !== 'CONNECTING' && telemetry.mq3_raw !== null && telemetry.mq3_raw !== undefined;
            return (
              <div data-sensor-card="mq3" data-status={mq3Eval.state} className={`p-4 rounded-xl border ds-status-surface ${mq3Eval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${mq3Eval.palette.iconClass}`}>
                      <Icon name="alert-triangle" className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Alcohol Detection')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Driver breath & cabin vapor monitor')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={mq3Eval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold tabular-nums ${mq3Eval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    {!hasLiveValue ? t(mq3Eval.badgeLabel) : t(mq3Eval.detail)}
                  </div>
                  <div className="text-xs font-mono text-[#64748B] tabular-nums">
                    <AnimatedNumber
                      value={hasLiveValue ? telemetry.mq3_raw : null}
                      active={hasLiveValue}
                      formatter={(v) => t(`Reading: ${v}`)}
                      fallback="--"
                    />
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar data-sensor-bar="mq3" value={telemetry.mq3_raw} max={maxAdc} threshold={thresholds.mq3Alcohol} evaluation={mq3Eval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}

          {/* 4. Air Quality Monitoring (MQ-135) */}
          {(() => {
            const hasLiveValue = mq135Eval.state !== 'OFFLINE' && mq135Eval.state !== 'CONNECTING' && telemetry.mq135_raw !== null && telemetry.mq135_raw !== undefined;
            return (
              <div data-sensor-card="mq135" data-status={mq135Eval.state} className={`p-4 rounded-xl border ds-status-surface ${mq135Eval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${mq135Eval.palette.iconClass}`}>
                      <Icon name="activity" className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Air Quality Monitoring')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Cabin smoke & hazardous gas level')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={mq135Eval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold tabular-nums ${mq135Eval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    {!hasLiveValue ? t(mq135Eval.badgeLabel) : t(mq135Eval.detail)}
                  </div>
                  <div className="text-xs font-mono text-[#64748B] tabular-nums">
                    <AnimatedNumber
                      value={hasLiveValue ? telemetry.mq135_raw : null}
                      active={hasLiveValue}
                      formatter={(v) => t(`Index: ${v}`)}
                      fallback="--"
                    />
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar data-sensor-bar="mq135" value={telemetry.mq135_raw} max={maxAdc} threshold={thresholds.mq135Gas} evaluation={mq135Eval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}

          {/* 5. Vibration Detection (SW-420) */}
          {(() => {
            const hasLiveValue = vibEval.state !== 'OFFLINE' && vibEval.state !== 'CONNECTING' && telemetry.vibration_raw !== null && telemetry.vibration_raw !== undefined;
            const vibPct = hasLiveValue
              ? (vibEval.state === 'CRITICAL' ? 100 : (Number(telemetry.vibration_raw) > 1 ? Math.min(100, Math.round((Number(telemetry.vibration_raw) / 1023) * 100)) : 12))
              : 0;
            return (
              <div data-sensor-card="vibration" data-status={vibEval.state} className={`p-4 rounded-xl border ds-status-surface ${vibEval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${vibEval.palette.iconClass}`}>
                      <Icon name="shield-check" className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Vibration Detection')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Impact & collision shock monitor')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={vibEval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold ${vibEval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    <AnimatedNumber
                      value={hasLiveValue ? telemetry.vibration_raw : null}
                      active={hasLiveValue}
                      formatter={() => t(vibEval.detail)}
                      fallback={t(vibEval.badgeLabel)}
                    />
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {!hasLiveValue ? '--' : (vibEval.state === 'CRITICAL' ? t('Emergency stop') : t('Nominal'))}
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar data-sensor-bar="vibration" value={telemetry.vibration_raw} max={1023} threshold={thresholds.vibrationWarn} percentOverride={vibPct} evaluation={vibEval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}

          {/* 6. Obstacle Distance (Ultrasonic) */}
          {(() => {
            const hasLiveValue = usEval.state !== 'OFFLINE' && usEval.state !== 'CONNECTING' && telemetry.ultrasonic?.connected && telemetry.ultrasonic?.distance_cm !== null;
            const dist = hasLiveValue ? telemetry.ultrasonic.distance_cm : null;
            return (
              <div data-sensor-card="ultrasonic" data-status={usEval.state} className={`p-4 rounded-xl border ds-status-surface ${usEval.palette.surfaceClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ds-status-icon ${usEval.palette.iconClass}`}>
                      <Icon name="compass" className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172033] truncate">{t('Obstacle Distance')}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{t('Forward proximity clearance')}</div>
                    </div>
                  </div>
                  <StatusBadge evaluation={usEval} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className={`text-xl font-bold tabular-nums ${usEval.state === 'OFFLINE' ? 'text-[#64748B]' : 'text-[#172033]'}`}>
                    <AnimatedNumber
                      value={hasLiveValue ? dist : null}
                      active={hasLiveValue}
                      formatter={(v) => `${Number(v).toFixed(1)} cm`}
                      fallback={t(usEval.badgeLabel)}
                    />
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {hasLiveValue ? (usEval.state === 'CRITICAL' ? t('Stop threshold') : t('Measured')) : t('Optional sensor')}
                  </div>
                </div>
                <div className="mt-2.5">
                  <AnimatedSensorBar value={dist} max={150} threshold={thresholds.ultrasonicWarnCm} evaluation={usEval} active={hasLiveValue} />
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
});

// --- MERGED SECTION INTERNAL TAB BAR COMPONENT ---
const SectionInternalTabs = ({ tabs = [], activeId, onChange, ariaLabel = 'Section views' }) => {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t(ariaLabel)}
      role="tablist"
      className="ds-internal-tabs flex flex-wrap items-center gap-1 p-1 rounded-xl border bg-[#F5F7FB] border-[#E2E8F0]"
    >
      {tabs.map(tab => {
        const isActive = tab.id === activeId || (Array.isArray(tab.matchIds) && tab.matchIds.includes(activeId));
        return (
          <button
            key={tab.id}
            id={`section-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            style={{ touchAction: 'manipulation' }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 cursor-pointer select-none ${isActive
              ? 'ds-internal-tab-active bg-white text-[#2563EB] border-[#E2E8F0]'
              : 'border-transparent text-[#64748B] hover:text-[#172033] hover:bg-white/60'
              }`}
          >
            {tab.icon && (
              <Icon
                name={tab.icon}
                className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-[#64748B]'}`}
              />
            )}
            <span className="truncate">{t(tab.label)}</span>
            {tab.badge !== undefined && tab.badge !== null && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-200/80 text-[#172033]">
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

// --- CLEAN SUB-VIEW PAGE HEADER COMPONENT ---
const SubViewReturnBanner = ({ currentTab, rightSlot = null }) => {
  const { t } = useI18n();
  const getTabMeta = (tab) => {
    switch (tab) {
      case 'overview':
        return { title: 'Dashboard', icon: 'layout-grid', desc: 'Vehicle protection overview and real-time operational summary' };
      case 'live-monitoring':
        return { title: 'Live Monitoring', icon: 'cpu', desc: 'Real-time sensor telemetry, ultrasonic radar, and automatic vehicle safety protection' };
      case 'analytics-diagnostics':
        return { title: 'Analytics & Diagnostics', icon: 'activity', desc: 'Sensor trends, diagnostic health monitoring, and live telemetry pipeline' };
      case 'system-management':
        return { title: 'System Management', icon: 'settings', desc: 'Hardware wiring, operator accounts, threshold calibration, and preferences' };
      case 'vehicle-location':
      case 'location':
        return { title: 'Vehicle Tracking', icon: 'map-pin', desc: 'Real-time vehicle tracking, road context, and live map view' };
      case 'ultrasonic':
        return { title: 'Ultrasonic Radar', icon: 'radar', desc: 'Forward obstacle distance measurement and safety buffer alerts' };
      case 'sensors':
        return { title: 'Sensor Readings', icon: 'cpu', desc: 'Real-time cabin and driver safety sensor monitoring' };
      case 'safety':
        return { title: 'Safety Status', icon: 'shield-check', desc: 'Automatic braking priorities and hazard protection rules' };
      case 'analytics':
        return { title: 'Sensor Performance', icon: 'activity', desc: 'Historical trends, trip summary, and safety score' };
      case 'diagnostics':
        return { title: 'Sensor Diagnostics', icon: 'activity', desc: 'Per-channel health, validation, and data timeout diagnostics' };
      case 'system-health':
        return { title: 'System Health', icon: 'server', desc: 'Live controller link, telemetry throughput, and readiness summary' };
      case 'logs':
        return { title: 'Alerts & Event History', icon: 'file-text', desc: 'Recorded safety alerts and vehicle protection events' };
      case 'pinouts':
        return { title: 'Hardware & Connections', icon: 'circuit-board', desc: 'Controller status, diagnostics, and wiring reference' };
      case 'thresholds':
        return { title: 'Safety Thresholds & Calibration', icon: 'sliders', desc: 'Adjust alert limits and sensor sensitivity' };
      case 'operators':
        return { title: 'Operator Management', icon: 'users', desc: 'Manage operator accounts, vehicle assignments, and sessions' };
      case 'profile':
        return { title: 'My Profile', icon: 'user', desc: 'View profile details, picture, and password security' };
      case 'settings':
        return { title: 'General Settings', icon: 'settings', desc: 'Configure connection preferences, alert contacts, and safety thresholds' };
      default:
        return { title: 'Safety Monitor', icon: 'layers', desc: 'DriverSafe OS vehicle monitoring view' };
    }
  };

  const meta = getTabMeta(currentTab);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <div className="flex items-center space-x-3 min-w-0">
        <div className="p-2 rounded-lg bg-blue-50 text-[#2563EB] border border-blue-100 flex-shrink-0">
          <Icon name={meta.icon} className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#172033] truncate">{t(meta.title)}</h2>
          <p className="text-xs text-[#64748B] truncate">{t(meta.desc)}</p>
        </div>
      </div>
      {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
    </div>
  );
};

// --- CIRCULAR OPERATOR / ADMIN AVATAR COMPONENT ---
const UserAvatar = ({ user, size = 'sm', previewUrl = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = previewUrl || user?.profile_image || '';
  useEffect(() => { setImgFailed(false); }, [src]);

  const sizeCls = size === 'xl'
    ? 'w-20 h-20 text-xl'
    : size === 'lg'
      ? 'w-12 h-12 text-sm'
      : size === 'md'
        ? 'w-10 h-10 text-xs'
        : 'w-8 h-8 text-[11px]';

  const rawName = (user?.full_name || user?.user_id || 'U').trim();
  const parts = rawName.split(/\s+/).filter(Boolean);
  const initials = parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : rawName.substring(0, 2).toUpperCase();

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={rawName}
        onError={() => setImgFailed(true)}
        className={`${sizeCls} rounded-full object-cover border border-[#E2E8F0] bg-white flex-shrink-0`}
      />
    );
  }

  return (
    <div className={`${sizeCls} rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center flex-shrink-0 select-none`}>
      {initials}
    </div>
  );
};

// --- UNIFIED ROLE-BASED LOGIN SCREEN (AND ONE-TIME INITIAL ADMIN SETUP WHEN UNPROVISIONED) ---
const LoginScreen = ({ setupRequired, initialNotice, onAuthenticated }) => {
  const { t } = useI18n();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // One-time initial Admin setup state (only active when 0 Admins exist in database)
  const [setupMode, setSetupMode] = useState(Boolean(setupRequired));
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialNotice || '');

  useEffect(() => {
    setSetupMode(Boolean(setupRequired));
  }, [setupRequired]);

  useEffect(() => {
    if (initialNotice) setErrorMsg(initialNotice);
  }, [initialNotice]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!userId.trim() || !password) {
      setErrorMsg('Enter both your User ID and password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId.trim(),
          password,
          remember_me: rememberMe
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.authenticated || !data.user) {
        setErrorMsg(data.message || 'Invalid User ID or password.');
        return;
      }
      onAuthenticated(data.user, data.active_monitoring_session || null);
    } catch (err) {
      setErrorMsg('Unable to reach DriverSafe authentication service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupAdmin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !userId.trim() || !password) {
      setErrorMsg('Please complete all required Administrator setup fields.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPw) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup-admin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          user_id: userId.trim(),
          mobile_number: mobile.trim(),
          password
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        if (res.status === 403) {
          setSetupMode(false);
          setPassword('');
          setConfirmPw('');
          setErrorMsg('Administrator setup is already complete. Sign in with your User ID and password.');
          return;
        }
        setErrorMsg(data.message || 'Unable to complete Administrator setup.');
        return;
      }
      onAuthenticated(data.user, null);
    } catch (err) {
      setErrorMsg('Unable to reach DriverSafe authentication service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F7FB] flex flex-col items-center justify-center p-3 sm:p-6 overflow-x-clip">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-8 space-y-5 sm:space-y-6">
        {/* DriverSafe OS Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center flex-shrink-0">
            <Icon name="brand-emblem" className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold text-[#172033] tracking-tight">DriverSafe OS</div>
            <div className="text-xs text-[#64748B] leading-snug">{t('Automotive Safety Monitoring Platform')}</div>
          </div>
        </div>

        {setupMode ? (
          <>
            <div>
              <h1 className="text-xl font-bold text-[#172033]">{t('Initial Administrator Setup')}</h1>
              <p className="text-xs text-[#64748B] mt-1">
                {t('Create the primary Administrator account to manage operators and monitor vehicle safety.')}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
                {t(errorMsg)}
              </div>
            )}

            <form onSubmit={handleSetupAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Full Name')}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('Administrator name')}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Admin User ID')}</label>
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. ADMIN-01"
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Mobile Number (Optional)')}</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Password')}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('Minimum 6 characters')}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                    title={showPassword ? t('Hide password') : t('Show password')}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Confirm Password')}</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder={t('Re-enter password')}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-lg text-sm transition cursor-pointer"
              >
                {submitting ? t('Creating Account...') : t('Create Administrator Account')}
              </button>
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSetupMode(false);
                    setConfirmPw('');
                    setErrorMsg('');
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  {t('Already configured? Go to Sign In')}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div>
              <h1 className="text-xl font-bold text-[#172033]">{t('Welcome Back')}</h1>
              <p className="text-xs text-[#64748B] mt-1">
                {t('Sign in with your User ID and password to continue.')}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
                {t(errorMsg)}
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('User ID')}</label>
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  autoComplete="username"
                  placeholder={t('Enter your User ID')}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[#172033] mb-1">{t('Password')}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder={t('Enter your password')}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#172033] cursor-pointer"
                    title={showPassword ? t('Hide password') : t('Show password')}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center space-x-2 cursor-pointer text-[#64748B]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#E2E8F0] text-[#2563EB]"
                  />
                  <span>{t('Remember Me')}</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-lg text-sm transition cursor-pointer"
              >
                {submitting ? t('Signing In...') : t('Sign In')}
              </button>
            </form>
          </>
        )}
      </div>

      <div className="mt-5 text-[11px] text-[#64748B]">
        {t('DriverSafe OS v2.4 • Hardware Safety Monitoring')}
      </div>
    </div>
  );
};

// --- OPERATOR / ADMIN PROFILE VIEW ---
const ProfileView = ({
  authUser,
  vehicles = [],
  isAdmin = false,
  focusPassword = false,
  onUserUpdated,
  dispatchNotification,
  safeFetchJson
}) => {
  const { t } = useI18n();
  const [form, setForm] = useState({
    full_name: authUser?.full_name || '',
    mobile_number: authUser?.mobile_number || '',
    age: authUser?.age ?? '',
    license_number: authUser?.license_number || '',
    gender: authUser?.gender || '',
    assigned_vehicle_id: authUser?.assigned_vehicle_id || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  const [avatarPreview, setAvatarPreview] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const passwordSectionRef = useRef(null);

  useEffect(() => {
    setForm({
      full_name: authUser?.full_name || '',
      mobile_number: authUser?.mobile_number || '',
      age: authUser?.age ?? '',
      license_number: authUser?.license_number || '',
      gender: authUser?.gender || '',
      assigned_vehicle_id: authUser?.assigned_vehicle_id || ''
    });
  }, [authUser]);

  useEffect(() => {
    if (focusPassword && passwordSectionRef.current) {
      passwordSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusPassword]);

  const handleAvatarSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const valErr = validateImageFileClient(file);
    if (valErr) {
      setProfileMsg({ ok: false, text: valErr });
      return;
    }
    const localUrl = URL.createObjectURL(file);
    setAvatarPreview(localUrl);
    setUploadingAvatar(true);
    setProfileMsg(null);

    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        credentials: 'same-origin',
        body: fd
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAvatarPreview('');
        setProfileMsg({ ok: false, text: data.message || 'Unable to upload profile picture.' });
        return;
      }
      if (data.profile) {
        onUserUpdated(data.profile);
      }
      setAvatarPreview('');
      setProfileMsg({ ok: true, text: 'Profile picture updated.' });
    } catch (err) {
      setAvatarPreview('');
      setProfileMsg({ ok: false, text: 'Upload failed. Please try again.' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const payload = {
        full_name: form.full_name,
        mobile_number: form.mobile_number,
        age: form.age,
        license_number: form.license_number,
        gender: form.gender
      };
      if (isAdmin) {
        payload.assigned_vehicle_id = form.assigned_vehicle_id || null;
      }
      const res = await safeFetchJson('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.profile) {
        onUserUpdated(res.profile);
      }
      setProfileMsg({ ok: true, text: res.message || 'Profile saved.' });
      dispatchNotification({
        severity: 'INFO',
        sensor: 'Profile',
        title: 'Profile Updated',
        message: 'Your profile details were updated cleanly.'
      });
    } catch (err) {
      setProfileMsg({ ok: false, text: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.new_password.length < 6) {
      setPwMsg({ ok: false, text: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwMsg({ ok: false, text: 'New password confirmation does not match.' });
      return;
    }
    setSavingPw(true);
    try {
      const res = await safeFetchJson('/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: pwForm.current_password,
          new_password: pwForm.new_password
        })
      });
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setPwMsg({ ok: true, text: res.message || 'Password updated cleanly.' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.message });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Identity & Avatar Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col items-center text-center space-y-4">
          <UserAvatar user={authUser} size="xl" previewUrl={avatarPreview} />
          <div>
            <h2 className="text-base font-bold text-[#172033]">{authUser?.full_name}</h2>
            <div className="text-xs font-mono text-[#64748B] mt-0.5">{authUser?.user_id}</div>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${isAdmin ? 'bg-blue-50 text-[#2563EB] border-blue-200' : 'bg-slate-100 text-[#172033] border-[#E2E8F0]'}`}>
                {isAdmin ? t('Administrator') : t('Operator')}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${authUser?.status === 'ACTIVE' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-red-50 text-[#DC2626] border-red-200'}`}>
                {authUser?.status === 'ACTIVE' ? t('Active') : t('Inactive')}
              </span>
            </div>
          </div>

          <label className="w-full cursor-pointer px-3.5 py-2 bg-[#F5F7FB] hover:bg-slate-200/70 text-[#172033] border border-[#E2E8F0] rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition">
            <Icon name="camera" className="w-4 h-4 text-[#2563EB]" />
            <span>{uploadingAvatar ? t('Uploading...') : t('Upload Profile Picture')}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarSelected}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </label>
          <p className="text-[11px] text-[#64748B]">{t('PNG, JPG, or WebP up to 2 MB')}</p>

          <div className="w-full pt-4 border-t border-[#E2E8F0] text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">{t('Assigned Vehicle')}</span>
              <span className="font-semibold text-[#172033] text-right">{authUser?.assigned_vehicle || t('Not Assigned')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">{t('License No.')}</span>
              <span className="font-mono text-[#172033]">{authUser?.license_number || '--'}</span>
            </div>
          </div>
        </div>

        {/* Right Personal Details + Password + Preferences */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div>
                <h3 className="text-base font-bold text-[#172033]">{t('Personal Information')}</h3>
                <p className="text-xs text-[#64748B]">
                  {isAdmin ? t('Edit your administrator details and vehicle assignment.') : t('Update your permitted contact and driver profile details.')}
                </p>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-1.5 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                {savingProfile ? t('Saving...') : t('Save Profile')}
              </button>
            </div>

            {profileMsg && (
              <div className={`p-3 rounded-lg border text-xs font-medium ${profileMsg.ok ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]' : 'bg-red-50 border-red-200 text-[#DC2626]'}`}>
                {t(profileMsg.text)}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Full Name')}</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{isAdmin ? t('Admin User ID') : t('Operator ID')}</label>
                <input
                  type="text"
                  value={authUser?.user_id || ''}
                  readOnly
                  disabled
                  className="w-full bg-slate-100 border border-[#E2E8F0] rounded-lg px-3 py-2 font-mono text-[#64748B] cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Mobile Number')}</label>
                <input
                  type="tel"
                  value={form.mobile_number}
                  onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required={!isAdmin}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Age')}</label>
                <input
                  type="number"
                  min="18"
                  max="100"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required={!isAdmin}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Driving License Number')}</label>
                <input
                  type="text"
                  value={form.license_number}
                  onChange={(e) => setForm({ ...form, license_number: e.target.value })}
                  placeholder="DL-1420110012345"
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 font-mono text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required={!isAdmin}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Gender (Optional)')}</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                >
                  <option value="">{t('Prefer not to say')}</option>
                  <option value="Male">{t('Male')}</option>
                  <option value="Female">{t('Female')}</option>
                  <option value="Other">{t('Other')}</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#64748B] mb-1">{t('Assigned Vehicle')}</label>
                {isAdmin ? (
                  <select
                    value={form.assigned_vehicle_id}
                    onChange={(e) => setForm({ ...form, assigned_vehicle_id: e.target.value })}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  >
                    <option value="">{t('Unassigned')}</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.name} ({v.license_plate})</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={authUser?.assigned_vehicle || t('Not Assigned')}
                    readOnly
                    disabled
                    className="w-full bg-slate-100 border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#64748B] cursor-not-allowed"
                  />
                )}
              </div>
            </div>
          </form>

          {/* Change Password Card */}
          <form
            ref={passwordSectionRef}
            onSubmit={handleChangePassword}
            className={`bg-white border rounded-xl p-6 space-y-4 ${focusPassword ? 'border-[#2563EB]' : 'border-[#E2E8F0]'}`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div>
                <h3 className="text-base font-bold text-[#172033]">{t('Change Password')}</h3>
                <p className="text-xs text-[#64748B]">{t('Update your sign-in password securely.')}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                {showPw ? t('Hide Passwords') : t('Show Passwords')}
              </button>
            </div>

            {pwMsg && (
              <div className={`p-3 rounded-lg border text-xs font-medium ${pwMsg.ok ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]' : 'bg-red-50 border-red-200 text-[#DC2626]'}`}>
                {t(pwMsg.text)}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Current Password')}</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pwForm.current_password}
                  onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('New Password')}</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#64748B] mb-1">{t('Confirm New Password')}</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pwForm.confirm_password}
                  onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                  className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={savingPw}
                className="px-4 py-2 bg-[#172033] hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                {savingPw ? t('Updating...') : t('Update Password')}
              </button>
            </div>
          </form>

          {/* Language & Two-Mode Theme Preferences Card */}
          <div id="profile-preferences-card" className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-base font-bold text-[#172033]">{t('Preferences')}</h3>
              <p className="text-xs text-[#64748B]">
                {t('Manage language and visual theme preferences across the interface.')}
              </p>
            </div>
            <PreferencesControls compact={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

// --- ADMIN-ONLY OPERATOR MANAGEMENT & MONITORING SESSIONS VIEW ---
const OperatorManagementView = ({
  vehicles = [],
  dispatchNotification,
  safeFetchJson,
  onViewOperatorHistory,
  onOperatorsChanged
}) => {
  const { t } = useI18n();
  const [subView, setSubView] = useState('operators'); // 'operators' | 'sessions'
  const [operators, setOperators] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOpId, setEditingOpId] = useState(null);
  const [confirmDeactivateOp, setConfirmDeactivateOp] = useState(null);
  const [opForm, setOpForm] = useState({
    full_name: '',
    user_id: '',
    password: '',
    mobile_number: '',
    age: '',
    license_number: '',
    gender: '',
    assigned_vehicle_id: '',
    status: 'ACTIVE'
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [formError, setFormError] = useState('');
  const [savingOp, setSavingOp] = useState(false);

  const fetchOperators = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const res = await safeFetchJson(`/api/admin/operators${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setOperators(Array.isArray(res.operators) ? res.operators : []);
    } catch (err) {
      console.debug('Operator fetch notice:', err.message);
    } finally {
      setLoading(false);
    }
  }, [safeFetchJson]);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await safeFetchJson('/api/monitoring/sessions?limit=50');
      setSessions(Array.isArray(res.sessions) ? res.sessions : []);
    } catch (err) {
      console.debug('Sessions fetch notice:', err.message);
    }
  }, [safeFetchJson]);

  useEffect(() => {
    fetchOperators(searchQuery);
  }, [searchQuery, fetchOperators]);

  useEffect(() => {
    if (subView === 'sessions') {
      fetchSessions();
    }
  }, [subView, fetchSessions]);

  const openAddModal = () => {
    const freeVehicle = vehicles.find(
      v => !operators.some(o => o.status === 'ACTIVE' && Number(o.assigned_vehicle_id) === Number(v.id))
    );
    setEditingOpId(null);
    setOpForm({
      full_name: '',
      user_id: '',
      password: '',
      mobile_number: '',
      age: '',
      license_number: '',
      gender: '',
      assigned_vehicle_id: freeVehicle ? String(freeVehicle.id) : '',
      status: 'ACTIVE'
    });
    setAvatarFile(null);
    setAvatarPreview('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (op) => {
    setEditingOpId(op.user_id);
    setOpForm({
      full_name: op.full_name || '',
      user_id: op.user_id || '',
      password: '',
      mobile_number: op.mobile_number || '',
      age: op.age ?? '',
      license_number: op.license_number || '',
      gender: op.gender || '',
      assigned_vehicle_id: op.assigned_vehicle_id ? String(op.assigned_vehicle_id) : '',
      status: op.status || 'ACTIVE'
    });
    setAvatarFile(null);
    setAvatarPreview(op.profile_image || '');
    setFormError('');
    setModalOpen(true);
  };

  const handlePickAvatar = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const err = validateImageFileClient(f);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    setAvatarFile(f);
    setAvatarPreview(URL.createObjectURL(f));
  };

  const handleSaveOperator = async (e) => {
    e.preventDefault();
    setFormError('');
    setSavingOp(true);
    try {
      if (!editingOpId) {
        const created = await safeFetchJson('/api/admin/operators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: opForm.full_name,
            user_id: opForm.user_id,
            password: opForm.password,
            mobile_number: opForm.mobile_number,
            age: opForm.age,
            license_number: opForm.license_number,
            gender: opForm.gender,
            assigned_vehicle_id: opForm.assigned_vehicle_id || null
          })
        });
        const newId = created?.operator?.user_id || opForm.user_id;
        if (avatarFile && newId) {
          const fd = new FormData();
          fd.append('avatar', avatarFile);
          const avRes = await fetch(`/api/admin/operators/${encodeURIComponent(newId)}/avatar`, {
            method: 'POST',
            credentials: 'same-origin',
            body: fd
          });
          if (!avRes.ok) {
            const avErr = await avRes.json().catch(() => ({}));
            throw new Error(avErr.message || 'Operator created, but avatar upload failed.');
          }
        }
        dispatchNotification({
          severity: 'INFO',
          sensor: 'Operator Management',
          title: 'Operator Created',
          message: `${opForm.full_name} (${opForm.user_id}) added cleanly.`
        });
      } else {
        const payload = {
          full_name: opForm.full_name,
          mobile_number: opForm.mobile_number,
          age: opForm.age,
          license_number: opForm.license_number,
          gender: opForm.gender,
          assigned_vehicle_id: opForm.assigned_vehicle_id || null,
          status: opForm.status
        };
        if (opForm.password) {
          payload.password = opForm.password;
        }
        await safeFetchJson(`/api/admin/operators/${encodeURIComponent(editingOpId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (avatarFile) {
          const fd = new FormData();
          fd.append('avatar', avatarFile);
          const avRes = await fetch(`/api/admin/operators/${encodeURIComponent(editingOpId)}/avatar`, {
            method: 'POST',
            credentials: 'same-origin',
            body: fd
          });
          if (!avRes.ok) {
            const avErr = await avRes.json().catch(() => ({}));
            throw new Error(avErr.message || 'Profile saved, but avatar upload failed.');
          }
        }
        dispatchNotification({
          severity: 'INFO',
          sensor: 'Operator Management',
          title: 'Operator Updated',
          message: `${opForm.full_name} updated successfully.`
        });
      }
      setModalOpen(false);
      fetchOperators(searchQuery);
      onOperatorsChanged?.();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSavingOp(false);
    }
  };

  const executeToggleStatus = async (op) => {
    const nextStatus = op.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await safeFetchJson(`/api/admin/operators/${encodeURIComponent(op.user_id)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      setConfirmDeactivateOp(null);
      fetchOperators(searchQuery);
      onOperatorsChanged?.();
      dispatchNotification({
        severity: 'INFO',
        sensor: 'Operator Management',
        title: nextStatus === 'ACTIVE' ? 'Operator Activated' : 'Operator Deactivated',
        message: `${op.full_name} is now ${nextStatus.toLowerCase()}.`
      });
    } catch (err) {
      setConfirmDeactivateOp(null);
      dispatchNotification({
        severity: 'WARN',
        sensor: 'Operator Management',
        title: 'Update Failed',
        message: err.message
      });
    }
  };

  const handleToggleStatus = (op) => {
    if (op.status === 'ACTIVE') {
      setConfirmDeactivateOp(op);
      return;
    }
    executeToggleStatus(op);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-base font-bold text-[#172033]">{t('Operator Management')}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {t('Manage vehicle operators, account status, and monitoring session records.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center bg-[#F5F7FB] p-1 rounded-lg border border-[#E2E8F0] text-xs font-semibold gap-1">
              <button
                type="button"
                onClick={() => setSubView('operators')}
                className={`px-3 py-1 rounded transition cursor-pointer ${subView === 'operators' ? 'bg-white text-[#2563EB] border border-[#E2E8F0]' : 'text-[#64748B] hover:text-[#172033]'}`}
              >
                {t(`Operators (${operators.length})`)}
              </button>
              <button
                type="button"
                onClick={() => setSubView('sessions')}
                className={`px-3 py-1 rounded transition cursor-pointer ${subView === 'sessions' ? 'bg-white text-[#2563EB] border border-[#E2E8F0]' : 'text-[#64748B] hover:text-[#172033]'}`}
              >
                {t('Monitoring Sessions')}
              </button>
            </div>

            {subView === 'operators' && (
              <button
                type="button"
                onClick={openAddModal}
                className="px-3.5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                {t('+ Add Operator')}
              </button>
            )}
          </div>
        </div>

        {subView === 'operators' ? (
          <div className="mt-4 space-y-4">
            {confirmDeactivateOp && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-[#172033]">
                  <strong className="text-[#DC2626]">{t('Confirm Account Deactivation')}:</strong>{' '}
                  {t('Deactivate {{name}} ({{id}})? Active sign-in and monitoring sessions will end immediately.', {
                    name: confirmDeactivateOp.full_name,
                    id: confirmDeactivateOp.user_id
                  })}
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmDeactivateOp(null)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {t('Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => executeToggleStatus(confirmDeactivateOp)}
                    className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white font-semibold cursor-pointer"
                  >
                    {t('Confirm Deactivate')}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                placeholder={t('Search by name, Operator ID, or vehicle...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-80 bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs text-[#172033] placeholder-[#64748B] focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="overflow-x-auto border border-[#E2E8F0] rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F7FB] text-[#64748B] font-semibold text-[11px] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-4 py-3">{t('Operator')}</th>
                    <th className="px-4 py-3">{t('Operator ID')}</th>
                    <th className="px-4 py-3">{t('Assigned Vehicle')}</th>
                    <th className="px-4 py-3">{t('Status')}</th>
                    <th className="px-4 py-3 text-right">{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-[#64748B]">{t('Loading operators...')}</td>
                    </tr>
                  ) : operators.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-[#64748B]">
                        {t('No operators found. Click "Add Operator" to register one.')}
                      </td>
                    </tr>
                  ) : operators.map(op => (
                    <tr key={op.user_id} className="hover:bg-[#F5F7FB] transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-3">
                          <UserAvatar user={op} size="sm" />
                          <span className="font-semibold text-[#172033]">{op.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#172033]">{op.user_id}</td>
                      <td className="px-4 py-3 text-[#64748B]">{op.assigned_vehicle || t('Unassigned')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${op.status === 'ACTIVE' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'}`}>
                          {op.status === 'ACTIVE' ? t('Active') : t('Inactive')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(op)}
                          className="px-2.5 py-1 bg-white hover:bg-[#F5F7FB] text-[#172033] border border-[#E2E8F0] rounded-lg text-[11px] font-semibold transition cursor-pointer"
                        >
                          {t('Edit')}
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewOperatorHistory(op.user_id)}
                          className="px-2.5 py-1 bg-white hover:bg-blue-50 text-[#2563EB] border border-blue-200 rounded-lg text-[11px] font-semibold transition cursor-pointer"
                        >
                          {t('Safety History')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(op)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${op.status === 'ACTIVE' ? 'bg-white hover:bg-red-50 text-[#DC2626] border-red-200' : 'bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] border-emerald-200'}`}
                        >
                          {op.status === 'ACTIVE' ? t('Deactivate') : t('Activate')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border border-[#E2E8F0] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] text-[#64748B] font-semibold text-[11px] border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3">{t('Session')}</th>
                  <th className="px-4 py-3">{t('Operator')}</th>
                  <th className="px-4 py-3">{t('Assigned Vehicle')}</th>
                  <th className="px-4 py-3">{t('Started')}</th>
                  <th className="px-4 py-3">{t('Ended')}</th>
                  <th className="px-4 py-3">{t('Alerts')}</th>
                  <th className="px-4 py-3">{t('Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {sessions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-[#64748B]">
                      {t('No vehicle monitoring sessions recorded yet.')}
                    </td>
                  </tr>
                ) : sessions.map(s => (
                  <tr key={s.session_code} className="hover:bg-[#F5F7FB] transition">
                    <td className="px-4 py-3 font-mono text-[11px] text-[#172033]">{s.session_code}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#172033]">{s.operator_name}</div>
                      <div className="text-[11px] font-mono text-[#64748B]">{s.operator_id}</div>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{s.assigned_vehicle || t('Unassigned')}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B] whitespace-nowrap">{s.started_at}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B] whitespace-nowrap">{s.ended_at || t('In Progress')}</td>
                    <td className="px-4 py-3 font-semibold text-[#172033]">{s.alerts_count}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${s.status === 'ACTIVE' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'}`}>
                        {s.status === 'ACTIVE' ? t('Active') : t('Ended')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Operator Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 ds-panel-animate">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-base font-bold text-[#172033]">
                {editingOpId ? t('Edit Operator') : t('Add Operator')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#64748B] hover:text-[#172033] rounded cursor-pointer"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
                {t(formError)}
              </div>
            )}

            <form onSubmit={handleSaveOperator} className="space-y-4 text-xs">
              {/* Profile Picture */}
              <div className="flex items-center space-x-4">
                <UserAvatar user={{ full_name: opForm.full_name || 'OP' }} size="lg" previewUrl={avatarPreview} />
                <div>
                  <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#F5F7FB] hover:bg-slate-200/70 border border-[#E2E8F0] rounded-lg font-semibold text-[#172033] cursor-pointer transition">
                    <Icon name="camera" className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{t('Choose Photo')}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePickAvatar}
                      className="hidden"
                    />
                  </label>
                  <div className="text-[11px] text-[#64748B] mt-1">{t('PNG, JPG, or WebP (max 2 MB)')}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Full Name')}</label>
                  <input
                    type="text"
                    value={opForm.full_name}
                    onChange={(e) => setOpForm({ ...opForm, full_name: e.target.value })}
                    placeholder={t('Operator full name')}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Operator ID')}</label>
                  <input
                    type="text"
                    value={opForm.user_id}
                    onChange={(e) => setOpForm({ ...opForm, user_id: e.target.value })}
                    disabled={Boolean(editingOpId)}
                    placeholder="e.g. OP-101"
                    className={`w-full border border-[#E2E8F0] rounded-lg px-3 py-2 font-mono ${editingOpId ? 'bg-slate-100 text-[#64748B] cursor-not-allowed' : 'bg-[#F5F7FB] text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white'}`}
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">
                    {editingOpId ? t('Reset Password (Optional)') : t('Initial Password')}
                  </label>
                  <input
                    type="password"
                    value={opForm.password}
                    onChange={(e) => setOpForm({ ...opForm, password: e.target.value })}
                    placeholder={editingOpId ? t('Leave blank to keep current') : t('Minimum 6 characters')}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    required={!editingOpId}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Mobile Number')}</label>
                  <input
                    type="tel"
                    value={opForm.mobile_number}
                    onChange={(e) => setOpForm({ ...opForm, mobile_number: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Age')}</label>
                  <input
                    type="number"
                    min="18"
                    max="100"
                    value={opForm.age}
                    onChange={(e) => setOpForm({ ...opForm, age: e.target.value })}
                    placeholder="e.g. 26"
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Driving License Number')}</label>
                  <input
                    type="text"
                    value={opForm.license_number}
                    onChange={(e) => setOpForm({ ...opForm, license_number: e.target.value })}
                    placeholder="e.g. MH12-2020001234"
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 font-mono text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Assigned Vehicle')}</label>
                  <select
                    value={opForm.assigned_vehicle_id}
                    onChange={(e) => setOpForm({ ...opForm, assigned_vehicle_id: e.target.value })}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  >
                    <option value="">{t('No vehicle assigned yet (Unassigned)')}</option>
                    {vehicles.map(v => {
                      const holder = operators.find(
                        o => o.status === 'ACTIVE' && Number(o.assigned_vehicle_id) === Number(v.id) && o.user_id !== editingOpId
                      );
                      return (
                        <option key={v.id} value={v.id} disabled={Boolean(holder)}>
                          {v.name} ({v.license_plate}){holder ? ` — ${t(`Assigned to ${holder.full_name} (${holder.user_id})`)}` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#172033] mb-1">{t('Gender (Optional)')}</label>
                  <select
                    value={opForm.gender}
                    onChange={(e) => setOpForm({ ...opForm, gender: e.target.value })}
                    className="w-full bg-[#F5F7FB] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  >
                    <option value="">{t('Prefer not to say')}</option>
                    <option value="Male">{t('Male')}</option>
                    <option value="Female">{t('Female')}</option>
                    <option value="Other">{t('Other')}</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-[#F5F7FB] hover:bg-slate-200/70 text-[#172033] border border-[#E2E8F0] rounded-lg font-semibold transition cursor-pointer"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingOp}
                  className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-semibold transition cursor-pointer"
                >
                  {savingOp ? t('Saving...') : (editingOpId ? t('Save Changes') : t('Create Operator'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ADMIN REVIEW PROFILE & VEHICLE ASSIGNMENT MODAL ---
const OperatorReviewModal = ({
  operator,
  operators = [],
  vehicles = [],
  onClose,
  onSaved,
  onViewHistory,
  dispatchNotification,
  safeFetchJson
}) => {
  const { t } = useI18n();
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    operator?.assigned_vehicle_id ? String(operator.assigned_vehicle_id) : ''
  );
  const [confirmAction, setConfirmAction] = useState(null); // null | 'VEHICLE' | 'DEACTIVATE'
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    setSelectedVehicleId(operator?.assigned_vehicle_id ? String(operator.assigned_vehicle_id) : '');
    setConfirmAction(null);
    setActionError('');
  }, [operator?.user_id, operator?.assigned_vehicle_id, operator?.status]);

  if (!operator) return null;

  const assignMeta = getOperatorAssignmentMeta(operator);
  const currentVehicleStr = operator.assigned_vehicle_id ? String(operator.assigned_vehicle_id) : '';
  const hasExistingVehicle = Boolean(operator.assigned_vehicle_id);
  const vehicleChanged = selectedVehicleId !== currentVehicleStr;
  const selectedVehicleObj = vehicles.find(v => String(v.id) === String(selectedVehicleId));
  const targetVehicleLabel = selectedVehicleObj
    ? `${selectedVehicleObj.name} (${selectedVehicleObj.license_plate})`
    : 'Unassigned (No vehicle assigned yet)';

  const applyVehicleAssignment = async () => {
    setActionError('');
    setSaving(true);
    try {
      const res = await safeFetchJson(`/api/admin/operators/${encodeURIComponent(operator.user_id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assigned_vehicle_id: selectedVehicleId ? Number(selectedVehicleId) : null
        })
      });
      setConfirmAction(null);
      dispatchNotification({
        severity: 'INFO',
        sensor: 'Operator Management',
        title: selectedVehicleId ? 'Vehicle Assignment Updated' : 'Vehicle Unassigned',
        message: `${operator.full_name}: ${res?.operator?.assigned_vehicle || 'No vehicle assigned yet.'}`
      });
      onSaved?.(res?.operator || operator);
    } catch (err) {
      setConfirmAction(null);
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const executeStatusChange = async (nextStatus) => {
    setActionError('');
    setSaving(true);
    try {
      const res = await safeFetchJson(`/api/admin/operators/${encodeURIComponent(operator.user_id)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      setConfirmAction(null);
      dispatchNotification({
        severity: 'INFO',
        sensor: 'Operator Management',
        title: nextStatus === 'ACTIVE' ? 'Operator Activated' : 'Operator Deactivated',
        message: `${operator.full_name} is now ${nextStatus.toLowerCase()}.`
      });
      onSaved?.(res?.operator || operator);
    } catch (err) {
      setConfirmAction(null);
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleVehicleButtonClick = () => {
    setActionError('');
    if (hasExistingVehicle && vehicleChanged) {
      setConfirmAction('VEHICLE');
      return;
    }
    applyVehicleAssignment();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 text-xs ds-panel-animate">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-base font-bold text-[#172033]">{t('Review Operator Profile')}</h3>
            <p className="text-[11px] text-[#64748B]">{t('Verify operator details, vehicle allocation, and account status.')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#64748B] hover:text-[#172033] rounded-lg hover:bg-[#F5F7FB] cursor-pointer"
            title={t('Close')}
          >
            <Icon name="x" className="w-4 h-4" />
          </button>
        </div>

        {actionError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
            {t(actionError)}
          </div>
        )}

        {/* Operator Identity Header */}
        <div className="bg-[#F5F7FB] border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3.5">
            <UserAvatar user={operator} size="lg" />
            <div>
              <div className="text-sm font-bold text-[#172033]">{operator.full_name}</div>
              <div className="text-[11px] font-mono text-[#64748B] mt-0.5">
                {operator.user_id} • {t(`Registered ${formatRegistrationDate(operator.created_at)}`)}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${operator.status === 'ACTIVE' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'}`}>
                  {operator.status === 'ACTIVE' ? t('Active') : t('Inactive')}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${assignMeta.badgeCls}`}>
                  {t(assignMeta.label)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Personal Details (No passwords/hashes ever rendered) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div>
            <div className="text-[11px] text-[#64748B]">{t('Mobile Number')}</div>
            <div className="font-semibold text-[#172033] mt-0.5">{operator.mobile_number || '—'}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">{t('Age')}</div>
            <div className="font-semibold text-[#172033] mt-0.5">{operator.age ? t(`${operator.age} yrs`) : '—'}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">{t('Driving License No.')}</div>
            <div className="font-mono font-semibold text-[#172033] mt-0.5 break-all">{operator.license_number || '—'}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">{t('Gender')}</div>
            <div className="font-semibold text-[#172033] mt-0.5">{operator.gender ? t(operator.gender) : t('Not specified')}</div>
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-[#E2E8F0]">
            <div className="text-[11px] text-[#64748B]">{t('Current Vehicle Allocation')}</div>
            <div className={`font-semibold mt-0.5 ${operator.assigned_vehicle ? 'text-[#172033]' : 'text-[#D97706]'}`}>
              {operator.assigned_vehicle || t('No vehicle assigned yet.')}
            </div>
          </div>
        </div>

        {/* Vehicle Allocation Controls */}
        <div className="bg-[#F5F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div>
            <label className="block font-bold text-[#172033]">{t('Assign or Change Vehicle')}</label>
            <p className="text-[11px] text-[#64748B]">{t('Each registered vehicle can only be assigned to one active operator at a time.')}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              id="review-vehicle-select"
              value={selectedVehicleId}
              onChange={(e) => {
                setSelectedVehicleId(e.target.value);
                setConfirmAction(null);
              }}
              disabled={saving}
              className="flex-1 bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#172033] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">{t('No vehicle assigned yet (Unassigned)')}</option>
              {vehicles.map(v => {
                const holder = operators.find(
                  o => o.status === 'ACTIVE' && Number(o.assigned_vehicle_id) === Number(v.id) && o.user_id !== operator.user_id
                );
                return (
                  <option key={v.id} value={v.id} disabled={Boolean(holder)}>
                    {v.name} ({v.license_plate}){holder ? ` — ${t(`Assigned to ${holder.full_name} (${holder.user_id})`)}` : ''}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              disabled={saving || !vehicleChanged}
              onClick={handleVehicleButtonClick}
              className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-semibold transition cursor-pointer whitespace-nowrap"
            >
              {hasExistingVehicle ? t('Change Assignment') : t('Assign Vehicle')}
            </button>
          </div>
        </div>

        {/* Inline Confirmation Dialog for Reassignment or Deactivation */}
        {confirmAction === 'VEHICLE' && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
            <div className="font-bold text-[#172033]">{t('Confirm Vehicle Assignment Change')}</div>
            <p className="text-[11px] text-[#64748B]">
              {t('Change assigned vehicle for {{name}} from {{from}} to {{to}}?', {
                name: operator.full_name,
                from: operator.assigned_vehicle || t('Unassigned'),
                to: selectedVehicleObj ? `${selectedVehicleObj.name} (${selectedVehicleObj.license_plate})` : t('Unassigned (No vehicle assigned yet)')
              })}
            </p>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-semibold cursor-pointer"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={applyVehicleAssignment}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white font-semibold cursor-pointer"
              >
                {saving ? t('Updating...') : t('Confirm Assignment')}
              </button>
            </div>
          </div>
        )}

        {confirmAction === 'DEACTIVATE' && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2.5">
            <div className="font-bold text-[#DC2626]">{t('Confirm Account Deactivation')}</div>
            <p className="text-[11px] text-[#64748B]">
              {t('Deactivating {{name}} ({{id}}) will immediately end active sessions and block dashboard sign-in.', {
                name: operator.full_name,
                id: operator.user_id
              })}
            </p>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-semibold cursor-pointer"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={() => executeStatusChange('INACTIVE')}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white font-semibold cursor-pointer"
              >
                {saving ? t('Deactivating...') : t('Confirm Deactivate')}
              </button>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
          <div className="flex items-center space-x-2">
            {operator.status === 'ACTIVE' ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmAction('DEACTIVATE')}
                className="px-3 py-2 bg-white hover:bg-red-50 text-[#DC2626] border border-red-200 rounded-lg font-semibold transition cursor-pointer"
              >
                {t('Deactivate Account')}
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => executeStatusChange('ACTIVE')}
                className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] border border-emerald-200 rounded-lg font-semibold transition cursor-pointer"
              >
                {t('Activate Account')}
              </button>
            )}
            {onViewHistory && (
              <button
                type="button"
                onClick={() => onViewHistory(operator.user_id)}
                className="px-3 py-2 bg-[#F5F7FB] hover:bg-slate-200/70 text-[#2563EB] border border-[#E2E8F0] rounded-lg font-semibold transition cursor-pointer"
              >
                {t('Safety History')}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#F5F7FB] hover:bg-slate-200/70 text-[#172033] border border-[#E2E8F0] rounded-lg font-semibold transition cursor-pointer"
          >
            {t('Close')}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- ADMIN OVERVIEW COMPACT RECENTLY REGISTERED OPERATORS CARD ---
const RecentlyRegisteredOperatorsSection = ({
  summary = { recent_days: 7, new_registrations_count: 0, total_operators_count: 0, awaiting_vehicle_count: 0, operators: [] },
  loading = false,
  onViewAll,
  onReviewOperator
}) => {
  const { t } = useI18n();
  const recentList = Array.isArray(summary.operators) ? summary.operators : [];
  const recentDays = summary.recent_days || 7;
  const newCount = Number(summary.new_registrations_count || 0);

  return (
    <div id="recent-operators-section" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center flex-shrink-0">
            <Icon name="users" className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#172033]">{t('Recently Registered Operators')}</h2>
            <p className="text-xs text-[#64748B]">{t('Latest operator registrations and vehicle assignment status')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#F5F7FB] border border-[#E2E8F0]">
            <span className="text-[#64748B] font-semibold">{t('New Registrations')}</span>
            <span className="font-mono font-bold text-[#2563EB]" id="new-registrations-count">{newCount}</span>
            <span className="text-[11px] text-[#64748B]">• {t(`Last ${recentDays} Days`)}</span>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F7FB] text-[#2563EB] border border-[#E2E8F0] font-semibold transition cursor-pointer"
          >
            <span>{t('View All')}</span>
            <Icon name="arrow-right" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading && recentList.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#64748B]">{t('Loading recently registered operators...')}</div>
      ) : recentList.length === 0 ? (
        <div className="py-6 px-4 text-center bg-[#F5F7FB] border border-dashed border-[#E2E8F0] rounded-xl text-xs text-[#64748B]">
          {t('No operators registered yet. Use View All to add and assign your first operator.')}
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
          {recentList.map(op => {
            const assignMeta = getOperatorAssignmentMeta(op);
            return (
              <div
                key={op.user_id}
                className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white hover:bg-[#F5F7FB] transition"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <UserAvatar user={op} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#172033] truncate">{op.full_name}</span>
                      <span className="text-[11px] font-mono text-[#64748B]">{op.user_id}</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      {t(`Registered: ${formatRegistrationDate(op.created_at)}`)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${op.status === 'ACTIVE' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-slate-100 text-[#64748B] border-[#E2E8F0]'}`}>
                    {op.status === 'ACTIVE' ? t('Active') : t('Inactive')}
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${assignMeta.badgeCls}`}>
                      {t(assignMeta.label)}
                    </span>
                    <span className={`text-[11px] truncate max-w-[200px] ${assignMeta.state === 'AWAITING' ? 'text-[#D97706] font-medium' : 'text-[#64748B]'}`}>
                      {assignMeta.state === 'ASSIGNED' ? assignMeta.detail : t(assignMeta.detail)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onReviewOperator(op)}
                    className="px-3 py-1.5 rounded-lg bg-[#F5F7FB] hover:bg-blue-50 text-[#2563EB] border border-[#E2E8F0] hover:border-blue-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                  >
                    {t('Review Profile')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- CANVAS SPARKLINE COMPONENT (Live bounded trend + optional threshold marker) ---
const Sparkline = React.memo(({ data, color = "#2563EB", height = 36, minVal = 0, maxVal = 1023, thresholdVal = null, isLive = false }) => {
  const { theme } = useI18n();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, width, h);

    if (!data || data.length < 2) {
      ctx.strokeStyle = theme === 'dark' ? '#263244' : '#E2E8F0';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(width, h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }

    const validData = data.filter(v => v !== null && v !== undefined && Number.isFinite(Number(v))).map(Number);
    if (validData.length < 2) return;

    const effectiveMin = minVal !== undefined ? minVal : Math.min(...validData);
    const effectiveMax = maxVal !== undefined ? maxVal : Math.max(...validData);
    const range = effectiveMax - effectiveMin || 1;
    const mapY = (v) => h - ((v - effectiveMin) / range) * (h - 8) - 4;

    if (thresholdVal !== null && thresholdVal !== undefined && Number.isFinite(Number(thresholdVal))) {
      const ty = Math.max(2, Math.min(h - 2, mapY(Number(thresholdVal))));
      ctx.strokeStyle = theme === 'dark' ? 'rgba(251, 146, 60, 0.35)' : 'rgba(234, 88, 12, 0.30)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(0, ty);
      ctx.lineTo(width, ty);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    let lastX = 0;
    let lastY = h / 2;
    ctx.beginPath();
    validData.forEach((val, idx) => {
      const x = (idx / (validData.length - 1)) * (width - 4) + 2;
      const y = mapY(val);
      lastX = x;
      lastY = y;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.lineTo(lastX, h);
    ctx.lineTo(2, h);
    ctx.closePath();
    ctx.fillStyle = color.startsWith('#') ? `${color}1A` : 'rgba(37,99,235,0.09)';
    ctx.fill();

    if (isLive) {
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color.startsWith('#') ? `${color}30` : 'rgba(37,99,235,0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }, [data, color, minVal, maxVal, thresholdVal, isLive, theme]);

  return <canvas ref={canvasRef} width={200} height={height} className="w-full h-9 rounded" />;
});


// --- LEAFLET MAP VIEW COMPONENT (High-Detail Roads, Buildings, Satellite & Live Area Context) ---
const LeafletMapView = ({ lat, lon, accuracy, sourceName, heading = null, speed = null }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const baseLayerRef = useRef(null);
  const overlayLayerRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const trailPolylineRef = useRef(null);
  const nearbyLayerGroupRef = useRef(null);
  const trackPointsRef = useRef([]);
  const lastGeoLookupRef = useRef({ lat: null, lon: null, ts: 0 });

  const [tileError, setTileError] = useState(false);
  const [mapStyle, setMapStyle] = useState('voyager'); // 'voyager' (Clean Roads+Buildings), 'osm' (OSM Street+Footprints), 'satellite' (Aerial+Road Labels)
  const [followMode, setFollowMode] = useState(true);
  const [currentZoom, setCurrentZoom] = useState(17);
  const [showNearbyOverlay, setShowNearbyOverlay] = useState(true);
  const [geoContext, setGeoContext] = useState({
    loading: false,
    road: null,
    area: null,
    city: null,
    postcode: null,
    building: null,
    fullAddress: null,
    nearbyRoads: [],
    nearbyPlaces: [],
    error: null
  });

  const buildVehicleIcon = useCallback((headingDeg) => {
    if (typeof window === 'undefined' || typeof window.L === 'undefined') return null;
    const hasHeading = headingDeg !== null && headingDeg !== undefined && !isNaN(headingDeg);
    const rot = hasHeading ? headingDeg : 0;
    return window.L.divIcon({
      className: 'custom-vehicle-marker',
      html: `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:40px;">
          <div style="position:absolute;width:40px;height:40px;border-radius:50%;background:rgba(37,99,235,0.22);animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;"></div>
          <div style="position:absolute;width:24px;height:24px;border-radius:50%;background:rgba(37,99,235,0.18);border:1.5px solid rgba(37,99,235,0.55);"></div>
          <div style="width:16px;height:16px;border-radius:50%;background:#1D4ED8;border:2.5px solid #ffffff;box-shadow:0 2px 10px rgba(15,23,42,0.45);display:flex;align-items:center;justify-content:center;transform:rotate(${rot}deg);">
            ${hasHeading ? '<div style="width:0;height:0;border-left:3.5px solid transparent;border-right:3.5px solid transparent;border-bottom:6px solid #ffffff;margin-top:-1px;"></div>' : '<div style="width:4px;height:4px;border-radius:50%;background:#ffffff;"></div>'}
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
  }, []);

  const applyTileStyle = useCallback((map, styleKey) => {
    if (!map || typeof window.L === 'undefined') return;
    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
      baseLayerRef.current = null;
    }
    if (overlayLayerRef.current) {
      map.removeLayer(overlayLayerRef.current);
      overlayLayerRef.current = null;
    }
    setTileError(false);

    let baseUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    let baseOpts = {
      maxNativeZoom: 19,
      maxZoom: 21,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    };

    if (styleKey === 'osm') {
      baseUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      baseOpts = {
        maxNativeZoom: 19,
        maxZoom: 21,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
      };
    } else if (styleKey === 'satellite') {
      baseUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      baseOpts = {
        maxNativeZoom: 18,
        maxZoom: 21,
        attribution: 'Tiles &copy; Esri &mdash; World Imagery'
      };
    }

    const base = window.L.tileLayer(baseUrl, baseOpts);
    base.on('tileerror', () => setTileError(true));
    base.addTo(map);
    baseLayerRef.current = base;

    if (styleKey === 'satellite') {
      const roadLabels = window.L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
        { maxNativeZoom: 18, maxZoom: 21, opacity: 0.9 }
      );
      roadLabels.addTo(map);
      overlayLayerRef.current = roadLabels;
    }
  }, []);

  // Reverse Geocode + Nearby Roads/Buildings from genuine OpenStreetMap Nominatim & Overpass
  useEffect(() => {
    if (!lat || !lon) return;
    const prev = lastGeoLookupRef.current;
    const now = Date.now();
    const movedEnough = !prev.lat || Math.abs(lat - prev.lat) > 0.00025 || Math.abs(lon - prev.lon) > 0.00025;
    if (!movedEnough && (now - prev.ts) < 20000) return;

    lastGeoLookupRef.current = { lat, lon, ts: now };
    let cancelled = false;
    setGeoContext(g => ({ ...g, loading: true, error: null }));

    (async () => {
      try {
        const res = await fetch(`/api/gps/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`, { credentials: 'same-origin' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setGeoContext({
            loading: false,
            road: data.road || null,
            area: data.area || null,
            city: data.city || null,
            postcode: data.postcode || null,
            building: data.building || null,
            fullAddress: data.fullAddress || null,
            nearbyRoads: Array.isArray(data.nearbyRoads) ? data.nearbyRoads : [],
            nearbyPlaces: Array.isArray(data.nearbyPlaces) ? data.nearbyPlaces : [],
            error: data.error || null
          });
        }
      } catch (geoErr) {
        if (!cancelled) {
          setGeoContext(g => ({ ...g, loading: false, error: 'Offline / address lookup unavailable' }));
        }
      }
    })();

    return () => { cancelled = true; };
  }, [lat, lon]);

  // Plot real nearby buildings & landmarks on map overlay when fetched
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window.L === 'undefined') return;
    if (!nearbyLayerGroupRef.current) {
      nearbyLayerGroupRef.current = window.L.layerGroup().addTo(map);
    }
    const grp = nearbyLayerGroupRef.current;
    grp.clearLayers();
    if (!showNearbyOverlay) return;

    geoContext.nearbyPlaces.forEach(pl => {
      const pin = window.L.circleMarker([pl.lat, pl.lon], {
        radius: 5,
        color: '#0f172a',
        weight: 1.5,
        fillColor: '#f59e0b',
        fillOpacity: 0.9
      }).bindTooltip(`${pl.name} (${pl.kind})`, { direction: 'top' });
      pin.addTo(grp);
    });
  }, [geoContext.nearbyPlaces, showNearbyOverlay]);

  // 1. Initialize Leaflet Map Once When Valid Coordinates Appear
  useEffect(() => {
    if (!lat || !lon || typeof window === 'undefined') return;
    if (typeof window.L === 'undefined') {
      setTileError(true);
      return;
    }
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      const map = window.L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        touchZoom: true,
        dragging: true,
        minZoom: 3,
        maxZoom: 21
      }).setView([lat, lon], 17);

      window.L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(map);
      applyTileStyle(map, mapStyle);

      map.on('zoomend', () => setCurrentZoom(map.getZoom()));
      map.on('dragstart', () => setFollowMode(false));

      const marker = window.L.marker([lat, lon], {
        icon: buildVehicleIcon(heading),
        zIndexOffset: 1000
      }).addTo(map);

      let circle = null;
      if (accuracy && accuracy > 0) {
        circle = window.L.circle([lat, lon], {
          radius: accuracy,
          color: '#2563EB',
          fillColor: '#93C5FD',
          fillOpacity: 0.14,
          weight: 1.5
        }).addTo(map);
      }

      trackPointsRef.current = [[lat, lon]];
      const trail = window.L.polyline(trackPointsRef.current, {
        color: '#2563EB',
        weight: 4,
        opacity: 0.85
      }).addTo(map);

      mapInstanceRef.current = map;
      markerRef.current = marker;
      circleRef.current = circle;
      trailPolylineRef.current = trail;
      setCurrentZoom(map.getZoom());

      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 150);
    } catch (e) {
      console.warn("Leaflet map initialization notice:", e);
      setTileError(true);
    }
  }, [lat, lon, applyTileStyle, buildVehicleIcon, mapStyle]);

  // 2. Smooth Real-Time Live Object Position, Heading, Accuracy Ring & Breadcrumb Update
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !lat || !lon) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
      const nextIcon = buildVehicleIcon(heading);
      if (nextIcon) markerRef.current.setIcon(nextIcon);
    }

    if (accuracy && accuracy > 0) {
      if (circleRef.current) {
        circleRef.current.setLatLng([lat, lon]);
        circleRef.current.setRadius(accuracy);
      } else if (typeof window.L !== 'undefined') {
        circleRef.current = window.L.circle([lat, lon], {
          radius: accuracy,
          color: '#2563EB',
          fillColor: '#93C5FD',
          fillOpacity: 0.14,
          weight: 1.5
        }).addTo(map);
      }
    }

    const pts = trackPointsRef.current;
    const lastPt = pts[pts.length - 1];
    if (!lastPt || Math.abs(lastPt[0] - lat) > 0.000015 || Math.abs(lastPt[1] - lon) > 0.000015) {
      pts.push([lat, lon]);
      if (pts.length > 250) pts.shift();
      if (trailPolylineRef.current) trailPolylineRef.current.setLatLngs(pts);
    }

    if (followMode) {
      map.panTo([lat, lon], { animate: true, duration: 0.45 });
    }
  }, [lat, lon, accuracy, heading, followMode, buildVehicleIcon]);

  // 3. Keep Marker Popup Details Updated Without Re-Panning Map
  useEffect(() => {
    if (!markerRef.current || !lat || !lon) return;
    const popupHtml = `
      <div style="font-family:sans-serif;font-size:12px;padding:4px;min-width:195px;">
        <div style="font-weight:bold;color:#0F172A;">${sourceName}</div>
        ${geoContext.road ? `<div style="color:#1D4ED8;font-weight:600;margin-top:3px;">${geoContext.road}</div>` : ''}
        ${geoContext.area ? `<div style="font-size:11px;color:#334155;">${geoContext.area}${geoContext.city ? `, ${geoContext.city}` : ''}</div>` : ''}
        <div style="font-family:monospace;color:#475569;margin-top:4px;font-size:11px;">${lat.toFixed(6)}, ${lon.toFixed(6)}</div>
        <div style="font-size:10px;color:#64748B;margin-top:2px;">
          ${accuracy ? `Accuracy: ±${accuracy}m` : 'Accuracy: --'}${speed !== null ? ` • Speed: ${speed} km/h` : ''}
        </div>
      </div>
    `;
    if (markerRef.current.getPopup()) {
      markerRef.current.setPopupContent(popupHtml);
    } else {
      markerRef.current.bindPopup(popupHtml);
    }
  }, [lat, lon, accuracy, speed, sourceName, geoContext.road, geoContext.area, geoContext.city]);

  const handleStyleChange = (nextStyle) => {
    setMapStyle(nextStyle);
    if (mapInstanceRef.current) {
      applyTileStyle(mapInstanceRef.current, nextStyle);
    }
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      const next = Math.min(21, mapInstanceRef.current.getZoom() + 1);
      mapInstanceRef.current.setZoom(next, { animate: false });
      setCurrentZoom(next);
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      const next = Math.max(3, mapInstanceRef.current.getZoom() - 1);
      mapInstanceRef.current.setZoom(next, { animate: false });
      setCurrentZoom(next);
    }
  };

  const handleCenter = (zoomLevel = 18) => {
    if (mapInstanceRef.current && lat && lon) {
      setFollowMode(true);
      mapInstanceRef.current.setView([lat, lon], zoomLevel, { animate: true });
      if (markerRef.current) markerRef.current.openPopup();
    }
  };

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        try { mapInstanceRef.current.remove(); } catch (_) { }
        mapInstanceRef.current = null;
        markerRef.current = null;
        circleRef.current = null;
        trailPolylineRef.current = null;
        baseLayerRef.current = null;
        overlayLayerRef.current = null;
        nearbyLayerGroupRef.current = null;
      }
    };
  }, []);

  if (!lat || !lon) {
    return (
      <div className="w-full h-80 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 border border-blue-100">
          <Icon name="map-pin" className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-sm text-slate-800">Awaiting Valid Coordinate Fix</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Click <strong>'Enable Device Location'</strong> above to load live street-level maps, building footprints, road names, and local area telemetry.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Genuine Street, Area, Building & Landmark Context Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Street / Road</div>
          <div className="font-semibold text-slate-900 mt-0.5 truncate" title={geoContext.road || ''}>
            {geoContext.loading && !geoContext.road ? 'Resolving road...' : (geoContext.road || 'Unnamed / Lookup pending')}
          </div>
        </div>
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Area / Locality</div>
          <div className="font-semibold text-slate-900 mt-0.5 truncate" title={geoContext.area || ''}>
            {geoContext.area ? `${geoContext.area}${geoContext.city ? `, ${geoContext.city}` : ''}` : (geoContext.city || 'Awaiting reverse geocode')}
          </div>
        </div>
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Building / Landmark</div>
          <div className="font-semibold text-slate-900 mt-0.5 truncate" title={geoContext.building || ''}>
            {geoContext.building || (geoContext.nearbyPlaces[0] ? `${geoContext.nearbyPlaces[0].name}` : 'No nearby building tag')}
          </div>
        </div>
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Postal / Nearby Roads</div>
          <div className="font-mono font-semibold text-blue-700 mt-0.5 truncate">
            {geoContext.postcode ? `PIN ${geoContext.postcode}` : '--'} {geoContext.nearbyRoads.length > 0 ? `• ${geoContext.nearbyRoads.length} roads` : ''}
          </div>
        </div>
      </div>

      <div className="relative w-full h-64 sm:h-80 lg:h-[28rem] rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Top-Left Live Address & Speed Overlay Pill */}
        <div className="hidden sm:block absolute top-3 left-3 z-[1000] max-w-xs bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl p-3 shadow-md text-xs">
          <div className="flex items-center space-x-1.5 font-bold text-slate-900">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="truncate">{geoContext.road || sourceName}</span>
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
            {geoContext.fullAddress || `${lat.toFixed(6)}, ${lon.toFixed(6)}`}
          </div>
          <div className="mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-between font-mono text-[10px] text-slate-500">
            <span>{speed !== null ? `${speed} km/h` : '0.0 km/h'}</span>
            <span>{accuracy ? `±${accuracy}m` : 'Active'} • Z{currentZoom}</span>
          </div>
        </div>

        {/* Top-Right Map Layer Switcher & Controls */}
        <div className="absolute top-3 right-3 left-3 sm:left-auto z-[1000] flex flex-wrap items-center justify-end gap-1.5">
          <div className="bg-white/95 backdrop-blur-sm p-0.5 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-center text-[10px] sm:text-[11px] font-semibold max-w-full">
            <button
              type="button"
              onClick={() => handleStyleChange('voyager')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition ${mapStyle === 'voyager' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Clean Streets
            </button>
            <button
              type="button"
              onClick={() => handleStyleChange('osm')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition ${mapStyle === 'osm' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Buildings &amp; Roads
            </button>
            <button
              type="button"
              onClick={() => handleStyleChange('satellite')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition ${mapStyle === 'satellite' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Satellite
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !followMode;
              setFollowMode(next);
              if (next && mapInstanceRef.current && lat && lon) {
                mapInstanceRef.current.panTo([lat, lon], { animate: true });
              }
            }}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg shadow-sm border transition ${followMode ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-white text-slate-600 border-slate-200'}`}
            title="Auto-center map on live object"
          >
            {followMode ? 'Follow: ON' : 'Follow: OFF'}
          </button>

          <button
            type="button"
            onClick={() => handleCenter(18)}
            className="px-2.5 py-1.5 bg-white text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 flex items-center space-x-1 transition"
            title="Lock and zoom to live object (Z18)"
          >
            <Icon name="navigation" className="w-3.5 h-3.5 text-blue-600" />
            <span>Locate Object</span>
          </button>
        </div>

        {/* Bottom-Right Dedicated Smooth Zoom Controls */}
        <div className="absolute bottom-4 right-3 z-[1000] flex flex-col bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-blue-700 border-b border-slate-200 transition cursor-pointer"
            title="Zoom In"
          >
            +
          </button>
          <div className="px-2 py-1 text-[10px] font-mono font-bold text-center text-slate-500 bg-slate-50 border-b border-slate-200">
            Z{currentZoom}
          </div>
          <button
            type="button"
            onClick={handleZoomOut}
            className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-blue-700 transition cursor-pointer"
            title="Zoom Out"
          >
            −
          </button>
        </div>

        {tileError && (
          <div className="absolute bottom-2 left-16 z-[1000] px-2.5 py-1 bg-amber-50 border border-amber-300 rounded text-[10px] text-amber-800 font-medium">
            Notice: Offline map tiles mode active. Coordinates tracked numerically.
          </div>
        )}
      </div>

      {/* Genuine Nearby Roads & Buildings Chips from OSM */}
      {(geoContext.nearbyRoads.length > 0 || geoContext.nearbyPlaces.length > 0) && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-700 text-[11px] mr-1">Nearby Roads &amp; Buildings:</span>
            {geoContext.nearbyRoads.map(r => (
              <span key={r} className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-medium">
                {r}
              </span>
            ))}
            {geoContext.nearbyPlaces.slice(0, 5).map((p, idx) => (
              <button
                key={`${p.name}-${idx}`}
                onClick={() => {
                  if (mapInstanceRef.current) {
                    setFollowMode(false);
                    mapInstanceRef.current.setView([p.lat, p.lon], 18, { animate: true });
                  }
                }}
                className="px-2 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-medium transition cursor-pointer"
                title={`Focus ${p.name} (${p.kind})`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowNearbyOverlay(v => !v)}
            className="text-[11px] font-semibold text-blue-600 hover:underline whitespace-nowrap"
          >
            {showNearbyOverlay ? 'Hide Building Pins' : 'Show Building Pins'}
          </button>
        </div>
      )}
    </div>
  );
};

// --- FRONT-FACING HC-SR04 ULTRASONIC RADAR (CONICAL FORWARD SECTOR, REAL TELEMETRY ONLY) ---
const UltrasonicFrontRadar = ({
  telemetry = {},
  statusResult = null,
  health = null,
  thresholds = { ultrasonicDangerCm: 30, ultrasonicWarnCm: 60 },
  serialConnected = false,
  dataState = 'NO_DATA',
  lang = 'en'
}) => {
  const { t } = useI18n();
  const pageVisible = useDocumentVisibility();
  const reducedMotion = typeof window !== 'undefined' && window.DriverSafeCore?.isReducedMotionPreferred?.();

  const us = telemetry?.ultrasonic || {};
  const dangerCm = Number(thresholds?.ultrasonicDangerCm ?? 30);
  const warnCm = Number(thresholds?.ultrasonicWarnCm ?? 60);
  const maxVisualCm = 120;

  const rawDist = us.distance_cm !== undefined ? us.distance_cm : telemetry?.ultrasonic_distance;
  const rawStatusUp = String(us.status || telemetry?.ultrasonic_status || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  const isHwConnected = Boolean(serialConnected && dataState !== 'DEVICE_DISCONNECTED' && dataState !== 'NO_DATA');
  const isNoEcho = Boolean(
    isHwConnected && (
      statusResult?.noEcho ||
      health?.noEcho ||
      us.no_echo ||
      telemetry?.ultrasonic_no_echo ||
      ['NO_ECHO', 'NOECHO', 'OUT_OF_RANGE', 'OUTOFRANGE', 'TIMEOUT', 'MAX_RANGE', 'NO_TARGET', 'INVALID', 'INVALID_RANGE'].includes(rawStatusUp)
    )
  );
  const hasValidDist = Boolean(
    isHwConnected &&
    !isNoEcho &&
    rawDist !== null &&
    rawDist !== undefined &&
    rawDist !== '' &&
    typeof rawDist !== 'boolean' &&
    Number.isFinite(Number(rawDist)) &&
    (Number(rawDist) > 0 || (Number(rawDist) === 0 && ['CRITICAL', 'DANGER', 'WARNING'].includes(rawStatusUp)))
  );
  const distVal = hasValidDist ? Math.round(Number(rawDist) * 10) / 10 : null;
  const connStatus = isHwConnected && (hasValidDist || isNoEcho || us.connection_status === 'ONLINE' || health?.healthState === 'ONLINE')
    ? 'ONLINE'
    : 'OFFLINE';

  let zoneState = 'OFFLINE';
  if (connStatus === 'ONLINE' && isNoEcho) zoneState = 'NO_ECHO';
  else if (hasValidDist && distVal <= dangerCm) zoneState = 'CRITICAL';
  else if (hasValidDist && distVal <= warnCm) zoneState = 'WARNING';
  else if (hasValidDist) zoneState = 'SAFE';

  const obstacleDetected = zoneState === 'NO_ECHO' || zoneState === 'OFFLINE'
    ? null
    : (typeof us.obstacle === 'boolean'
        ? us.obstacle
        : (typeof telemetry?.ultrasonic_obstacle === 'boolean'
            ? telemetry.ultrasonic_obstacle
            : (hasValidDist && distVal <= warnCm)));

  const lastReadingAt = us.last_reading_at || (connStatus === 'ONLINE' ? telemetry?.timestamp : null) || health?.lastValidAt || null;

  const zoneMetaMap = {
    CRITICAL: { label: 'CRITICAL', desc: '0–30 cm Critical Stop Zone', textClass: 'text-red-600', badgeBg: '#EF4444', stroke: '#EF4444', fill: 'rgba(239, 68, 68, 0.22)' },
    WARNING: { label: 'WARNING', desc: '31–60 cm Warning Caution Zone', textClass: 'text-amber-600', badgeBg: '#F59E0B', stroke: '#F59E0B', fill: 'rgba(245, 158, 11, 0.20)' },
    SAFE: { label: 'SAFE', desc: '> 60 cm Safe Path', textClass: 'text-emerald-600', badgeBg: '#10B981', stroke: '#10B981', fill: 'rgba(16, 185, 129, 0.14)' },
    NO_ECHO: { label: 'NO ECHO / INVALID', desc: 'Out of range or weak echo', textClass: 'text-slate-600', badgeBg: '#64748B', stroke: '#94A3B8', fill: 'rgba(148, 163, 184, 0.14)' },
    OFFLINE: { label: 'OFFLINE', desc: 'Distance sensor disconnected', textClass: 'text-slate-500', badgeBg: '#94A3B8', stroke: '#94A3B8', fill: 'rgba(148, 163, 184, 0.08)' }
  };
  const zMeta = zoneMetaMap[zoneState] || zoneMetaMap.OFFLINE;

  // Cone SVG geometry helpers (forward beam centered upward from apex (180, 198), ±40 deg)
  const cx = 180;
  const cy = 198;
  const maxR = 165;
  const dangerR = Math.round(90 * (dangerCm / Math.max(warnCm, 1)));
  const warnR = 90;
  const mapDistToR = (cm) => {
    if (cm <= warnCm) return Math.max(10, (cm / Math.max(warnCm, 1)) * warnR);
    return warnR + Math.min(1, (cm - warnCm) / Math.max(maxVisualCm - warnCm, 1)) * (maxR - warnR);
  };
  const polar = (r, degOffset) => {
    const rad = ((degOffset - 90) * Math.PI) / 180;
    return [+(cx + r * Math.cos(rad)).toFixed(2), +(cy + r * Math.sin(rad)).toFixed(2)];
  };
  const coneArcPath = (r, halfDeg = 40) => {
    const [x1, y1] = polar(r, -halfDeg);
    const [x2, y2] = polar(r, halfDeg);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const coneSectorPath = (r, halfDeg = 40) => {
    const [x1, y1] = polar(r, -halfDeg);
    const [x2, y2] = polar(r, halfDeg);
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  };

  const targetR = hasValidDist ? mapDistToR(distVal) : null;
  const sweepActive = Boolean(connStatus === 'ONLINE' && !reducedMotion && pageVisible);

  return (
    <div id="ultrasonic-radar-panel" className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center space-x-2">
            <Icon name="radar" className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-sm sm:text-base font-bold text-[#172033]">{t('Front-Facing Ultrasonic Radar')}</h3>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">{t('Forward Detection Cone (HC-SR04)')} — {health?.pin === 'D11 / D12' ? 'TRIG D11 / ECHO D12' : 'TRIG GPIO 13 / ECHO GPIO 14'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            id="ultrasonic-conn-badge"
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              connStatus === 'ONLINE'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-1.5 ${connStatus === 'ONLINE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
            {t('Sensor Connection Status')}: {connStatus}
          </span>
          <span
            id="ultrasonic-zone-badge"
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: zMeta.badgeBg }}
          >
            {zMeta.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Directional Forward Sector Radar SVG */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div
            className="w-full max-w-[380px] rounded-xl bg-[#0B1220] border border-slate-800 p-3 shadow-inner relative"
            data-radar-active={hasValidDist && sweepActive ? 'true' : 'false'}
          >
            <svg viewBox="0 0 360 220" className="w-full h-auto block" role="img" aria-label={t('Front-Facing Ultrasonic Radar')}>
              <defs>
                <linearGradient id="dsRadarBeamGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor={zMeta.stroke} stopOpacity="0.45" />
                  <stop offset="100%" stopColor={zMeta.stroke} stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {/* Outer SAFE (> 60 cm), Middle WARNING (31-60 cm), Inner CRITICAL (0-30 cm) sectors */}
              <path d={coneSectorPath(maxR)} fill="rgba(16, 185, 129, 0.09)" stroke="rgba(16, 185, 129, 0.35)" strokeWidth="1" />
              <path d={coneSectorPath(warnR)} fill="rgba(245, 158, 11, 0.11)" stroke="rgba(245, 158, 11, 0.45)" strokeWidth="1" />
              <path d={coneSectorPath(dangerR)} fill="rgba(239, 68, 68, 0.16)" stroke="rgba(239, 68, 68, 0.55)" strokeWidth="1.2" />

              {/* Center beam guide & cone edge guides */}
              <line x1={cx} y1={cy} x2={cx} y2={cy - maxR} stroke="rgba(148, 163, 184, 0.25)" strokeDasharray="3 4" strokeWidth="1" />
              <line x1={cx} y1={cy} x2={polar(maxR, -40)[0]} y2={polar(maxR, -40)[1]} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="1" />
              <line x1={cx} y1={cy} x2={polar(maxR, 40)[0]} y2={polar(maxR, 40)[1]} stroke="rgba(148, 163, 184, 0.4)" strokeWidth="1" />

              {/* Zone Distance Labels */}
              <text x="275" y={cy - dangerR + 10} fill="#FCA5A5" fontSize="9" fontWeight="700">{dangerCm} cm</text>
              <text x="295" y={cy - warnR + 10} fill="#FCD34D" fontSize="9" fontWeight="700">{warnCm} cm</text>
              <text x="315" y={cy - maxR + 16} fill="#6EE7B7" fontSize="9" fontWeight="700">120+ cm</text>

              {/* Animated forward-scanning cone beam (ONLY when sensor link ONLINE) */}
              {connStatus === 'ONLINE' && (
                <g className={sweepActive ? 'ds-radar-sweep-arm' : 'ds-radar-sweep-arm ds-radar-sweep-paused'}>
                  <path d={coneSectorPath(maxR - 2, 11)} fill="url(#dsRadarBeamGrad)" />
                  <line x1={cx} y1={cy} x2={cx} y2={cy - maxR + 2} stroke={zMeta.stroke} strokeWidth="1.5" strokeOpacity="0.85" />
                </g>
              )}

              {/* Detected Obstacle Echo Arc & Blip */}
              {hasValidDist && targetR !== null && (
                <g>
                  <path d={coneArcPath(targetR, 24)} fill="none" stroke={zMeta.stroke} strokeWidth="3.5" strokeLinecap="round" />
                  {sweepActive && (zoneState === 'CRITICAL' || zoneState === 'WARNING') && (
                    <circle cx={cx} cy={cy - targetR} r="9" fill={zMeta.stroke} opacity="0.35" className="ds-radar-blip-pulse" />
                  )}
                  <circle cx={cx} cy={cy - targetR} r="5.5" fill={zMeta.stroke} stroke="#FFFFFF" strokeWidth="1.8" />
                  <rect x={cx + 10} y={cy - targetR - 10} width="64" height="19" rx="5" fill="#0F172A" stroke={zMeta.stroke} strokeWidth="1" />
                  <text x={cx + 42} y={cy - targetR + 3} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
                    {distVal} cm
                  </text>
                </g>
              )}

              {/* Center Status Overlay when NO ECHO or OFFLINE */}
              {!hasValidDist && (
                <g>
                  <rect x="92" y="96" width="176" height="30" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke={zMeta.stroke} strokeWidth="1.2" />
                  <text x="180" y="115" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">
                    {isNoEcho ? 'NO ECHO / INVALID' : 'OFFLINE / STANDBY'}
                  </text>
                </g>
              )}

              {/* Bottom HC-SR04 Vehicle Bumper Transmitter Node */}
              <rect x={cx - 26} y={cy - 4} width="52" height="14" rx="4" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.2" />
              <text x={cx} y={cy + 6} textAnchor="middle" fill="#E2E8F0" fontSize="8" fontWeight="700">HC-SR04</text>
            </svg>
            {hasValidDist ? (
              <div className="relative w-full h-11 mt-2 rounded-lg bg-slate-950/70 border border-slate-800 overflow-hidden">
                <div
                  id="ultrasonic-radar-marker"
                  className={`ds-radar-marker absolute left-2 right-2 h-6 rounded-md border flex items-center justify-between px-2.5 text-white text-[11px] ${zoneState === 'CRITICAL'
                    ? 'bg-red-500/35 border-red-400'
                    : zoneState === 'WARNING'
                      ? 'bg-orange-500/30 border-orange-400'
                      : 'bg-emerald-500/25 border-emerald-400'
                    }`}
                  style={{
                    bottom: `${Math.min(86, Math.max(12, (distVal / 150) * 74 + 12))}%`
                  }}
                >
                  <span className="font-semibold">{t('Live Distance')}</span>
                  <span className="font-bold font-mono">{distVal.toFixed(1)} cm</span>
                </div>
              </div>
            ) : (
              <div className="mt-2 py-2 px-3 rounded-lg bg-slate-950/70 border border-slate-800 text-center text-[11px] font-medium text-slate-300">
                {isNoEcho ? t('NO ECHO / INVALID') : t('Offline — Waiting for distance sensor')}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-300 mt-2 px-1">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span>{t('0–30 cm Critical Stop Zone')}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span>{t('31–60 cm Warning Caution Zone')}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span>{t('> 60 cm Safe Path')}</span>
            </div>
          </div>
        </div>

        {/* Exact Hardware Telemetry Readout Tiles */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">{t('Live Distance')}</div>
            <div id="ultrasonic-live-distance" className={`text-2xl font-bold mt-1 font-mono ${zMeta.textClass}`}>
              {hasValidDist
                ? <><AnimatedNumber value={distVal} decimals={1} /> <span className="text-sm font-semibold">cm</span></>
                : (isNoEcho ? <span className="text-base">{t('NO ECHO / INVALID')}</span> : '-- cm')}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">{t(zMeta.desc)}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">{t('Ultrasonic Sensor Status')}</div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold text-white" style={{ backgroundColor: zMeta.badgeBg }}>
                {zMeta.label}
              </span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-1.5">
              {health?.pin === 'D11 / D12' ? 'TRIG D11 / ECHO D12' : 'TRIG GPIO 13 / ECHO GPIO 14'} {us.firmware_status ? `(${us.firmware_status})` : ''}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">{t('Obstacle Detection')}</div>
            <div id="ultrasonic-obstacle-flag" className={`text-sm font-bold mt-1.5 ${
              obstacleDetected === true ? 'text-red-600' : (obstacleDetected === false ? 'text-emerald-600' : 'text-[#64748B]')
            }`}>
              {obstacleDetected === true
                ? t('Obstacle Detected')
                : (obstacleDetected === false ? t('No Obstacle') : (isNoEcho ? t('NO ECHO / INVALID') : t('Waiting for telemetry')))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">{t('Last Reading Timestamp')}</div>
            <div id="ultrasonic-last-timestamp" className="text-xs font-mono font-semibold text-[#172033] mt-1.5 truncate">
              {typeof lastReadingAt === 'number' ? new Date(lastReadingAt).toLocaleTimeString() : (lastReadingAt || t('Never'))}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">{t('Sensor Connection Status')}: <strong className={connStatus === 'ONLINE' ? 'text-emerald-600' : 'text-slate-500'}>{connStatus}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SMART RECOMMENDATIONS SHARED CARD META ---
const _getRecommendationBadgeStyle = (rec = {}) => {
  const statusUp = String(rec.status || 'ACTIVE').toUpperCase();
  const sevUp = String(rec.severity || 'INFO').toUpperCase();
  if (statusUp === 'RESOLVED') {
    return { cardClass: 'ds-rec-resolved', sevBg: '#10B981', statusBg: '#10B981', statusLabel: 'RESOLVED' };
  }
  if (statusUp === 'NORMAL') {
    return {
      cardClass: 'ds-rec-resolved',
      sevBg: sevUp === 'INFO' ? '#2563EB' : '#10B981',
      statusBg: '#10B981',
      statusLabel: 'NORMAL'
    };
  }
  if (sevUp === 'CRITICAL') {
    return { cardClass: 'ds-rec-critical', sevBg: '#EF4444', statusBg: '#DC2626', statusLabel: 'ACTIVE' };
  }
  if (sevUp === 'WARNING') {
    return { cardClass: 'ds-rec-warning', sevBg: '#F59E0B', statusBg: '#D97706', statusLabel: 'ACTIVE' };
  }
  return { cardClass: 'ds-rec-info', sevBg: '#2563EB', statusBg: '#2563EB', statusLabel: 'ACTIVE' };
};

// --- DASHBOARD SMART RECOMMENDATIONS SECTION (TOP 3 HIGHEST PRIORITY) ---
const SmartRecommendationsSection = ({
  recommendations = { active: [], topThree: [], hasCritical: false },
  lang = 'en',
  onViewAll = null,
  totalHistoryCount = 0
}) => {
  const { t } = useI18n();
  const trRec = (r) => window.DriverSafeCore?.translateRecommendationForLang?.(r, lang) || r;
  const topList = Array.isArray(recommendations?.topThree) ? recommendations.topThree.slice(0, 3) : [];
  const totalActive = Array.isArray(recommendations?.active) ? recommendations.active.length : topList.length;

  return (
    <div id="smart-recommendations-card" className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-2 min-w-0">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
            recommendations?.hasCritical ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-[#2563EB]'
          }`}>
            <Icon name={recommendations?.hasCritical ? 'alert-triangle' : 'shield-check'} className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#172033]">{t('Smart Recommendations')}</h3>
              {recommendations?.hasCritical && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white uppercase tracking-wide">
                  {t('Critical Safety Override Active')}
                </span>
              )}
              {totalActive > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F7FB] border border-[#E2E8F0] text-[#475569]">
                  {topList.length} / {totalActive} {t('Active')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#64748B] truncate">{t('Top Priority Guidance')} — {lang === 'hi' ? 'केवल वास्तविक सेंसर डेटा से' : 'Derived strictly from real sensor telemetry'}</p>
          </div>
        </div>
        {onViewAll && (
          <button
            id="btn-view-all-recommendations"
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F5F7FB] hover:bg-blue-50 text-[#2563EB] border border-[#E2E8F0] transition-colors flex-shrink-0"
          >
            <span>{t('View All')}</span>
            {totalHistoryCount > 0 && <span className="text-[10px] font-bold opacity-80">({totalHistoryCount})</span>}
            <Icon name="arrow-right" className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {topList.length === 0 ? (
        <div className="text-xs text-[#64748B] py-4 text-center bg-[#F8FAFC] rounded-lg border border-dashed border-[#E2E8F0]">
          {t('No recommendations recorded yet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {topList.map((rawItem, idx) => {
            const item = trRec(rawItem);
            const meta = _getRecommendationBadgeStyle(item);
            return (
              <div
                key={item.rec_key || idx}
                data-rec-key={item.rec_key}
                data-rec-severity={item.severity}
                className={`ds-rec-card rounded-xl border p-3.5 flex flex-col justify-between gap-2 min-w-0 ${meta.cardClass}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase" style={{ backgroundColor: meta.sevBg }}>
                      {item.severity}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase" style={{ backgroundColor: meta.statusBg }}>
                      {meta.statusLabel}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold leading-snug mb-1">
                    {item.displayTitle || item.title}
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed mb-2">
                    <span className="font-semibold">{t('Reason')}:</span> {item.displayReason || item.reason}
                  </p>
                </div>

                <div className="pt-2 border-t border-current/15 space-y-1 text-[11px]">
                  <div className="leading-snug">
                    <span className="font-bold">{t('Suggested Action')}:</span> {item.displayAction || item.suggested_action}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px] opacity-80 pt-1">
                    <span className="font-semibold truncate">{item.displaySensor || item.sensor}{item.pin ? ` (${item.pin})` : ''}</span>
                    <span className="font-mono flex-shrink-0">{String(item.timestamp || '').slice(-8)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- FULL PERSISTENT SMART RECOMMENDATIONS HISTORY VIEW ---
const SmartRecommendationsHistoryView = ({
  history = [],
  liveRecommendations = [],
  lang = 'en',
  isAdmin = false,
  onResolve = null,
  onClearResolved = null,
  onRefresh = null
}) => {
  const { t } = useI18n();
  const trRec = (r) => window.DriverSafeCore?.translateRecommendationForLang?.(r, lang) || r;
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [sensorFilter, setSensorFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Merge live active items that may not yet have round-tripped from DB with persisted SQLite history
  const combined = React.useMemo(() => {
    const byKey = new Map();
    const out = [];
    (history || []).forEach(row => {
      if (row?.status === 'ACTIVE' && row?.rec_key) {
        byKey.set(row.rec_key, true);
      }
      out.push(row);
    });
    (liveRecommendations || []).forEach(liveItem => {
      if (liveItem?.rec_key && !byKey.has(liveItem.rec_key)) {
        const existsNormal = out.some(r => r.rec_key === liveItem.rec_key && r.status === liveItem.status);
        if (!existsNormal) out.unshift({ ...liveItem, livePreview: true });
      }
    });
    return out;
  }, [history, liveRecommendations]);

  const sensorOptions = React.useMemo(() => {
    const set = new Set();
    combined.forEach(r => { if (r?.sensor) set.add(r.sensor); });
    return ['ALL', ...Array.from(set)];
  }, [combined]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combined.filter(raw => {
      if (statusFilter !== 'ALL' && String(raw.status || '').toUpperCase() !== statusFilter) return false;
      if (severityFilter !== 'ALL' && String(raw.severity || '').toUpperCase() !== severityFilter) return false;
      if (sensorFilter !== 'ALL' && String(raw.sensor || '') !== sensorFilter) return false;
      if (q) {
        const hay = `${raw.title} ${raw.reason} ${raw.sensor} ${raw.suggested_action}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combined, statusFilter, severityFilter, sensorFilter, searchQuery]);

  const counts = React.useMemo(() => ({
    total: combined.length,
    activeCrit: combined.filter(r => r.status === 'ACTIVE' && r.severity === 'CRITICAL').length,
    activeWarn: combined.filter(r => r.status === 'ACTIVE' && r.severity === 'WARNING').length,
    resolved: combined.filter(r => r.status === 'RESOLVED').length
  }), [combined]);

  return (
    <div id="recommendations-history-view" className="space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-base font-bold text-[#172033]">{t('Recommendations History')}</h3>
            <p className="text-xs text-[#64748B]">{t('All Active & Past Recommendations')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F5F7FB] hover:bg-slate-200/70 text-[#172033] border border-[#E2E8F0]"
              >
                <Icon name="refresh-cw" className="w-3.5 h-3.5" />
                <span>{t('Refresh')}</span>
              </button>
            )}
            {isAdmin && onClearResolved && counts.resolved > 0 && (
              <button
                id="btn-clear-resolved-recs"
                type="button"
                onClick={onClearResolved}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
              >
                <Icon name="check-circle" className="w-3.5 h-3.5" />
                <span>{t('Clear Resolved')}</span>
              </button>
            )}
          </div>
        </div>

        {/* KPI Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
          <div className="p-3 rounded-lg bg-red-50/70 border border-red-200">
            <div className="text-[11px] font-semibold text-red-700">CRITICAL ({t('Active')})</div>
            <div className="text-lg font-bold text-red-800">{counts.activeCrit}</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200">
            <div className="text-[11px] font-semibold text-amber-700">WARNING ({t('Active')})</div>
            <div className="text-lg font-bold text-amber-800">{counts.activeWarn}</div>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div className="text-[11px] font-semibold text-emerald-700">{t('Resolved')}</div>
            <div className="text-lg font-bold text-emerald-800">{counts.resolved}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold text-[#64748B]">{t('Total Events')}</div>
            <div className="text-lg font-bold text-[#172033]">{counts.total}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <select
            aria-label="Status Filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] font-semibold"
          >
            <option value="ALL">Status: ALL</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="NORMAL">NORMAL</option>
          </select>
          <select
            aria-label="Severity Filter"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] font-semibold"
          >
            <option value="ALL">Severity: ALL</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="WARNING">WARNING</option>
            <option value="INFO">INFO</option>
          </select>
          <select
            aria-label="Sensor Filter"
            value={sensorFilter}
            onChange={(e) => setSensorFilter(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033] font-semibold"
          >
            {sensorOptions.map(opt => (
              <option key={opt} value={opt}>{opt === 'ALL' ? 'Sensor: ALL' : opt}</option>
            ))}
          </select>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, reason, action..."
            className="flex-1 min-w-[160px] text-xs px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#172033]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-xs text-[#64748B] py-8 text-center bg-[#F8FAFC] rounded-xl border border-dashed border-[#E2E8F0]">
            {t('No recommendations recorded yet')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((raw, idx) => {
              const item = trRec(raw);
              const meta = _getRecommendationBadgeStyle(item);
              return (
                <div
                  key={item.id || `${item.rec_key}-${item.timestamp}-${idx}`}
                  className={`rounded-xl border p-3.5 ${meta.cardClass}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase" style={{ backgroundColor: meta.sevBg }}>
                          {item.severity}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase" style={{ backgroundColor: meta.statusBg }}>
                          {meta.statusLabel}
                        </span>
                        <span className="text-[11px] font-semibold opacity-90">{item.displaySensor || item.sensor}</span>
                      </div>
                      <div className="text-sm font-bold">{item.displayTitle || item.title}</div>
                      <div className="text-xs opacity-90 mt-1">
                        <strong>{t('Reason')}:</strong> {item.displayReason || item.reason}
                      </div>
                      <div className="text-xs opacity-95 mt-1">
                        <strong>{t('Suggested Action')}:</strong> {item.displayAction || item.suggested_action}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-end justify-between gap-1.5 text-[11px] flex-shrink-0">
                      <span className="font-mono opacity-80">{item.updated_at || item.timestamp}</span>
                      {item.resolved_at && item.status === 'RESOLVED' && (
                        <span className="text-[10px] font-semibold opacity-75">Resolved: {item.resolved_at}</span>
                      )}
                      {item.id && item.status === 'ACTIVE' && onResolve && (
                        <button
                          type="button"
                          onClick={() => onResolve(item.id)}
                          className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/80 hover:bg-white text-[#172033] border border-current/20"
                        >
                          {t('Resolve')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// --- ESP32 WI-FI & NETWORK READINESS DIAGNOSTICS CARD ---
const Esp32WifiDiagnosticsCard = ({
  wifiDiagnostics = null,
  liveWifi = null,
  serialConnected = false,
  selectedPort = 'COM5',
  isAdmin = false,
  onSaveWifiConfig = null
}) => {
  const { t } = useI18n();
  const [ssidInput, setSsidInput] = useState(wifiDiagnostics?.wifi?.configured_ssid || '');
  const [wifiEnabled, setWifiEnabled] = useState(Boolean(wifiDiagnostics?.wifi?.configured_enabled));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (wifiDiagnostics?.wifi) {
      setSsidInput(wifiDiagnostics.wifi.configured_ssid || '');
      setWifiEnabled(Boolean(wifiDiagnostics.wifi.configured_enabled));
    }
  }, [wifiDiagnostics]);

  const live = liveWifi || wifiDiagnostics?.wifi?.live || { connected: false, ssid: null, ip: null, rssi: null };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!onSaveWifiConfig || !isAdmin) return;
    setSaving(true);
    try {
      await onSaveWifiConfig({ wifi_enabled: wifiEnabled, wifi_ssid: ssidInput });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="esp32-wifi-diagnostics-card" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-2">
          <Icon name="wifi" className="w-5 h-5 text-[#2563EB]" />
          <div>
            <h3 className="text-sm font-bold text-[#172033]">{t('Wi-Fi Diagnostics & Remote Readiness')}</h3>
            <p className="text-xs text-[#64748B]">ESP32 DevKit V1 — {t('USB Serial Primary')} (115200 baud)</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
          live.connected
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}>
          {live.connected ? `Wi-Fi ONLINE (${live.ip || 'IP Ready'})` : 'Wi-Fi Standby (USB Primary)'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[#64748B] font-semibold">Primary Transport</div>
          <div className="font-bold text-[#172033] mt-1">{serialConnected ? `USB (${selectedPort})` : 'USB Standby'}</div>
        </div>
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[#64748B] font-semibold">Wi-Fi Link Status</div>
          <div className="font-bold text-[#172033] mt-1">{live.connected ? 'CONNECTED' : 'DORMANT / OFF'}</div>
        </div>
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[#64748B] font-semibold">Network SSID / IP</div>
          <div className="font-mono text-[#172033] mt-1 truncate">{live.ssid ? `${live.ssid} (${live.ip || '--'})` : (ssidInput || 'Not Configured')}</div>
        </div>
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[#64748B] font-semibold">Signal RSSI</div>
          <div className="font-mono text-[#172033] mt-1">{live.rssi !== null && live.rssi !== undefined ? `${live.rssi} dBm` : '-- dBm'}</div>
        </div>
      </div>

      {isAdmin && onSaveWifiConfig && (
        <form onSubmit={handleSave} className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E2E8F0] text-xs">
          <label className="flex items-center space-x-2 font-semibold text-[#172033] cursor-pointer">
            <input
              type="checkbox"
              checked={wifiEnabled}
              onChange={(e) => setWifiEnabled(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
            <span>Enable Future Wi-Fi Telemetry</span>
          </label>
          <input
            type="text"
            value={ssidInput}
            onChange={(e) => setSsidInput(e.target.value)}
            placeholder="ESP32 Wi-Fi SSID (Optional)"
            className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#172033]"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white font-semibold transition cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Wi-Fi Config'}
          </button>
        </form>
      )}
    </div>
  );
};

// --- DEDICATED L298N MOTOR CONTROL PANEL (SINGLE CHANNEL / 2 PAIRED MOTORS) ---
const MotorControlPanel = ({
  telemetry = {},
  connected = false,
  onSendCommand,
  commandFeedback = null
}) => {
  const { t } = useI18n();
  const [sliderSpeed, setSliderSpeed] = useState(150);
  const [confirmStartOpen, setConfirmStartOpen] = useState(false);

  const actualSpeed = telemetry.motor_speed !== null && telemetry.motor_speed !== undefined ? Number(telemetry.motor_speed) : null;
  const requestedSpeed = telemetry.requested_speed !== null && telemetry.requested_speed !== undefined ? Number(telemetry.requested_speed) : null;
  const motorMode = String(telemetry.motor_mode || 'AUTO').toUpperCase();
  const motorStatusRaw = String(telemetry.motor_status || (actualSpeed && actualSpeed > 0 ? 'RUNNING' : 'STOPPED')).toUpperCase();
  const isRunning = connected && (motorStatusRaw === 'RUNNING' || (actualSpeed !== null && actualSpeed > 0));
  const safetyOverridden = Boolean(telemetry.safety_override);
  const overrideReason = telemetry.safety_override_reason && telemetry.safety_override_reason !== 'NONE'
    ? telemetry.safety_override_reason
    : (telemetry.alert_code && !['NORMAL', 'MANUAL_STOP'].includes(String(telemetry.alert_code).toUpperCase()) ? telemetry.alert_code : null);

  return (
    <div id="motor-control-panel" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h3 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Icon name="gauge" className="w-4 h-4 text-[#2563EB]" />
            <span>{t('Motor Control Panel')}</span>
          </h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            L298N (IN3: GPIO 18, IN4: GPIO 19, ENB: GPIO 23) — 1 Channel (2 Paired Motors)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${!connected
            ? 'bg-slate-100 text-[#64748B] border-slate-200'
            : isRunning
              ? 'bg-emerald-50 text-[#16A34A] border-emerald-200'
              : 'bg-amber-50 text-[#D97706] border-amber-200'
            }`}>
            {!connected ? t('OFFLINE') : (isRunning ? 'RUNNING' : 'STOPPED')}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
            {motorMode}
          </span>
        </div>
      </div>

      {safetyOverridden && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 font-semibold">
          <Icon name="alert-triangle" className="w-4 h-4 flex-shrink-0 text-red-600" />
          <span>
            {t('Safety Override Active')}: {overrideReason || 'CRITICAL'} — {telemetry.alert_message || t('ESP32 safety interlock overrode motor output.')}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#F5F7FB] p-3 rounded-lg border border-[#E2E8F0]">
          <span className="text-[11px] text-[#64748B] block">{t('Status')}</span>
          <span className="font-mono font-bold text-sm text-[#172033]">{!connected ? 'OFFLINE' : (isRunning ? 'RUNNING' : 'STOPPED')}</span>
        </div>
        <div className="bg-[#F5F7FB] p-3 rounded-lg border border-[#E2E8F0]">
          <span className="text-[11px] text-[#64748B] block">{t('Actual Speed')}</span>
          <span className="font-mono font-bold text-sm text-[#2563EB] tabular-nums">{actualSpeed !== null ? `${actualSpeed} / 255` : '--'}</span>
        </div>
        <div className="bg-[#F5F7FB] p-3 rounded-lg border border-[#E2E8F0]">
          <span className="text-[11px] text-[#64748B] block">{t('Requested Speed')}</span>
          <span className="font-mono font-bold text-sm text-[#172033] tabular-nums">{requestedSpeed !== null ? `${requestedSpeed} / 255` : '--'}</span>
        </div>
        <div className="bg-[#F5F7FB] p-3 rounded-lg border border-[#E2E8F0]">
          <span className="text-[11px] text-[#64748B] block">{t('Mode')}</span>
          <span className="font-mono font-bold text-sm text-[#172033]">{motorMode}</span>
        </div>
      </div>

      {/* Speed Slider */}
      <div className="bg-[#F5F7FB] p-3.5 rounded-lg border border-[#E2E8F0] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="motor-speed-slider" className="font-semibold text-[#172033]">{t('Speed Slider')} (0–255)</label>
          <span className="font-mono font-bold text-[#2563EB]">{sliderSpeed} / 255</span>
        </div>
        <input
          id="motor-speed-slider"
          type="range"
          min="0"
          max="255"
          step="5"
          value={sliderSpeed}
          onChange={(e) => setSliderSpeed(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded cursor-pointer accent-[#2563EB]"
        />
      </div>

      {/* Inline Start Confirmation */}
      {confirmStartOpen && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-900">
            {t('Confirm Motor Start')} ({sliderSpeed} / 255)?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-confirm-motor-start"
              onClick={() => {
                setConfirmStartOpen(false);
                onSendCommand && onSendCommand({ command: 'FORWARD', speed: sliderSpeed });
              }}
              className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white font-semibold cursor-pointer"
            >
              {t('Confirm')}
            </button>
            <button
              type="button"
              onClick={() => setConfirmStartOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] font-semibold cursor-pointer"
            >
              {t('Cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="btn-motor-stop"
          onClick={() => {
            setConfirmStartOpen(false);
            onSendCommand && onSendCommand({ command: 'STOP' });
          }}
          className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Icon name="square" className="w-3.5 h-3.5" />
          <span>STOP</span>
        </button>

        <button
          type="button"
          id="btn-motor-forward"
          disabled={!connected}
          onClick={() => setConfirmStartOpen(true)}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${connected
            ? 'bg-[#2563EB] hover:bg-blue-700 text-white cursor-pointer'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
        >
          <Icon name="play" className="w-3.5 h-3.5" />
          <span>{t('Start / Forward')}</span>
        </button>

        <button
          type="button"
          id="btn-motor-mode-auto"
          disabled={!connected}
          onClick={() => onSendCommand && onSendCommand({ command: 'MODE_AUTO' })}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border transition ${!connected
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            : motorMode === 'AUTO'
              ? 'bg-blue-50 text-[#2563EB] border-blue-300 cursor-pointer'
              : 'bg-white text-[#172033] border-[#E2E8F0] hover:bg-slate-50 cursor-pointer'
            }`}
        >
          {t('Auto Mode')}
        </button>

        <button
          type="button"
          id="btn-motor-mode-manual"
          disabled={!connected}
          onClick={() => onSendCommand && onSendCommand({ command: 'MODE_MANUAL' })}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border transition ${!connected
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            : motorMode === 'MANUAL'
              ? 'bg-blue-50 text-[#2563EB] border-blue-300 cursor-pointer'
              : 'bg-white text-[#172033] border-[#E2E8F0] hover:bg-slate-50 cursor-pointer'
            }`}
        >
          {t('Manual Mode')}
        </button>
      </div>

      {commandFeedback && (
        <div className={`text-xs px-3 py-2 rounded-lg border ${commandFeedback.ok
          ? (commandFeedback.confirmed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-blue-50 border-blue-200 text-blue-700')
          : 'bg-red-50 border-red-200 text-red-700'
          }`}>
          {commandFeedback.message}
        </div>
      )}
    </div>
  );
};

window.DriverSafeUI = {
  I18nContext,
  useI18n,
  useDocumentVisibility,
  useValueChangeHighlight,
  AnimatedNumber,
  AnimatedSensorBar,
  AlertPriorityBadge,
  SmsDeliveryBadge,
  SensorHealthBadge,
  HardwareHealthOverviewPanel,
  SensorDiagnosticsView,
  UltrasonicFrontRadar,
  SmartRecommendationsSection,
  SmartRecommendationsHistoryView,
  Esp32WifiDiagnosticsCard,
  MotorControlPanel,
  PreferencesControls,
  AdminSidebarProfile,
  Icon,
  StatusIndicator,
  StatusBadge,
  OpStatePill,
  LiveHardwareActivitySection,
  SectionInternalTabs,
  SubViewReturnBanner,
  UserAvatar,
  LoginScreen,
  ProfileView,
  OperatorManagementView,
  OperatorReviewModal,
  RecentlyRegisteredOperatorsSection,
  Sparkline,
  LeafletMapView
};
