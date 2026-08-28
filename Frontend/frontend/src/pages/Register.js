import React, { useState } from "react";
import translations from "../translations";

function Register({ onRegistrationSuccess }) {

    const [language, setLanguage] = useState(
        localStorage.getItem("language") || "kannada"
    );

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        village: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const t = translations[language];


    const changeLanguage = (event) => {

        const selectedLanguage =
            event.target.value;

        setLanguage(selectedLanguage);

        localStorage.setItem(
            "language",
            selectedLanguage
        );

        setMessage("");
        setError("");
    };


    const handleChange = (event) => {

        setFormData({
            ...formData,
            [event.target.name]:
                event.target.value
        });

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        setMessage("");
        setError("");


        if (
            !formData.name ||
            !formData.phone ||
            !formData.village
        ) {

            setError(t.fillAll);

            return;
        }


        try {

            // First check if farmer already exists

            const checkResponse =
                await fetch(
                    "http://localhost:5000/api/farmer/check",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            phone:
                                formData.phone
                        })
                    }
                );


            const checkData =
                await checkResponse.json();


            // -----------------------------
            // EXISTING FARMER
            // -----------------------------

            if (checkData.registered) {

                const existingFarmer =
                    checkData.farmer;


                localStorage.setItem(
                    "farmer",
                    JSON.stringify(
                        existingFarmer
                    )
                );


                setMessage(
                    language === "kannada"
                        ? `ಸ್ವಾಗತ ${existingFarmer.name}!`
                        : language === "hindi"
                        ? `स्वागत है ${existingFarmer.name}!`
                        : `Welcome ${existingFarmer.name}!`
                );


                // Go to Home

                if (onRegistrationSuccess) {

                    onRegistrationSuccess(
                        existingFarmer
                    );

                }

                return;
            }


            // -----------------------------
            // NEW FARMER
            // -----------------------------

            const response =
                await fetch(
                    "http://localhost:5000/api/register",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                formData
                            )
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setError(
                    data.message
                );

                return;
            }


            localStorage.setItem(
                "farmer",
                JSON.stringify(
                    data.farmer
                )
            );


            setMessage(
                language === "kannada"
                    ? `ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ಸ್ವಾಗತ ${data.farmer.name}!`
                    : language === "hindi"
                    ? `पंजीकरण सफल हुआ। स्वागत है ${data.farmer.name}!`
                    : `Registration successful. Welcome ${data.farmer.name}!`
            );


            if (onRegistrationSuccess) {

                onRegistrationSuccess(
                    data.farmer
                );

            }

        } catch (error) {

            setError(
                t.serverError
            );

        }

    };


    return (

        <div className="register-page">

            <div className="register-card">

                <div className="language-box">

                    <label>
                        {t.language}
                    </label>

                    <select
                        value={language}
                        onChange={changeLanguage}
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


                {/* Logo */}

                <div className="logo">
                    🌾
                </div>


                <h1>
                    {t.appName}
                </h1>


                <p className="subtitle">
                    {t.registerSubtitle}
                </p>


                <form
                    onSubmit={handleSubmit}
                >

                    <label>
                        {t.name}
                    </label>

                    <input
                        type="text"
                        name="name"
                        placeholder={
                            t.namePlaceholder
                        }
                        value={
                            formData.name
                        }
                        onChange={
                            handleChange
                        }
                    />


                    <label>
                        {t.phone}
                    </label>

                    <input
                        type="tel"
                        name="phone"
                        placeholder={
                            t.phonePlaceholder
                        }
                        value={
                            formData.phone
                        }
                        onChange={
                            handleChange
                        }
                    />


                    <label>
                        {t.village}
                    </label>

                    <input
                        type="text"
                        name="village"
                        placeholder={
                            t.villagePlaceholder
                        }
                        value={
                            formData.village
                        }
                        onChange={
                            handleChange
                        }
                    />


                    <button type="submit">
                        {t.register}
                    </button>

                </form>


                {message && (

                    <div className="success-message">

                        ✓ {message}

                    </div>

                )}


                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}

            </div>

        </div>

    );

}

export default Register;