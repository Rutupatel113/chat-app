import React from "react";
import assets from "../assets/assets";
import { useFormik } from "formik";
import * as Yup from "yup";
import { app } from "../firebase";
import { useNavigate } from "react-router-dom";

import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";


const auth = getAuth(app);
const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

const Signup = () => {
    const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: "",
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      username: Yup.string().required("Username is required"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    }),
   onSubmit: async (values) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      values.email,
      values.password
    );

    const user = userCredential.user;

    // Save additional info in Firestore
    await setDoc(doc(db, "users", user.uid), {
  uid: user.uid, // <--- important
  username: values.username,
  email: values.email,
  createdAt: new Date(),
});


    alert("Account created successfully");
    navigate("/login");
  } catch (err) {
    alert(err.message);
  }
},

  });

  const signupWithGoogle = async () => {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    const user = userCredential.user;

    // Check if user already exists
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists()) {
  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid, // <--- important
    username: user.displayName || "User",
    email: user.email,
    createdAt: new Date(),
  });
}


    alert("Signed in with Google");
    navigate("/profile"); // or "/chat"
  } catch (err) {
    alert(err.message);
  }
};

  return (
    <div
      className="h-screen w-full bg-cover bg-center flex items-center justify-around "
      style={{ backgroundImage: "url('/background.png')" }}
    >
      <img src={assets.logo_big} alt="" className="w-70" />
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-white shadow-2xl rounded-2xl p-10 w-[400px]">
          <h1 className="text-2xl font-bold text-center text-gray-800">
            Create an Account
          </h1>
          <p className="text-center text-gray-500 text-sm mb-6">
            Sign up to manage your events
          </p>

          <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                name="username"
                placeholder="Enter your username"
                className="w-full border rounded-lg px-3 py-2"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.username}
              />
              {formik.touched.username && formik.errors.username ? (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.username}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="w-full border rounded-lg px-3 py-2"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
              />
              {formik.touched.email && formik.errors.email ? (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.email}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                className="w-full border rounded-lg px-3 py-2"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
              />
              {formik.touched.password && formik.errors.password ? (
                <p className="text-red-500 text-sm mt-1">
                  {formik.errors.password}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="bg-purple-600 text-white w-full py-2 rounded-lg mt-2"
            >
              Sign Up
            </button>

            <button
              type="button"
              onClick={signupWithGoogle}
              className="border border-gray-300 w-full py-2 rounded-lg"
            >
              Sign Up with Google
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="font-bold text-purple-600 cursor-pointer"
            >
              Sign In
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
