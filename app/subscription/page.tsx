"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Subscription() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [charities, setCharities] = useState<any[]>([]);
  const [selectedCharity, setSelectedCharity] = useState("");
  const [percent, setPercent] = useState(10);

  const [subs, setSubs] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  // INIT
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setLoading(false);
        return;
      }

      setUser(data.user);

      await Promise.all([
        fetchCharities(),
        fetchSubscriptions(data.user.id),
      ]);

      setLoading(false);
    };

    init();
  }, []);

  // FETCH CHARITIES
  const fetchCharities = async () => {
    const { data } = await supabase.from("charities").select("*");
    setCharities(data || []);
  };

  // FETCH ALL SUBSCRIPTIONS (multi)
  const fetchSubscriptions = async (userId: string) => {
    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setSubs(data || []);
  };

  // CREATE NEW SUBSCRIPTION (ALWAYS ALLOWED)
  const subscribe = async (type: string) => {
    setMsg("");

    if (!user) {
      setMsg("Login required");
      return;
    }

    if (!selectedCharity) {
      setMsg("Please select a charity");
      return;
    }

    if (percent < 10) {
      setMsg("Minimum 10% required");
      return;
    }

    const now = new Date();
    let expiry = new Date();
    let amount = 0;

    if (type === "monthly") {
      expiry.setDate(now.getDate() + 30);
      amount = 500;
    } else {
      expiry.setDate(now.getDate() + 365);
      amount = 5000;
    }

    // ✔ ALWAYS INSERT (no blocking)
    const { error } = await supabase.from("subscriptions").insert({
      user_id: user.id,
      plan: type,
      status: "active",
      expires_at: expiry.toISOString(),
      amount,
      charity_id: selectedCharity, // store directly for multi-sub support
      contribution_percent: percent,
    });

    if (error) {
      console.log(error);
      setMsg(error.message);
      return;
    }

    setMsg("Subscription created successfully");

    // REFRESH
    fetchSubscriptions(user.id);

    // reset
    setSelectedCharity("");
    setPercent(10);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100">
      <div className="w-full max-w-2xl p-6 text-center bg-white shadow-xl rounded-xl">

        <h1 className="mb-6 text-3xl font-bold">Subscription</h1>

        {/* CREATE NEW */}
        <div className="p-4 mb-6 bg-gray-50 rounded-xl">

          <h2 className="mb-3 font-semibold">Create New Subscription</h2>

          <select
            value={selectedCharity}
            onChange={(e) => setSelectedCharity(e.target.value)}
            className="w-full p-2 mb-3 border rounded"
          >
            <option value="">Select Charity</option>
            {charities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={percent}
            onChange={(e) => setPercent(Number(e.target.value))}
            className="w-full p-2 mb-3 border rounded"
          />

          <div className="flex justify-center gap-4">
            <button
              onClick={() => subscribe("monthly")}
              className="px-4 py-2 text-white bg-blue-500 rounded"
            >
              Monthly ₹500
            </button>

            <button
              onClick={() => subscribe("yearly")}
              className="px-4 py-2 text-white bg-green-500 rounded"
            >
              Yearly ₹5000
            </button>
          </div>

          {msg && (
            <p className="mt-3 text-sm text-blue-600">{msg}</p>
          )}
        </div>

        {/* ALL SUBSCRIPTIONS */}
        <div className="p-4 bg-gray-50 rounded-xl">

          <h2 className="mb-3 font-semibold">Your Subscriptions</h2>

          {subs.length === 0 && <p>No subscriptions yet</p>}

          {subs.map((s) => (
            <div
              key={s.id}
              className="p-3 mb-2 text-left bg-white border rounded"
            >
              <p><b>Plan:</b> {s.plan}</p>
              <p><b>Status:</b> {s.status}</p>
              <p>
                <b>Expires:</b>{" "}
                {new Date(s.expires_at).toLocaleDateString()}
              </p>
              <p><b>Amount:</b> ₹{s.amount}</p>
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}