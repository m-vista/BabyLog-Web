import { useState } from "react";
import { request, localDateTime } from "../api/activity-api";

function LogSleepPage({ record, onBack }) {
  const [startTime, setStartTime] = useState(
    () => localDateTime(record?.startTime)
  );
  const [endTime, setEndTime] = useState(
    () => localDateTime(record?.endTime)
  );
  const [notes, setNotes] = useState(record?.notes || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const path = record ? `/sleep/${record.id}` : "/sleep";

      await request(path, record ? "PATCH" : "POST", {
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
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
      <h1>{record ? "Edit sleep" : "Log sleep"}</h1>

      <form className="bottle-form" onSubmit={handleSave} novalidate>
        <div>
          <label htmlFor="sleep-start">Start *</label>
          <input
            id="sleep-start"
            type="datetime-local"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="sleep-end">End *</label>
          <input
            id="sleep-end"
            type="datetime-local"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="sleep-notes">Note (optional)</label>
          <textarea
            id="sleep-notes"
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

export default LogSleepPage;