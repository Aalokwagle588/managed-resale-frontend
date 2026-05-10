import { useEffect, useRef, useState } from "react";

const GOOGLE_SCRIPT_ID = "google-identity-services";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function GoogleAuthButton({ text = "continue_with", onCredential, disabledText, width = 340 }) {
  const buttonRef = useRef(null);
  const [status, setStatus] = useState(GOOGLE_CLIENT_ID ? "loading" : "unavailable");

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setStatus("unavailable");
      return;
    }

    const renderButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => onCredential?.(response.credential),
      });

      buttonRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width,
        text,
      });
      setStatus("ready");
    };

    const existing = document.getElementById(GOOGLE_SCRIPT_ID);
    if (existing) {
      renderButton();
      return;
    }

    const script = document.createElement("script");
    script.id = GOOGLE_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderButton;
    script.onerror = () => setStatus("error");
    document.body.appendChild(script);
  }, [onCredential, text, width]);

  if (status === "unavailable") {
    return (
      <div style={placeholder}>
        {disabledText || "Add VITE_GOOGLE_CLIENT_ID to enable Google auth."}
      </div>
    );
  }

  if (status === "error") {
    return <div style={placeholder}>Unable to load Google auth right now.</div>;
  }

  return (
    <div style={wrapper}>
      <div ref={buttonRef} />
      {status === "loading" && <div style={placeholder}>Loading Google auth...</div>}
    </div>
  );
}

const wrapper = {
  width: "100%",
};

const placeholder = {
  width: "100%",
  boxSizing: "border-box",
  padding: "14px 16px",
  borderRadius: "16px",
  border: "1px dashed #cbd5e1",
  background: "#f8fafc",
  color: "#64748b",
  textAlign: "center",
  lineHeight: 1.6,
};

export default GoogleAuthButton;
