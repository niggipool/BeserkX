import React, { useState, useContext } from "react";
import Background from "../Components/Background";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

import API from "../api/axios";

const ForgotPasswordModal = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    try {
      await API.post("/auth/forgot-password-otp", {
        email,
      });

      setOtpSent(true);

      alert("OTP Sent");
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };
  const verifyOtp = async () => {
    try {
      await API.post("/auth/verify-reset-otp", {
        email,
        otp,
      });

      setStep(2);
    } catch (err) {
      alert("Invalid OTP");
    }
  };

  const resetPassword = async () => {
    try {
      setLoading(true);

      await API.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });

      alert("Password reset successful");

      onClose();
    } catch (err) {
      alert(err.response?.data?.error || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] bg-black/90 backdrop-blur-[3px] flex items-center justify-center overflow-hidden px-6">
      {/* BACKGROUND GLOW */}
      <div
        className="
        absolute
        w-[500px]
        h-[500px]
        bg-[#7a0000]/20
        blur-[120px]
        rounded-full
      "
      />

      {/* MODAL */}
      <div
        className="
        relative
        w-full
        max-w-lg
        border
        border-[#7a0000]/30
        bg-[#0b0b0f]
        rounded-3xl
        p-8
        shadow-[0_0_50px_rgba(120,0,0,0.18)]
      "
      >
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="
          absolute
          top-4
          right-5
          text-zinc-600
          hover:text-white
          transition
          text-xl
        "
        >
          ✕
        </button>

        {/* TITLE */}
        <div className="text-center mb-8">
          <h1
            className="
            text-red-700
            berserk-font
            text-4xl
            tracking-[6px]
          "
          >
            BERSERK X
          </h1>

          <p
            className="
            text-zinc-500
            text-xs
            tracking-[4px]
            mt-3
          "
          >
            THE BRAND REMEMBERS
          </p>
        </div>

        {/* DIVIDER */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-red-900/40 to-transparent mb-8"></div>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            {/* EMAIL */}
            <input
              type="email"
              placeholder="Messenger Raven"
              value={email}
              disabled={otpSent}
              onChange={(e) => setEmail(e.target.value)}
              className={`
              w-full
              border
              rounded-2xl
              px-4
              py-4
              outline-none
              transition-all
              placeholder:text-zinc-600

              ${
                otpSent
                  ? `
                    bg-zinc-900
                    border-zinc-800
                    text-zinc-500
                    cursor-not-allowed
                    opacity-70
                  `
                  : `
                    bg-black/40
                    border-zinc-800
                    text-white
                    focus:border-red-900
                    focus:ring-1
                    focus:ring-red-900/40
                  `
              }
            `}
            />

            {!otpSent ? (
              <button
                onClick={sendOtp}
                className="
                w-full
                mt-5
                bg-[#7a0000]
                hover:bg-[#8d0000]
                transition-all
                py-4
                rounded-2xl
                font-bold
                tracking-[3px]
                shadow-[0_0_20px_rgba(120,0,0,0.25)]
                hover:shadow-[0_0_30px_rgba(120,0,0,0.4)]
                active:scale-[0.98]
              "
              >
                SEND OTP
              </button>
            ) : (
              <>
                {/* OTP */}
                <input
                  type="text"
                  placeholder="ENTER OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="
                  w-full
                  mt-5
                  bg-black/40
                  border
                  border-zinc-800
                  rounded-2xl
                  px-4
                  py-4
                  outline-none
                  text-white
                  transition-all
                  focus:border-red-900
                  focus:ring-1
                  focus:ring-red-900/40
                  placeholder:text-zinc-600
                  tracking-[0.3em]
                  text-center
                "
                />

                <button
                  onClick={verifyOtp}
                  className="
                  w-full
                  mt-5
                  bg-[#7a0000]
                  hover:bg-[#8d0000]
                  transition-all
                  py-4
                  rounded-2xl
                  font-bold
                  tracking-[3px]
                  shadow-[0_0_20px_rgba(120,0,0,0.25)]
                  hover:shadow-[0_0_30px_rgba(120,0,0,0.4)]
                  active:scale-[0.98]
                "
                >
                  VERIFY OTP
                </button>
              </>
            )}
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="NEW OATH"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="
      w-full
      bg-black/40
      border
      border-zinc-800
      rounded-2xl
      px-4
      py-4
      pr-12
      outline-none
      text-white
      transition-all
      focus:border-red-900
      focus:ring-1
      focus:ring-red-900/40
      placeholder:text-zinc-600
    "
              />

              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="
      absolute
      right-4
      top-1/2
      -translate-y-1/2
      text-zinc-500
      hover:text-white
      transition
    "
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              onClick={resetPassword}
              className="
              w-full
              mt-5
              bg-[#7a0000]
              hover:bg-[#8d0000]
              transition-all
              py-4
              rounded-2xl
              font-bold
              tracking-[3px]
              shadow-[0_0_20px_rgba(120,0,0,0.25)]
              hover:shadow-[0_0_30px_rgba(120,0,0,0.4)]
              active:scale-[0.98]
            "
            >
              RESET PASSWORD
            </button>
          </>
        )}

        {/* FOOTER */}
        <p className="text-center text-xs text-zinc-600 italic mt-8">
          Every scar becomes part of the Brand.
        </p>
      </div>
    </div>
  );
};

const Signin = () => {
  const { signin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({ email: "", password: "" });

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      alert("Fill all fields");
      return;
    }

    const res = await signin(form);
    if (res.success) {
      navigate("/dashboard");
    } else {
      alert(res.message);
    }
  };

  return (
    <div>
      <div className="h-screen flex justify-center  text-[#d4c8c8]">
        <div className="flex flex-col justify-center p-10 relative">
          <h1 className="font-semibold text-white text-xl">ENTER THE BRAND</h1>

          <form className="mt-3" onSubmit={submitHandler}>
            <div className="mt-3">
              <h1 className="mb-0.5 text-sm">MARK OF IDENTITY</h1>
              <input
                className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="mt-3">
              <h1 className="mb-0.5 text-sm">HIDDEN OATH</h1>

              <div className="relative w-55">
                <input
                  className="
        border
        border-zinc-600
        px-3
        py-2.5
        rounded-xl
        outline-none
        w-full
        bg-transparent
      "
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password: e.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="
        absolute
        right-3
        top-1/2
        -translate-y-1/2
        text-zinc-500
        hover:text-white
      "
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="bg-[#7a0000] px-2 py-2 rounded-lg mt-4 text-sm w-full mb-1 berserk-font"
            >
              BREAK THROUGH
            </button>

            <div className="flex justify-center">
              <h4 className="text-xs mt-1.5 mr-1">Sacrifice</h4>
              <Link to="/signup">
                <span className="text-[#7a0000] underline font-semibold hover:font-bold">
                  HERE
                </span>
              </Link>
            </div>
            <div className="flex justify-center mt-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="
      text-xs
      text-[#7a0000]
      hover:text-red-700
      underline
    "
              >
                Forgot Oath?
              </button>
            </div>
          </form>
        </div>
      </div>
      {showForgotModal && (
        <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />
      )}
    </div>
  );
};

export default Signin;
