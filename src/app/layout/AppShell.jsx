/**
 * Hooter Application Shell
 * Central frame coordinating Sidebar, Header, brand authentication lifecycle,
 * and feature view rendering through React Router Outlet.
 */

import React, { useEffect } from 'react';
import { Outlet, Navigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import styles from './AppShell.module.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { OAuthCallbackHandler } from '../../features/integrations';
import { connectBrand } from '../../features/brand';
import { setBrandConnection } from '../../store/slices/brandSlice';
import { fetchCsrf } from '../../store/slices/csrfSlice';

export const AppShell = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { connection, brands } = useSelector((state) => state.brand);

  useEffect(() => {
    if (connection !== 'unknown') return;

    let isMounted = true;
    async function checkBrand() {
      try {
        await dispatch(fetchCsrf()).unwrap();

        const res = await connectBrand();
        if (isMounted) {
          if (res.status === 200 || res.status === 201) {
            dispatch(setBrandConnection(res.data));
          } else if (res.status === 403) {
            dispatch(setBrandConnection({ connection: 'not connected', brands: null }));
          }
        }
      } catch (err) {
        console.error('Brand connection verification failed:', err);
      }
    }

    checkBrand();
    return () => {
      isMounted = false;
    };
  }, [connection, dispatch]);

  if (connection === 'unknown') return null;

  if (connection === 'not connected' && brands === null) {
    const querySuffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return <Navigate to={`/brand/register${querySuffix}`} replace />;
  }

  if (connection === 'not connected' && Array.isArray(brands)) {
    const querySuffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return <Navigate to={`/select-brand${querySuffix}`} replace />;
  }

  return (
    <div className={styles.globalBody}>
      <div className={styles.sidebarWrapper}>
        <Sidebar />
      </div>
      <div className={styles.mainWrapper}>
        <Header />
        <div className={styles.globalOutlet}>
          <OAuthCallbackHandler />
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppShell;
