import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";

import arclogo from "../assets/arclogo.png";
import dashpic from "../assets/dashpic.jpg";


const Signup = () => {
  const navigate = useNavigate();

const [username, setUsername] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

useEffect(() => {
  const token = localStorage.getItem("token");

  if (token) {
    navigate("/dashboard");
  }
}, [navigate]);

const handleSignup = async (e) => {
  e.preventDefault();

  setLoading(true);
  setError("");

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      }
    );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
          "Registration failed"
      );
    }

    localStorage.setItem(
      "token",
      data.token
    );

    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    navigate("/dashboard");
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen w-screen bg-[#ECE9E2] flex items-center justify-center px-4 py-6 overflow-hidden">
      
      {/* MAIN CONTAINER */}
      <div className="w-full max-w-[1320px] min-h-[88vh] bg-[#F7F5F1] rounded-[34px] overflow-hidden border border-[#D8D2C7] shadow-[0_10px_40px_rgba(0,0,0,0.06)] grid grid-cols-1 lg:grid-cols-12">

        {/* LEFT PANEL */}
        <div
          className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#183118] group cursor-pointer"
        >
          
          {/* IMAGE */}
          <img
            src={dashpic}
            alt="Architecture"
            className="
              absolute inset-0 w-full h-full object-cover opacity-45
              mix-blend-luminosity
              scale-100 group-hover:scale-110
              transition-transform duration-[2500ms] ease-out
            "
          />

          {/* OVERLAY */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#102410]/85 via-[#1B3A1B]/45 to-[#0E1C0E]/80" />

          {/* CENTERED CONTENT */}
          <div className="relative z-10 flex items-center justify-center h-full w-full">
            
            {/* INNER CONTENT BOX */}
            <div
              className="
                w-full max-w-[420px]
                px-6
                transition-all duration-700
                group-hover:translate-x-2
              "
            >
              
              {/* LOGO */}
              <img
                src={arclogo}
                alt="logo"
                className="
                  w-[100px] object-contain brightness-0 invert
                  mb-20
                  transition-all duration-700
                  group-hover:translate-x-1
                "
              />

              {/* TITLE */}
              <h2 className="text-[30px] font-medium text-white tracking-[-0.03em] leading-tight">
                Arcanum AI
              </h2>

              {/* SMALL LINE */}
              <div className="w-16 h-[2px] bg-[#D9D5CC] mt-7 rounded-full opacity-90"></div>

              {/* DESCRIPTION */}
              <p className="mt-8 text-[17px] leading-[2] text-[#E7E4DD] font-normal">
                Architecting intelligent environments
                and seamless digital spatial dynamics.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="col-span-1 lg:col-span-7 bg-[#F7F5F1] flex flex-col px-6 sm:px-12 lg:px-24 py-10">
          
          {/* TOP LOGO */}
          <div className="flex justify-center lg:justify-start">
            <img
              src={arclogo}
              alt="logo"
              className="w-[90px] object-contain opacity-75 mix-blend-multiply"
            />
          </div>

          {/* CENTER FORM */}
          <div className="flex-1 flex items-center justify-center">
            
            <div className="w-full max-w-[500px]">
              
              {/* HEADING */}
              <div className="mb-14">
                
                <h1 className="text-[50px] leading-[0.95] tracking-[-0.05em] font-semibold text-[#173117]">
                  Create your Account
                </h1>

                <p className="mt-6 text-[15px] leading-8 text-[#6B736A] max-w-[520px]">
                  Create your Arcanum AI account and start building intelligent experiences.
                </p>
              </div>

              {/* FORM */}
              <form
                onSubmit={handleSignup}
                className="space-y-7"
              >
                {/* USERNAME */}
                <div className="space-y-3">
  <label className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[#374737]">
    Username
  </label>

  <input
    type="text"
    value={username}
    onChange={(e) =>
      setUsername(e.target.value)
    }
    placeholder="Enter username"
    className="
      w-full h-[62px] px-6 rounded-2xl border
      border-[#D8D3CA] bg-white text-[16px]
      text-[#2A2A2A] placeholder:text-stone-400
      outline-none focus:border-[#1D381C]
      focus:ring-4 focus:ring-[#1D381C]/5
      transition-all
    "
  />
</div>
                {/* EMAIL */}
                <div className="space-y-3">
                  
                  <label className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[#374737]">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) =>
                    setEmail(e.target.value)
                    }
                    placeholder="name@example.com"
                    className="
                      w-full h-[62px] px-6 rounded-2xl border
                      border-[#D8D3CA] bg-white text-[16px]
                      text-[#2A2A2A] placeholder:text-stone-400
                      outline-none focus:border-[#1D381C]
                      focus:ring-4 focus:ring-[#1D381C]/5
                      transition-all
                    "
                  />
                </div>

                {/* PASSWORD */}
                <div className="space-y-3">
                  
                  <div className="flex items-center justify-between">
                    
                    <label className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[#374737]">
                      Password
                    </label>

                    <button
                      type="button"
                      className="text-[10px] font-medium text-[#223B1F] hover:underline"
                    >
                      Forgot?
                    </button>
                  </div>

                  <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                  setPassword(e.target.value)
                  }
                  placeholder="••••••••"
                    className="
                      w-full h-[62px] px-6 rounded-2xl border
                      border-[#D8D3CA] bg-white text-[16px]
                      text-[#2A2A2A] placeholder:text-stone-400
                      outline-none focus:border-[#1D381C]
                      focus:ring-4 focus:ring-[#1D381C]/5
                      transition-all
                    "
                  />
                </div>
                {error && (
                  <div className="text-red-600 text-sm">
                  {error}
                </div>
                 )}
                {/* SIGN IN BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      w-full h-[62px] rounded-2xl
                      bg-gradient-to-r from-[#183318]
                      via-[#1F4B1F] to-[#183318]
                      text-white text-[17px] font-semibold
                      shadow-md hover:opacity-95
                      hover:scale-[1.01]
                      transition-all duration-300
                    "
                  >
                    {loading
                       ? "Creating Account..."
                       : "Create Account"}
                  </button>
                </div>
              </form>

              {/* DIVIDER */}
              <div className="relative flex items-center my-10">
                
                <div className="flex-grow border-t border-[#DDD8CF]"></div>

                <span className="mx-5 text-[12px] uppercase tracking-[0.22em] text-[#8B9187] font-semibold">
                  OR
                </span>

                <div className="flex-grow border-t border-[#DDD8CF]"></div>
              </div>

              {/* SOCIAL BUTTONS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* GOOGLE */}
                <button
                  className="
                    group h-[60px] rounded-2xl border border-[#DDD8CF]
                    bg-white flex items-center justify-center gap-3
                    text-[16px] font-medium text-[#444]
                    transition-all duration-300 ease-out
                    hover:-translate-y-1
                    hover:shadow-xl hover:shadow-black/5
                    hover:border-[#CFC8BC]
                    hover:bg-[#FAFAF8]
                    active:scale-[0.98]
                  "
                >
                  <FcGoogle
                    size={22}
                    className="
                      transition-transform duration-300
                      group-hover:scale-110
                    "
                  />

                  <span className="transition-all duration-300">
                    Google
                  </span>
                </button>

                {/* APPLE */}
                <button
                  className="
                    group h-[60px] rounded-2xl border border-[#DDD8CF]
                    bg-white flex items-center justify-center gap-3
                    text-[16px] font-medium text-[#444]
                    transition-all duration-300 ease-out
                    hover:-translate-y-1
                    hover:shadow-xl hover:shadow-black/5
                    hover:border-[#CFC8BC]
                    hover:bg-[#FAFAF8]
                    active:scale-[0.98]
                  "
                >
                  <FaApple
                    size={19}
                    className="
                      transition-transform duration-300
                      group-hover:scale-110 group-hover:rotate-6
                    "
                  />

                  <span className="transition-all duration-300">
                    Apple
                  </span>
                </button>
              </div>

              {/* FOOTER */}
              <div className="mt-14 text-center text-[16px] text-[#737B73]">
                Already have an account?{" "}
                <span
  onClick={() =>
    navigate("/login")
  }
  className="font-semibold text-[#223B1F] hover:underline cursor-pointer"
>
  Sign In
</span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;