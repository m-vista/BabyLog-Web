import { useState } from "react";
import { request, localDateTime } from "../api/activity-api";

function LogDiaperPage({ record, onBack }) {
  const [startTime, setStartTime] = useState(
    () => localDateTime(record?.startTime)
  );
  const [diaperType, setDiaperType] = useState(record?.diaperType || "");
  const [notes, setNotes] = useState(record?.notes || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const path = record ? `/diapers/${record.id}` : "/diapers";

      await request(path, record ? "PATCH" : "POST", {
        startTime: new Date(startTime).toISOString(),
        diaperType,
        notes,
      });

      onBack();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="bottle-form-page">
      <h1>{record ? "Edit diaper" : "Log diaper"}</h1>

      <form className="bottle-form" onSubmit={handleSave} noValidate>
        <div>
          <label htmlFor="diaper-time">Date and time *</label>
          <input
            id="diaper-time"
            type="datetime-local"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </div>

        <fieldset className="bottle-section" disabled={busy}>
          <legend>Type *</legend>

          <div className="type-options">
            <label
              className={
                diaperType === "wet" ? "type-tab selected" : "type-tab"
              }
            >
              <input
                type="radio"
                name="diaper-type"
                value="wet"
                checked={diaperType === "wet"}
                onChange={(event) => setDiaperType(event.target.value)}
                required
              />
              Wet
            </label>

            <label
              className={
                diaperType === "dirty" ? "type-tab selected" : "type-tab"
              }
            >
              <input
                type="radio"
                name="diaper-type"
                value="dirty"
                checked={diaperType === "dirty"}
                onChange={(event) => setDiaperType(event.target.value)}
                required
              />
              Dirty
            </label>
          </div>
        </fieldset>

        <div>
          <label htmlFor="diaper-notes">Note (optional)</label>
          <textarea
            id="diaper-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <p>* Required fields</p>
        {message && (
          <p className="form-error" role="alert">
            {message}
          </p>
        )}

        <div className="form-actions">
          <button type="button" onClick={onBack} disabled={busy}>Cancel</button>
          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save Entry"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default LogDiaperPage;