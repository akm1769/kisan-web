import React, { useState } from "react";

const API_BASE = "http://localhost:5000";

function FarmerLogin({ language, onLogin, onRegister }) {

    // step: "phone" -> "otp"
    const [step, setStep] = useState("phone");
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [devOtp, setDevOtp] = useState(""); // shown only for local demo/testing
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const text = {
        kannada: {
            title: "ರೈತ ಲಾಗಿನ್",
            subtitle: "ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಲಾಗಿನ್ ಮಾಡಿ",
            otpSubtitle: "ನಿಮ್ಮ ಮೊಬೈಲ್‌ಗೆ ಕಳುಹಿಸಲಾದ OTP ನಮೂದಿಸಿ",
            phone: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
            otp: "OTP ನಮೂದಿಸಿ",
            sendOtp: "OTP ಕಳುಹಿಸಿ",
            verifyOtp: "ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮುಂದುವರಿಸಿ",
            resend: "OTP ಮರುಕಳುಹಿಸಿ",
            changeNumber: "ಸಂಖ್ಯೆ ಬದಲಾಯಿಸಿ",
            register: "ಹೊಸ ರೈತ ನೋಂದಣಿ",
            required: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
            otpRequired: "OTP ನಮೂದಿಸಿ",
            notFound: "ರೈತ ನೋಂದಣಿಯಾಗಿಲ್ಲ",
            server: "ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
            otpSentTo: "OTP ಕಳುಹಿಸಲಾಗಿದೆ"
        },
        hindi: {
            title: "किसान लॉगिन",
            subtitle: "अपने मोबाइल नंबर से लॉगिन करें",
            otpSubtitle: "अपने मोबाइल पर भेजा गया OTP दर्ज करें",
            phone: "मोबाइल नंबर",
            otp: "OTP दर्ज करें",
            sendOtp: "OTP भेजें",
            verifyOtp: "सत्यापित करें और जारी रखें",
            resend: "OTP पुनः भेजें",
            changeNumber: "नंबर बदलें",
            register: "नया किसान पंजीकरण",
            required: "मोबाइल नंबर दर्ज करें",
            otpRequired: "OTP दर्ज करें",
            notFound: "किसान पंजीकृत नहीं है",
            server: "सर्वर से कनेक्ट नहीं हो सका",
            otpSentTo: "OTP भेजा गया"
        },
        english: {
            title: "Farmer Login",
            subtitle: "Login using your mobile number",
            otpSubtitle: "Enter the OTP sent to your mobile number",
            phone: "Mobile Number",
            otp: "Enter OTP",
            sendOtp: "Send OTP",
            verifyOtp: "Verify & Continue",
            resend: "Resend OTP",
            changeNumber: "Change number",
            register: "New Farmer Registration",
            required: "Please enter mobile number",
            otpRequired: "Please enter the OTP",
            notFound: "Farmer is not registered",
            server: "Unable to connect to server",
            otpSentTo: "OTP sent to"
        }
    };

    const t = text[language] || text.english;

    // -------------------------------------------------
    // STEP 1: Send OTP
    // -------------------------------------------------

    const handleSendOtp = async (event) => {

        event.preventDefault();
        setError("");

        if (!phone.trim() || phone.trim().length < 10) {
            setError(t.required);
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_BASE}/api/otp/send`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: phone.trim() })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || t.server);
                setLoading(false);
                return;
            }

            // devOtp is only present in local/dev mode, before a real
            // SMS gateway is connected — shown here purely so the demo
            // is usable without sending a real text message.
            if (data.devOtp) {
                setDevOtp(data.devOtp);
            }

            setStep("otp");

        } catch (error) {
            setError(t.server);
        } finally {
            setLoading(false);
        }
    };

    // -------------------------------------------------
    // STEP 2: Verify OTP, then check farmer registration
    // -------------------------------------------------

    const handleVerifyOtp = async (event) => {

        event.preventDefault();
        setError("");

        if (!otp.trim()) {
            setError(t.otpRequired);
            return;
        }

        setLoading(true);

        try {
            const verifyResponse = await fetch(`${API_BASE}/api/otp/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: phone.trim(), code: otp.trim() })
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.verified) {
                setError(verifyData.message || t.server);
                setLoading(false);
                return;
            }

            const checkResponse = await fetch(`${API_BASE}/api/farmer/check`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: phone.trim() })
            });

            const checkData = await checkResponse.json();

            if (!checkResponse.ok || !checkData.registered) {
                setError(checkData.message || t.notFound);
                setLoading(false);
                return;
            }

            localStorage.setItem("farmer", JSON.stringify(checkData.farmer));
            onLogin(checkData.farmer);

        } catch (error) {
            setError(t.server);
        } finally {
            setLoading(false);
        }
    };

    const handleResend = () => {
        setOtp("");
        handleSendOtp({ preventDefault: () => {} });
    };

    return (

        <div className="farmer-login-page">

            <div className="farmer-login-card">

                <div className="farmer-login-icon">
                    🌾
                </div>

                <h1>{t.title}</h1>

                {step === "phone" && (
                    <>
                        <p>{t.subtitle}</p>

                        <form onSubmit={handleSendOtp}>

                            <label>{t.phone}</label>

                            <input
                                type="tel"
                                value={phone}
                                onChange={(event) => setPhone(event.target.value)}
                                placeholder="Enter mobile number"
                            />

                            <button type="submit" disabled={loading}>
                                {loading ? "..." : t.sendOtp}
                            </button>

                        </form>
                    </>
                )}

                {step === "otp" && (
                    <>
                        <p>
                            {t.otpSubtitle}
                            <br />
                            <strong>{t.otpSentTo} {phone}</strong>
                        </p>

                        <form onSubmit={handleVerifyOtp}>

                            <label>{t.otp}</label>

                            <div className="otp-input-row">
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(event) =>
                                        setOtp(event.target.value.replace(/\D/g, ""))
                                    }
                                    placeholder="••••••"
                                />
                            </div>

                            {devOtp && (
                                <div className="otp-helper-text">
                                    Demo mode — no SMS gateway connected yet.
                                    Your OTP is: <strong>{devOtp}</strong>
                                </div>
                            )}

                            <button type="submit" disabled={loading}>
                                {loading ? "..." : t.verifyOtp}
                            </button>

                        </form>

                        <button
                            className="otp-resend-button"
                            onClick={handleResend}
                            disabled={loading}
                        >
                            {t.resend}
                        </button>

                        <button
                            className="register-link-button"
                            onClick={() => {
                                setStep("phone");
                                setOtp("");
                                setError("");
                            }}
                        >
                            {t.changeNumber}
                        </button>
                    </>
                )}

                {error && (
                    <div className="farmer-login-error">
                        {error}
                    </div>
                )}

                {step === "phone" && (
                    <button
                        className="register-link-button"
                        onClick={onRegister}
                    >
                        {t.register}
                    </button>
                )}

            </div>

        </div>
    );
}

export default FarmerLogin;
