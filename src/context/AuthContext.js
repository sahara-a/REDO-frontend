import { createContext, useContext, useState, useEffect } from "react";
import { fetchCurrentUser } from "../features/user_management/services/userManagementApi"; 

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetchCurrentUser();
        const userData = res.data;

        // flatten permissions from roles
        const perms = userData.roles
          ? userData.roles.flatMap((r) =>
              r.permissions?.map((p) => p.name) || []
            )
          : [];

        setUser(userData);
        setPermissions(perms);
      } catch (err) {
        console.error("Failed to load user", err);
      }
    }
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, permissions }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
