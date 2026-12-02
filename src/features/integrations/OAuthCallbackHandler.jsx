import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef, useContext } from "react";
import { toastContext } from "../../app/providers/toastContext";
import { useSpinner } from "../../app/providers/spinnerContext";
import { fetchCsrf } from "../../store/slices/csrfSlice";
import { handleFlipkartCallback, installShopifyStore } from "./platformService";

/**
 * Headless OAuth Callback Handler
 * Mounts in AppShell to intercept Shopify & Flipkart OAuth callback redirections.
 */
export default function OAuthCallbackHandler() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const csrf = useSelector((state) => state.csrf?.csrf);
  const showToast = useContext(toastContext);
  const { setShowSpinner } = useSpinner();

  const processedCodeRef = useRef("");
  const isExecutingRef = useRef(false);

  useEffect(() => {
    if (!csrf) {
      dispatch(fetchCsrf());
    }
  }, [csrf, dispatch]);

  useEffect(() => {
    const params = Object.fromEntries(searchParams);

    async function sendFlipkartCallback(code, state) {
      if (typeof setShowSpinner === "function") {
        setShowSpinner(true);
      }

      try {
        const res = await handleFlipkartCallback(code, state, csrf);
        if (res.ok) {
          const msg = res.data?.message || "Flipkart account connected successfully!";
          if (typeof showToast === "function") {
            showToast(msg, "green");
          } else {
            alert(msg);
          }
        } else {
          const msg = res.data?.message || "Failed to complete Flipkart authorization";
          if (typeof showToast === "function") {
            showToast(msg, "red");
          } else {
            alert(msg);
          }
        }
      } catch (error) {
        console.error("Flipkart OAuth callback error:", error);
        const networkMsg = "Unable to reach the server for Flipkart authorization";
        if (typeof showToast === "function") {
          showToast(networkMsg, "red");
        } else {
          alert(networkMsg);
        }
      } finally {
        isExecutingRef.current = false;
        if (typeof setShowSpinner === "function") {
          setShowSpinner(false);
        }
        navigate("/integrations", { replace: true });
      }
    }

    async function sendShopifyRedirect() {
      try {
        const res = await installShopifyStore(params);
        const data = res.data || {};

        if (!res.ok) {
          window.alert("Couldn't fetch the Shopify shop name");
          navigate("/", { replace: true });
          return;
        }

        if (data.redirect) {
          window.location.href = data.redirect;
          return;
        }

        navigate("/", { replace: true });
      } catch (error) {
        console.error("Shopify OAuth request failed:", error);
        navigate("/", { replace: true });
      }
    }

    if (params["request-platform"] === "shopify" && params["request-type"] === "oauth") {
      if (!params.shop || !params.hmac) {
        return;
      }
      sendShopifyRedirect();
      return;
    }

    if (params.error && (params.state || location.pathname.includes("flipkart"))) {
      const errorMsg =
        params.error_description ||
        params.error ||
        "Flipkart authorization was cancelled or failed";
      if (typeof showToast === "function") {
        showToast(errorMsg, "red");
      }
      navigate("/integrations", { replace: true });
      return;
    }

    if (params.code && params.state && !params.shop) {
      if (!csrf) return;

      if (processedCodeRef.current === params.code || isExecutingRef.current) {
        return;
      }
      processedCodeRef.current = params.code;
      isExecutingRef.current = true;

      sendFlipkartCallback(params.code, params.state);
    }
  }, [searchParams, csrf, location.pathname, navigate, showToast, setShowSpinner]);

  return null;
}
