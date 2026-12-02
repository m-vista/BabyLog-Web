import { useState } from "react";
import bottleImage from "../assets/bottle.png";
import { createUser } from "../api/auth-api";

function CreateAccountPage({ onBack, onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [baby, setBaby] = useState({
    name: "",
    birthday: "",
    sex: "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreateAccount(event) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const user = await createUser(name, email, password, baby);
      onLogin(user);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <p className="auth-brand">BabyLog</p>
        <h1>Keep track of your baby's day.</h1>
        <img src={bottleImage} alt="" className="auth-bottle" />
      </section>

      <section className="auth-panel">
        <div className="auth-content">
          <h2>Create account</h2>

          <form onSubmit={handleCreateAccount}>
            <h3>Your account</h3>

            <div>
              <label htmlFor="signup-name">Your name *</label>
              <input
                id="signup-name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="signup-email">Email *</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="signup-password">Password *</label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="confirm-password">Confirm password *</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
              />
            </div>

            <h3>Baby profile</h3>

            <div>
              <label htmlFor="baby-name">Baby name *</label>
              <input
                id="baby-name"
                value={baby.name}
                onChange={(event) =>
                  setBaby({ ...baby, name: event.target.value })
                }
                required
              />
            </div>

            <div>
              <label htmlFor="baby-birthday">Birthday *</label>
              <input
                id="baby-birthday"
                type="date"
                value={baby.birthday}
                onChange={(event) =>
                  setBaby({ ...baby, birthday: event.target.value })
                }
                required
              />
            </div>

            <div>
              <label htmlFor="baby-sex">Sex *</label>
              <select
                id="baby-sex"
                value={baby.sex}
                onChange={(event) =>
                  setBaby({ ...baby, sex: event.target.value })
                }
                required
              >
                <option value="">Select sex</option>
                <option value="girl">Girl</option>
                <option value="boy">Boy</option>
              </select>
            </div>

            <p>
              * Required fields. Password must contain at least 6 characters.
            </p>

            <button type="submit" disabled={busy}>
              {busy ? "Creating account..." : "Create account"}
            </button>
          </form>

          <button
            type="button"
            className="auth-switch"
            onClick={onBack}
            disabled={busy}
          >
            Already have an account? Log in
          </button>

          <p role="status">{message}</p>
        </div>
      </section>
    </main>
  );
}

export default CreateAccountPage;