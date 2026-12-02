import { useEffect, useState } from "react";
import bottleImage from "../assets/bottle.png";
import diaperImage from "../assets/diaper.png";
import sleepImage from "../assets/sleep.png";
import growthImage from "../assets/growth.png";
import {
  request,
  dateKey,
  dateRange,
  displayTime,
} from "../api/activity-api";

function HomePage({ baby, onLog }) {
  const [home, setHome] = useState(null);
  const [insights, setInsights] = useState({});
  const [message, setMessage] = useState("");
  const [serviceMessage, setServiceMessage] = useState("");

  const birthday = new Date(`${baby.birthday}T00:00:00`);
  const today = new Date();

  const birthdayDay = Date.UTC(
    birthday.getFullYear(),
    birthday.getMonth(),
    birthday.getDate()
  );

  const todayDay = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const ageDays = Math.max(
    0,
    Math.floor((todayDay - birthdayDay) / 86400000)
  );

  const ageWeeks = Math.floor(ageDays / 7);
  const remainingDays = ageDays % 7;
  const sex = baby.sex;

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams(dateRange(dateKey()));

    request(`/dashboard/home?${query}`)
      .then((data) => {
        if (active) setHome(data);
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      });

    request("/dashboard/insights", "POST", {
      age_weeks: ageWeeks,
      sex,
    })
      .then((data) => {
        if (active) {
          setInsights(data);
          setServiceMessage("");
        }
      })
      .catch((error) => {
        if (active) setServiceMessage(error.message);
      });

    return () => {
      active = false;
    };
  }, [ageWeeks, sex]);

  const bottleOz = home?.bottle
    ? (
        home.bottle.breastMilkAmountMl +
        home.bottle.formulaAmountMl +
        home.bottle.unspecifiedAmountMl
      ) / 29.5735295625
    : 0;

  return (
    <main className="home-page">
      <header className="page-header">
        <h1>{baby.name}</h1>
        <p>
          {ageWeeks} {ageWeeks === 1 ? "week" : "weeks"}
          {remainingDays > 0 && (
            <>
              {" "}· {remainingDays}{" "}
              {remainingDays === 1 ? "day" : "days"}
            </>
          )}
        </p>
      </header>

      <div className="home-body">
        {message && <p role="alert">{message}</p>}
        {serviceMessage && <p role="status">{serviceMessage}</p>}
        {!home && !message && <p>Loading...</p>}

        {home && (
          <div className="activity-grid">
            <section className="bottle-card">
              <img src={bottleImage} alt="" className="category-icon" />

              <div className="card-main">
                <h2>Bottle</h2>

                {home.bottle ? (
                  <>
                    <p>{displayTime(home.bottle.startTime)}</p>
                    <h3>{bottleOz.toFixed(2)} oz</h3>
                  </>
                ) : (
                  <p>No bottles logged.</p>
                )}

                {insights.feeding && (
                  <p>
                    Estimated next feed:{" "}
                    {displayTime(insights.feeding.predicted_time)}
                  </p>
                )}
              </div>

              <div className="bottle-card-bottom">
                <p>
                  Today: {home.bottleCount}{" "}
                  {home.bottleCount === 1 ? "bottle" : "bottles"}
                  {" "}· {home.totalOz.toFixed(2)} oz
                </p>

                <button onClick={() => onLog("bottle")}>
                  + Log Bottle
                </button>
              </div>
            </section>

            <section className="bottle-card sleep-card">
              <div className="card-main">
                <img src={sleepImage} alt="" className="category-icon" />
                <h2>Sleep</h2>

                {home.sleep ? (
                  <>
                    <p>
                      Last woke: {displayTime(home.sleep.endTime)}
                    </p>
                    <h3>
                      {Math.round(
                        (Date.parse(home.sleep.endTime) -
                          Date.parse(home.sleep.startTime)) / 60000
                      )} minutes
                    </h3>
                  </>
                ) : (
                  <p>No sleep logged.</p>
                )}

                {insights.sleep && (
                  <p>
                    Estimated next nap:{" "}
                    {displayTime(insights.sleep.predicted_time)}
                  </p>
                )}
              </div>

              <div className="bottle-card-bottom">
                <p>
                  Today: {(home.sleepMinutes / 60).toFixed(1)} hours
                </p>

                <button onClick={() => onLog("sleep")}>
                  + Log Sleep
                </button>
              </div>
            </section>

            <section className="bottle-card diaper-card">
              <div className="card-main">
                <img src={diaperImage} alt="" className="category-icon" />
                <h2>Diaper</h2>

                {home.diaper ? (
                  <>
                    <p>{displayTime(home.diaper.startTime)}</p>
                    <h3>
                      {home.diaper.diaperType === "wet"
                        ? "Wet"
                        : "Dirty"}
                    </h3>
                  </>
                ) : (
                  <p>No diapers logged.</p>
                )}
              </div>

              <div className="bottle-card-bottom">
                <p>
                  Today: {home.wet} wet · {home.dirty} dirty
                </p>

                <button onClick={() => onLog("diaper")}>
                  + Log Diaper
                </button>
              </div>
            </section>

            <section className="bottle-card weight-card">
              <div className="card-main">
                <img src={growthImage} alt="" className="category-icon" />
                <h2>Weight</h2>

                {home.weight ? (
                  <>
                    <p>{displayTime(home.weight.startTime)}</p>
                    <h3>{home.weight.weightKg} kg</h3>
                    <p>
                      Weight percentile:{" "}
                      {insights.weight?.weight_percentile ?? "—"}
                    </p>
                  </>
                ) : (
                  <p>No weight logged.</p>
                )}
              </div>

              <div className="bottle-card-bottom">
                <p>Approximate percentile</p>

                <button onClick={() => onLog("weight")}>
                  + Log Weight
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default HomePage;