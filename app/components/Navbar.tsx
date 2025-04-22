import { User, PlusSquare, Compass } from "lucide-react";

export default function Navbar() {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white shadow">
      <input
        type="text"
        placeholder="Szukaj"
        className="flex-1 px-4 py-2 border rounded-md max-w-xs"
      />
      <div className="flex space-x-4 ml-4">
        <a href="/explore">
          <Compass className="cursor-pointer hover:text-blue-500" />
        </a>
        <a href="/add">
          <PlusSquare className="cursor-pointer hover:text-blue-500" />
        </a>
        <a href="/profile">
          <User className="cursor-pointer hover:text-blue-500" />
        </a>
      </div>
    </div>
  );
}