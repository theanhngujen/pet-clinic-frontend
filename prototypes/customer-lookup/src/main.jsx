import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { copy } from "./copy";
import { displayPhone, mockCustomers, scenarios } from "./mock";
import "./styles.css";

const idle = { kind: "idle" };
const readProfileId = () =>
  window.location.hash.match(/^#\/customers\/([\w-]+)$/)?.[1] ?? null;

function App() {
  const [language, setLanguage] = useState("vi");
  const [selected, setSelected] = useState("existing");
  const [activeScenario, setActiveScenario] = useState(null);
  const [session, setSession] = useState("staff");
  const [phone, setPhone] = useState("");
  const [lookup, setLookup] = useState(idle);
  const [draft, setDraft] = useState(null);
  const [profileId, setProfileId] = useState(readProfileId);
  const [profile, setProfile] = useState(idle);
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [createdId, setCreatedId] = useState(null);
  const api = useRef(null);
  if (api.current === null) api.current = mockCustomers();
  const phoneInput = useRef(null);
  const nameInput = useRef(null);
  const request = useRef(0);
  const t = copy[language];
  const title = profileId ? t.profile : t.customers;
  const scenarioName = language === "vi" ? 1 : 2;
  const scenarioHint = language === "vi" ? 3 : 4;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${title} · Pet Health`;
  }, [language, title]);

  useEffect(() => {
    const followLocation = () => setProfileId(readProfileId());
    window.addEventListener("hashchange", followLocation);
    return () => window.removeEventListener("hashchange", followLocation);
  }, []);

  useEffect(() => {
    if (!profileId || session !== "staff") return;
    let current = true;
    setProfile({ kind: "loading", id: profileId });
    api.current.read(profileId).then(
      (customer) => {
        if (current) setProfile({ kind: "found", id: profileId, customer });
      },
      (error) => {
        if (!current) return;
        const kind =
          error.message === "customer-not-found" ? "missing" : "error";
        setProfile({ kind, id: profileId });
      },
    );
    return () => {
      current = false;
    };
  }, [api, profileAttempt, profileId, session]);

  function navigate(id, replace = false) {
    const hash = id ? `#/customers/${id}` : "#/customers";
    const method = replace ? "replaceState" : "pushState";
    if (window.location.hash !== hash) window.history[method](null, "", hash);
    setProfileId(id);
  }

  function reset(scenario = null) {
    request.current += 1;
    api.current = mockCustomers(scenario ?? undefined);
    setActiveScenario(scenario);
    setSession(scenario === "forbidden" ? "denied" : "staff");
    setPhone(scenario ? scenarios[scenario][0] : "");
    setLookup(idle);
    setDraft(null);
    setCreatedId(null);
    setProfile(idle);
    navigate(null, true);
    requestAnimationFrame(() => phoneInput.current?.focus());
  }

  function updatePhone(value) {
    request.current += 1;
    setPhone(value);
    setLookup(idle);
  }

  async function search(event) {
    event?.preventDefault();
    if (lookup.kind === "loading" || draft) return;
    const number = phone.trim();
    if (!number) {
      setLookup({ kind: "invalid", message: "requiredPhone" });
      phoneInput.current?.focus();
      return;
    }
    const task = ++request.current;
    setLookup({ kind: "loading" });
    try {
      const customer = await api.current.lookup(number);
      if (task !== request.current) return;
      setLookup(
        customer ? { kind: "found", customer } : { kind: "empty", phone },
      );
    } catch (error) {
      if (task !== request.current) return;
      if (error.message === "unauthenticated") {
        setPhone("");
        setLookup(idle);
        setSession("expired");
      } else if (error.message === "invalid-phone-number") {
        setLookup({ kind: "invalid", message: "invalidPhone" });
        phoneInput.current?.focus();
      } else {
        setLookup({ kind: "error" });
      }
    }
  }

  function openForm() {
    setDraft({ phone: lookup.phone, name: "", phase: "ready" });
    requestAnimationFrame(() => nameInput.current?.focus());
  }

  function closeForm(changeNumber) {
    setDraft(null);
    if (changeNumber || draft.phase !== "ready") {
      setLookup(idle);
      requestAnimationFrame(() => phoneInput.current?.focus());
    }
  }

  async function recheck(previous, reason) {
    const task = ++request.current;
    setDraft({ ...previous, phase: "checking", reason, message: "checking" });
    try {
      const customer = await api.current.lookup(previous.phone, true);
      if (task !== request.current) return;
      if (customer) {
        setLookup({
          kind: "found",
          customer,
          message: reason === "duplicate" ? "duplicate" : "recovered",
        });
        setDraft(null);
      } else {
        setDraft({
          ...previous,
          phase: "ready",
          reason,
          message: "stillEmpty",
        });
      }
    } catch {
      if (task === request.current) {
        setDraft({
          ...previous,
          phase: "recheck",
          reason,
          message: "recheckError",
        });
      }
    }
  }

  async function save(event) {
    event.preventDefault();
    if (draft.phase !== "ready") return;
    if (!draft.name.trim()) {
      setDraft({ ...draft, nameError: true });
      nameInput.current?.focus();
      return;
    }
    const previous = draft;
    const task = ++request.current;
    setDraft({ ...previous, phase: "saving", message: null });
    try {
      const customer = await api.current.save(previous);
      if (task !== request.current) return;
      setLookup({ kind: "found", customer });
      setCreatedId(customer.id);
      setDraft(null);
      navigate(customer.id);
    } catch (error) {
      if (task !== request.current) return;
      if (error.message === "duplicate-phone") {
        void recheck(previous, "duplicate");
      } else if (error.message === "invalid-phone-number") {
        setDraft({ ...previous, phoneError: true });
      } else {
        setDraft({
          ...previous,
          phase: "recheck",
          reason: "unknown",
          message: "unknownSave",
        });
      }
    }
  }

  const profileState = profile.id === profileId ? profile : { kind: "loading" };
  const isWorking = draft?.phase === "saving" || draft?.phase === "checking";

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>
            Pet Health<small>{t.access}</small>
          </span>
        </div>
        <nav aria-label={t.desk}>
          {session === "staff" && (
            <button
              type="button"
              className="nav-item"
              aria-current="page"
              onClick={() => navigate(null)}
            >
              <span className="person-icon" aria-hidden="true" />
              {t.customers}
            </button>
          )}
        </nav>
        <div className="rail-footer">
          <span className="online-dot" />
          {t.role}
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <span>
            {t.desk}
            <span className="crumb-divider" aria-hidden="true">
              /
            </span>
            <strong>{title}</strong>
          </span>
          <div className="top-tools">
            <span className="prototype-label">Prototype</span>
            <button
              type="button"
              className="locale"
              aria-label={
                language === "vi"
                  ? "Switch to English"
                  : "Chuyển sang tiếng Việt"
              }
              onClick={() => setLanguage(language === "vi" ? "en" : "vi")}
            >
              {language === "vi" ? "EN" : "VI"}
            </button>
          </div>
        </header>

        <div className="page">
          <main className="main-content">
            {session !== "staff" ? (
              <>
                <h1>{t.customers}</h1>
                <section className="surface status-panel" role="alert">
                  <h2>{session === "expired" ? t.expired : t.denied}</h2>
                  {session === "expired" && (
                    <button
                      type="button"
                      className="primary"
                      onClick={() => setSession("staff")}
                    >
                      {t.signIn}
                    </button>
                  )}
                </section>
              </>
            ) : profileId ? (
              <>
                <button
                  type="button"
                  className="back-button"
                  onClick={() => navigate(null)}
                >
                  <span aria-hidden="true">←</span> {t.back}
                </button>
                <h1>{t.profile}</h1>
                {profileState.kind === "found" ? (
                  <CustomerProfile
                    customer={profileState.customer}
                    created={createdId === profileId}
                    t={t}
                  />
                ) : (
                  <section className="surface status-panel" aria-live="polite">
                    <p>
                      {
                        t[
                          {
                            loading: "profileLoading",
                            missing: "profileMissing",
                            error: "profileError",
                          }[profileState.kind]
                        ]
                      }
                    </p>
                    {profileState.kind === "error" && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setProfileAttempt(profileAttempt + 1)}
                      >
                        {t.retry}
                      </button>
                    )}
                  </section>
                )}
              </>
            ) : (
              <>
                <h1>{t.customers}</h1>
                <section
                  className="surface search-panel"
                  aria-labelledby="search-title"
                >
                  <h2 id="search-title">{t.searchTitle}</h2>
                  <p className="subtle">{t.searchHint}</p>
                  <form noValidate onSubmit={search}>
                    <label htmlFor="phone">{t.phone}</label>
                    <div className="search-row">
                      <input
                        id="phone"
                        type="tel"
                        autoComplete="off"
                        required
                        maxLength="32"
                        placeholder={t.placeholder}
                        value={phone}
                        readOnly={Boolean(draft)}
                        ref={phoneInput}
                        onChange={(event) => updatePhone(event.target.value)}
                        aria-invalid={lookup.kind === "invalid"}
                        aria-describedby={
                          lookup.kind === "invalid" ? "phone-error" : undefined
                        }
                      />
                      <button
                        type="submit"
                        className="primary"
                        disabled={lookup.kind === "loading" || Boolean(draft)}
                      >
                        <span className="search-icon" aria-hidden="true" />
                        {lookup.kind === "loading" ? t.searching : t.search}
                      </button>
                    </div>
                    {lookup.kind === "invalid" && (
                      <p id="phone-error" className="field-error" role="alert">
                        {t[lookup.message]}
                      </p>
                    )}
                  </form>
                </section>

                {draft ? (
                  <section
                    className="surface create-panel"
                    aria-labelledby="create-title"
                  >
                    <h2 id="create-title">{t.create}</h2>
                    <form onSubmit={save} noValidate>
                      <label htmlFor="create-phone">{t.phone}</label>
                      <div className="search-row">
                        <input
                          id="create-phone"
                          type="tel"
                          value={draft.phone}
                          readOnly
                          aria-invalid={Boolean(draft.phoneError)}
                          aria-describedby={
                            draft.phoneError ? "create-phone-error" : undefined
                          }
                        />
                        <button
                          type="button"
                          className="secondary"
                          disabled={isWorking}
                          onClick={() => closeForm(true)}
                        >
                          {t.changeNumber}
                        </button>
                      </div>
                      {draft.phoneError && (
                        <p
                          className="field-error"
                          id="create-phone-error"
                          role="alert"
                        >
                          {t.invalidPhone}
                        </p>
                      )}
                      <label htmlFor="create-name">{t.name}</label>
                      <input
                        id="create-name"
                        autoComplete="off"
                        required
                        maxLength="200"
                        placeholder={t.namePlaceholder}
                        value={draft.name}
                        ref={nameInput}
                        readOnly={draft.phase !== "ready"}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            name: event.target.value,
                            nameError: false,
                          })
                        }
                        aria-invalid={Boolean(draft.nameError)}
                        aria-describedby={
                          draft.nameError ? "name-error" : undefined
                        }
                      />
                      {draft.nameError && (
                        <p id="name-error" className="field-error" role="alert">
                          {t.requiredName}
                        </p>
                      )}
                      {draft.message && (
                        <p
                          className={
                            draft.phase === "recheck"
                              ? "notice warning"
                              : "notice"
                          }
                          role="status"
                        >
                          {t[draft.message]}
                        </p>
                      )}
                      <div className="actions">
                        <button
                          type="button"
                          className="secondary"
                          disabled={isWorking}
                          onClick={() => closeForm(false)}
                        >
                          {t.cancel}
                        </button>
                        {(draft.phase === "ready" ||
                          draft.phase === "saving") && (
                          <button
                            type="submit"
                            className="primary"
                            disabled={isWorking || draft.phoneError}
                          >
                            {isWorking ? t.saving : t.save}
                          </button>
                        )}
                        {draft.phase === "recheck" && (
                          <button
                            type="button"
                            className="primary"
                            onClick={() => recheck(draft, draft.reason)}
                          >
                            {t.recheck}
                          </button>
                        )}
                      </div>
                    </form>
                  </section>
                ) : (
                  <div className="result-area" aria-live="polite">
                    {lookup.kind === "loading" && (
                      <div className="surface status-panel">
                        <p>{t.searching}</p>
                      </div>
                    )}
                    {lookup.kind === "error" && (
                      <div className="surface result-box error-box">
                        <p>{t.searchError}</p>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => search()}
                        >
                          {t.retry}
                        </button>
                      </div>
                    )}
                    {lookup.kind === "empty" && (
                      <section
                        aria-label={t.result}
                        className="surface result-box"
                      >
                        <p>{t.noMatch}</p>
                        <button
                          type="button"
                          className="primary"
                          onClick={openForm}
                        >
                          {t.create}
                        </button>
                      </section>
                    )}
                    {lookup.kind === "found" && (
                      <section aria-label={t.result} className="surface">
                        <h2 className="result-heading">{t.result}</h2>
                        {lookup.message && (
                          <p className="notice result-notice">
                            {t[lookup.message]}
                          </p>
                        )}
                        <div className="result-box without-border">
                          <div className="identity">
                            <span className="identity-icon" aria-hidden="true">
                              <span className="person-icon" />
                            </span>
                            <div>
                              <strong>
                                {lookup.customer.name ?? t.noName}
                              </strong>
                              <span className="number">
                                {displayPhone(lookup.customer.phoneNumber)}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => navigate(lookup.customer.id)}
                          >
                            {t.openProfile}
                            <span aria-hidden="true">↗</span>
                          </button>
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </>
            )}
          </main>

          <aside className="playground" aria-labelledby="playground-title">
            <h2 id="playground-title">{t.sandbox}</h2>
            <p>{t.sandboxIntro}</p>
            <label htmlFor="scenario">{t.scenario}</label>
            <select
              id="scenario"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              {Object.entries(scenarios).map(([id, scenario]) => (
                <option key={id} value={id}>
                  {scenario[scenarioName]}
                </option>
              ))}
            </select>
            <div className="playground-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => reset(selected)}
              >
                {t.load}
              </button>
              <button
                type="button"
                className="reset-button"
                onClick={() => reset()}
              >
                {t.reset}
              </button>
            </div>
            {activeScenario && (
              <div className="scenario-help" role="status">
                <strong>
                  {t.active} · {scenarios[activeScenario][scenarioName]}
                </strong>
                <p>{scenarios[activeScenario][scenarioHint]}</p>
              </div>
            )}
            <p className="demo-data">{t.demoData}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function CustomerProfile({ customer, created, t }) {
  return (
    <>
      {created && (
        <p className="notice profile-notice" role="status">
          {t.created}
        </p>
      )}
      <section className="surface profile-card" aria-label={t.profile}>
        <dl>
          <div>
            <dt>{t.name}</dt>
            <dd>{customer.name ?? t.noName}</dd>
          </div>
          <div>
            <dt>{t.phone}</dt>
            <dd className="profile-phone">
              {displayPhone(customer.phoneNumber)}
            </dd>
          </div>
          {customer.email && (
            <div>
              <dt>{t.email}</dt>
              <dd>{customer.email}</dd>
            </div>
          )}
          {customer.address && (
            <div>
              <dt>{t.address}</dt>
              <dd>{customer.address}</dd>
            </div>
          )}
        </dl>
      </section>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
