import { useState } from "react";
import { saveBabyProfile } from "../api/auth-api";

function BabyProfilePage({ baby, onSave }) {
  const [profile, setProfile] = useState({
    name: baby?.name || "",
    birthday: baby?.birthday || "",
    sex: baby?.sex || "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const user = await saveBabyProfile(profile);
      onSave(user);
      setMessage("Baby profile saved.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="home-page">
      <header className="page-header">
        <h1>Baby Profile</h1>
      </header>

      <div className="home-body">
        <form className="bottle-form" onSubmit={handleSave}>
          <div>
            <label htmlFor="baby-name">Baby name *</label>
            <input
              id="baby-name"
              value={profile.name}
              onChange={(event) =>
                setProfile({ ...profile, name: event.target.value })
              }
              required
            />
          </div>

          <div>
            <label htmlFor="baby-birthday">Birthday *</label>
            <input
              id="baby-birthday"
              type="date"
              value={profile.birthday}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  birthday: event.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label htmlFor="baby-sex">Sex *</label>
            <select
              id="baby-sex"
              value={profile.sex}
              onChange={(event) =>
                setProfile({ ...profile, sex: event.target.value })
              }
              required
            >
              <option value="">Select sex</option>
              <option value="girl">Girl</option>
              <option value="boy">Boy</option>
            </select>
          </div>

          <p role="status">{message}</p>

          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save profile"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default BabyProfilePage;