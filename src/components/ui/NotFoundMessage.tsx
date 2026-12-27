import { Link } from "react-router-dom";

export default function NotFoundMessage({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
      <p className="text-xl">{message}</p>
      <Link to="/" className="text-red-500 hover:underline mt-4">
        Back to Home
      </Link>
    </div>
  );
}
