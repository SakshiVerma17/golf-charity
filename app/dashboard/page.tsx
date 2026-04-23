"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [score, setScore] = useState("");
  const [date, setDate] = useState("");
  const [scores, setScores] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draw, setDraw] = useState<any>(null);
  const [result, setResult] = useState<number | null>(null);
  const [prize, setPrize] = useState<number | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);

  const [charityName, setCharityName] = useState("");
  const [percent, setPercent] = useState(0);

  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);

  const [drawMessage, setDrawMessage] = useState("");

  const [winnings, setWinnings] = useState<any[]>([]);

  // ✅ Prevent duplicate results
  const checkResultExists = async (drawId: string) => {
    const { data } = await supabase
      .from("results")
      .select("*")
      .eq("user_id", user.id)
      .eq("draw_id", drawId);

    return data && data.length > 0;
  };

  const checkDuplicateDate = async (date: string) => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", user.id)
      .eq("played_at", date);

    return data && data.length > 0;
  };

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/login");
        return;
      }

      setUser(data.user);

      fetchScores(data.user.id);
      fetchLatestDraw();
      fetchLeaderboard();
      fetchWinnings(data.user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profile) {
        if (profile.is_admin) setIsAdmin(true);
        setPercent(profile.contribution_percent || 0);

        if (profile.charity_id) {
          const { data: charity } = await supabase
            .from("charities")
            .select("name")
            .eq("id", profile.charity_id)
            .single();

          if (charity) setCharityName(charity.name);
        }
      }

      const { data: subs } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", data.user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (subs && subs.length > 0) {
        setSubscription(subs[0]);
      } else {
        router.push("/subscription");
        return;
      }

      setLoading(false);
    };

    init();
  }, []);

  const fetchScores = async (userId: string) => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setScores(data || []);
  };

  const fetchLatestDraw = async () => {
    const { data } = await supabase
      .from("draws")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1);

    if (data && data.length > 0) setDraw(data[0]);
  };

  const fetchLeaderboard = async () => {
    const { data } = await supabase.from("results").select("*");

    if (!data) return;

    const map: any = {};

    data.forEach((r) => {
      if (!map[r.user_id] || map[r.user_id] < r.match_count) {
        map[r.user_id] = r.match_count;
      }
    });

    const arr = Object.keys(map).map((user_id) => ({
      user_id,
      best: map[user_id],
    }));

    arr.sort((a, b) => b.best - a.best);
    setLeaderboard(arr);
  };

  const fetchWinnings = async (userId: string) => {
    const { data } = await supabase
      .from("winners")
      .select("*")
      .eq("user_id", userId);

    setWinnings(data || []);
  };

  const addOrUpdateScore = async () => {
    if (!score || !date) return;

    const num = Number(score);
    if (num < 1 || num > 45) return;

    if (!editingId) {
      const exists = await checkDuplicateDate(date);
      if (exists) {
        setDrawMessage("Score already exists for this date");
        return;
      }
    }

    if (editingId) {
      await supabase
        .from("scores")
        .update({ score: num, played_at: date })
        .eq("id", editingId);

      setEditingId(null);
    } else {
      const { data: existing } = await supabase
        .from("scores")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (existing && existing.length >= 5) {
        await supabase
          .from("scores")
          .delete()
          .eq("id", existing[0].id);
      }

      await supabase.from("scores").insert({
        user_id: user.id,
        score: num,
        played_at: date,
      });
    }

    setScore("");
    setDate("");
    fetchScores(user.id);
  };

  const deleteScore = async (id: string) => {
    await supabase.from("scores").delete().eq("id", id);
    fetchScores(user.id);
  };

  const startEdit = (s: any) => {
    setScore(s.score);
    setDate(s.played_at);
    setEditingId(s.id);
  };

  const runDraw = async () => {
    if (!isAdmin) return;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const { data: allDraws } = await supabase.from("draws").select("*");

    const alreadyDone = allDraws?.some((d) => {
      const dDate = new Date(d.draw_date);
      return (
        dDate.getMonth() === currentMonth &&
        dDate.getFullYear() === currentYear
      );
    });

    if (alreadyDone) {
      setDrawMessage("Draw already completed for this month");
      return;
    }

    setDrawMessage("");

    const { data: subs } = await supabase.from("subscriptions").select("*");
    const activeSubs = subs?.filter((s) => s.status === "active") || [];

    const totalPool = activeSubs.length * 500;

    const numbers: number[] = [];
    while (numbers.length < 5) {
      const r = Math.floor(Math.random() * 45) + 1;
      if (!numbers.includes(r)) numbers.push(r);
    }

    const { data } = await supabase
      .from("draws")
      .insert({
        draw_date: new Date().toISOString(),
        numbers,
        prize_pool: totalPool,
        jackpot: 0,
      })
      .select();

    if (data) {
      setDraw(data[0]);
      setDrawMessage("Draw created successfully");
    }
  };

  const checkResult = async () => {
    if (!draw) return;

    // ✅ prevent duplicate results
    const exists = await checkResultExists(draw.id);
    if (exists) {
      setDrawMessage("Result already checked for this draw");
      return;
    }

    const userScores = scores.map((s) => s.score);

    const matches = draw.numbers.filter((n: number) =>
      userScores.includes(n)
    ).length;

    setResult(matches);

    const pool = draw.prize_pool || 0;
    let win = 0;

    if (matches === 5) win = pool * 0.4;
    else if (matches === 4) win = pool * 0.35;
    else if (matches === 3) win = pool * 0.25;

    setPrize(win);

    await supabase.from("results").insert({
      user_id: user.id,
      draw_id: draw.id,
      match_count: matches,
      prize: win,
    });

    if (matches !== 5) {
      await supabase
        .from("draws")
        .update({
          jackpot: (draw.jackpot || 0) + pool * 0.4,
        })
        .eq("id", draw.id);

      fetchLatestDraw(); // ✅ refresh jackpot UI
    }

    await supabase.from("winners").insert({
      user_id: user.id,
      draw_id: draw.id,
      match_count: matches,
      prize: win,
      status: "pending",
    });

    fetchLeaderboard();
    fetchWinnings(user.id);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100">
      <div className="w-full max-w-5xl p-6 text-center bg-white shadow-xl rounded-xl">

        <h1 className="mb-2 text-3xl font-bold">Dashboard</h1>
        <p className="mb-4 text-gray-600">Welcome: {user.email}</p>

        {subscription && (
          <div className="p-4 mb-6 bg-gray-50 rounded-xl">
            <p><b>Plan:</b> {subscription.plan}</p>
            <p><b>Status:</b> {subscription.status}</p>
            <p><b>Expires:</b> {new Date(subscription.expires_at).toLocaleDateString()}</p>
          </div>
        )}

        <div className="p-4 mb-6 bg-gray-50 rounded-xl">
          <p><b>Charity:</b> {charityName || "Not selected"}</p>
          <p><b>Contribution:</b> {percent}%</p>
        </div>

        <div className="flex gap-3 mb-6">
          <input type="number" value={score} onChange={(e) => setScore(e.target.value)} className="w-full p-2 border rounded" />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2 border rounded" />
          <button onClick={addOrUpdateScore} className="px-4 py-2 text-white bg-blue-500 rounded">
            {editingId ? "Update" : "Add"}
          </button>
        </div>

        <h2 className="mb-2 font-semibold">Your Scores</h2>
        {scores.map((s) => (
          <div key={s.id} className="flex justify-between p-3 mb-2 bg-gray-100 rounded">
            <span>{s.score} | {s.played_at}</span>
            <div>
              <button onClick={() => startEdit(s)} className="mr-2 text-blue-500">Edit</button>
              <button onClick={() => deleteScore(s.id)} className="text-red-500">Delete</button>
            </div>
          </div>
        ))}

        <h2 className="mt-6 font-bold">Monthly Draw</h2>

        {isAdmin && (
          <button onClick={runDraw} className="px-4 py-2 mt-2 text-white bg-green-500 rounded">
            Run Draw
          </button>
        )}

        {drawMessage && <p className="mt-2 text-red-500">{drawMessage}</p>}

        {draw && (
          <>
            <p className="mt-2">Numbers: {draw.numbers.join(", ")}</p>
            <p>Prize Pool: ₹{draw.prize_pool}</p>
            <p>Jackpot: ₹{draw.jackpot}</p>
          </>
        )}

        <button onClick={checkResult} className="px-4 py-2 mt-3 text-white bg-purple-500 rounded">
          Check Result
        </button>

        {result !== null && <p>Matches: {result}</p>}
        {prize !== null && <p>Prize: ₹{prize}</p>}

        <h2 className="mt-6 font-bold">Winnings</h2>
        {winnings.length === 0 && <p>No winnings yet</p>}
        {winnings.map((w) => (
          <div key={w.id} className="p-2 mb-2 bg-gray-100 rounded">
            Match: {w.match_count} | ₹{w.prize} | Status: {w.status}
          </div>
        ))}

        <h2 className="mt-6 font-bold">Leaderboard</h2>
        {leaderboard.map((l, i) => (
          <div key={l.user_id}>
            #{i + 1} — {l.user_id.slice(0, 6)} | Best Match: {l.best}
          </div>
        ))}

        <button onClick={handleLogout} className="px-4 py-2 mt-6 text-white bg-red-500 rounded">
          Logout
        </button>

      </div>
    </div>
  );
}