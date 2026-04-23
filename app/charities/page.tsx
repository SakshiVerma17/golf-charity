"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Charities() {
  const [charities, setCharities] = useState<any[]>([]);

  useEffect(() => {
    fetchCharities();
  }, []);

  const fetchCharities = async () => {
    const { data, error } = await supabase
      .from("charities")
      .select("*");

    console.log("CHARITIES:", data, error);

    if (data) setCharities(data);
  };

  return (
    <div className="p-6 text-center">
      <h1 className="mb-6 text-3xl font-bold">Charities</h1>

      {charities.length === 0 ? (
        <p className="text-gray-500">
          No charities found (check database / RLS)
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {charities.map((c) => (
            <div key={c.id} className="p-4 bg-white shadow rounded-xl">
              <h2 className="text-lg font-semibold">{c.name}</h2>
              <p className="text-gray-500">{c.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}