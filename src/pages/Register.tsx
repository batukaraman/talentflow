import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../utils/firebase";
import { setUser } from "../redux/slices/authSlice";
import { RegisterFormData, registerSchema } from "../utils/schemas";
import { User } from "../types/user";
import { useState } from "react";
import RoleSelection from "../components/RoleSelection";

export const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [registrationError, setRegistrationError] = useState<string | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<
    "candidate" | "employer" | "undetermined"
  >("undetermined");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setRegistrationError(null);
    setIsSubmitting(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      const firebaseUser = userCredential.user;

      const userData: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        role: "undetermined",
        avatarUrl: "",
      };

      await setDoc(doc(db, "users", firebaseUser.uid), userData);
      setCurrentUser(userData);
      setShowRoleSelection(true);
    } catch (error: any) {
      console.error("Registration error:", {
        message: error.message,
        code: error.code,
      });

      if (error.code === "auth/email-already-in-use") {
        setRegistrationError(
          "Bu email adresi zaten kullanılıyor. Lütfen giriş yapın veya başka bir email kullanın."
        );
      } else {
        setRegistrationError(
          "Kayıt olurken bir hata oluştu. Lütfen daha sonra tekrar deneyin."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleSelection = async () => {
    if (!currentUser) return;

    setIsSubmitting(true);
    try {
      const updatedUserData: User = {
        ...currentUser,
        role: selectedRole,
      };

      if (selectedRole === "candidate") {
        updatedUserData.resume = {
          education: [],
          languages: [],
          skills: [],
          experiences: [],
          references: [],
          customSections: [],
        };
        updatedUserData.firstName = "";
        updatedUserData.lastName = "";
      } else {
        updatedUserData.company = {
          name: "",
          industry: "",
          size: "",
          website: "",
          description: "",
          address: "",
        };
        updatedUserData.jobs = [];
      }

      await setDoc(doc(db, "users", currentUser.uid), updatedUserData);

      dispatch(setUser(updatedUserData));

      if (selectedRole === "candidate") {
        navigate("/resume-wizard", {
          state: { from: "register", role: selectedRole, uid: currentUser.uid },
        });
      } else {
        navigate("/company-wizard", {
          state: { from: "register", role: selectedRole, uid: currentUser.uid },
        });
      }
    } catch (error) {
      console.error("Role update error:", error);
      setRegistrationError(
        "Rol seçimi sırasında bir hata oluştu. Lütfen tekrar deneyin."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showRoleSelection) {
    return (
      <RoleSelection
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        onSubmit={handleRoleSelection}
        error={registrationError}
        isSubmitting={isSubmitting}
      />
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-center">Kayıt Ol</h1>

      {registrationError && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
          {registrationError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            {...register("email")}
            className={`mt-1 block w-full p-2 border ${
              errors.email ? "border-red-500" : "border-gray-300"
            } rounded-md`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Şifre
          </label>
          <input
            type="password"
            {...register("password")}
            className={`mt-1 block w-full p-2 border ${
              errors.password ? "border-red-500" : "border-gray-300"
            } rounded-md`}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {errors.password.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Şifreyi Onayla
          </label>
          <input
            type="password"
            {...register("confirmPassword")}
            className={`mt-1 block w-full p-2 border ${
              errors.confirmPassword ? "border-red-500" : "border-gray-300"
            } rounded-md`}
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full ${
            isSubmitting ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
          } text-white p-2 rounded-md transition-colors flex justify-center items-center`}
        >
          {isSubmitting ? "Kayıt yapılıyor..." : "Kayıt Ol"}
        </button>
      </form>
      <p className="mt-4 text-center">
        Hesabınız var mı?{" "}
        <Link
          to="/login"
          className="text-blue-600 hover:text-blue-800 underline"
        >
          Giriş Yap
        </Link>
      </p>
    </div>
  );
};
