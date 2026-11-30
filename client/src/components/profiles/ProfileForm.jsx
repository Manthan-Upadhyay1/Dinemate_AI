import { useState } from "react";
import { EMPTY_PROFILE } from "../../data/options";
import Button from "../ui/Button";
import TextField from "../ui/TextField";
import LocationField from "./LocationField";
import PreferenceFields from "./PreferenceFields";

/** Validation rules for the form (the same ones the Mongoose schema enforces). */
function validate(values) {
  const errors = {};
  const name = values.profileName.trim();
  if (name.length < 3) errors.profileName = "Give the profile a name of at least 3 characters";
  else if (name.length > 60) errors.profileName = "Keep the name to 60 characters or fewer";
  if (!values.destination.trim()) errors.destination = "Add the city you will be dining in";
  else if (values.destination.trim().length > 80) errors.destination = "Keep the destination to 80 characters or fewer";
  if (!values.groupSize) errors.groupSize = "Pick a group size";
  if (values.notes.length > 500) errors.notes = "Keep notes to 500 characters or fewer";
  return errors;
}

/** Only the fields the API stores (drops id, createdAt, updatedAt from an edited record). */
const pickFields = (values) => Object.fromEntries(Object.keys(EMPTY_PROFILE).map((key) => [key, values[key] ?? EMPTY_PROFILE[key]]));

/**
 * Create + update form (the same component handles both).
 * Controlled inputs – every field lives in the `values` state object.
 */
export default function ProfileForm({ initialValues, isEditing, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => pickFields({ ...EMPTY_PROFILE, ...initialValues }));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  // One handler for text, textarea, select and radio inputs (matched by `name`)
  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      // Move focus to the first invalid field so keyboard and screen-reader users land on it
      const first = Object.keys(found)[0];
      event.currentTarget.querySelector(`[name="${first}"], [name="pf-${first}"]`)?.focus();
      return;
    }

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit({
        ...values,
        profileName: values.profileName.trim(),
        destination: values.destination.trim(),
        notes: values.notes.trim(),
      });
      if (!isEditing) setValues({ ...EMPTY_PROFILE }); // clear the form after create
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues({ ...EMPTY_PROFILE });
    setErrors({});
    setSubmitError("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="profile-form-title"
      className="rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgb(30_14_10/0.05)] sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
        <h3 id="profile-form-title" className="text-lg font-medium text-ink">
          {isEditing ? "Edit profile" : "New profile"}
        </h3>
        {isEditing && <span className="font-mono text-xs text-ink-3">#{String(initialValues.id).slice(-6)}</span>}
      </div>

      <div className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Profile name"
            name="profileName"
            id="pf-profileName"
            value={values.profileName}
            onChange={handleChange}
            error={errors.profileName}
            placeholder="Weekend family brunch"
            autoComplete="off"
            maxLength={60}
          />
          <TextField
            label="Destination"
            name="destination"
            id="pf-destination"
            value={values.destination}
            onChange={handleChange}
            error={errors.destination}
            placeholder="Bengaluru, India"
            autoComplete="off"
            maxLength={80}
          />
        </div>

        <LocationField
          label="Location (optional)"
          latitude={values.latitude}
          longitude={values.longitude}
          onChange={(coords) => setValues((prev) => ({ ...prev, ...coords }))}
        />

        <PreferenceFields values={values} onChange={handleChange} errors={errors} idPrefix="pf-" />

        <TextField
          label="Notes (optional)"
          name="notes"
          id="pf-notes"
          value={values.notes}
          onChange={handleChange}
          error={errors.notes}
          multiline
          maxLength={500}
          placeholder="Allergies, seating, must-haves"
        />
      </div>

      {submitError && (
        <p role="alert" className="mt-5 rounded-xl bg-bad-soft px-3 py-2.5 text-sm text-bad">
          {submitError}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={isEditing ? onCancel : reset} disabled={saving}>
          {isEditing ? "Cancel" : "Clear"}
        </Button>
        <Button type="submit" loading={saving}>
          {isEditing ? "Save changes" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
