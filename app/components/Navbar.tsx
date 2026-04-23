"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();
  }, []);

  return (
    <nav className="flex items-center justify-between px-6 py-4 text-white bg-black">
      <h1 className="text-lg font-bold">🏌️ Golf Charity</h1>

      <div className="flex gap-4">
        <Link href="/">Home</Link>

        {!user && (
          <>
            <Link href="/login">Login</Link>
            <Link href="/signup">Sign Up</Link>
          </>
        )}

        {user && (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/charities">Charities</Link>
            <Link href="/subscription">Subscription</Link>
            <Link href="/admin">Admin</Link>
          </>
        )}
      </div>
    </nav>
  );
}