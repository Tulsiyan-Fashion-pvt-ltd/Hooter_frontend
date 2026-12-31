/**
 * Hooter Application Shell Header
 * Route-aware breadcrumbs, search shortcut bar, activity and profile dropdown.
 */

import React, { useEffect, useState, useRef } from 'react';
import { useLocation, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import styles from './Header.module.css';
import pathTree from '../../pathTree.json';
import { authService } from '../../features/auth';
import { storage } from '../../shared/storage';
import { clearSession } from '../../store/slices/authSlice';
import { clearBrandConnection } from '../../store/slices/brandSlice';
import { useSpinner } from '../providers/spinnerContext';
import { useToastMessage } from '../providers/toastContext';
import { Input } from '../../shared/design-system';

/**
 * Traces current path hierarchy using pathTree.json metadata.
 * @param {string} pathname
 * @returns {Array<{ path: string, name: string }>}
 */
function getBreadcrumbs(pathname) {
  if (pathname === '/') {
    return [
      { path: '/', name: 'Dashboard' },
      { path: '/', name: 'Overview' },
    ];
  }

  if (pathname === '/shipping' || pathname === '/shipping/all-shipments') {
    return [
      { path: '/shipping', name: 'Shipping' },
      { path: '/shipping', name: 'All shipments' },
    ];
  }

  if (pathname === '/payments' || pathname === '/payments/transactions') {
    return [
      { path: '/payments', name: 'Payments' },
      { path: '/payments', name: 'Transactions' },
    ];
  }

  const pathArray = pathname.split('/').filter(Boolean);
  let branch = pathTree.children;
  const path = [];

  for (let i = 0; i < pathArray.length; i++) {
    const givenPath = pathArray[i];
    if (!branch || branch.length === 0) return path;

    for (let j = 0; j < branch.length; j++) {
      const foundPath = `${branch[j].path}`;
      const foundName = branch[j].name;
      const pathFlag = branch[j].path.replace(/^\//, '');

      if (pathFlag === givenPath) {
        if (path.length === 0) {
          path.push({ path: foundPath, name: foundName });
        } else {
          const relativePath = path.map((p) => p.path).join('/');
          path.push({ path: `${relativePath}/${foundPath}`, name: foundName });
        }
        branch = branch[j].children;
        break;
      }
    }
  }

  return path;
}

export const Header = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { show: showGlobalSpinner, hide: hideGlobalSpinner } = useSpinner();
  const { showToast } = useToastMessage();

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [userProfile, setUserProfile] = useState({});
  const [imagePlaceholder, setImagePlaceholder] = useState('');
  const menuRef = useRef(null);

  const breadcrumbPaths = getBreadcrumbs(location.pathname);

  useEffect(() => {
    let isMounted = true;
    async function fetchUserProfile() {
      try {
        const res = await authService.getUserProfile();
        if (isMounted && res.data) {
          setUserProfile(res.data?.user_data || {});
        }
      } catch (err) {
        console.warn('User profile fetch error:', err);
      }
    }

    fetchUserProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const name = userProfile?.name;
    if (!name) {
      setImagePlaceholder('AK');
      return;
    }
    const initials = name
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
    setImagePlaceholder(initials || 'AK');
  }, [userProfile?.name]);

  useEffect(() => {
    if (!showProfileDropdown) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileDropdown]);

  const handleLogout = async () => {
    try {
      showGlobalSpinner();
      const response = await authService.logout();

      if (response.status === 200 || response.ok) {
        storage.clearAuthSession();

        dispatch(clearBrandConnection());
        dispatch(clearSession());
        setShowProfileDropdown(false);
        navigate('/login');
      } else {
        showToast('Logout failed. Please try again.', 'red');
      }
    } catch (err) {
      console.error('Logout error:', err);
      showToast('Error during logout', 'red');
    } finally {
      hideGlobalSpinner();
    }
  };

  return (
    <header className={styles.headerContainer} aria-label="Global Application Header">
      <nav className={styles.breadcrumbURLSection} aria-label="Breadcrumb navigation">
        {breadcrumbPaths.map((item, index, arr) => {
          const isLast = index === arr.length - 1;
          const querySuffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
          const targetUrl = isLast ? `${item.path}${querySuffix}` : item.path;

          return (
            <div className={styles.breadcrumb} key={`${item.path}-${index}`}>
              <Link
                to={targetUrl}
                className={isLast ? styles.breadcrumbCurrent : styles.breadcrumbRoot}
              >
                {item.name}
              </Link>
              {!isLast && <span className={styles.breadcrumbSeparator}>/</span>}
            </div>
          );
        })}
      </nav>

      <div className={styles.searchWrapper}>
        <Input
          size="sm"
          type="text"
          className={styles.headerInputWrapper}
          inputClassName={styles.searchInput}
          placeholder="Search orders, SKUs, customers, or run a report"
          aria-label="Global quick search"
          prefixIcon={
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          }
          suffixIcon={<kbd className={styles.kbdShortcut}>⌘K</kbd>}
        />
      </div>

      <div className={styles.headerRight} ref={menuRef}>
        <div className={styles.actionsGroup}>
          <button className={styles.iconBtn} title="Recent Activity" type="button">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </button>

          <button className={styles.iconBtn} title="Notifications" type="button">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className={styles.badge}>5</span>
          </button>

          <div
            className={styles.avatar}
            title={userProfile?.name ? `Signed in as ${userProfile.name}` : 'User Profile'}
            onClick={() => setShowProfileDropdown((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-haspopup="true"
            aria-expanded={showProfileDropdown}
          >
            {imagePlaceholder || 'AK'}
          </div>

          {showProfileDropdown && (
            <div className={styles.profileMenu} role="menu">
              <div className={styles.profileMenuHeader}>
                <div className={styles.profileMenuAvatar}>{imagePlaceholder || 'AK'}</div>
                <div className={styles.profileMenuDetails}>
                  <b>{userProfile?.name || 'Administrator'}</b>
                  <span>{userProfile?.email || 'admin@hooter.io'}</span>
                  <span>{userProfile?.designation || 'Store Manager'}</span>
                </div>
              </div>

              <div style={{ padding: '8px' }}>
                <button
                  type="button"
                  className={styles.profileMenuItem}
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/settings/integrations');
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Store Settings
                </button>

                <button
                  type="button"
                  className={`${styles.profileMenuItem} ${styles.profileMenuItemDanger}`}
                  onClick={handleLogout}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
