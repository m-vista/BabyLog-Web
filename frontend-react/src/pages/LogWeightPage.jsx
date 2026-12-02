import { useState } from "react";
import { request, localDateTime } from "../api/activity-api";

function LogWeightPage({ record, onBack }) {
  const [startTime, setStartTime] = useState(
    () => localDateTime(record?.startTime)
  );
  const [weightKg, setWeightKg] = useState(record?.weightKg ?? "");
  const [notes, setNotes] = useState(record?.notes || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const path = record ? `/weights/${record.id}` : "/weights";

      await request(path, record ? "PATCH" : "POST", {
        startTime: new Date(startTime).toISOString(),
        weightKg: Number(weightKg),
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
      <h1>{record ? "Edit weight" : "Log weight"}</h1>

      <form className="bottle-form" onSubmit={handleSave} novalidate>
        <div>
          <label htmlFor="weight-time">Date and time *</label>
          <input
            id="weight-time"
            type="datetime-local"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="weight-amount">Weight (kg) *</label>
          <input
            id="weight-amount"
            type="number"
            min="0.01"
            step="0.01"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="weight-notes">Note (optional)</label>
          <textarea
            id="weight-notes"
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

export default LogWeightPage;