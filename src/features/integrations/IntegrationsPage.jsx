import React, { useState, useContext, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import styles from "./Integrations.module.css";
import {
  Button,
  EmptyState,
  PageHeader,
  LoadingState,
  StatusBadge,
  StatsGrid,
  StatsCard,
} from "../../shared/design-system";
import { toastContext } from "../../app/providers/toastContext";
import { useSpinner } from "../../app/providers/spinnerContext";
import { fetchCsrf } from "../../store/slices/csrfSlice";
import { getIntegrations, authorizeFlipkart } from "./platformService";

const PLATFORM_METADATA = {
  flipkart: {
    name: "Flipkart",
    type: "marketplace",
    subtitle: "Seller Hub API",
    letter: "F",
    letterColor: "#2563EB",
  },
  shopify: {
    name: "Shopify",
    type: "marketplace",
    subtitle: "Your own storefront",
    letter: "S",
    letterColor: "#16A34A",
  },
  amazon: {
    name: "Amazon",
    type: "marketplace",
    subtitle: "Seller Central · SP-API",
    letter: "A",
    letterColor: "#111827",
  },
  myntra: {
    name: "Myntra",
    type: "marketplace",
    subtitle: "Partner Portal",
    letter: "M",
    letterColor: "#E11D48",
  },
  ajio: {
    name: "Ajio",
    type: "marketplace",
    subtitle: "Seller Portal",
    letter: "A",
    letterColor: "#7C3AED",
  },
  meesho: {
    name: "Meesho",
    type: "marketplace",
    subtitle: "Supplier Panel",
    letter: "M",
    letterColor: "#9333EA",
  },
  razorpay: {
    name: "Razorpay",
    type: "payment",
    subtitle: "Cards · UPI · Netbanking",
    letter: "R",
    letterColor: "#2563EB",
  },
  cashfree: {
    name: "Cashfree",
    type: "payment",
    subtitle: "Cards · UPI · Payouts",
    letter: "C",
    letterColor: "#059669",
  },
  shiprocket: {
    name: "Shiprocket",
    type: "shipping",
    subtitle: "Courier aggregator",
    letter: "S",
    letterColor: "#334155",
  },
};

/**
 * Flexible parser to map backend integrations response into the UI cards list.
 * Only returns platforms that actually exist in the API response.
 *
 * Supports:
 * - Key-value map: e.g. {"flipkart":"not_connected", "shopify":"not_connected"}
 * - Array of platform strings: e.g. ["flipkart", "shopify"]
 * - Array of objects: e.g. [{ platform: "flipkart", status: "not_connected" }]
 * - Wrapped structures: { integrations: [...] } or { platforms: [...] }
 */
function parseIntegrationsResponse(data) {
  if (!data) return [];

  const createItem = (key, val) => {
    const rawKey = String(key || "").trim();
    const normKey = rawKey.toLowerCase();
    const meta = PLATFORM_METADATA[normKey] || {
      name: rawKey.charAt(0).toUpperCase() + rawKey.slice(1),
      type: "marketplace",
      subtitle: "Platform integration",
      letter: (rawKey.charAt(0) || "P").toUpperCase(),
      letterColor: "#2563EB",
    };

    const isConnected =
      val === true ||
      val === "connected" ||
      val === "active" ||
      (typeof val === "string" && val.toLowerCase() === "connected") ||
      val?.connected === true ||
      val?.status === "connected" ||
      val?.status === "active" ||
      val?.is_active === true;

    return {
      id: normKey,
      name: meta.name,
      type: meta.type || "marketplace",
      subtitle: meta.subtitle,
      letter: meta.letter,
      letterColor: meta.letterColor,
      connected: isConnected,
      activity:
        typeof val === "string"
          ? isConnected
            ? "Connected"
            : "Not connected"
          : val?.activity ||
            val?.last_synced ||
            (isConnected ? "Connected" : "Not connected"),
    };
  };

  const rawData =
    data && typeof data === "object" && !Array.isArray(data)
      ? data.integrations || data.platforms || data.data || data.connected_platforms || data
      : data;

  if (Array.isArray(rawData)) {
    return rawData
      .map((entry) => {
        if (typeof entry === "string") {
          return createItem(entry, "connected");
        }
        if (entry && typeof entry === "object") {
          const key =
            entry.id ||
            entry.platform ||
            entry.platform_name ||
            entry.name ||
            "";
          return createItem(key, entry.status ?? entry);
        }
        return null;
      })
      .filter(Boolean);
  }

  if (typeof rawData === "object" && rawData !== null) {
    return Object.entries(rawData).map(([key, val]) => createItem(key, val));
  }

  return [];
}

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [loadingPlatform, setLoadingPlatform] = useState(null);
  const [fetchingList, setFetchingList] = useState(true);

  const dispatch = useDispatch();
  const csrfToken = useSelector((state) => state.csrf.csrf);

  const { setShowSpinner } = useSpinner();
  const showToast = useContext(toastContext);

  useEffect(() => {
    if (!csrfToken) {
      dispatch(fetchCsrf());
    }
  }, [csrfToken, dispatch]);

  const loadIntegrations = useCallback(async () => {
    setFetchingList(true);
    try {
      const res = await getIntegrations(csrfToken);
      if (res.ok && res.data) {
        setIntegrations(parseIntegrationsResponse(res.data));
      } else {
        setIntegrations([]);
      }
    } catch (err) {
      console.warn("Failed to fetch integrations list:", err);
      setIntegrations([]);
    } finally {
      setFetchingList(false);
    }
  }, [csrfToken]);

  const location = useLocation();

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations, location.search]);

  const handleFlipkartAuthorize = async () => {
    try {
      setLoadingPlatform("flipkart");
      if (typeof setShowSpinner === "function") {
        setShowSpinner(true);
      }

      const res = await authorizeFlipkart(csrfToken);

      if (res.ok && res.data?.authorization_url) {
        window.location.href = res.data.authorization_url;
      } else {
        const message = res.data?.message || "Failed to start Flipkart authorization";
        if (typeof showToast === "function") {
          showToast(message, "red");
        } else {
          alert(message);
        }
      }
    } catch (error) {
      console.error("Flipkart authorization error:", error);
      const networkMsg = "Unable to reach the server for Flipkart authorization";
      if (typeof showToast === "function") {
        showToast(networkMsg, "red");
      } else {
        alert(networkMsg);
      }
    } finally {
      setLoadingPlatform(null);
      if (typeof setShowSpinner === "function") {
        setShowSpinner(false);
      }
    }
  };

  const handleAction = async (item) => {
    if (item.id === "flipkart") {
      await handleFlipkartAuthorize();
      return;
    }

    setIntegrations((prev) =>
      prev.map((i) => {
        if (i.id === item.id) {
          const nextState = !i.connected;
          return {
            ...i,
            connected: nextState,
            activity: nextState ? "Connected" : "Not connected",
          };
        }
        return i;
      })
    );
  };

  const marketplacesCount = integrations.filter((i) => i.type === "marketplace");
  const connectedMarketplaces = marketplacesCount.filter((i) => i.connected).length;

  const paymentsCount = integrations.filter((i) => i.type === "payment");
  const connectedPayments = paymentsCount.filter((i) => i.connected).length;

  const shippingCount = integrations.filter((i) => i.type === "shipping");
  const connectedShipping = shippingCount.filter((i) => i.connected).length;

  const summaryCards = [
    {
      visible: marketplacesCount.length > 0,
      label: "Marketplaces connected",
      value: `${connectedMarketplaces} of ${marketplacesCount.length}`,
      variant: "blue",
      icon: "▦",
    },
    {
      visible: paymentsCount.length > 0,
      label: "Payment gateways connected",
      value: `${connectedPayments} of ${paymentsCount.length}`,
      variant: "green",
      icon: "▣",
    },
    {
      visible: shippingCount.length > 0,
      label: "Shipping partners connected",
      value: `${connectedShipping} of ${shippingCount.length}`,
      variant: "amber",
      icon: "▰",
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Integrations"
        subtitle="Connect marketplaces, payment gateways, and shipping partners"
      />

      {!fetchingList && (
        <StatsGrid columns={3} className={styles.summaryGrid}>
          {summaryCards.filter((card) => card.visible).map((card) => (
            <StatsCard
              key={card.label}
              label={card.label}
              value={card.value}
              icon={<span aria-hidden="true">{card.icon}</span>}
              iconVariant={card.variant}
            />
          ))}
        </StatsGrid>
      )}

      {fetchingList ? (
        <LoadingState type="skeletonCard" cards={6} />
      ) : integrations.length === 0 ? (
        <EmptyState
          title="No integrations found"
          description="No platform integrations are currently configured for this account."
          size="normal"
        />
      ) : (
        <section className={styles.integrationsGrid}>
          {integrations.map((item) => {
            const isFlipkartLoading = loadingPlatform === "flipkart" && item.id === "flipkart";

            return (
              <div key={item.id} className={styles.card}>
                <div>
                  <div className={styles.cardTop}>
                    <div className={styles.cardIdentity}>
                      <div
                        className={styles.logoBox}
                        style={{ color: item.letterColor }}
                      >
                        {item.letter}
                      </div>
                      <div className={styles.cardInfo}>
                        <h3 className={styles.cardTitle}>{item.name}</h3>
                        <p className={styles.cardSubtitle}>{item.subtitle}</p>
                      </div>
                    </div>

                    <StatusBadge
                      status={item.connected ? "Connected" : "Disconnected"}
                      label={item.connected ? "Connected" : "Not connected"}
                      size="sm"
                    />
                  </div>
                </div>

                <div>
                  <div className={styles.cardDivider} />

                  <div className={styles.cardFooter}>
                    <p className={styles.activityText}>{item.activity}</p>
                    <Button
                      variant={item.connected ? "outline" : "primary"}
                      size="sm"
                      className={item.connected ? styles.btnManage : styles.btnConnect}
                      disabled={isFlipkartLoading}
                      isLoading={isFlipkartLoading}
                      onClick={() => handleAction(item)}
                    >
                      {item.connected ? "Manage" : "Connect"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
