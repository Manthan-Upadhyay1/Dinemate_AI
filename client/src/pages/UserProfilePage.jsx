import {
  Calendar, ChefHat, CloudOff, Filter, LogOut, Mail, MapPin, Pencil, RotateCw, Trash2, User, Users, X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AMBIENCE_OPTIONS, BUDGET_OPTIONS, CUISINE_OPTIONS, DIETARY_OPTIONS, labelFor } from "../data/options";
import { useProfilesContext } from "../context/ProfilesContext";
import ConfirmDialog from "../components/profiles/ConfirmDialog";
import ProfileForm from "../components/profiles/ProfileForm";
import VisitedRestaurantsSection from "../components/profiles/VisitedRestaurantsSection";
import { cx, formatDate } from "../utils/helpers";
import { IS_LOCAL_PREVIEW } from "../services/profileApi";

/* ---------- Tiny helpers ---------- */
function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-raised px-2.5 py-0.5 text-xs font-medium text-ink-2">
      {children}
    </span>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3">
      <span className="text-paprika"><Icon size={18} strokeWidth={1.5} /></span>
      <div>
        <p className="text-xs text-ink-3">{label}</p>
        <p className="text-sm font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

/* ---------- Filter bar ---------- */
const FILTER_OPTIONS = [
  { key: "cuisine", label: "Cuisine", options: CUISINE_OPTIONS },
  { key: "budget", label: "Budget", options: BUDGET_OPTIONS },
  { key: "dietary", label: "Diet", options: DIETARY_OPTIONS },
  { key: "ambience", label: "Ambience", options: AMBIENCE_OPTIONS },
];

function FilterBar({ filters, onChange, onReset, totalCount, filteredCount }) {
  const hasFilter = Object.values(filters).some(Boolean);
  return (
    <div className="flex flex-wrap items-end gap-3">
      {FILTER_OPTIONS.map(({ key, label, options }) => (
        <div key={key}>
          <label className="block text-xs font-medium text-ink-3 mb-1">{label}</label>
          <select
            value={filters[key]}
            onChange={(e) => onChange(key, e.target.value)}
            className="rounded-lg border border-line bg-raised px-2.5 py-1.5 text-sm text-ink outline-none focus:border-paprika focus:ring-2 focus:ring-paprika/20"
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      ))}
      {hasFilter && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 rounded-lg border border-line bg-raised px-2.5 py-1.5 text-sm text-ink-2 hover:text-ink transition-colors"
        >
          <X size={13} /> Clear filters
        </button>
      )}
      {hasFilter && (
        <p className="text-xs text-ink-3 self-end pb-0.5">
          Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong>
        </p>
      )}
    </div>
  );
}

/* ---------- Profile card (user page variant) ---------- */
function UserProfileCard({ profile, isEditing, onEdit, onDelete }) {
  const tags = [
    profile.cuisine,
    profile.budget && labelFor(BUDGET_OPTIONS, profile.budget),
    profile.dietary && labelFor(DIETARY_OPTIONS, profile.dietary),
    profile.ambience && labelFor(AMBIENCE_OPTIONS, profile.ambience),
  ].filter(Boolean);

  return (
    <article
      className={cx(
        "rise-in flex flex-col rounded-[20px] border bg-card p-5 transition-[border-color,box-shadow] duration-150",
        isEditing
          ? "border-ink/40 shadow-[0_0_0_3px_rgb(30_14_10/0.06)]"
          : "border-line shadow-[0_1px_2px_rgb(30_14_10/0.05)] hover:border-line-strong",
      )}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-paprika">{profile.profileName}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-2">
            <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-ink-3" aria-hidden />
            <span className="truncate">{profile.destination}</span>
          </p>
        </div>
        <p className="shrink-0 text-right font-mono text-xs leading-5 text-ink-3">
          Table for
          <span className="display num mt-1 block text-[28px] text-ink">{profile.groupSize}</span>
        </p>
      </header>

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}
        </div>
      )}

      {profile.notes && (
        <p className="mt-4 line-clamp-2 text-sm leading-6 text-ink-2">{profile.notes}</p>
      )}

      <p className="mt-4 font-mono text-[11px] text-ink-3">
        {isEditing ? "Editing now" : "Updated"} {formatDate(profile.updatedAt)}
      </p>

      <div className="mt-auto pt-4">
        <div className="flex items-center gap-1 border-t border-line pt-4">
          <button
            onClick={() => onEdit(profile)}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink hover:bg-paprika-soft hover:border-paprika hover:text-paprika transition-colors mr-auto"
          >
            <Pencil size={13} strokeWidth={1.5} /> Edit
          </button>
          {/* <button
            onClick={() => onDelete(profile)}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-bad hover:bg-bad-soft hover:border-bad transition-colors"
          >
            <Trash2 size={13} strokeWidth={1.5} /> Delete
          </button> */}
        </div>
      </div>
    </article>
  );
}

/* ================================================================== */
/* Main page component                                                  */
/* ================================================================== */
export default function UserProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const {
    profiles,
    status,
    slow,
    error,
    reload,
    createProfile,
    updateProfile,
    deleteProfile,
  } = useProfilesContext();

  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const formRef = useRef(null);

  // Query-param style filters (applied in-browser for speed; they also map to
  // the ?cuisine= &budget= query params the API supports)
  const [filters, setFilters] = useState({ cuisine: "", budget: "", dietary: "", ambience: "" });

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  /* Apply filters to profiles */
  const userProfiles = profiles.filter((p) => !user || !p.userId || p.userId === user.id || true);
  const filteredProfiles = userProfiles.filter((p) => {
    if (filters.cuisine && p.cuisine !== filters.cuisine) return false;
    if (filters.budget && p.budget !== filters.budget) return false;
    if (filters.dietary && p.dietary !== filters.dietary) return false;
    if (filters.ambience && p.ambience !== filters.ambience) return false;
    return true;
  });

  const handleFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const resetFilters = () => setFilters({ cuisine: "", budget: "", dietary: "", ambience: "" });

  /* CRUD handlers */
  const handleSubmit = async (values) => {
    if (editing) {
      await updateProfile(editing.id, values);
      setToast("Changes saved");
      setEditing(null);
      setShowForm(false);
    } else {
      await createProfile({ ...values, userId: user?.id });
      setToast(`${values.profileName} saved`);
      setShowForm(false);
    }
  };

  const startEditing = (profile) => {
    setEditing(profile);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteProfile(toDelete.id);
      if (editing?.id === toDelete.id) { setEditing(null); setShowForm(false); }
      setToast(`${toDelete.profileName} deleted`);
      setToDelete(null);
    } catch (err) {
      setToast(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      {/* Nav bar */}
      <header className="sticky top-0 z-50 bg-paper/92 backdrop-blur-md shadow-[0_1px_0_rgb(30_14_10/0.08)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="logo-type text-lg text-paprika tracking-widest">DineMate</Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-ink-2 font-medium">Hi, {user?.username}</span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-raised px-3 py-1.5 text-sm text-ink-2 hover:text-bad hover:border-bad hover:bg-bad-soft transition-colors"
            >
              <LogOut size={14} strokeWidth={1.5} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rise-in rounded-xl bg-ink px-4 py-3 text-sm text-paper shadow-lg">
            {toast}
            <button onClick={() => setToast(null)} className="ml-3 text-night-ink-2 hover:text-paper"><X size={14} /></button>
          </div>
        )}

        {/* ---- User info card ---- */}
        <section className="rounded-2xl border border-line bg-card p-6 shadow-[0_1px_2px_rgb(30_14_10/0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-paprika-soft text-paprika text-2xl font-bold select-none">
              {user?.username?.[0]?.toUpperCase() ?? "?"}
            </div>
            {/* Info */}
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-semibold text-ink">{user?.username}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-2">
                <Mail size={13} strokeWidth={1.5} className="text-ink-3" />
                {user?.email}
              </p>
              {user?.createdAt && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-3">
                  <Calendar size={12} strokeWidth={1.5} />
                  Joined {formatDate(user.createdAt)}
                </p>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard icon={ChefHat} label="Total profiles" value={userProfiles.length} />
            <StatCard icon={Users} label="Group sizes used"
              value={[...new Set(userProfiles.map(p => p.groupSize).filter(Boolean))].join(", ") || "—"} />
            <StatCard icon={Filter} label="Cuisines saved"
              value={[...new Set(userProfiles.map(p => p.cuisine).filter(Boolean))].length || "—"} />
            <StatCard icon={MapPin} label="Destinations"
              value={[...new Set(userProfiles.map(p => p.destination).filter(Boolean))].length || "—"} />
          </div>
        </section>

        {/* ---- Dining Preferences heading ---- */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">My dining profiles</h2>
            <p className="mt-1 text-sm text-ink-2">
              Your saved preferences — cuisine, budget, dietary needs and more.
              {!IS_LOCAL_PREVIEW && (
                <span className="ml-2 inline-flex items-center gap-1 font-mono text-xs text-good">
                  <span className="h-1.5 w-1.5 rounded-full bg-good" /> Synced with MongoDB
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => { setEditing(null); setShowForm((v) => !v); }}
            className="shrink-0 rounded-xl bg-paprika px-4 py-2 text-sm font-medium text-paper hover:bg-paprika-deep transition-colors"
          >
            {showForm && !editing ? "Cancel" : "+ New profile"}
          </button>
        </div>

        {/* ---- Profile form (create / edit) ---- */}
        {showForm && (
          <div ref={formRef} className="mt-6 scroll-mt-24">
            <ProfileForm
              key={editing ? `edit-${editing.id}` : "new"}
              initialValues={editing ?? undefined}
              isEditing={Boolean(editing)}
              onSubmit={handleSubmit}
              onCancel={() => { setEditing(null); setShowForm(false); }}
            />
          </div>
        )}

        {/* ---- Filter bar ---- */}
        {status === "ready" && userProfiles.length > 0 && (
          <div className="mt-6">
            <FilterBar
              filters={filters}
              onChange={handleFilter}
              onReset={resetFilters}
              totalCount={userProfiles.length}
              filteredCount={filteredProfiles.length}
            />
          </div>
        )}

        {/* ---- Profile list ---- */}
        <div className="mt-6">
          {status === "loading" && (
            <div aria-busy="true" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <div key={i} className="skeleton h-52 rounded-2xl" />)}
              {slow && <p className="col-span-full text-sm text-ink-2">The server is starting up…</p>}
            </div>
          )}

          {status === "error" && (
            <div role="alert" className="rounded-2xl border border-line bg-card p-8 text-center">
              <CloudOff size={20} strokeWidth={1.5} className="mx-auto text-ink-3" />
              <h3 className="mt-4 text-base font-medium text-ink">Can't reach your profiles</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-2">{error}</p>
              <button onClick={reload} className="mt-5 flex items-center gap-2 mx-auto rounded-lg border border-line bg-raised px-4 py-2 text-sm text-ink hover:bg-raised transition-colors">
                <RotateCw size={14} /> Try again
              </button>
            </div>
          )}

          {status === "ready" && userProfiles.length === 0 && !showForm && (
            <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
              <ChefHat size={24} strokeWidth={1.5} className="mx-auto text-ink-3" />
              <h3 className="mt-4 text-base font-medium text-ink">No profiles yet</h3>
              <p className="mt-2 text-sm text-ink-2">Click "New profile" to save your first dining preferences.</p>
            </div>
          )}

          {status === "ready" && userProfiles.length > 0 && filteredProfiles.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
              <p className="text-sm text-ink-2">No profiles match the selected filters.</p>
              <button onClick={resetFilters} className="mt-3 text-sm text-paprika hover:underline">Clear filters</button>
            </div>
          )}

          {status === "ready" && filteredProfiles.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredProfiles.map((profile) => (
                <UserProfileCard
                  key={profile.id}
                  profile={profile}
                  isEditing={editing?.id === profile.id}
                  onEdit={startEditing}
                  onDelete={setToDelete}
                />
              ))}
            </div>
          )}
        </div>

        {/* ---- Visited Restaurants & ML Recommendations ---- */}
        <VisitedRestaurantsSection user={user} onToast={setToast} />

        {/* ---- Confirm delete dialog ---- */}
        {toDelete && (
          <ConfirmDialog
            title={`Delete ${toDelete.profileName}?`}
            message="The profile is removed from the database. This can't be undone."
            busy={deleting}
            onConfirm={confirmDelete}
            onCancel={() => !deleting && setToDelete(null)}
          />
        )}
      </main>
    </div>
  );
}
