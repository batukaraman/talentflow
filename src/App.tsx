import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route } from "react-router";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { store } from "./redux/store";
import { clearUser, setUser } from "./redux/slices/authSlice";
import { auth, db } from "./utils/firebase";
import { Layout } from "./components/Layout";
import { AuthGuard } from "./components/AuthGuard";
import { GuestGuard } from "./components/GuestGuard";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Profile } from "./pages/Profile";
import { ResumeWizard } from "./components/ResumeWizard";
import { User } from "./types/user";
import { CompanyWizard } from "./components/CompanyWizard";
import { Home } from "./pages/Home";

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          store.dispatch(setUser(userDoc.data() as User));
        }
      } else {
        store.dispatch(clearUser());
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* <Route element={<GuestGuard />}> */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            {/* </Route> */}
            <Route element={<AuthGuard />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:uid" element={<Profile />} />
              <Route path="/resume-wizard" element={<ResumeWizard />} />
              <Route path="/company-wizard" element={<CompanyWizard />} />
              <Route path="/" element={<Home />} />
            </Route>
          </Routes>
        </Layout>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
