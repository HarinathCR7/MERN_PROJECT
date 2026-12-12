export const getAuthState = () => {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    const raw = localStorage.getItem("user");
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }
  return {
    token,
    user,
    isAuthenticated: Boolean(token),
    isAdmin: user?.role === "admin"
  };
};
