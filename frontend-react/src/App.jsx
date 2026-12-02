import { useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "./api/auth-api";
import Navigation from "./components/Navigation";
import LoginPage from "./pages/LoginPage";
import CreateAccountPage from "./pages/CreateAccountPage";
import BabyProfilePage from "./pages/BabyProfilePage";
import HomePage from "./pages/HomePage";
import TimelinePage from "./pages/TimelinePage";
import TransferPage from "./pages/TransferPage";
import LogBottlePage from "./pages/LogBottlePage";
import EditBottlePage from "./pages/EditBottlePage";
import LogSleepPage from "./pages/LogSleepPage";
import LogDiaperPage from "./pages/LogDiaperPage";
import LogWeightPage from "./pages/LogWeightPage";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [page, setPage] = useState("home");
  const [kind, setKind] = useState("bottle");
  const [selected, setSelected] = useState(null);
  const [backPage, setBackPage] = useState("home");
  const [timelineDate, setTimelineDate] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) {
          setMessage("Check that the backend is running.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleLogin(currentUser) {
    setUser(currentUser);
    setShowCreateAccount(false);
    setSelected(null);
    setTimelineDate("");
    setPage("home");
    setMessage("");
  }

  async function handleLogout() {
    setBusy(true);
    setMessage("");

    try {
      await logoutUser();
      setUser(null);
      setSelected(null);
      setTimelineDate("");
      setShowCreateAccount(false);
      setPage("home");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function openForm(activity, record = null, returnTo = "home") {
    setKind(activity);
    setSelected(record);
    setBackPage(returnTo);
    setPage("form");
  }

  function closeForm() {
    setSelected(null);
    setPage(backPage);
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return (
      <>
        {message && <p role="alert">{message}</p>}

        {showCreateAccount ? (
          <CreateAccountPage
            onBack={() => setShowCreateAccount(false)}
            onLogin={handleLogin}
          />
        ) : (
          <LoginPage
            onCreateAccount={() => setShowCreateAccount(true)}
            onLogin={handleLogin}
          />
        )}
      </>
    );
  }

  let currentPage;

  if (page === "form") {
    if (kind === "bottle") {
      currentPage = selected ? (
        <EditBottlePage
          bottle={selected}
          onBack={closeForm}
        />
      ) : (
        <LogBottlePage onBack={closeForm} />
      );
    } else if (kind === "sleep") {
      currentPage = (
        <LogSleepPage
          record={selected}
          onBack={closeForm}
        />
      );
    } else if (kind === "diaper") {
      currentPage = (
        <LogDiaperPage
          record={selected}
          onBack={closeForm}
        />
      );
    } else {
      currentPage = (
        <LogWeightPage
          record={selected}
          onBack={closeForm}
        />
      );
    }
  } else if (page === "timeline") {
    currentPage = (
      <TimelinePage
        initialDate={timelineDate}
        onEdit={(record, date) => {
          setTimelineDate(date);
          openForm(record.kind, record, "timeline");
        }}
      />
    );
  } else if (page === "transfer") {
    currentPage = <TransferPage />;
  } else if (page === "profile") {
    currentPage = (
      <BabyProfilePage
        baby={user.baby}
        onSave={setUser}
      />
    );
  } else {
    currentPage = user.baby ? (
      <HomePage
        baby={user.baby}
        onLog={(activity) => openForm(activity)}
      />
    ) : (
      <main className="home-page">
        <header className="page-header">
          <h1>BabyLog</h1>
        </header>
      </main>
    );
  }

  return (
    <div className="app-layout">
      <Navigation
        page={page === "form" ? backPage : page}
        onNavigate={(value) => {
          setSelected(null);
          setPage(value);
        }}
        onLogout={handleLogout}
        busy={busy}
      />

      <div className="app-content">
        {message && <p role="alert">{message}</p>}
        {currentPage}
      </div>
    </div>
  );
}

export default App;