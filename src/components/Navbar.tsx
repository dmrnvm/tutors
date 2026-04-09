"use client";

import { signOut } from "next-auth/react";

type Props = {
  name: string;
};

export default function Navbar({ name }: Props) {
  return (
    <nav className="border-b border-gray-200">
      <div className="max-w-4xl mx-auto p-4 flex items-center justify-between">
        <div className="font-bold">TutorConnect</div>
        <div className="flex items-center gap-4">
          <span className="text-gray-500">{name}</span>
          <button className="text-gray-500 hover:text-black" onClick={() => signOut({ callbackUrl: "/" })}>
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
}
