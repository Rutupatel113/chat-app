import React from "react";
import { useNavigate } from "react-router-dom";
import assets from "../assets/assets";
import {
  getAuth,
  signInWithEmailAndPassword,
 
} from "firebase/auth";
import { app } from "../firebase";
import { useFormik } from "formik";
import * as Yup from "yup";

const auth = getAuth(app);

const Login = () => {
    const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      password: Yup.string()
        .required("Password is required"),
    }),
    onSubmit: (values) => {
      signInWithEmailAndPassword(auth, values.email, values.password)
        .then((userCredential) => {
          const user = userCredential.user;

          const userData = {
            loginDetails: {
              id: user.uid,
              email: user.email,
            },
          };

          alert("Logged in successfully");
          navigate("/profile");
        })
        .catch((err) => alert(err.message));
    },
  });
  return (
    <div
      className="h-screen w-full bg-cover bg-center flex items-center justify-around "
      style={{ backgroundImage: "url('/background.png')" }}
    >
      <img src={assets.logo_big} alt="" className="w-70" />
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-white shadow-2xl rounded-2xl p-10 w-[400px]">
        <h1 className="text-2xl font-bold text-center text-gray-800">
          Login to Your Account
        </h1>
        <p className="text-center text-gray-500 text-sm mb-6">
          Sign in to manage your events
        </p>

        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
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
              <p className="text-red-500 text-sm mt-1">{formik.errors.email}</p>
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
            Login
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="font-bold text-purple-600 cursor-pointer"
          >
            Sign Up
          </span>
        </p>
      </div>
      </div>
    </div>
  );
};

export default Login;
