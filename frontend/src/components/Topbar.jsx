export default function Topbar({
  activePage,
  user,
  authLoading,
  loginWithGoogle,
  logout,
}) {
  const title =
    activePage === "Overview"
      ? "Cloud Operations Command Center"
      : activePage === "Landing Zone"
      ? "Landing Zone Maturity"
      : activePage === "Migration"
      ? "Migration Assessment & Plan"
      : activePage === "Security"
      ? "Security Posture Assessment"
      : activePage;

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">
          {activePage === "Overview" ? "GCP Organization" : "Module"}
        </p>
        <h1>{title}</h1>
      </div>

      <div className="authBox">
        {authLoading ? null : user ? (
          <>
            {user.picture && (
              <img className="userAvatar" src={user.picture} alt={user.email} />
            )}
            <span>{user.email}</span>
            <button className="secondaryBtn authBtn" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <button className="primaryBtn" onClick={loginWithGoogle}>
            Login with Google
          </button>
        )}
      </div>
    </header>
  );
}