import React, { useEffect, useState } from "react";

import Register from "./pages/Register";
import FarmerLogin from "./pages/FarmerLogin";
import OfficerLogin from "./pages/OfficerLogin";
import Booking from "./pages/Booking";
import Queue from "./pages/Queue";
import Status from "./pages/Status";
import CentreDashboard from "./pages/CentreDashboard";

import translations from "./translations";

import "./App.css";


function App() {

    const [farmer, setFarmer] = useState(
        JSON.parse(
            localStorage.getItem("farmer")
        )
    );

    const [officer, setOfficer] = useState(
        localStorage.getItem("officer") === "true"
    );

    const [page, setPage] = useState(
        officer
            ? "centre"
            : farmer
                ? "home"
                : "farmer-login"
    );

    const [language, setLanguage] = useState(
        localStorage.getItem("language") ||
        "kannada"
    );


    const t =
        translations[language] ||
        translations.english;


    // =========================================
    // LANGUAGE LISTENER
    // =========================================

    useEffect(() => {

        const handleLanguageChanged = () => {

            const savedLanguage =
                localStorage.getItem("language") ||
                "kannada";

            setLanguage(savedLanguage);

        };

        window.addEventListener(
            "languageChanged",
            handleLanguageChanged
        );

        return () => {

            window.removeEventListener(
                "languageChanged",
                handleLanguageChanged
            );

        };

    }, []);


    // =========================================
    // LANGUAGE CHANGE
    // =========================================

    const handleLanguageChange = (event) => {

        const selectedLanguage =
            event.target.value;

        localStorage.setItem(
            "language",
            selectedLanguage
        );

        setLanguage(
            selectedLanguage
        );

        window.dispatchEvent(
            new Event("languageChanged")
        );

    };


    // =========================================
    // GLOBAL LANGUAGE SELECTOR
    // =========================================

    const LanguageSelector = () => (

        <div className="global-language">

            <label>
                {t.language || "Language"}
            </label>

            <select
                value={language}
                onChange={handleLanguageChange}
            >

                <option value="kannada">
                    ಕನ್ನಡ
                </option>

                <option value="english">
                    English
                </option>

                <option value="hindi">
                    हिन्दी
                </option>

            </select>

        </div>
    );


    // =========================================
    // FARMER LOGIN
    // =========================================

    const handleFarmerLogin = (loggedFarmer) => {

        setFarmer(loggedFarmer);

        setPage("home");

    };


    // =========================================
    // FARMER LOGOUT
    // =========================================

    const handleFarmerLogout = () => {

        localStorage.removeItem("farmer");

        setFarmer(null);

        setPage("farmer-login");

    };


    // =========================================
    // OFFICER LOGIN
    // =========================================

    const handleOfficerLogin = () => {

        setOfficer(true);

        setPage("centre");

    };


    // =========================================
    // OFFICER LOGOUT
    // =========================================

    const handleOfficerLogout = () => {

        localStorage.removeItem("officer");

        setOfficer(false);

        setPage("officer-login");

    };


    // =========================================
    // REGISTRATION SUCCESS
    // =========================================

    const handleRegistrationSuccess = (newFarmer) => {

        localStorage.setItem(
            "farmer",
            JSON.stringify(newFarmer)
        );

        setFarmer(newFarmer);

        setPage("home");

    };


    // =========================================
    // OFFICER PORTAL
    // =========================================

    if (officer) {

        return (

            <div>

                <LanguageSelector />

                <div className="simple-nav officer-nav">

                    <div className="nav-left">

                        👮{" "}
                        {t.officerPortal ||
                            "Officer Portal"}

                    </div>

                    <div className="nav-buttons">

                        <button
                            onClick={() =>
                                setPage("centre")
                            }
                        >
                            🏢{" "}
                            {t.centreDashboard ||
                                "Centre Dashboard"}
                        </button>

                        <button
                            onClick={
                                handleOfficerLogout
                            }
                        >
                            🚪{" "}
                            {t.logout ||
                                "Logout"}
                        </button>

                    </div>

                </div>


                {page === "centre" && (

                    <CentreDashboard
                        language={language}
                    />

                )}

            </div>

        );
    }


    // =========================================
    // FARMER REGISTRATION
    // =========================================

    if (page === "register") {

        return (

            <div>

                <LanguageSelector />

                <Register
                    language={language}
                    onRegistrationSuccess={
                        handleRegistrationSuccess
                    }
                />

                <div className="login-switch">

                    <button
                        onClick={() =>
                            setPage("farmer-login")
                        }
                    >
                        ← Farmer Login
                    </button>

                </div>

            </div>

        );
    }


    // =========================================
    // OFFICER LOGIN
    // =========================================

    if (page === "officer-login") {

        return (

            <div>

                <LanguageSelector />

                <OfficerLogin
                    language={language}
                    onLogin={
                        handleOfficerLogin
                    }
                />

                <div className="login-switch">

                    <button
                        onClick={() =>
                            setPage("farmer-login")
                        }
                    >
                        ← Farmer Login
                    </button>

                </div>

            </div>

        );
    }


    // =========================================
    // FARMER LOGIN
    // =========================================

    if (!farmer) {

        return (

            <div>

                <LanguageSelector />

                <FarmerLogin
                    language={language}
                    onLogin={
                        handleFarmerLogin
                    }
                    onRegister={() =>
                        setPage("register")
                    }
                />

                <div className="login-switch">

                    <button
                        onClick={() =>
                            setPage("officer-login")
                        }
                    >
                        👮 Officer Login
                    </button>

                </div>

            </div>
        );
    }


    // =========================================
    // FARMER PORTAL
    // =========================================

    return (

        <div>

            <LanguageSelector />

            <div className="simple-nav farmer-nav">

                <div className="nav-left">

                    🌾{" "}
                    {t.appName ||
                        "Smart Procurement"}

                </div>

                <div className="nav-buttons">

                    <button
                        onClick={() =>
                            setPage("home")
                        }
                    >
                        🏠 {t.home || "Home"}
                    </button>

                    <button
                        onClick={() =>
                            setPage("booking")
                        }
                    >
                        📅 {t.bookSlot || "Book Slot"}
                    </button>

                    <button
                        onClick={() =>
                            setPage("queue")
                        }
                    >
                        📍 {t.myQueue || "My Queue"}
                    </button>

                    <button
                        onClick={() =>
                            setPage("status")
                        }
                    >
                        📊 {t.myStatus || "My Status"}
                    </button>

                    <button
                        onClick={
                            handleFarmerLogout
                        }
                    >
                        🚪 {t.logout || "Logout"}
                    </button>

                </div>

            </div>


            {/* HOME */}

            {page === "home" && (

                <div className="home-page">

                    <div className="home-card">

                        <div className="home-icon">
                            🌾
                        </div>

                        <h1>
                            {t.welcome || "Welcome"},{" "}
                            {farmer.name}
                        </h1>

                        <p>
                            {farmer.village}
                        </p>

                        <div className="home-options">

                            <button
                                onClick={() =>
                                    setPage("booking")
                                }
                            >
                                📅
                                <span>
                                    {t.bookYourSlot ||
                                        "Book Your Slot"}
                                </span>
                            </button>

                            <button
                                onClick={() =>
                                    setPage("queue")
                                }
                            >
                                📍
                                <span>
                                    {t.viewQueue ||
                                        "View Queue"}
                                </span>
                            </button>

                            <button
                                onClick={() =>
                                    setPage("status")
                                }
                            >
                                📊
                                <span>
                                    {t.viewStatus ||
                                        "View Status"}
                                </span>
                            </button>

                        </div>

                    </div>

                </div>
            )}


            {/* BOOKING */}

            {page === "booking" && (

                <Booking
                    language={language}
                />

            )}


            {/* QUEUE */}

            {page === "queue" && (

                <Queue
                    language={language}
                />

            )}


            {/* STATUS */}

            {page === "status" && (

                <Status
                    language={language}
                />

            )}

        </div>
    );
}

export default App;