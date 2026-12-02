import { useEffect, useState } from "react";
import { request, dateKey, dateRange } from "../api/activity-api";

function describeRecord(record) {
  if (record.kind === "bottle") {
    const total =
      record.breastMilkAmountMl +
      record.formulaAmountMl +
      record.unspecifiedAmountMl;

    return `Bottle · ${(total / 29.5735295625).toFixed(2)} oz`;
  }

  if (record.kind === "sleep") {
    const minutes = Math.round(
      (Date.parse(record.endTime) - Date.parse(record.startTime)) / 60000
    );

    return `Sleep · ${minutes} minutes`;
  }

  if (record.kind === "diaper") {
    return `Diaper · ${record.diaperType}`;
  }

  return `Weight · ${record.weightKg} kg`;
}

function TimelinePage({ initialDate, onEdit }) {
  const [date, setDate] = useState(initialDate || dateKey());
  const [activity, setActivity] = useState("all");
  const [deleting, setDeleting] = useState(false);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({
      ...dateRange(date),
      activity,
    });

    request(`/dashboard/timeline?${query}`)
      .then((data) => {
        if (active) setRecords(data);
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [date, activity]);

  function selectDate(value) {
    if (!value || value === date) return;

    setLoading(true);
    setMessage("");
    setDate(value);
  }

  function changeDay(amount) {
    const next = new Date(`${date}T12:00:00`);
    next.setDate(next.getDate() + amount);
    selectDate(dateKey(next));
  }

 async function handleDelete(record) {
  if (!window.confirm("Delete this entry?")) return;

  const paths = {
    bottle: "bottles",
    sleep: "sleep",
    diaper: "diapers",
    weight: "weights",
  };

  setDeleting(true);
  setMessage("");

  try {
    await request(
      `/${paths[record.kind]}/${record.id}`,
      "DELETE"
    );

    setRecords((current) =>
      current.filter(
        (item) =>
          !(item.kind === record.kind && item.id === record.id)
      )
    );
  } catch (error) {
    setMessage(error.message);
  } finally {
    setDeleting(false);
  }
} 

  return (
    <main className="timeline-page">
      <header className="page-header">
        <h1>Timeline</h1>

        <div className="timeline-controls">
          <button onClick={() => changeDay(-1)} aria-label="Previous day">‹</button>
          <input
            type="date"
            aria-label="Timeline date"
            value={date}
            onChange={(event) => selectDate(event.target.value)}
          />
          <button onClick={() => changeDay(1)} aria-label="Next day">›</button>
        </div>
      </header>

      <div className="timeline-body">
        <label htmlFor="activity-filter">Activity</label>
        <select
          id="activity-filter"
          className="category-filter"
          value={activity}
          onChange={(event) => {
            setLoading(true);
            setMessage("");
            setActivity(event.target.value);
          }}
        >
          <option value="all">All activities</option>
          <option value="bottle">Bottle</option>
          <option value="sleep">Sleep</option>
          <option value="diaper">Diaper</option>
          <option value="weight">Weight</option>
        </select>

        {loading && <p>Loading...</p>}
        {message && <p role="alert">{message}</p>}

        {!loading && !message && records.length === 0 && (
          <p>No activities for this date.</p>
        )}

        {!loading && !message && (
          <ul className="bottle-list">
            {records.map((record) => (
              <li key={`${record.kind}-${record.id}`} className={`bottle-entry ${record.kind}`}>
                <span className="entry-time">
                  {new Date(record.startTime).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>

                <div className="entry-details">
                  <p>{describeRecord(record)}</p>
                  {record.notes && <p className="entry-note">{record.notes}</p>}
                </div>

                <div className="entry-actions">
                  <button
                    onClick={() => onEdit(record, date)}
                    disabled={deleting}
                  >
                    More / Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(record)}
                    disabled={deleting}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

export default TimelinePage;