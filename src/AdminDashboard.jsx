import { useEffect, useState } from "react";

async function adminRequest(path, options = {}) {
  const response = await fetch(`/api/admin/${path}`, { credentials: "include", ...options });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "Admin request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export default function AdminDashboard({ onClose }) {
  const [data, setData] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [secret, setSecret] = useState("");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [groupPage, setGroupPage] = useState(1);
  const [error, setError] = useState("");
  const [unlocked, setUnlocked] = useState(true);

  useEffect(() => {
    let active = true;
    setChecking(true);
    const query = new URLSearchParams({ search, userPage: String(userPage), groupPage: String(groupPage) });
    adminRequest(`dashboard?${query}`).then(result => {
      if (!active) return;
      setData(result);
      setUnlocked(true);
      setError("");
    }).catch(failure => {
      if (!active) return;
      setData(null);
      if (failure.status === 403 || failure.status === 401) setUnlocked(false);
      else setError("Could not load the dashboard. Check your connection and try again.");
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [search, userPage, groupPage, unlocked]);

  async function unlock(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminRequest("unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret }) });
      setSecret("");
      setUnlocked(true);
    } catch (failure) { setError(failure.message || "Could not unlock the dashboard."); }
    finally { setBusy(false); }
  }

  async function close() {
    try { await adminRequest("lock", { method: "POST" }); } catch { /* The short-lived session will expire. */ }
    onClose();
  }

  return <main className="admin-page">
    <header className="admin-header"><div><p className="eyebrow">STUDGR PLATFORM</p><h1>Admin dashboard</h1></div>
      <button className="button button-outline" onClick={close}>Back to studgr</button></header>
    {checking ? <p role="status">Loading dashboard…</p> : !unlocked ?
      <form className="admin-unlock settings-card modal-form" onSubmit={unlock}>
        <h2>Unlock admin access</h2><p>Enter the admin access key configured on the server. Access lasts 15 minutes.</p>
        <label>Admin access key<input type="password" autoComplete="off" value={secret} onChange={event => setSecret(event.target.value)} required /></label>
        <button className="button button-dark" disabled={busy}>{busy ? "Unlocking…" : "Unlock dashboard"}</button>
      </form> : data && <>
        <div className="admin-stats"><div className="settings-card"><span>Registered users</span><strong>{data.usersTotal}</strong></div>
          <div className="settings-card"><span>Study groups</span><strong>{data.groupsTotal}</strong></div></div>
        <form className="admin-search" onSubmit={event => { event.preventDefault(); setUserPage(1); setGroupPage(1); setSearch(draft.trim()); }}>
          <input aria-label="Search users or groups" placeholder="Search users or groups" value={draft} maxLength={100} onChange={event => setDraft(event.target.value)} />
          <button className="button button-dark">Search</button>
        </form>
        <section className="settings-card admin-section"><h2>Users</h2>
          <div className="admin-table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th></tr></thead>
            <tbody>{data.users.map(user => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
          {!data.users.length && <p>No users found.</p>}
          <Pager page={userPage} total={data.userMatches} size={data.size} onPage={setUserPage} />
        </section>
        <section className="settings-card admin-section"><h2>Groups</h2>
          <div className="admin-table-wrap"><table><thead><tr><th>Group</th><th>Owner</th><th>Members</th><th>Subjects</th><th>Created</th></tr></thead>
            <tbody>{data.groups.map(group => <tr key={group.id}><td>{group.name}</td><td>{group.owner?.email || "Unknown"}</td>
              <td>{group.memberCount}</td><td>{group.subjects.join(", ") || "None"}</td><td>{new Date(group.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
          {!data.groups.length && <p>No groups found.</p>}
          <Pager page={groupPage} total={data.groupMatches} size={data.size} onPage={setGroupPage} />
        </section>
      </>}
    {error && <p role="alert" className="auth-error">{error}</p>}
  </main>;
}

function Pager({ page, total, size, onPage }) {
  return <div className="admin-pager">
    <button className="button button-outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
    <span>Page {page} of {Math.max(1, Math.ceil(total / size))}</span>
    <button className="button button-outline" disabled={page * size >= total} onClick={() => onPage(page + 1)}>Next</button>
  </div>;
}
