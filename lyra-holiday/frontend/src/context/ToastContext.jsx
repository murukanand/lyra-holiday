import { createContext, useContext, useState, useCallback } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2.5">
        {toasts.map((toast) => {
          const styles = {
            success: 'border-emerald-500/40 bg-navy-900 text-white',
            error: 'border-rose-500/40 bg-rose-950 text-white',
            info: 'border-gold-500/40 bg-navy-900 text-white',
          }[toast.type] || 'border-gold-500/40 bg-navy-900 text-white';

          const Icon =
            toast.type === 'success'
              ? FiCheckCircle
              : toast.type === 'error'
              ? FiAlertCircle
              : FiInfo;

          return (
            <div
              key={toast.id}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-luxury backdrop-blur-md ${styles}`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  toast.type === 'success'
                    ? 'text-emerald-400'
                    : toast.type === 'error'
                    ? 'text-rose-400'
                    : 'text-gold-400'
                }`}
              />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-white"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
