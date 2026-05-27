import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Phone,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

export default function LoginPage({ setIsLoggedIn }) {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  // OTP TIMER
  useEffect(() => {
    let interval;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  // AUTO FILL OTP AFTER 4 SECONDS
  useEffect(() => {
    if (step !== 2) return;
    const timeout = setTimeout(() => {
      const savedOtp = localStorage.getItem("dev_otp");
      if (savedOtp && savedOtp.length === 6) {
        setOtp(savedOtp.split(""));
      }
    }, 4000);
    return () => clearTimeout(timeout);
  }, [step]);

  // SEND OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${API}/access/approval-employee/login`, { phone });
      toast.success(res?.data?.message);

      // SAVE OTP (dev — returned in response)
      if (res.data.otp) {
        localStorage.setItem("dev_otp", res.data.otp);
      }

      setStep(2);
      setTimer(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${API}/access/approval-employee/verify-otp`, {
        phone,
        otp: otp.join(""),
      });

      // TOKEN
      localStorage.setItem("employee_token", res.data.token);

      // EMPLOYEE DATA
      localStorage.setItem("employee_data", JSON.stringify(res.data.employee));

      // 30 DAYS EXPIRY (matches backend expiresIn: "30d")
      const expiryTime = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem("employee_token_expiry", expiryTime.toString());

      // CLEAR DEV OTP
      localStorage.removeItem("dev_otp");

      toast.success("Login successful");
      setIsLoggedIn(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  // RESEND OTP
  const handleResendOtp = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${API}/access/approval-employee/login`, { phone });
      toast.success(res?.data?.message);

      // UPDATE DEV OTP
      if (res.data.otp) {
        localStorage.setItem("dev_otp", res.data.otp);
      }

      setTimer(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  // OTP INPUT CHANGE
  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  // OTP BACKSPACE
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, #FADADD 0%, #FEE2E2 50%, #FCE7F3 100%)",
      }}
    >
      <div className="w-full max-w-md">
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-8">

          {/* STEP 1 — PHONE */}
          {step === 1 && (
            <div>
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-3xl bg-white shadow-xl flex items-center justify-center mx-auto mb-5">
                  <ShieldCheck className="w-10 h-10 text-pink-500" />
                </div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  Employee Admin
                </h1>
                <p className="text-gray-600 text-sm">Secure OTP Login System</p>
              </div>

              <form onSubmit={handleSendOtp}>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400 w-5 h-5" />
                    <input
                      type="tel"
                      required
                      placeholder="Enter your phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-14 pl-12 pr-4 rounded-2xl border border-pink-100 bg-white/80 focus:outline-none focus:ring-2 focus:ring-pink-300 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold flex items-center justify-center gap-2 hover:scale-[1.01] transition-all shadow-lg disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="animate-spin w-5 h-5" />
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* STEP 2 — OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-pink-100 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-8 h-8 text-pink-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Verify OTP
                </h2>
                <p className="text-sm text-gray-600">OTP sent to</p>
                <p className="font-semibold text-pink-500 mt-1 break-all">
                  {phone}
                </p>
              </div>

              {/* OTP INPUTS */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3 text-center">
                  Enter OTP
                </label>
                <div className="flex items-center justify-center gap-2 sm:gap-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, index)}
                      onKeyDown={(e) => handleOtpKeyDown(e, index)}
                      className="w-12 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-2xl border border-pink-100 bg-white/80 focus:outline-none focus:ring-2 focus:ring-pink-300 transition-all"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.join("").length !== 6}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold flex items-center justify-center gap-2 hover:scale-[1.01] transition-all shadow-lg disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="animate-spin w-5 h-5" />
                ) : (
                  "Verify OTP"
                )}
              </button>

              {/* RESEND */}
              <div className="text-center mt-5">
                {timer > 0 ? (
                  <p className="text-sm text-gray-500">
                    Resend OTP in{" "}
                    <span className="font-bold text-pink-500">{timer}s</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-pink-500 font-semibold hover:underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}