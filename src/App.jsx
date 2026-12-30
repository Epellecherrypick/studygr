import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { canManageMaterials } from "../shared/materialPermissions.js";
import AdminDashboard from "./AdminDashboard.jsx";
import WordPreview, { DOCX_MIME } from "./WordPreview.jsx";

const StudyDashboard = lazy(() => import("./StudyDashboard.jsx"));

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  if (route === "#/study" || route.startsWith("#/study/")) {
    return <Suspense fallback={<p role="status">Loading Study and Learn…</p>}><StudyDashboard route={route} /></Suspense>;
  }
  return <WorkspaceApp />;
}

class ApiResponseError extends Error {}

async function readApiResponse(response, fallbackMessage) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new ApiResponseError(fallbackMessage);
  }
  if (!response.ok) {
    throw new ApiResponseError(typeof result?.error === "string" ? result.error : fallbackMessage);
  }
  return result;
}

function apiErrorMessage(error, fallbackMessage, networkMessage) {
  if (error instanceof ApiResponseError) return error.message;
  if (error instanceof TypeError) return networkMessage;
  return fallbackMessage;
}

async function apiRequest(url, options = {}, fallbackMessage = "Something went wrong. Please try again.") {
  const response = await fetch(url, { credentials: "include", ...options });
  return readApiResponse(response, fallbackMessage);
}

function jsonOptions(method, body) {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function serializeSubjects(subjects) {
  return subjects.map(subject => ({
    ...(subject._id ? { _id: subject._id } : {}),
    name: subject.name,
    lead: subject.lead?._id || subject.lead || null,
    curriculum: (subject.curriculum || []).map(topic => ({
      ...(topic._id ? { _id: topic._id } : {}),
      title: topic.title,
      done: Boolean(topic.done)
    }))
  }));
}

function serializeTimetable(timetable) {
  return timetable.map(session => ({
    ...(session._id ? { _id: session._id } : {}),
    subject: session.subject,
    day: session.day,
    startTime: session.startTime,
    endTime: session.endTime,
    lead: session.lead?._id || session.lead || null
  }));
}

const weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function displaySession(session, index) {
  return {
    ...session,
    day: weekDays[session.day],
    time: `${displayTime(session.startTime)} – ${displayTime(session.endTime)}`,
    lead: typeof session.lead === "object" ? session.lead?.name || "Group member" : "Group member",
    color: ["lavender", "peach", "sage", "blue"][index % 4]
  };
}

function weekDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset);
  return new Intl.DateTimeFormat("en", { day: "numeric" }).format(date);
}

function weekRange() {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const friday = new Date(monday);
  friday.setDate(friday.getDate() + 4);
  const sameMonth = monday.getMonth() === friday.getMonth();
  const start = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(monday);
  const end = new Intl.DateTimeFormat("en", sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" }).format(friday);
  return `${start} – ${end}`;
}

function dayIndex(day) {
  return ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].indexOf(day);
}

function displayTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function Icon({ name, size = 18 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16h16M8 7h8" /></>,
    folder: <><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.3 1-1.3 2.3-1.6-.6a8 8 0 0 1-1.7 1l-.3 1.7h-2.7l-.3-1.7a8 8 0 0 1-1.7-1l-1.6.6-1.3-2.3 1.3-1a7 7 0 0 1 0-2l-1.3-1 1.3-2.3 1.6.6a8 8 0 0 1 1.7-1l.3-1.7h2.7l.3 1.7a8 8 0 0 1 1.7 1l1.6-.6 1.3 2.3-1.3 1a7 7 0 0 1-.1 2Z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8m-8 4h8" /></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Avatar({ initials = "AO", className = "", src = "" }) {
  return <span className={`avatar ${className}`} aria-label="Profile">{src ? <img src={src} alt="" /> : initials}</span>;
}

function WorkspaceApp() {
  const [user, setUser] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [wordResource, setWordResource] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authChecking, setAuthChecking] = useState(true);
  const [page, setPage] = useState("Overview");
  const [dark, setDark] = useState(() => localStorage.getItem("studgr-theme") === "dark");
  const [modal, setModal] = useState("");
  const [groups, setGroups] = useState([]);
  const [group, setGroup] = useState(null);
  const [groupBusy, setGroupBusy] = useState(false);
  const [topicDraft, setTopicDraft] = useState("");
  const [resources, setResources] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch("/api/auth/me", { credentials: "include" });
        if (response.status === 401) return;
        const result = await readApiResponse(response, "Could not check your session.");
        if (active) {
          setUser(result.user);
          if (result.user.isPlatformAdmin) setAdminOpen(true);
        }
      } catch {
        if (active) setAuthError("Couldn’t connect to the account server. Try again once it is available.");
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) {
      setGroups([]);
      setGroup(null);
      setResources([]);
      return;
    }
    let active = true;
    (async () => {
      setGroupBusy(true);
      try {
        const inviteCode = new URLSearchParams(window.location.search).get("invite");
        let preferredId = localStorage.getItem("studgr-group-id");
        if (inviteCode) {
          const joined = await apiRequest(`/api/groups/invite/${encodeURIComponent(inviteCode)}/join`, { method: "POST" });
          preferredId = joined.group._id;
          window.history.replaceState({}, "", window.location.pathname);
        }
        const result = await apiRequest("/api/groups");
        if (!active) return;
        setGroups(result.groups);
        const selected = result.groups.find(item => item._id === preferredId) || result.groups[0];
        if (!selected) {
          setGroup(null);
          return;
        }
        const details = await apiRequest(`/api/groups/${selected._id}`);
        if (!active) return;
        setGroup(details.group);
        localStorage.setItem("studgr-group-id", selected._id);
      } catch (error) {
        if (active) showNotice(apiErrorMessage(error, "Could not load your study groups.", "Couldn’t reach the server to load your study groups."));
      } finally {
        if (active) setGroupBusy(false);
      }
    })();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    setSelectedSubject(group?.subjects?.[0]?.name || "");
    setResources([]);
    if (!group?._id) return;
    let active = true;
    apiRequest(`/api/groups/${group._id}/resources`)
      .then(result => { if (active) setResources(result.resources); })
      .catch(error => {
        if (active) showNotice(apiErrorMessage(error, "Could not load study materials.", "Couldn’t reach the server to load study materials."));
      });
    return () => { active = false; };
  }, [group?._id]);

  async function submitAuth(event) {
    event.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    const formData = new FormData(event.currentTarget);
    const body = Object.fromEntries(formData.entries());
    try {
      const response = await fetch(`/api/auth/${authMode === "signup" ? "register" : "login"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const result = await readApiResponse(response, "Something went wrong. Please try again.");
      setUser(result.user);
      if (result.user.isPlatformAdmin) setAdminOpen(true);
    } catch (error) {
      setAuthError(apiErrorMessage(error, "Something went wrong. Please try again.", "Couldn’t reach the server. Check that the API and MongoDB are running."));
    } finally {
      setAuthBusy(false);
    }
  }

  async function changeAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      const response = await fetch("/api/auth/avatar", { method: "POST", credentials: "include", body: formData });
      const result = await readApiResponse(response, "Something went wrong. Please try again.");
      setUser(result.user);
      showNotice("Profile photo updated.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Something went wrong. Please try again.", "Couldn’t reach the server to save your profile photo."));
    } finally {
      event.target.value = "";
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.get("name") })
      });
      const result = await readApiResponse(response, "Something went wrong. Please try again.");
      setUser(result.user);
      setModal("");
      showNotice("Profile saved.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Something went wrong. Please try again.", "Couldn’t reach the server to save your profile."));
    }
  }

  async function signOut() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      if (!response.ok) throw new Error("Session could not be cleared.");
    } catch {
      showNotice("Could not clear the server session. Please close this browser when finished.");
    }
    setUser(null);
    setModal("");
  }

  async function reloadGroup(groupId = group?._id) {
    const result = await apiRequest("/api/groups");
    setGroups(result.groups);
    const selected = result.groups.find(item => item._id === groupId) || result.groups[0];
    if (!selected) {
      setGroup(null);
      setResources([]);
      return null;
    }
    const details = await apiRequest(`/api/groups/${selected._id}`);
    setGroup(details.group);
    localStorage.setItem("studgr-group-id", selected._id);
    return details.group;
  }

  async function saveGroup(patch) {
    if (!group?._id) return;
    await apiRequest(`/api/groups/${group._id}`, jsonOptions("PATCH", patch));
    await reloadGroup(group._id);
  }

  async function switchGroup(groupId) {
    try {
      const details = await apiRequest(`/api/groups/${groupId}`);
      setGroup(details.group);
      localStorage.setItem("studgr-group-id", groupId);
      setModal("");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not switch study groups.", "Couldn’t reach the server to switch groups."));
    }
  }

  async function administerGroup(action, memberId) {
    if (!group?._id) return;
    const message = action === "rotate"
      ? "Replace the invite link? The old link will stop working."
      : "Remove this member from the group? Their lead assignments will be cleared.";
    if (!window.confirm(message)) return;
    try {
      const base = `/api/groups/${group._id}`;
      await apiRequest(action === "rotate" ? `${base}/invite/rotate` : `${base}/members/${memberId}`, {
        method: action === "rotate" ? "POST" : "DELETE"
      });
      await reloadGroup(group._id);
      showNotice(action === "rotate" ? "Invite link replaced." : "Member removed.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not update the group.", "Couldn’t reach the server to update the group."));
    }
  }

  const nav = [
    { label: "Overview", icon: "home" },
    { label: "Timetable", icon: "calendar" },
    { label: "Subjects", icon: "book" },
    { label: "Study materials", icon: "folder" },
    { label: "Group settings", icon: "settings" }
  ];

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function navigateToPage(nextPage) {
    if (nextPage === "Study materials" && user && group && !canManageMaterials(group, selectedSubject || group.subjects?.[0]?.name, user.id)) {
      const assigned = group.subjects?.find(subject => canManageMaterials(group, subject.name, user.id));
      if (assigned) setSelectedSubject(assigned.name);
    }
    setPage(nextPage);
    setMobileMenu(false);
  }

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("studgr-theme", next ? "dark" : "light");
  }

  async function createGroup(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const description = String(formData.get("description") || "").trim();
    setGroupBusy(true);
    try {
      const result = await apiRequest("/api/groups", jsonOptions("POST", { name, description }));
      await reloadGroup(result.group._id);
      setModal("");
      showNotice("Your study group is ready.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not create the study group.", "Couldn’t reach the server to create the study group."));
    } finally {
      setGroupBusy(false);
    }
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?invite=${encodeURIComponent(group.inviteCode)}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showNotice("Copy the invite link from your browser address bar.");
    }
  }

  async function addTopic(event) {
    event.preventDefault();
    const title = topicDraft.trim();
    if (!title || !activeSubject) return;
    try {
      await saveCurriculum([...(activeSubject.curriculum || []), { title, done: false }]);
      setTopicDraft("");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not add that curriculum topic.", "Couldn’t reach the server to update the curriculum."));
    }
  }

  async function updateTopic(topicId) {
    try {
      if (!activeSubject) return;
      await saveCurriculum(activeSubject.curriculum.map(topic => topic._id === topicId ? { ...topic, done: !topic.done } : topic));
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not update that topic.", "Couldn’t reach the server to update the curriculum."));
    }
  }

  async function saveCurriculum(curriculum) {
    if (!group?._id || !activeSubject?._id) return;
    await apiRequest(`/api/groups/${group._id}/subjects/${activeSubject._id}/curriculum`,
      jsonOptions("PATCH", { curriculum: curriculum.map(({ _id, title, done }) => ({ _id, title, done })) }));
    await reloadGroup(group._id);
  }

  async function addResource(files, topic, subject) {
    if (!files.length) return;
    if (!canManageMaterials(group, subject, user.id)) {
      showNotice("You can only upload materials for your assigned subject.");
      return;
    }
    const formData = new FormData();
    files.forEach(file => formData.append("files", file));
    formData.append("subject", subject);
    formData.append("topic", topic || "General resources");
    try {
      await apiRequest(`/api/groups/${group._id}/resources`, { method: "POST", body: formData });
      const result = await apiRequest(`/api/groups/${group._id}/resources`);
      setResources(result.resources);
      showNotice("Study materials uploaded and shared with your group.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not upload those study materials.", "Couldn’t reach the server to upload study materials."));
    }
  }

  async function removeResource(resource) {
    if (!canManageMaterials(group, resource.subject, user.id)) return;
    if (!window.confirm(`Remove "${resource.name}" from this group?`)) return;
    try {
      await apiRequest(`/api/groups/${group._id}/resources/${resource.id}`, { method: "DELETE" });
      setResources(current => current.filter(item => item.id !== resource.id));
      showNotice("Material removed.");
    } catch (error) {
      showNotice(apiErrorMessage(error, "Could not remove the material.", "Couldn’t reach the server to remove the material."));
    }
  }

  function openResource(resource) {
    const url = `/api/groups/${group._id}/resources/${resource.id}/file`;
    if (resource.mimeType === DOCX_MIME) setWordResource({ resource, url });
    else window.open(url, "_blank", "noopener");
  }

  if (authChecking) return <div className="auth-loading">studgr<span>.</span></div>;
  if (!user) return <AuthScreen mode={authMode} setMode={mode => { setAuthMode(mode); setAuthError(""); }} onSubmit={submitAuth} busy={authBusy} error={authError} />;
  if (adminOpen && user.isPlatformAdmin) return <AdminDashboard onClose={() => setAdminOpen(false)} />;
  if (!group) return <main className="auth-page"><div className="auth-top"><a className="brand" href="#"><span className="brand-mark">s.</span><span>studgr</span></a><a className="study-entry" href="#/study">Study and Learn</a></div><section className="auth-card"><div className="auth-card-heading"><p className="eyebrow">YOUR STUDY SPACE</p><h2>{groupBusy ? "Loading your groups…" : "Create your first study group"}</h2><p>{groupBusy ? "Just a moment." : "Create a free space and invite your people to study together."}</p></div>{!groupBusy && <button className="button button-dark full" onClick={() => setModal("create")}>Create a study group <Icon name="arrow" size={16} /></button>}{user.isPlatformAdmin && <button className="button button-outline full" onClick={() => setAdminOpen(true)}>Admin dashboard</button>}</section>{modal === "create" && <Modal title={modalTitle(modal)} onClose={() => setModal("")}><form className="modal-form" onSubmit={createGroup}><p>Start a focused space for your people. Group creation is free.</p><label>Group name<input name="name" autoFocus required minLength="2" maxLength="80" placeholder="e.g. Sunday Study Club" /></label><label>Short description<textarea name="description" maxLength="500" placeholder="What are you studying together?" rows="3" /></label><button className="button button-dark full" disabled={groupBusy} type="submit">{groupBusy ? "Creating…" : "Create group"} <Icon name="arrow" size={16} /></button></form></Modal>}</main>;

  const groupName = group.name;
  const sessions = (group.timetable || []).map(displaySession);
  const activeSubject = group.subjects?.find(subject => subject.name === selectedSubject) || group.subjects?.[0] || null;
  const topics = activeSubject?.curriculum || [];
  const isOwner = String(group.owner?._id || group.owner) === String(user.id);
  const canEditCurriculum = isOwner || Boolean(activeSubject?.lead && String(activeSubject.lead?._id || activeSubject.lead) === String(user.id));
  const initials = user.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <a className="brand" href="#" onClick={event => event.preventDefault()} aria-label="studgr home">
          <span className="brand-mark">s.</span><span>studgr</span>
        </a>
        <div className="side-label">YOUR SPACE</div>
        <button className="group-switcher" onClick={() => setModal("switch")}>
          <span className="group-icon">{groupName.slice(0, 1).toUpperCase()}</span>
          <span className="switcher-copy"><strong>{groupName}</strong><small>{group.members?.length || 0} members</small></span>
          <span className="chevron">⌄</span>
        </button>
        <div className="side-label nav-label">STUDY ROOM</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-item study-nav-link" href="#/study"><Icon name="book" size={17} /><span>Study and Learn</span></a>
          {nav.map(item => (
            <button key={item.label} className={`nav-item ${page === item.label ? "active" : ""}`} onClick={() => navigateToPage(item.label)}>
              <Icon name={item.icon} size={17} /><span>{item.label}</span>
              {item.label === "Timetable" && <span className="nav-dot" />}
            </button>
          ))}
          <div className="mobile-more-wrap">
            <button className={`nav-item mobile-more ${mobileMenu ? "active" : ""}`} aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}><Icon name="menu" size={17} /><span>More</span></button>
            {mobileMenu && <div className="mobile-more-menu"><button className={`nav-item ${page === nav[4].label ? "active" : ""}`} onClick={() => { setPage(nav[4].label); setMobileMenu(false); }}><Icon name={nav[4].icon} size={17} /><span>{nav[4].label}</span></button></div>}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="invite-card">
            <div className="invite-symbol"><Icon name="users" size={18} /></div>
            <strong>Good things are better shared.</strong>
            <p>Your group has room for everyone. Invite a friend to join in.</p>
            <button className="text-button" onClick={() => setModal("invite")}>Invite members <Icon name="arrow" size={15} /></button>
          </div>
          <button className="theme-toggle" onClick={toggleTheme}><Icon name={dark ? "sun" : "moon"} size={17} /><span>{dark ? "Light appearance" : "Dark appearance"}</span><span className={`switch ${dark ? "on" : ""}`} /></button>
          <button className="profile-button" onClick={() => setModal("profile")}>
            <Avatar initials={initials} src={user.avatarUrl} /><span><strong>{user.name}</strong><small>{isOwner ? "Group owner" : "Group member"}</small></span><span className="more">···</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>{groupName}</span><span className="slash">/</span><strong>{page}</strong></div>
          <div className="top-actions">
            {user.isPlatformAdmin && <button className="button button-outline" onClick={() => setAdminOpen(true)}>Admin dashboard</button>}
            <button className="today-pill" onClick={() => setPage("Timetable")}><span className="live-dot" /> Study plan <strong>{sessions.length} sessions</strong></button>
            <button className="icon-button appearance-button" onClick={toggleTheme} aria-label={dark ? "Switch to light appearance" : "Switch to dark appearance"}><Icon name={dark ? "sun" : "moon"} size={17} /></button>
            <button className="icon-button notification-button" aria-label="Enable study reminders" onClick={async () => {
              if (!("Notification" in window)) return showNotice("This browser does not support notifications.");
              const permission = await Notification.requestPermission();
              showNotice(permission === "granted" ? "Notification permission granted. Timed reminders need push-service setup." : "Notifications are turned off in your browser.");
            }}><Icon name="bell" size={18} /><i /></button>
            <button className="mobile-profile" onClick={() => setModal("profile")}><Avatar initials={initials} src={user.avatarUrl} /></button>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && <Overview
            groupName={groupName}
            onNavigate={setPage}
            onInvite={() => setModal("invite")}
            topics={topics}
            userName={user.name}
            sessions={sessions}
            memberCount={group.members?.length || 0}
            members={group.members || []}
            subjectName={activeSubject?.name || "Your subject"}
            onNotice={showNotice}
          />}
          {page === "Timetable" && <Timetable sessions={sessions} onCreate={() => setModal("schedule")} canEdit={isOwner} />}
          {page === "Subjects" && <Subjects group={group} selected={selectedSubject} setSelected={setSelectedSubject} topics={topics} topicDraft={topicDraft} setTopicDraft={setTopicDraft} addTopic={addTopic} updateTopic={updateTopic} canEdit={canEditCurriculum} />}
          {page === "Study materials" && <Materials resources={resources} topics={topics} subjects={group.subjects || []} selectedSubject={selectedSubject || activeSubject?.name || ""} setSelectedSubject={setSelectedSubject} canManage={canManageMaterials(group, selectedSubject || activeSubject?.name, user.id)} onUpload={addResource} onRemove={removeResource} onOpen={openResource} />}
          {page === "Group settings" && <Settings group={group} groupName={groupName} onInvite={() => setModal("invite")} onCreate={() => setModal("schedule")} onSave={saveGroup} onNotice={showNotice} canEdit={isOwner} onAdmin={administerGroup} />}
        </div>
      </main>

      {modal && <Modal title={modalTitle(modal)} onClose={() => setModal("")}>
        {modal === "create" && <form className="modal-form" onSubmit={createGroup}>
          <p>Start a focused space for your people. Group creation is free.</p>
          <label>Group name<input name="name" autoFocus required minLength="2" maxLength="80" placeholder="e.g. Sunday Study Club" /></label>
          <label>Short description <textarea name="description" maxLength="500" placeholder="What are you studying together?" rows="3" /></label>
          <button className="button button-dark full" type="submit" disabled={groupBusy}>{groupBusy ? "Creating…" : "Create group"} <Icon name="arrow" size={16} /></button>
        </form>}
        {modal === "invite" && <div className="modal-form">
          <p>Share this link with anyone you’d like to study with.</p>
          <div className="invite-url"><span>{`${window.location.origin}/?invite=${group.inviteCode}`}</span><button className="button button-dark" onClick={copyInvite}><Icon name="link" size={15} />{copied ? "Copied" : "Copy link"}</button></div>
          <div className="invite-footnote"><Icon name="users" size={16} /> Anyone with the link can join this group.</div>
        </div>}
        {modal === "schedule" && <ScheduleForm group={group} onSave={async session => {
          try {
            await saveGroup({ timetable: serializeTimetable([...group.timetable, session]) });
            setModal("");
            showNotice("Study session added to the timetable.");
          } catch (error) {
            showNotice(apiErrorMessage(error, "Could not add that session.", "Couldn’t reach the server to update the timetable."));
          }
        }} />}
        {modal === "profile" && <form className="modal-form profile-edit" onSubmit={saveProfile}>
          <div className="profile-preview"><Avatar initials={initials} className="large-avatar" src={user.avatarUrl} /><label className="button button-outline">Change photo<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={changeAvatar} /></label></div>
          <label>Full name<input name="name" defaultValue={user.name} minLength="2" maxLength="80" required /></label>
          <label>Email address<input type="email" defaultValue={user.email} readOnly /></label>
          <button className="button button-dark full" type="submit">Save profile</button>
          <button className="text-button signout" type="button" onClick={signOut}>Sign out</button>
        </form>}
        {modal === "switch" && <div className="modal-form switch-groups">
          <p>Your study groups.</p>{groups.map(item => <button className="group-option" key={item._id} onClick={() => switchGroup(item._id)}><span className="group-icon">{item.name.slice(0, 1).toUpperCase()}</span><span><strong>{item.name}</strong><small>{item.members?.length || 0} members</small></span>{item._id === group._id && <Icon name="check" size={18} />}</button>)}
        </div>}
      </Modal>}
      {notice && <div className="toast" role="status">{notice}</div>}
      {wordResource && <WordPreview {...wordResource} onClose={() => setWordResource(null)} />}
    </div>
  );
}

function modalTitle(name) {
  return ({ create: "Create a study group", invite: "Invite your people", schedule: "Add a study session", profile: "Your profile", switch: "Your study groups" })[name] || "";
}

function AuthScreen({ mode, setMode, onSubmit, busy, error }) {
  const isSignup = mode === "signup";
  return <main className="auth-page">
    <div className="auth-top"><a className="brand" href="#" onClick={event => event.preventDefault()}><span className="brand-mark">s.</span><span>studgr</span></a><a className="study-entry" href="#/study">Study and Learn</a></div>
    <div className="auth-body">
      <section className="auth-story"><p className="eyebrow">A QUIETER KIND OF STUDY SPACE</p><h1>Make room<br />for progress.</h1><p>Bring your people, find your rhythm, and make learning a little less lonely.</p><div className="auth-note"><span className="auth-note-mark">✳</span><span>Little by little,<br />a little becomes a lot.</span><small>— Tanzanian proverb</small></div></section>
      <section className="auth-card">
        <div className="auth-card-heading"><p className="eyebrow">{isSignup ? "YOUR STUDY SPACE STARTS HERE" : "WELCOME BACK"}</p><h2>{isSignup ? "Create your profile" : "Sign in to studgr"}</h2><p>{isSignup ? "It’s easier to show up when you show up together." : "Your group is right where you left it."}</p></div>
        <form className="auth-form" onSubmit={onSubmit}>
          {isSignup && <label>Your name<input name="name" autoComplete="name" minLength="2" maxLength="80" required placeholder="e.g. Amara Okafor" /></label>}
          <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} minLength={isSignup ? 10 : undefined} required placeholder={isSignup ? "At least 10 characters" : "Your password"} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark full auth-submit" type="submit" disabled={busy}>{busy ? "One moment…" : isSignup ? "Create my profile" : "Sign in"} <Icon name="arrow" size={16} /></button>
        </form>
        <p className="auth-switch">{isSignup ? "Already have an account?" : "New to studgr?"} <button onClick={() => setMode(isSignup ? "login" : "signup")}>{isSignup ? "Sign in" : "Create a profile"}</button></p>
        <div className="auth-security"><span><Icon name="check" size={13} /></span> Your password is hashed and never stored in plain text.</div>
      </section>
    </div>
    <footer className="auth-footer"><span>© {new Date().getFullYear()} studgr</span><span>A little progress, together.</span></footer>
  </main>;
}

function Overview({ groupName, onNavigate, onInvite, topics, userName, sessions, memberCount, members, subjectName, onNotice }) {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(() => Number(localStorage.getItem("studgr-focus-minutes") || 0));
  useEffect(() => {
    if (!timerRunning) return undefined;
    const timer = window.setInterval(() => setSecondsLeft(current => {
      if (current <= 1) {
        setTimerRunning(false);
        setFocusMinutes(total => {
          const next = total + 25;
          localStorage.setItem("studgr-focus-minutes", String(next));
          return next;
        });
        onNotice("Focus block complete. Take a short break before your next one.");
        return 25 * 60;
      }
      return current - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning, onNotice]);
  const timerLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
  return <>
    <div className="welcome-row">
      <div><p className="eyebrow">{new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toUpperCase()} <span className="eyebrow-line" /></p><h1>A good day to<br className="mobile-break" /> make progress.</h1><p className="welcome-copy">Small steps, shared momentum. Welcome back, {userName.split(" ")[0]}.</p></div>
    </div>

    <section className="hero-card">
      <div className="hero-copy"><span className="subtle-label">YOUR STUDY ROOM</span><h2>{groupName}</h2><p>A little progress each day adds up to big results.</p>
        <div className="hero-meta"><span><Icon name="users" size={16} /> {memberCount} studying together</span><span className="meta-divider" /><span><Icon name="calendar" size={16} /> {sessions.length} sessions this week</span></div>
        <button className="hero-link" onClick={onInvite}>Invite someone in <Icon name="arrow" size={15} /></button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="art-book"><div className="book-page"><span /><span /><span /><span /></div><div className="book-cover" /></div>
        <div className="art-spark">✳</div><div className="art-note">show up<br />for yourself</div>
      </div>
    </section>

    <div className="section-heading"><div><p className="eyebrow">YOUR WEEK, AT A GLANCE</p><h2>Study in good company.</h2></div><button className="subtle-link" onClick={() => onNavigate("Timetable")}>View group timetable <Icon name="arrow" size={15} /></button></div>
    <section className="week-card">
      <div className="week-top"><span className="week-range">{weekRange()}</span><div className="week-legend"><span><i className="legend-dot lavender" /> Your sessions</span><span><i className="legend-dot peach" /> Group sessions</span></div></div>
      <div className="session-list">{sessions.slice(0, 4).map((session, index) => <div className="session-row" key={`${session.day}-${index}`}>
        <div className="day-label">{session.day}<small>{weekDate(dayIndex(session.day))}</small></div><div className="session-time"><Icon name="clock" size={14} />{session.time}</div>
        <div className={`session-subject ${session.color}`}><span className="subject-mark" /> <strong>{session.subject}</strong><small>with {session.lead}</small></div>
        <button className="session-open" onClick={() => onNavigate("Timetable")} aria-label={`View ${session.subject} session`}><Icon name="arrow" size={16} /></button>
      </div>)}</div>
    </section>

    <div className="lower-grid">
      <section className="panel progress-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR CURRICULUM</p><h3>{subjectName}</h3></div><span className="role-chip">Group subject</span></div>
        <p className="panel-copy">A clear plan makes learning feel lighter. Keep your curriculum moving.</p>
        <div className="progress-track"><span style={{ width: `${topics.length ? Math.round(topics.filter(topic => topic.done).length / topics.length * 100) : 0}%` }} /></div>
        <div className="progress-meta"><span>{topics.filter(topic => topic.done).length} of {topics.length} topics covered</span><button className="subtle-link" onClick={() => onNavigate("Subjects")}>Open curriculum <Icon name="arrow" size={14} /></button></div>
      </section>
      <section className="panel focus-panel"><div className="panel-heading"><div><p className="eyebrow">FOCUS TIME</p><h3>A short study sprint</h3></div><span className="focus-count">{focusMinutes} min focused</span></div>
        <p className="panel-copy">Try one distraction-free 25-minute block, then pause for a break.</p>
        <div className="focus-controls"><strong className="focus-clock" aria-live="polite">{timerLabel}</strong><div><button className="button button-dark" onClick={() => setTimerRunning(!timerRunning)}>{timerRunning ? "Pause" : "Start focus"}</button><button className="focus-reset" onClick={() => { setTimerRunning(false); setSecondsLeft(25 * 60); }}>Reset</button></div></div>
      </section>
      <section className="panel members-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR PEOPLE</p><h3>Good company</h3></div><button className="icon-button small" onClick={() => onNavigate("Group settings")} aria-label="Group settings"><Icon name="users" size={17} /></button></div>
        <div className="member-stack">{members.slice(0, 4).map(member => <Avatar key={member._id} initials={member.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()} />)}{memberCount > 4 && <span className="avatar extra-members">+{memberCount - 4}</span>}</div>
        <p className="members-caption">{memberCount} curious {memberCount === 1 ? "mind" : "minds"}, learning together.</p><button className="text-button" onClick={onInvite}>Invite a member <Icon name="arrow" size={15} /></button>
      </section>
    </div>
  </>;
}

function Timetable({ sessions, onCreate, canEdit }) {
  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  return <div className="page-section">
    <div className="page-title-row"><div><p className="eyebrow">THE PLAN WE SHARE</p><h1>Group timetable</h1><p className="welcome-copy">A little structure makes room for a lot of learning.</p></div>{canEdit && <button className="button button-dark" onClick={onCreate}><Icon name="plus" size={16} /> Add a session</button>}</div>
    <div className="timetable-card"><div className="timetable-caption"><strong>Weekly sessions</strong><span>{weekRange()}</span></div><div className="timetable-grid">
      {days.map((day, index) => <div className="timetable-day" key={day}><div className="timetable-day-heading">{day}<small>{weekDate(index)}</small></div>{sessions.filter(session => session.day === day.slice(0, 3)).map((session, sessionIndex) => <article className={`timetable-event ${session.color}`} key={sessionIndex}><span className="event-time">{session.time}</span><strong>{session.subject}</strong><small>Led by {session.lead}</small></article>)}</div>)}
      </div><div className="empty-day-note"><Icon name="sun" size={16} /> Keep the week balanced: plan focused sessions and make room for rest.</div></div>
    <p className="timetable-note"><Icon name="bell" size={16} /> Subject leads can enable device reminders for their sessions.</p>
  </div>;
}

function Subjects({ group, selected, setSelected, topics, topicDraft, setTopicDraft, addTopic, updateTopic, canEdit }) {
  const subjects = group.subjects || [];
  const active = subjects.find(subject => subject.name === selected) || subjects[0];
  return <div className="page-section">
    <div className="page-title-row"><div><p className="eyebrow">LEARN TOGETHER</p><h1>Subjects & curriculum</h1><p className="welcome-copy">See what’s being taught, and what’s coming up next.</p></div></div>
    <div className="subject-layout"><aside className="subject-list">{subjects.map((subject, index) => <button key={subject._id} className={`subject-choice ${selected === subject.name ? "selected" : ""}`} onClick={() => setSelected(subject.name)}><span className={`subject-dot ${["lavender", "peach", "sage", "blue"][index % 4]}`} /><span><strong>{subject.name}</strong><small>{subject.lead?.name || "No lead assigned"}</small></span><Icon name="arrow" size={15} /></button>)}</aside>
      <section className="curriculum-panel">{active ? <><div className="curriculum-heading"><div><span className="subject-dot lavender" /><p className="eyebrow">SUBJECT CURRICULUM</p><h2>{active.name}</h2><p>Led by {active.lead?.name || "No lead assigned"}</p></div><span className="role-chip">{canEdit ? "Group owner" : "Group subject"}</span></div>
        <div className="topic-progress"><div className="progress-track"><span style={{ width: `${topics.length ? Math.round(topics.filter(topic => topic.done).length / topics.length * 100) : 0}%` }} /></div><span>{topics.filter(topic => topic.done).length}/{topics.length} covered</span></div>
        <div className="topic-list">{topics.map((topic, index) => <label className={`topic-row ${topic.done ? "completed" : ""}`} key={topic._id}><input type="checkbox" disabled={!canEdit} checked={topic.done} onChange={() => updateTopic(topic._id)} /><span className="custom-check"><Icon name="check" size={13} /></span><span>{topic.title}</span><small>Topic {String(index + 1).padStart(2, "0")}</small></label>)}</div>
        {canEdit && <form className="add-topic-form" onSubmit={addTopic}><input value={topicDraft} onChange={event => setTopicDraft(event.target.value)} placeholder="Add a topic to the curriculum…" aria-label="New curriculum topic" /><button className="button button-dark" type="submit"><Icon name="plus" size={15} /> Add topic</button></form>}
      </> : <div className="subject-readonly"><p>No subjects yet. The group owner can add subjects in Group settings.</p></div>}
      </section>
    </div>
  </div>;
}

function Materials({ resources, topics, subjects, selectedSubject, setSelectedSubject, canManage, onUpload, onRemove, onOpen }) {
  const fileInput = useRef(null);
  const [topic, setTopic] = useState("General resources");
  const [uploading, setUploading] = useState(false);
  useEffect(() => { setTopic("General resources"); }, [selectedSubject]);
  const visibleResources = resources.filter(resource => resource.subject === selectedSubject);
  const groups = [...new Set([...topics.map(topic => topic.title), ...visibleResources.map(resource => resource.topic)])];
  return <div className="page-section">
    <div className="page-title-row"><div><p className="eyebrow">EVERYONE CAN LEARN FROM THESE</p><h1>Study materials</h1><p className="welcome-copy">Notes and resources, kept close to the topics they belong to.</p></div>
      {canManage && <><button className="button button-dark" type="button" disabled={uploading || !selectedSubject} onClick={() => fileInput.current?.click()}><Icon name="upload" size={16} /> {uploading ? "Uploading…" : "Add materials"}</button>
        <input ref={fileInput} type="file" accept=".pdf,.docx,image/jpeg,image/png,image/webp" multiple hidden onChange={async event => {
          const input = event.currentTarget;
          const files = Array.from(input.files || []);
          input.value = "";
          if (!files.length || !canManage) return;
          setUploading(true);
          try { await onUpload(files, topic, selectedSubject); } finally { setUploading(false); }
        }} /></>}
    </div>
    <div className="materials-filter"><label className="resource-topic-select"><span>Subject</span><select value={selectedSubject} onChange={event => setSelectedSubject(event.target.value)}>{subjects.map(subject => <option key={subject._id}>{subject.name}</option>)}</select></label>
      {canManage && <label className="resource-topic-select"><span>File topic</span><select value={topic} onChange={event => setTopic(event.target.value)}><option>General resources</option>{topics.map(item => <option key={item._id}>{item.title}</option>)}</select></label>}
      <span className="filter-label">{canManage ? "Shared with all group members" : "View only for this subject"}</span></div>
    {!subjects.length && <p className="no-resources">No subjects yet. The group owner can add subjects in Group settings.</p>}
    <div className="materials-groups">{groups.map(topic => {
      const items = visibleResources.filter(resource => resource.topic === topic);
      return <section className="material-topic" key={topic}><div className="material-topic-heading"><span className="topic-number">{String(groups.indexOf(topic) + 1).padStart(2, "0")}</span><div><h3>{topic}</h3><span>{items.length} {items.length === 1 ? "resource" : "resources"}</span></div></div>
        {items.length ? <div className="resource-grid">{items.map(resource => {
          const type = resource.mimeType === "application/pdf" ? "pdf" : resource.mimeType === DOCX_MIME ? "docx" : "image";
          const meta = `${type === "pdf" ? "PDF" : type === "docx" ? "Word" : "Image"} · ${(resource.size / 1024 / 1024).toFixed(1)} MB`;
          return <article className="resource-card" key={resource.id}><div className={`resource-icon ${type}`}><Icon name={type === "image" ? "sun" : "file"} size={20} /></div><div className="resource-copy"><strong>{resource.name}</strong><small>{meta}</small></div><button className="icon-button small" aria-label={`Open ${resource.name}`} onClick={() => onOpen(resource)}>↗</button>{canManage && <button className="icon-button small" aria-label={`Remove ${resource.name}`} title="Remove material" onClick={() => onRemove(resource)}>×</button>}</article>;
        })}</div> : <p className="no-resources">No materials for this topic yet.</p>}
      </section>;
    })}</div>
  </div>;
}

function Settings({ group, groupName, onInvite, onCreate, onSave, onNotice, canEdit, onAdmin }) {
  const [subjectDraft, setSubjectDraft] = useState("");
  const [nameDraft, setNameDraft] = useState(groupName);
  const [descriptionDraft, setDescriptionDraft] = useState(group.description || "");
  const subjects = group.subjects || [];
  const members = group.members || [];

  useEffect(() => {
    setNameDraft(groupName);
    setDescriptionDraft(group.description || "");
  }, [group._id, groupName, group.description]);

  async function save(patch, message) {
    try {
      await onSave(patch);
      onNotice(message);
      return true;
    } catch (error) {
      onNotice(error instanceof ApiResponseError ? error.message : "Could not save group settings. Please try again.");
      return false;
    }
  }

  async function addSubject(event) {
    event.preventDefault();
    const name = subjectDraft.trim();
    if (!name || subjects.some(subject => subject.name.toLowerCase() === name.toLowerCase())) return;
    if (await save({ subjects: serializeSubjects([...subjects, { name, lead: group.owner?._id || group.owner, curriculum: [] }]) }, "Subject added.")) {
      setSubjectDraft("");
    }
  }

  return <div className="page-section">
    <div className="page-title-row"><div><p className="eyebrow">MAKE IT YOUR OWN</p><h1>Group settings</h1><p className="welcome-copy">Shape how {groupName} learns together.</p></div><button className="button button-outline" onClick={onInvite}><Icon name="users" size={16} /> Invite members</button></div>
    <div className="settings-layout">
      <section className="settings-card"><div className="settings-heading"><span className="settings-icon"><Icon name="book" size={18} /></span><div><h3>Subject leads</h3><p>Choose who’ll guide each subject.</p></div></div>
        {subjects.map((subject, index) => <label className="assignment-row" key={subject._id}><span><i className={`subject-dot ${["lavender", "peach", "sage", "blue"][index % 4]}`} />{subject.name}</span><select disabled={!canEdit} value={subject.lead?._id || subject.lead || ""} onChange={event => {
          const next = subjects.map(item => item._id === subject._id ? { ...item, lead: event.target.value || null } : item);
          save({ subjects: serializeSubjects(next) }, "Subject lead updated.");
        }}><option value="">No lead</option>{members.map(member => <option key={member._id} value={member._id}>{member.name}</option>)}</select></label>)}
        {canEdit && <form className="add-subject-form" onSubmit={addSubject}>
          <input value={subjectDraft} onChange={event => setSubjectDraft(event.target.value)} maxLength="80" placeholder="Add a custom subject…" aria-label="Custom subject name" />
          <button className="button button-outline" type="submit"><Icon name="plus" size={14} /> Add</button>
        </form>}
        <div className="settings-help">Subject leads can create a topic-by-topic curriculum and share files with the group.</div>
      </section>
      <section className="settings-card timetable-settings"><div className="settings-heading"><span className="settings-icon"><Icon name="calendar" size={18} /></span><div><h3>Group timetable</h3><p>Give your study sessions a rhythm.</p></div></div>
        <div className="setting-status"><span className="status-indicator" /><span><strong>{group.timetable.length ? "Timetable is set up" : "No sessions scheduled"}</strong><small>{group.timetable.length} {group.timetable.length === 1 ? "session" : "sessions"} scheduled</small></span></div>{canEdit && <button className="button button-outline full" onClick={onCreate}>Add a session <Icon name="arrow" size={15} /></button>}
      </section>
      <section className="settings-card group-details"><div className="settings-heading"><span className="settings-icon"><Icon name="users" size={18} /></span><div><h3>Group details</h3><p>Basics for your study room.</p></div></div><label className="detail-label">Group name<input value={nameDraft} maxLength="80" disabled={!canEdit} onChange={event => setNameDraft(event.target.value)} /></label><label className="detail-label">Description<textarea value={descriptionDraft} maxLength="500" disabled={!canEdit} onChange={event => setDescriptionDraft(event.target.value)} /></label><div className="detail-row"><span>Members</span><strong>{members.length}</strong></div><div className="detail-row"><span>Group owner</span><strong>{group.owner?.name || "Group owner"}</strong></div>{canEdit && <button className="button button-dark full" onClick={() => save({ name: nameDraft, description: descriptionDraft }, "Group settings saved.")}>Save changes</button>}</section>
      <section className="settings-card invite-settings"><div className="settings-heading"><span className="settings-icon"><Icon name="link" size={18} /></span><div><h3>Invite your group</h3><p>Share a link with your classmates.</p></div></div><div className="member-stack compact">{members.slice(0, 4).map(member => <Avatar key={member._id} initials={member.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()} />)}{members.length > 4 && <span className="avatar extra-members">+{members.length - 4}</span>}</div><button className="button button-outline full" onClick={onInvite}>Share group invite <Icon name="arrow" size={15} /></button></section>
      <section className="settings-card"><div className="settings-heading"><span className="settings-icon"><Icon name="users" size={18} /></span><div><h3>Group members</h3><p>Manage membership and invite access.</p></div></div>
        {members.map(member => <div className="assignment-row" key={member._id}><span>{member.name}</span>
          {String(member._id) === String(group.owner?._id || group.owner) ? <small>Owner</small> :
            canEdit && <button className="button button-outline" onClick={() => onAdmin("remove", member._id)}>Remove</button>}
        </div>)}
        {canEdit && <button className="button button-outline full" onClick={() => onAdmin("rotate")}>Replace invite link</button>}
      </section>
    </div>
  </div>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div className="modal-heading"><h2 id="modal-heading">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" size={19} /></button></div>{children}</section>
  </div>;
}

function ScheduleForm({ onSave, group }) {
  const [timeError, setTimeError] = useState("");
  return <form className="modal-form" onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const day = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].indexOf(String(form.get("day")));
    const start = String(form.get("startTime"));
    const end = String(form.get("endTime"));
    if (end <= start) {
      setTimeError("End time must be after start time.");
      return;
    }
    setTimeError("");
    onSave({
      day,
      subject: String(form.get("subject")).trim(),
      startTime: start,
      endTime: end,
      lead: String(form.get("lead") || "") || null
    });
  }}>
    <p>Set a subject, when you’ll meet, and who’ll be leading.</p>
    <label>Subject{group.subjects.length ? <select name="subject" required defaultValue=""><option value="" disabled>Choose subject</option>{group.subjects.map(subject => <option key={subject._id}>{subject.name}</option>)}</select> : <input name="subject" required maxLength="80" placeholder="e.g. Biology" />}</label>
    <div className="form-two"><label>Day<select name="day" defaultValue="" required><option value="" disabled>Choose day</option>{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => <option key={day}>{day}</option>)}</select></label><label>Subject lead<select name="lead"><option value="">No lead</option>{group.members.map(member => <option key={member._id} value={member._id}>{member.name}</option>)}</select></label></div>
    <div className="form-two"><label>Start time<input name="startTime" type="time" required /></label><label>End time<input name="endTime" type="time" required /></label></div>
    {timeError && <p className="auth-error" role="alert">{timeError}</p>}
    <button className="button button-dark full" type="submit">Save session</button>
  </form>;
}
