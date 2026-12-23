// Source - https://youtu.be/H_a_Ds2pmFA?si=iOVCHksz80GNjirx
// Code from Net Ninja

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Navigate, useLocation } from "react-router";
import { auth, db } from "../lib/firebase";
import { AuthContext } from "./auth-context";
import { useAuth } from "./useAuth";
import { doc, getDoc } from "firebase/firestore";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setIsAdmin(false);
        setUser(firebaseUser);
        setLoading(false);
        console.log("Auth change:", firebaseUser);
      },
      (error) => {
        setLoading(false);
        setIsAdmin(false);
        console.error("Auth state listener failed:", error);
      }
    );
  }, []);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const snapshot = await getDoc(doc(db, 'Admins', user.uid));
        setIsAdmin(snapshot.exists());
        setLoading(false);
      } catch (error) {
        setLoading(false);
        console.log(error);
      }
    }

    if (user) {
      fetchAdmins();
    } else {
      setIsAdmin(false);
    }
  }, [user])

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export function RequireAdmin({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (user && isAdmin) {
    return children;
  }

  return <Navigate to="/" replace state={{ from: location }} />;
}