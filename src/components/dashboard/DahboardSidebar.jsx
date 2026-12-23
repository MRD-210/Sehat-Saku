"use client";

function OutlineUserIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function SettingsGearIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export default function DashboardSidebar({
  isEn,
  navItems,
  activeSection,
  sidebarCollapsed,
  sidebarToggleHint,
  onToggleCollapse,
  onSelectSection,
  profileMenuOpen,
  onToggleProfileMenu,
  onCloseProfileMenu,
  hoveredMenuItem,
  onHoverMenuItem,
  onOpenViewProfile,
  onOpenSettings,
  onLogout,
  avatarUrl,
  profileName,
  nickname,
  callName,
  userEmail,
  popupSurface,
  popupBorder,
  popupHover,
  renderSectionIcon,
}) {
  return (
    <>
      {/* Area luar popup profil TANPA blur */}
      {profileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseProfileMenu}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "transparent",
            zIndex: 110,
          }}
        />
      )}

      <aside
        className="sidebar"
        aria-label={isEn ? "Dashboard navigation" : "Navigasi dashboard"}
        style={{
          position: "relative",
          width: sidebarCollapsed ? "64px" : "248px",
          minWidth: sidebarCollapsed ? "64px" : "248px",
          padding: sidebarCollapsed ? "12px 8px" : "12px",
          alignItems: sidebarCollapsed ? "center" : "stretch",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ width: "100%" }}>
          <div
            style={{
              display: "flex",
              justifyContent: sidebarCollapsed ? "center" : "flex-start",
              marginBottom: "8px",
            }}
          >
            <button
              type="button"
              onClick={onToggleCollapse}
              title={sidebarToggleHint}
              aria-label={sidebarToggleHint}
              className="btn btn-secondary"
              style={{
                padding: "6px 8px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
            </button>
          </div>

          <nav
            className="sidebar-nav"
            style={{
              gap: "4px",
              alignItems: sidebarCollapsed ? "center" : "stretch",
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => onSelectSection(item.key)}
                className={
                  activeSection === item.key ? "sidebar-link sidebar-link-active" : "sidebar-link"
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarCollapsed ? "center" : "flex-start",
                  gap: sidebarCollapsed ? 0 : "10px",
                  width: sidebarCollapsed ? "40px" : "100%",
                  padding: sidebarCollapsed ? "7px" : "8px 10px",
                  margin: 0,
                  textAlign: "left",
                }}
              >
                {renderSectionIcon(item.key)}
                {!sidebarCollapsed && <span style={{ textAlign: "left", flex: 1 }}>{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Blok profil di bawah */}
        <div style={{ width: "100%", marginTop: "12px" }}>
          <button
            type="button"
            onClick={onToggleProfileMenu}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            className="sidebar-user"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarCollapsed ? "center" : "space-between",
              gap: sidebarCollapsed ? 0 : "10px",
              background: profileMenuOpen ? popupHover : "transparent",
              border: `1px solid ${popupBorder}`,
              borderRadius: "12px",
              padding: sidebarCollapsed ? "6px 4px" : "8px 10px",
              margin: 0,
              cursor: "pointer",
              textAlign: "left",
              color: "var(--ink)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: sidebarCollapsed ? 0 : "10px",
                minWidth: 0,
                flex: sidebarCollapsed ? undefined : 1,
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={profileName || callName}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "9999px",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "9999px",
                    backgroundColor: popupSurface,
                    border: `1px solid ${popupBorder}`,
                    color: "var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <OutlineUserIcon size={16} />
                </div>
              )}

              {!sidebarCollapsed && (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "var(--ink)",
                      fontSize: "13px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {profileName || nickname || userEmail}
                  </div>
                  <div
                    className="visit-meta"
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {userEmail}
                  </div>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <span aria-hidden="true" style={{ fontSize: "11px", opacity: 0.7, flexShrink: 0 }}>
                ⇅
              </span>
            )}
          </button>
        </div>

        {/* Popup menu profil saat diklik (tanpa blur) */}
        {profileMenuOpen && (
          <div
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              bottom: "68px",
              left: sidebarCollapsed ? "72px" : "16px",
              width: "232px",
              backgroundColor: popupSurface,
              color: "var(--ink)",
              border: `1px solid ${popupBorder}`,
              borderRadius: "12px",
              padding: "6px",
              boxShadow: "0 14px 32px rgba(0, 0, 0, 0.2)",
              zIndex: 115,
              fontSize: "13px",
            }}
          >
            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => onHoverMenuItem("profile")}
              onMouseLeave={() => onHoverMenuItem(null)}
              onClick={onOpenViewProfile}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: hoveredMenuItem === "profile" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <OutlineUserIcon size={15} />
              <span>View Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => onHoverMenuItem("settings")}
              onMouseLeave={() => onHoverMenuItem(null)}
              onClick={onOpenSettings}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: hoveredMenuItem === "settings" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <SettingsGearIcon size={15} />
              <span>Settings</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => onHoverMenuItem("logout")}
              onMouseLeave={() => onHoverMenuItem(null)}
              onClick={onLogout}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: hoveredMenuItem === "logout" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <span aria-hidden="true">↪</span>
                <span>Logout</span>
              </span>
              <span className="visit-meta" style={{ fontSize: "11px" }}>
                v1.0
              </span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}