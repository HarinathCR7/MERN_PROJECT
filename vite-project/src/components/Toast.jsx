import React from "react";
import "../styles/Toast.css";

const Toast = ({ toasts = [], removeToast = () => {} }) => {
  return (
    <div className="toast-wrapper" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type || "info"}`}>
          <div className="toast-message">{t.message}</div>
          <button className="toast-close" onClick={() => removeToast(t.id)} aria-label="close">
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toast;
