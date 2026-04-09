import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-4">
        <h1 className="text-4xl font-bold">TutorConnect</h1>
        <p className="text-gray-500">Find the right tutor. Start learning.</p>
        <div className="space-y-3">
          <Link href="/login" className="block w-full border border-black text-black px-4 py-3 rounded-md hover:bg-gray-100">
            Log In
          </Link>
          <Link href="/signup" className="block w-full bg-black text-white px-4 py-3 rounded-md hover:bg-gray-800">
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}
