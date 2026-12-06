import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Copy } from "lucide-react";

const card = "rounded-xl border border-red-900/30 bg-[#0b0b0f] p-4";

export function SocialSettings({ onSaved }) {
  const { user, loaduser } = useAuth();
  const [form, setForm] = useState({ username: user.username || "", bio: user.bio || "", profileVisibility: user.profileVisibility || "public", shareWorkouts: user.shareWorkouts !== false });
  const [message, setMessage] = useState("");
  const save = async (event) => {
    event.preventDefault();
    try { await API.patch("/social/me", form); await loaduser(); setMessage("Profile saved."); onSaved?.(); }
    catch (error) { setMessage(error.response?.data?.error || "Could not save profile. Please try again."); }
  };
  return <div className="mt-4"><h2 className="text-xl font-bold mb-4">Edit profile details</h2>
    <form onSubmit={save} className={`${card} space-y-4`}>
      <label className="block">Username (optional) <input minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="block w-full mt-2 p-3 bg-[#1a1a22] rounded-lg" /></label>
      <p className="text-sm text-gray-400">Letters, numbers and underscores. Your username forms your profile link.</p>
      <label className="block">Bio <textarea maxLength={280} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="block w-full mt-2 p-3 bg-[#1a1a22] rounded-lg" /></label>
      <label className="block">Profile visibility <select value={form.profileVisibility} onChange={(e) => setForm({ ...form, profileVisibility: e.target.value })} className="block mt-2 p-3 bg-[#1a1a22] rounded-lg"><option value="public">Public</option><option value="private">Private</option></select></label>
      <label className="flex items-center gap-3"><input type="checkbox" checked={form.shareWorkouts} onChange={(e) => setForm({ ...form, shareWorkouts: e.target.checked })} /> Show completed workouts on my public profile</label>
      <p className="text-sm text-gray-400">{form.profileVisibility === "private" ? "Your profile and its content are hidden from other users." : form.shareWorkouts ? "Your completed workouts are visible on your profile. Only routines marked public are shown." : "Your workouts are hidden. Only routines marked public are shown."}</p>
      <button className="bg-red-900 rounded-lg px-4 py-2">Save profile</button>
      {message && <p role="status">{message}</p>}
    </form></div>;
}

export function DiscoverUsers() {
  const [query, setQuery] = useState(""); const [page, setPage] = useState(1); const [data, setData] = useState({ users: [], hasMore: false }); const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => { try { const res = await API.get("/social/users", { params: { q: query, page }, signal: controller.signal }); setData(res.data); setError(""); } catch { if (!controller.signal.aborted) setError("Could not search users. Please try again."); } }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, page]);
  return <div className="max-w-3xl mx-auto p-6"><h1 className="text-3xl font-bold mb-4">Discover people</h1>
    <input aria-label="Search people" placeholder="Search by name, username or exact email" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className="w-full p-3 rounded-xl bg-[#1a1a22]" />
    <h2 className="mt-5 text-xl font-semibold">{query.trim() ? "Search results" : "People you may know"}</h2>
    {error && <p role="alert">{error}</p>}<div className="space-y-3 mt-4">{data.users.map((u) => <UserRow key={u._id} user={u} />)}</div>
    {!error && !data.users.length && <p className="mt-4 text-gray-400">No users found.</p>}
    <div className="flex gap-4 mt-4"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button disabled={!data.hasMore} onClick={() => setPage(page + 1)}>Next</button></div></div>;
}

function UserRow({ user }) { return <Link to={`/profile/${user.username || `id-${user._id}`}`} className={`${card} flex items-center gap-3`}><img src={user.profilePic} alt="" className="w-12 h-12 rounded-full object-cover" /><span><strong>{user.name}</strong><span className="block text-gray-400">{user.username ? `@${user.username}` : ""}{user.isFollowing ? " · Following" : ""}</span></span></Link>; }

export function PublicProfile({ identity, embedded = false }) {
  const params = useParams(); const username = identity || params.username; const { user } = useAuth(); const { isBerserkX } = useTheme();
  const [profile, setProfile] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [importing, setImporting] = useState(null); const [imported, setImported] = useState([]); const [list, setList] = useState(embedded ? null : "routines"); const [items, setItems] = useState([]); const [page, setPage] = useState(1); const [more, setMore] = useState(false);
  useEffect(() => { let active = true; setProfile(null); setError(""); setList(embedded ? null : "routines"); setPage(1); API.get(`/social/users/${encodeURIComponent(username)}`).then((res) => { if (active) setProfile(res.data); }).catch(() => { if (active) setError("Profile unavailable."); }); return () => { active = false; }; }, [username, embedded]);
  useEffect(() => { if (!list) return; let active = true; setItems([]); API.get(`/social/users/${encodeURIComponent(username)}/${list}`, { params: { page } }).then((res) => { if (active) { setItems(res.data.users || res.data.routines || res.data.workouts || []); setMore(res.data.hasMore); } }).catch(() => { if (active) setError("Could not load profile activity."); }); return () => { active = false; }; }, [username, list, page]);
  const follow = async () => { if (busy) return; setBusy(true); const old = profile; setProfile({ ...profile, isFollowing: !profile.isFollowing, followers: profile.followers + (profile.isFollowing ? -1 : 1) }); try { await API[old.isFollowing ? "delete" : "post"](`/social/users/${encodeURIComponent(username)}/follow`); } catch { setProfile(old); setError("Could not update follow status. Please try again."); } finally { setBusy(false); } };
  const importRoutine = async (id) => { if (importing) return; setImporting(id); setError(""); try { await API.post(`/routines/${id}/import`); setImported((old) => [...old, id]); setError("Routine imported. Find it in your routines."); } catch (err) { setError(err.response?.data?.error || "Could not import routine. Please try again."); } finally { setImporting(null); } };
  if (!profile) return <div className="p-6" role="status">{error || "Loading profile…"}</div>;
  const isOwnProfile = String(user._id) === String(profile._id);
  return <div className={embedded ? "" : "max-w-3xl mx-auto p-4 sm:p-6"}><div className={`${card} p-6 sm:p-8`}>
    <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-5 sm:gap-7">
      <img src={profile.profilePic} alt="" className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1 w-full">
        <h1 className="text-2xl sm:text-3xl font-bold break-words">{profile.name}</h1>
        {profile.username && <button type="button" aria-label={`Copy username ${profile.username}`} title="Copy username" onClick={async () => { try { await navigator.clipboard.writeText(profile.username); setError("Username copied."); } catch { setError("Could not copy username."); } }} className="inline-flex items-center gap-2 mt-1 py-1 text-sm text-gray-400 hover:underline"><span>@{profile.username}</span><Copy size={14} aria-hidden="true" /></button>}
        {profile.bio && <p className="mt-3 italic break-words whitespace-pre-wrap">{profile.bio}</p>}
        {embedded && <p className="mt-3 text-sm text-gray-400">Profile: {profile.profileVisibility === "private" ? "Private" : "Public"} · Workouts: {profile.profileVisibility === "private" || profile.shareWorkouts === false ? "Hidden" : "Visible"} · Routines: only public routines are visible</p>}
        <div className="flex justify-center sm:justify-start flex-wrap gap-x-6 gap-y-2 mt-4"><button type="button" onClick={() => { setPage(1); setList("followers"); }} className="py-1 hover:underline"><strong>{profile.followers}</strong> {isBerserkX ? "Allies" : "Followers"}</button><button type="button" onClick={() => { setPage(1); setList("following"); }} className="py-1 hover:underline"><strong>{profile.following}</strong> {isBerserkX ? "Allegiances" : "Following"}</button></div>
        {String(user._id) !== String(profile._id) && <button disabled={busy} onClick={follow} className="mt-4 bg-red-900 rounded-lg px-5 py-2">{profile.isFollowing ? "Following" : profile.followsYou ? "Follow back" : "Follow"}</button>}
        {error && <p className="mt-3 text-sm" role="status">{error}</p>}
      </div>
    </div></div>
    {!isOwnProfile && <div className="flex gap-4 mt-5 border-b border-red-900/30"><button onClick={() => { setPage(1); setList("routines"); }} aria-pressed={list === "routines"} className="py-2">{isBerserkX ? "Battle Plans" : "Routines"}</button><button onClick={() => { setPage(1); setList("workouts"); }} aria-pressed={list === "workouts"} className="py-2">{isBerserkX ? "Battles" : "Workouts"}</button></div>}
    {list && (!isOwnProfile || ["followers", "following"].includes(list)) && <div className="mt-5 space-y-3"><h2 className="text-xl capitalize">{list}</h2>{items.map((item) => ["followers", "following"].includes(list) ? <UserRow key={item._id} user={item} /> : <div className={card} key={item._id}><h3 className="font-semibold text-lg break-words">{item.name || item.workoutName}</h3>{item.originalCreator && <p className="text-sm text-gray-400">Imported from {item.originalCreator.username ? `@${item.originalCreator.username}` : item.originalCreator.name}</p>}{item.description && <p className="break-words">{item.description}</p>}{item.createdAt && <p className="text-sm text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</p>}<ul className="mt-2 space-y-2">{item.exercises?.map((ex, i) => <li key={i}><strong>{ex.name}</strong><span className="block text-sm text-gray-400 break-words">{ex.sets.map((set) => set.duration ? `${set.reps} km · ${set.duration}` : `${set.reps} reps · ${set.weight || 0} kg`).join(" / ")}</span>{ex.notes && <p className="text-sm break-words">{ex.notes}</p>}</li>)}</ul>{list === "routines" && item.visibility === "private" && <p className="text-sm text-gray-400">Private</p>}{list === "routines" && !isOwnProfile && <button type="button" disabled={!!importing || imported.includes(item._id)} onClick={() => importRoutine(item._id)} className="mt-4 min-h-11 rounded-lg bg-red-900 px-4 py-2 disabled:opacity-60">{imported.includes(item._id) ? "Imported" : importing === item._id ? "Importing…" : isBerserkX ? "Adopt Battle Plan" : "Import routine"}</button>}</div>)}{!items.length && <p>{list === "workouts" ? "No workouts shared yet." : `No ${list} to show.`}</p>}<div className="flex gap-4"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="min-h-11 px-2">Previous</button><span className="self-center">Page {page}</span><button disabled={!more} onClick={() => setPage(page + 1)} className="min-h-11 px-2">Next</button></div></div>}</div>;
}
