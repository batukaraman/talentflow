import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router";
import { logout } from "../redux/slices/authSlice";
import { auth } from "../utils/firebase";
import { RootState } from "../redux/store";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleLogout = async () => {
    await auth.signOut();
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/" className="text-xl font-bold">
            TalentFlow
          </Link>
          <div>
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="mr-4">
                  Profile
                </Link>
                <button onClick={handleLogout} className="hover:underline">
                  Çıkış Yap
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="mr-4">
                  Giriş Yap
                </Link>
                <Link to="/register">Kayıt Ol</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="container mx-auto p-4">{children}</main>
    </div>
  );
};
