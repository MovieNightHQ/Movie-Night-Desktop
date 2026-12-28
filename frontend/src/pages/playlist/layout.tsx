import { Outlet } from "react-router-dom";

export default function PlaylistLayout() {
  return (
    <div className="relative min-h-full w-full bg-black text-white px-8 md:px-12 pt-11 pb-12 overflow-x-hidden">
      <div
        className="pointer-events-none fixed top-0 left-1/3 h-72 w-72 rounded-full blur-[150px] opacity-15"
        style={{ backgroundColor: "var(--accent-color)" }}
      />
      <div className="relative z-10 w-full">
        <Outlet />
      </div>
    </div>
  );
}
