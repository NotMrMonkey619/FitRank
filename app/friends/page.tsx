"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { METRICS, getPercentileColor } from "@/lib/benchmarks";
import { ordinalSuffix, secondsToTime } from "@/lib/utils";
import NotConfigured from "@/components/NotConfigured";

interface Friend {
  id: string;
  username: string;
  display_name: string;
  age: number;
  gender: string;
  friendship_id: string;
  status: string;
  i_requested: boolean;
}

interface FriendResult {
  user_id: string;
  username: string;
  display_name: string;
  metric_key: string;
  value_raw: number;
  ratio: number | null;
  percentile: number;
}

interface MyProfile { id: string; username: string; }

function FriendsContent() {
  const [myProfile, setMyProfile]         = useState<MyProfile | null>(null);
  const [friends, setFriends]             = useState<Friend[]>([]);
  const [friendResults, setFriendResults] = useState<FriendResult[]>([]);
  const [searchInput, setSearchInput]     = useState("");
  const [searchResult, setSearchResult]   = useState<{ id: string; username: string; display_name: string } | null>(null);
  const [searchMsg, setSearchMsg]         = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState("bench");
  const [loading, setLoading]             = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }
      const { data: prof } = await supabase.from("profiles").select("id,username").eq("id", user.id).single();
      setMyProfile(prof);
      await loadFriends(user.id);
      setLoading(false);
    }
    load();
  }, []);

  async function loadFriends(myId: string) {
    const supabase = createClient();
    const { data } = await supabase
      .from("friendships")
      .select(`
        id, status, requester_id, addressee_id,
        requester:profiles!friendships_requester_id_fkey(id,username,display_name,age,gender),
        addressee:profiles!friendships_addressee_id_fkey(id,username,display_name,age,gender)
      `)
      .or(`requester_id.eq.${myId},addressee_id.eq.${myId}`);

    const parsed: Friend[] = (data ?? []).map((row: Record<string, unknown>) => {
      const iRequested = (row.requester_id as string) === myId;
      const other = (iRequested ? row.addressee : row.requester) as Record<string, unknown>;
      return {
        id: other.id as string,
        username: other.username as string,
        display_name: (other.display_name ?? other.username) as string,
        age: other.age as number,
        gender: other.gender as string,
        friendship_id: row.id as string,
        status: row.status as string,
        i_requested: iRequested,
      };
    });
    setFriends(parsed);

    const acceptedIds = parsed.filter((f) => f.status === "accepted").map((f) => f.id);
    if (acceptedIds.length > 0) {
      const { data: res } = await supabase
        .from("leaderboard")
        .select("user_id,username,display_name,metric_key,value_raw,ratio,percentile")
        .in("user_id", acceptedIds);
      setFriendResults((res as FriendResult[]) ?? []);
    } else {
      setFriendResults([]);
    }
  }

  async function searchUser() {
    setSearchResult(null);
    setSearchMsg(null);
    if (!searchInput.trim()) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id,username,display_name")
      .eq("username", searchInput.trim().toLowerCase())
      .neq("id", myProfile?.id ?? "")
      .maybeSingle();
    if (!data) { setSearchMsg("No user found with that username."); return; }
    setSearchResult(data);
  }

  async function sendRequest(toId: string) {
    if (!myProfile) return;
    const supabase = createClient();
    const { error } = await supabase.from("friendships").insert({ requester_id: myProfile.id, addressee_id: toId });
    if (error) { setSearchMsg("Could not send request (already pending?)."); return; }
    setSearchMsg("Friend request sent!");
    setSearchResult(null);
    setSearchInput("");
    await loadFriends(myProfile.id);
  }

  async function acceptRequest(friendshipId: string) {
    const supabase = createClient();
    await supabase.from("friendships").update({ status: "accepted" }).eq("id", friendshipId);
    if (myProfile) await loadFriends(myProfile.id);
  }

  async function removeOrDecline(friendshipId: string) {
    const supabase = createClient();
    await supabase.from("friendships").delete().eq("id", friendshipId);
    if (myProfile) await loadFriends(myProfile.id);
  }

  const accepted = friends.filter((f) => f.status === "accepted");
  const pending  = friends.filter((f) => f.status === "pending" && !f.i_requested);
  const sent     = friends.filter((f) => f.status === "pending" && f.i_requested);
  const metricDef = METRICS.find((m) => m.key === selectedMetric)!;

  function formatValue(metricKey: string, value: number): string {
    const def = METRICS.find((m) => m.key === metricKey);
    if (!def) return String(value);
    if (def.category === "running") return secondsToTime(value);
    if (def.category === "strength") return `${Math.round(value)} lbs`;
    return `${value} reps`;
  }

  const friendBoard = friendResults
    .filter((r) => r.metric_key === selectedMetric)
    .sort((a, b) => b.percentile - a.percentile);

  const inputClass =
    "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-indigo-500 transition";

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><p className="text-white/40">Loading…</p></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-2xl font-bold text-white">Friends</h1>

      {/* Add friend */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white/70">Add a Friend</h2>
        <div className="flex gap-2">
          <input type="text" placeholder="Enter username"
            value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchUser()}
            className={`${inputClass} flex-1`} />
          <button onClick={searchUser}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition cursor-pointer">
            Search
          </button>
        </div>
        {searchMsg && <p className="text-sm text-white/50">{searchMsg}</p>}
        {searchResult && (
          <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
            <div>
              <p className="text-white text-sm font-medium">{searchResult.display_name ?? searchResult.username}</p>
              <p className="text-white/40 text-xs">@{searchResult.username}</p>
            </div>
            <button onClick={() => sendRequest(searchResult.id)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition cursor-pointer">
              Send Request
            </button>
          </div>
        )}
      </div>

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Pending Requests</h2>
          {pending.map((f) => (
            <div key={f.friendship_id} className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-white text-sm font-medium">{f.display_name}</p>
                <p className="text-white/40 text-xs">@{f.username}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => acceptRequest(f.friendship_id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition cursor-pointer">
                  Accept
                </button>
                <button onClick={() => removeOrDecline(f.friendship_id)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 text-xs font-medium transition cursor-pointer">
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sent requests */}
      {sent.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Requests Sent</h2>
          {sent.map((f) => (
            <div key={f.friendship_id} className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-white text-sm font-medium">{f.display_name}</p>
                <p className="text-white/40 text-xs">@{f.username} · Pending</p>
              </div>
              <button onClick={() => removeOrDecline(f.friendship_id)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 text-xs font-medium transition cursor-pointer">
                Cancel
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Friend leaderboard */}
      {accepted.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Friend Leaderboard</h2>
            <select value={selectedMetric} onChange={(e) => setSelectedMetric(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-indigo-500 transition">
              {METRICS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </div>

          {friendBoard.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center text-white/40 text-sm">
              None of your friends have logged a {metricDef.label} yet.
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-left w-8">#</th>
                    <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-left">Friend</th>
                    <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-right">{metricDef.label}</th>
                    <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-right">Pop. %ile</th>
                  </tr>
                </thead>
                <tbody>
                  {friendBoard.map((row, i) => (
                    <tr key={row.user_id} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 text-white/40 text-sm">
                        {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-white text-sm font-medium">{row.display_name ?? row.username}</p>
                        <p className="text-white/30 text-xs">@{row.username}</p>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-white">
                        {formatValue(row.metric_key, row.value_raw)}
                        {row.ratio != null && <span className="text-white/40 text-xs ml-1">({row.ratio.toFixed(2)}×BW)</span>}
                      </td>
                      <td className={`px-4 py-3 text-right text-sm font-bold ${getPercentileColor(row.percentile)}`}>
                        {ordinalSuffix(row.percentile)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs text-white/40 uppercase tracking-wider font-semibold">All Friends ({accepted.length})</h3>
            {accepted.map((f) => (
              <div key={f.friendship_id} className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 flex items-center justify-between">
                <div>
                  <p className="text-white text-sm">{f.display_name}</p>
                  <p className="text-white/30 text-xs">@{f.username} · {f.gender} · age {f.age}</p>
                </div>
                <button onClick={() => removeOrDecline(f.friendship_id)}
                  className="text-xs text-white/30 hover:text-red-400 transition cursor-pointer">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {accepted.length === 0 && pending.length === 0 && sent.length === 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center text-white/40 text-sm">
          No friends yet. Search for someone by username to get started.
        </div>
      )}
    </div>
  );
}

export default function FriendsPage() {
  if (!isSupabaseConfigured()) return <NotConfigured feature="Friends & friend leaderboards" />;
  return <FriendsContent />;
}
