import { ReactNode } from "react";

export default function AuthForm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full max-w-md border border-gray-200 rounded-md p-6 space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}
