import {
  FaCircleCheck,
  FaCircleExclamation,
  FaCircleInfo,
  FaTriangleExclamation,
} from "react-icons/fa6";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastProvider() {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={2800}
      limit={4}
      theme="dark"
      newestOnTop
      closeOnClick
      pauseOnHover
      draggable
      icon={({ type }) => {
        if (type === "success") {
          return (
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 0 10px var(--accent-glow)",
              }}
            >
              <FaCircleCheck size={12} />
            </span>
          );
        }
        if (type === "error") {
          return (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-red-500/20 text-red-400 border border-red-500/30">
              <FaCircleExclamation size={12} />
            </span>
          );
        }
        if (type === "warning") {
          return (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <FaTriangleExclamation size={12} />
            </span>
          );
        }
        return (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-neutral-200 border border-white/15">
            <FaCircleInfo size={12} />
          </span>
        );
      }}
    />
  );
}
