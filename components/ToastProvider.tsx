"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { CheckCircle2, XCircle, X, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type ToastType = "success" | "error" | "info";
type Toast = { id: number; message: string; type: ToastType };
type ConfirmState = {
  message: string;
  resolve: (value: boolean) => void;
} | null;

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
  confirmDialog: (message: string) => Promise<boolean>;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const idCounter = useRef(0);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = idCounter.current++;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const confirmDialog = useCallback((message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({ message, resolve });
    });
  }, []);

  function resolveConfirm(value: boolean) {
    confirmState?.resolve(value);
    setConfirmState(null);
  }

  const icons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle2 size={18} style={{ color: "#5ee0a0" }} />,
    error: <XCircle size={18} style={{ color: "#ff8a80" }} />,
    info: <AlertTriangle size={18} style={{ color: "var(--signal)" }} />,
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmDialog }}>
      {children}

      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:w-80">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded-lg px-4 py-3 flex items-center gap-2.5"
            style={{ animation: "slideIn 0.2s ease-out", background: "var(--petrol-900)", color: "#fff", boxShadow: "0 12px 32px rgba(12,31,38,0.28)" }}
            role="status"
          >
            {icons[t.type]}
            <p className="text-sm flex-1">{t.message}</p>
            <button onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}>
              <X size={14} style={{ color: "#9db8bf" }} />
            </button>
          </div>
        ))}
      </div>

      {confirmState && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4">
          <div className="card p-6 w-full max-w-sm bg-white">
            <p className="text-sm text-[var(--ink)] mb-5">{confirmState.message}</p>
            <div className="flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => resolveConfirm(false)}>
                {t("action.cancel")}
              </button>
              <button
                className="btn-primary"
                style={{ background: "var(--danger)", color: "#fff", borderColor: "transparent" }}
                onClick={() => resolveConfirm(true)}
              >
                {t("action.delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
