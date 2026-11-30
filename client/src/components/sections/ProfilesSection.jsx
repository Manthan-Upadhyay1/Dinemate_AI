import { CloudOff, RotateCw } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useDemo } from "../../context/DemoContext";
import { useProfilesContext } from "../../context/ProfilesContext";
import { IS_LOCAL_PREVIEW } from "../../services/profileApi";
import ConfirmDialog from "../profiles/ConfirmDialog";
import ProfileCard from "../profiles/ProfileCard";
import ProfileForm from "../profiles/ProfileForm";
import SearchBar from "../profiles/SearchBar";
import Button from "../ui/Button";
import SectionHeading from "../ui/SectionHeading";
import Toast from "../ui/Toast";

/**
 * "My profiles" – the CRUD module.
 *
 *   Create → <ProfileForm>  (POST)
 *   Read   → <ProfileCard>  list (GET)
 *   Update → Edit re-uses <ProfileForm> (PUT)
 *   Delete → Delete + <ConfirmDialog> (DELETE)
 *   Search → <SearchBar> → GET /profiles/search/:name (debounced MongoDB query)
 */
export default function ProfilesSection() {
  const {
    profiles,
    visibleProfiles: visible,
    query,
    setQuery,
    searching,
    status,
    slow,
    error,
    reload,
    createProfile,
    updateProfile,
    deleteProfile,
  } = useProfilesContext();
  const { openDemo } = useDemo();

  const [editing, setEditing] = useState(null); // profile being edited, or null
  const [toDelete, setToDelete] = useState(null); // profile awaiting confirmation
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const formRef = useRef(null);

  const dismissToast = useCallback(() => setToast(null), []);

  /* ---------- Create & update ---------- */
  const handleSubmit = async (values) => {
    if (editing) {
      await updateProfile(editing.id, values);
      setToast({ message: `Saved changes to ${values.profileName}` });
      setEditing(null);
    } else {
      await createProfile(values);
      setToast({ message: `${values.profileName} saved` });
    }
  };

  const startEditing = (profile) => {
    setEditing(profile);
    // On narrow screens the form sits above the list, so bring it into view
    if (window.matchMedia("(max-width: 1023px)").matches) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* ---------- Delete ---------- */
  // const confirmDelete = async () => {
  //   setDeleting(true);
  //   try {
  //     await deleteProfile(toDelete.id);
  //     if (editing?.id === toDelete.id) setEditing(null);
  //     setToast({ message: `${toDelete.profileName} deleted` });
  //     setToDelete(null);
  //   } catch (err) {
  //     // Keep the dialog closed but tell the user what went wrong
  //     setToast({ message: err.message, type: "error" });
  //     setToDelete(null);
  //   } finally {
  //     setDeleting(false);
  //   }
  // };

  const count = profiles.length;

  return (
    <section id="profiles" className="border-t border-line bg-paper py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          
          title="Your dining profiles."
          description="Save the way you like to eat once, then search from it anywhere. Create, edit, search and delete, all stored in MongoDB."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start">
          <div ref={formRef} className="scroll-mt-24 lg:sticky lg:top-24">
            <ProfileForm
              key={editing ? `edit-${editing.id}` : "new"}
              initialValues={editing ?? undefined}
              isEditing={Boolean(editing)}
              onSubmit={handleSubmit}
              onCancel={() => setEditing(null)}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <SearchBar value={query} onChange={setQuery} busy={searching} />
              </div>
              <p className="flex shrink-0 items-center gap-2 font-mono text-xs text-ink-3" aria-live="polite">
                <span
                  aria-hidden
                  className={
                    status === "ready" ? "h-1.5 w-1.5 rounded-full bg-good" : status === "error" ? "h-1.5 w-1.5 rounded-full bg-bad" : "h-1.5 w-1.5 rounded-full bg-ink-3"
                  }
                />
                {status === "ready" && (IS_LOCAL_PREVIEW ? "Saved in this browser" : "Connected to MongoDB")}
                {status === "loading" && (slow ? "Waking the server" : "Connecting")}
                {status === "error" && "Offline"}
              </p>
            </div>

            {status === "ready" && (
              <p className="mt-4 text-sm text-ink-2">
                {query.trim() ? (
                  <>
                    <span className="num">{visible.length}</span> of <span className="num">{count}</span> match “{query.trim()}”
                  </>
                ) : (
                  <>
                    <span className="num">{count}</span> saved {count === 1 ? "profile" : "profiles"}
                  </>
                )}
              </p>
            )}

            <div className="mt-4">
              {status === "loading" && <ListSkeleton slow={slow} />}

              {status === "error" && (
                <div role="alert" className="rounded-2xl border border-line bg-card p-8 text-center">
                  <CloudOff size={20} strokeWidth={1.5} className="mx-auto text-ink-3" aria-hidden />
                  <h3 className="mt-4 text-base font-medium text-ink">Can’t reach your profiles</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-2">{error}</p>
                  <Button variant="secondary" size="sm" icon={RotateCw} className="mt-5" onClick={reload}>
                    Try again
                  </Button>
                </div>
              )}

              {status === "ready" && count === 0 && (
                <EmptyState title="No profiles yet" text="Fill in the form to save your first dining profile." />
              )}

              {status === "ready" && count > 0 && visible.length === 0 && !searching && (
                <EmptyState
                  title="No matching profiles"
                  text="Try a city, a cuisine or a dietary need."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                      Clear search
                    </Button>
                  }
                />
              )}

              {status === "ready" && visible.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {visible.map((profile) => (
                    <ProfileCard
                      key={profile.id}
                      profile={profile}
                      isEditing={editing?.id === profile.id}
                      onEdit={startEditing}
                      onDelete={setToDelete}
                      onFind={openDemo}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {toDelete && (
        <ConfirmDialog
          title={`Delete ${toDelete.profileName}?`}
          message="The profile is removed from the database. This can’t be undone."
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => !deleting && setToDelete(null)}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </section>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-2">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function ListSkeleton({ slow }) {
  return (
    <div aria-busy="true" aria-label="Loading profiles">
      {slow && (
        <p className="mb-4 text-sm text-ink-2">
          The server is starting up. On the free hosting plan this can take up to a minute.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-52 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
