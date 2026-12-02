import { useState } from "react";
import { request, dateKey, dateRange } from "../api/activity-api";

const ACTIVITIES = [
  ["bottle", "Bottle"],
  ["sleep", "Sleep"],
  ["diaper", "Diaper"],
  ["weight", "Weight"],
];

function TransferPage() {
  const [activity, setActivity] = useState("bottle");
  const [startDate, setStartDate] = useState(dateKey());
  const [endDate, setEndDate] = useState(dateKey());
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleExport(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      if (startDate > endDate) {
        throw new Error("End date must be on or after start date.");
      }

      const result = await request("/dashboard/export", "POST", {
        activity,
        ...dateRange(startDate, endDate),
      });

      if (!result.count) {
        setMessage("No records in this range.");
        return;
      }

      const blob = new Blob([result.csv_data], {
        type: "text/csv;charset=utf-8",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `babylog-${activity}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(`Exported ${result.count} records.`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    setBusy(true);
    setMessage("");

    try {
      const csvText = await file.text();

      const result = await request("/dashboard/import", "POST", {
        activity,
        csv_data: csvText,
      });

      setMessage(`Imported ${result.count} records.`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Import / Export</h1>

      <div className="activity-buttons">
        {ACTIVITIES.map(([value, label]) => (
          <button
            key={value}
            className={activity === value ? "active" : ""}
            disabled={busy}
            onClick={() => {
              setActivity(value);
              setFile(null);
              setMessage("");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="transfer-panel">
        <h2>Export {activity}</h2>

        <form onSubmit={handleExport}>
          <div>
            <label htmlFor="export-start">Start date</label>
            <input
              id="export-start"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="export-end">End date</label>
            <input
              id="export-end"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={busy}>Download CSV</button>
        </form>
      </section>

      <section className="transfer-panel">
        <h2>Import {activity}</h2>
        <p>Use an export of this activity as the CSV template.</p>
        <p>Import adds new records. Repeated imports add duplicates.</p>

        <label htmlFor="import-file">CSV file</label>
        <input
          key={activity}
          id="import-file"
          type="file"
          accept=".csv"
          onChange={(event) => setFile(event.target.files[0])}
          disabled={busy}
        />

        <button onClick={handleImport} disabled={busy || !file}>
          Import CSV
        </button>
      </section>

      {busy && <p>Processing service requests...</p>}
      <p role="status">{message}</p>
    </main>
  );
}

export default TransferPage;