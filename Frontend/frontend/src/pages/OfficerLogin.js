import React, { useState } from "react";

function OfficerLogin({ language, onLogin }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const text = {
        kannada: {
            title: "ಅಧಿಕಾರಿ ಲಾಗಿನ್",
            subtitle: "ಖರೀದಿ ಕೇಂದ್ರ ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್",
            username: "ಬಳಕೆದಾರ ಹೆಸರು",
            password: "ಪಾಸ್‌ವರ್ಡ್",
            login: "ಲಾಗಿನ್",
            invalid: "ತಪ್ಪಾದ ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್"
        },
        hindi: {
            title: "अधिकारी लॉगिन",
            subtitle: "खरीद केंद्र अधिकारी पोर्टल",
            username: "उपयोगकर्ता नाम",
            password: "पासवर्ड",
            login: "लॉगिन",
            invalid: "गलत उपयोगकर्ता नाम या पासवर्ड"
        },
        english: {
            title: "Officer Login",
            subtitle: "Procurement Centre Officer Portal",
            username: "Username",
            password: "Password",
            login: "LOGIN",
            invalid: "Invalid username or password"
        }
    };

    const t = text[language] || text.english;

    const handleLogin = (event) => {

        event.preventDefault();

        setError("");

        // Demo officer credentials
        if (
            username === "officer" &&
            password === "1234"
        ) {

            localStorage.setItem(
                "officer",
                "true"
            );

            onLogin();

        } else {

            setError(t.invalid);

        }
    };

    return (

        <div className="officer-login-page">

            <div className="officer-login-card">

                <div className="officer-icon">
                    👮
                </div>

                <h1>
                    {t.title}
                </h1>

                <p>
                    {t.subtitle}
                </p>

                <form onSubmit={handleLogin}>

                    <label>
                        {t.username}
                    </label>

                    <input
                        type="text"
                        value={username}
                        onChange={(event) =>
                            setUsername(event.target.value)
                        }
                        placeholder="officer"
                    />

                    <label>
                        {t.password}
                    </label>

                    <input
                        type="password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.target.value)
                        }
                        placeholder="1234"
                    />

                    <button type="submit">
                        {t.login}
                    </button>

                </form>

                {error && (
                    <div className="officer-error">
                        {error}
                    </div>
                )}

            </div>

        </div>
    );
}

export default OfficerLogin;