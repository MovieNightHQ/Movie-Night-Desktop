import { toast as reactToastify, type ToastOptions } from "react-toastify";

const defaultOptions: ToastOptions = {
  position: "bottom-right",
  autoClose: 2800,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const showToast = {
  success: (msg: string, options?: ToastOptions) => {
    reactToastify.success(msg, { ...defaultOptions, ...options });
  },
  error: (msg: string, options?: ToastOptions) => {
    reactToastify.error(msg, { ...defaultOptions, ...options });
  },
  info: (msg: string, options?: ToastOptions) => {
    reactToastify.info(msg, { ...defaultOptions, ...options });
  },
  warn: (msg: string, options?: ToastOptions) => {
    reactToastify.warn(msg, { ...defaultOptions, ...options });
  },
};
