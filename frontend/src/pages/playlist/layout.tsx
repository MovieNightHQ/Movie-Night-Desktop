import { Outlet } from "react-router-dom";

export default function PlaylistLayout() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col justify-between selection:bg-red-500/30 overflow-x-hidden">
      <div className="flex-1 w-full p-10 pb-16 px-4 max-w-7xl mx-auto">
        <Outlet />
      </div>
    </div>
  );
}
