/**
 * Hooter Application Shell Sidebar
 * Modular sidebar component with collapsible state, portal flyouts, and brand metadata.
 */

import React, { useRef, useState, useEffect } from 'react';
import clsx from 'clsx';
import { NavLink, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import styles from './Sidebar.module.css';
import { NAVIGATION_ITEMS } from './navigationItems';
import { brandService } from '../../features/brand';
import { storage, STORAGE_KEYS } from '../../shared/storage';
import { useToastMessage } from '../providers/toastContext';

const host = import.meta.env.VITE_BASEAPI || '';

export const Sidebar = () => {
  const [brandProfile, setBrandProfile] = useState({});
  const csrfToken = useSelector((state) => state.csrf?.csrf);
  const { showToast } = useToastMessage();

  const [collapsed, setCollapsed] = useState(() => {
    return storage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, 'false') === 'true';
  });
  const [openMenu, setOpenMenu] = useState(null);
  const sidebarRef = useRef(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const closeTimer = useRef(null);

  const location = useLocation();
  const [flyoutPos, setFlyoutPos] = useState({ top: 0, left: 0 });

  const openFlyout = (item, e) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    const rect = e.currentTarget.getBoundingClientRect();
    setFlyoutPos({ top: rect.top, left: rect.right + 12 });
    setHoveredItem(item);
  };

  const scheduleCloseFlyout = () => {
    closeTimer.current = setTimeout(() => setHoveredItem(null), 150);
  };

  useEffect(() => {
    if (!openMenu) return;

    const handleClickOutside = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    return () => document.removeEventListener('mousedown', handleClickOutside, true);
  }, [openMenu]);

  useEffect(() => {
    storage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    let isMounted = true;
    async function fetchBrandProfile() {
      try {
        const res = await brandService.getBrandProfile();
        if (isMounted && res.data) {
          setBrandProfile({
            ...res.data,
            image_url: res.data?.image_url ? `${host}${res.data.image_url}` : null,
          });
        }
      } catch (err) {
        console.warn('Brand profile fetch error:', err);
      }
    }

    fetchBrandProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const uploadBrandImage = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.click();

    fileInput.onchange = async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const res = await brandService.uploadBrandImage(file, csrfToken);

        if (!res.ok) {
          showToast(res.data?.message || 'Failed to upload image', 'red');
          return;
        }

        const imageUrl = URL.createObjectURL(file);
        setBrandProfile((prev) => ({
          ...prev,
          image_url: imageUrl,
        }));

        showToast(res.data?.message || 'Image uploaded successfully', 'green');
      } catch {
        showToast('Failed to upload image', 'red');
      }
    };
  };

  const isItemActive = (item) => {
    if (item.path === '/' && location.pathname === '/') return true;
    if (item.path !== '/' && location.pathname.startsWith(item.path)) return true;
    if (item.children) {
      return item.children.some((child) => location.pathname === child.path);
    }
    return false;
  };

  return (
    <aside
      ref={sidebarRef}
      className={clsx(styles.isolatedSidebar, collapsed && styles.collapsed)}
      aria-label="Application Sidebar"
    >
      <button
        className={styles.collapseToggle}
        onClick={() => {
          setCollapsed((prev) => !prev);
          setOpenMenu(null);
        }}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        type="button"
        aria-expanded={!collapsed}
      />

      <div className={styles.sidebarHeader}>
        <div
          className={styles.icon}
          style={{ backgroundImage: brandProfile.image_url ? `url(${brandProfile.image_url})` : undefined }}
        >
          <div
            className={styles.brandProfileEditContainer}
            onClick={uploadBrandImage}
            title="Update brand logo"
            role="button"
            tabIndex={0}
          >
            <svg
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
          </div>
        </div>
        {!collapsed && (
          <span className={styles.sidebarTitle}>{brandProfile.brand_name || 'Hooter'}</span>
        )}
      </div>

      <nav className={styles.sidebarMenu}>
        <hr />
        <div className={styles.navigation}>
          {NAVIGATION_ITEMS.map((item) => {
            const active = isItemActive(item);
            const hasChildren = Boolean(item.children && item.children.length > 0);

            if (!hasChildren) {
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  data-item={item.dataItem}
                  onClick={() => setOpenMenu(null)}
                  className={clsx(styles.sidebarItem, styles.noUnderline)}
                >
                  <div
                    className={clsx(
                      styles.indicator,
                      active ? styles.activeIndicator : styles.inactiveIndicator
                    )}
                  />
                  <div className={styles.navMenu}>
                    <span
                      className={clsx(
                        styles.itemIcons,
                        active ? styles.acitveItemIcons : ''
                      )}
                    />
                    {!collapsed && (
                      <span
                        className={clsx(
                          styles.sidebarLabel,
                          active ? styles.activeText : ''
                        )}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>
                </NavLink>
              );
            }

            return (
              <div
                key={item.id}
                className={styles.parentWrapper}
                onMouseEnter={(e) => collapsed && openFlyout(item, e)}
                onMouseLeave={() => collapsed && scheduleCloseFlyout()}
              >
                <div
                  className={styles.sidebarItem}
                  data-item={item.dataItem}
                  onClick={() => {
                    setOpenMenu(openMenu === item.id ? null : item.id);
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div
                    className={clsx(
                      styles.indicator,
                      active ? styles.activeIndicator : styles.inactiveIndicator
                    )}
                  />
                  <div className={styles.navMenu}>
                    <span
                      className={clsx(
                        styles.itemIcons,
                        active ? styles.acitveItemIcons : ''
                      )}
                    />
                    {!collapsed && (
                      <span
                        className={clsx(
                          styles.sidebarLabel,
                          active ? styles.activeText : ''
                        )}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>
                </div>

                {!collapsed && openMenu === item.id && (
                  <div className={styles.subMenu}>
                    {item.children.map((child) => {
                      const isChildActive = location.pathname === child.path;
                      return (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          className={clsx(
                            styles.subMenuItem,
                            styles.noUnderline,
                            isChildActive ? styles.activeText : ''
                          )}
                        >
                          <span
                            className={clsx(
                              styles.subIndicator,
                              isChildActive ? styles.subIndicatorActive : ''
                            )}
                          />
                          {child.label}
                        </NavLink>
                      );
                    })}
                  </div>
                )}

                {collapsed &&
                  hoveredItem?.id === item.id &&
                  createPortal(
                    <div
                      className={styles.flyoutMenu}
                      style={{ top: flyoutPos.top, left: flyoutPos.left }}
                      onMouseEnter={() => {
                        if (closeTimer.current) clearTimeout(closeTimer.current);
                      }}
                      onMouseLeave={scheduleCloseFlyout}
                    >
                      <div className={styles.flyoutTitle}>{item.label}</div>
                      {item.children.map((child) => {
                        const isChildActive = location.pathname === child.path;
                        return (
                          <NavLink
                            key={child.path}
                            to={child.path}
                            className={clsx(
                              styles.subMenuItem,
                              styles.noUnderline,
                              isChildActive ? styles.activeText : ''
                            )}
                            onClick={() => setHoveredItem(null)}
                          >
                            <span
                              className={clsx(
                                styles.subIndicator,
                                isChildActive ? styles.subIndicatorActive : ''
                              )}
                            />
                            {child.label}
                          </NavLink>
                        );
                      })}
                    </div>,
                    document.body
                  )}
              </div>
            );
          })}
        </div>
        <hr />
      </nav>

      <div className={styles.sidebarFooterContainer}>
        {!collapsed && <div className={styles.sidebarFooter}>© Powered by Hooter</div>}
      </div>
    </aside>
  );
};

export default Sidebar;
