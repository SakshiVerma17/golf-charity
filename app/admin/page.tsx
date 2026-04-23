"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [users, setUsers] = useState<any[]>([]);
  const [draws, setDraws] = useState<any[]>([]);
  const [charities, setCharities] = useState<any[]>([]);
  const [winners, setWinners] = useState<any[]>([]);

  const [newCharity, setNewCharity] = useState("");
  const [newDesc, setNewDesc] = useState("");

  // ✅ NEW analytics
  const [stats, setStats] = useState({
    users: 0,
    prizePool: 0,
    charityTotal: 0,
  });

  // INIT
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/login");
        return;
      }

      setUser(data.user);

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (!profile?.is_admin) {
        router.push("/dashboard");
        return;
      }

      setIsAdmin(true);
      await fetchAll();

      setLoading(false);
    };

    init();
  }, []);

  // FETCH ALL
  const fetchAll = async () => {
    const { data: usersData } = await supabase.from("profiles").select("*");
    const { data: drawsData } = await supabase.from("draws").select("*");
    const { data: charitiesData } = await supabase.from("charities").select("*");
    const { data: winnersData } = await supabase.from("winners").select("*");

    setUsers(usersData || []);
    setDraws(drawsData || []);
    setCharities(charitiesData || []);
    setWinners(winnersData || []);

    // ✅ ANALYTICS
    const totalUsers = usersData?.length || 0;
    const totalPool =
      drawsData?.reduce((acc, d) => acc + (d.prize_pool || 0), 0) || 0;

    setStats({
      users: totalUsers,
      prizePool: totalPool,
      charityTotal: Math.floor(totalPool * 0.1),
    });
  };

  // DELETE DRAW (safe)
  const deleteDraw = async (id: string) => {
    await supabase.from("draws").delete().eq("id", id);
    await fetchAll();
  };

  // ADD CHARITY
  const addCharity = async () => {
    if (!newCharity || !newDesc) return;

    await supabase.from("charities").insert({
      name: newCharity,
      description: newDesc,
    });

    setNewCharity("");
    setNewDesc("");
    await fetchAll();
  };

  // DELETE CHARITY (safe)
  const deleteCharity = async (id: string) => {
    await supabase.from("charities").delete().eq("id", id);
    await fetchAll();
  };

  // UPDATE WINNER STATUS
  const updateWinner = async (id: string, status: string) => {
    await supabase.from("winners").update({ status }).eq("id", id);
    await fetchAll();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="flex justify-center min-h-screen p-4 bg-gray-100">
      <div className="w-full max-w-6xl p-6 bg-white shadow-xl rounded-xl">

        <h1 className="mb-6 text-3xl font-bold text-center">
          Admin Dashboard
        </h1>

        {/* ✅ ANALYTICS */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-3 bg-gray-100 rounded">Users: {stats.users}</div>
          <div className="p-3 bg-gray-100 rounded">Prize Pool: ₹{stats.prizePool}</div>
          <div className="p-3 bg-gray-100 rounded">Charity: ₹{stats.charityTotal}</div>
        </div>

        {/* USERS */}
        <h2 className="mt-4 mb-2 text-xl font-semibold">Users</h2>
        {users.map((u) => (
          <div key={u.id} className="p-2 mb-2 bg-gray-100 rounded">
            {u.id.slice(0, 6)} | Admin: {u.is_admin ? "Yes" : "No"}
          </div>
        ))}

        {/* DRAWS */}
        <h2 className="mt-6 mb-2 text-xl font-semibold">Draws</h2>
        {draws.map((d) => (
          <div
            key={d.id}
            className="flex items-center justify-between p-2 mb-2 bg-gray-100 rounded"
          >
            <span>{d.numbers.join(", ")}</span>
            <button
              onClick={() => deleteDraw(d.id)}
              className="px-2 py-1 text-white bg-red-500 rounded"
            >
              Delete
            </button>
          </div>
        ))}

        {/* CHARITIES */}
        <h2 className="mt-6 mb-2 text-xl font-semibold">Charities</h2>

        <div className="flex gap-2 mb-4">
          <input
            placeholder="Name"
            value={newCharity}
            onChange={(e) => setNewCharity(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            placeholder="Description"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <button
            onClick={addCharity}
            className="px-4 py-2 text-white bg-blue-500 rounded"
          >
            Add
          </button>
        </div>

        {charities.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between p-2 mb-2 bg-gray-100 rounded"
          >
            <span>
              {c.name} — {c.description}
            </span>
            <button
              onClick={() => deleteCharity(c.id)}
              className="px-2 py-1 text-white bg-red-500 rounded"
            >
              Delete
            </button>
          </div>
        ))}

        {/* WINNERS */}
        <h2 className="mt-6 mb-2 text-xl font-semibold">
          Winners Verification
        </h2>

        {winners.length === 0 && <p>No winners yet</p>}

        {winners.map((w) => (
          <div key={w.id} className="p-3 mb-3 bg-gray-100 rounded">
            <p>User: {w.user_id.slice(0, 6)}</p>
            <p>Match: {w.match_count}</p>
            <p>Prize: ₹{w.prize}</p>
            <p>Status: {w.status}</p>

            {/* ✅ Proof display */}
            {w.proof_url && (
              <a
                href={w.proof_url}
                target="_blank"
                className="text-blue-500"
              >
                View Proof
              </a>
            )}

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => updateWinner(w.id, "approved")}
                className="px-2 py-1 text-white bg-green-500 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => updateWinner(w.id, "rejected")}
                className="px-2 py-1 text-white bg-yellow-500 rounded"
              >
                Reject
              </button>

              <button
                onClick={() => updateWinner(w.id, "paid")}
                className="px-2 py-1 text-white bg-blue-500 rounded"
              >
                Mark Paid
              </button>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}