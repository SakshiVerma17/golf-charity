"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div
      className="flex items-center justify-center w-full h-screen bg-center bg-cover"
      style={{ backgroundImage: "url('/golf.jpg')" }}
    >
      {/* Dark overlay */}
     

      {/* Content */}
      <div className="relative max-w-2xl px-6 text-center text-white">
        <h1 className="mb-4 text-5xl font-bold">
          🏌️ Golf Charity Platform
        </h1>

        <p className="mb-8 text-lg text-gray-200">
          Track your scores, participate in monthly draws, and win prizes.
        </p>

        <div className="flex justify-center gap-4">
          <Link
            href="/login"
            className="px-6 py-3 font-semibold bg-blue-500 rounded"
          >
            Login
          </Link>

          <Link
            href="/signup"
            className="px-6 py-3 font-semibold bg-green-500 rounded"
          >
            Sign Up
          </Link>

          <Link
            href="/dashboard"
            className="px-6 py-3 font-semibold bg-purple-600 rounded"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}