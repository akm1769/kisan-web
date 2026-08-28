import React, { useCallback, useEffect, useState } from "react";
import translations from "../translations";

function Queue() {
    const language =
        localStorage.getItem("language") || "kannada";

    const t = translations[language];

    const farmer = JSON.parse(
        localStorage.getItem("farmer")
    );
    const farmerId = farmer?._id;

    const [queue, setQueue] = useState(null);
    const [error, setError] = useState("");

    const loadQueue = useCallback(async () => {
        if (!farmerId) {
            setError(
                language === "kannada"
                    ? "ದಯವಿಟ್ಟು ಮೊದಲು ನೋಂದಣಿ ಮಾಡಿ"
                    : language === "hindi"
                    ? "कृपया पहले पंजीकरण करें"
                    : "Please register first"
            );
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/queue/${farmerId}`
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message);
                return;
            }

            setQueue(data);
            setError("");
        } catch (error) {
            setError(t.serverError);
        }
    }, [farmerId, language, t.serverError]);

    useEffect(() => {
        loadQueue();

        const interval = setInterval(() => {
            loadQueue();
        }, 5000);

        return () => clearInterval(interval);
    }, [loadQueue]);

    if (error) {
        return (
            <div className="queue-page">
                <div className="queue-card">
                    <div className="error-message">
                        {error}
                    </div>
                </div>
            </div>
        );
    }

    if (!queue) {
        return (
            <div className="queue-page">
                <div className="queue-card">
                    <h2>
                        {language === "kannada"
                            ? "ಸರದಿ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ..."
                            : language === "hindi"
                            ? "कतार की जानकारी प्राप्त की जा रही है..."
                            : "Loading queue..."}
                    </h2>
                </div>
            </div>
        );
    }

    const isMyTurn =
        queue.booking.status === "Serving";

    const isCompleted =
        queue.booking.status === "Completed";

    return (
        <div className="queue-page">
            <div className="queue-card">

                <div className="queue-icon">
                    📍
                </div>

                <h2>
                    {language === "kannada"
                        ? "ನಿಮ್ಮ ಸರದಿ"
                        : language === "hindi"
                        ? "आपकी कतार"
                        : "Your Queue"}
                </h2>

                <p className="centre-name">
                    {queue.booking.centreName}
                </p>

                <div className="queue-box">

                    <span>
                        {language === "kannada"
                            ? "ನಿಮ್ಮ ಸರದಿ ಸಂಖ್ಯೆ"
                            : language === "hindi"
                            ? "आपका कतार नंबर"
                            : "Your Queue Number"}
                    </span>

                    <strong>
                        #{queue.booking.queueNumber}
                    </strong>

                </div>

                <div className="serving-box">

                    <span>
                        {language === "kannada"
                            ? "ಈಗ ನಡೆಯುತ್ತಿರುವ ಸಂಖ್ಯೆ"
                            : language === "hindi"
                            ? "अभी चल रहा नंबर"
                            : "Now Serving"}
                    </span>

                    <strong>
                        {queue.nowServing === 0
                            ? "-"
                            : `#${queue.nowServing}`}
                    </strong>

                </div>

                <div className="people-ahead">

                    {isMyTurn ? (

                        <div className="my-turn">

                            🟢

                            <strong>
                                {language === "kannada"
                                    ? "ಈಗ ನಿಮ್ಮ ಸರದಿ!"
                                    : language === "hindi"
                                    ? "अब आपकी बारी है!"
                                    : "It's your turn!"}
                            </strong>

                        </div>

                    ) : isCompleted ? (

                        <div className="my-turn">

                            ✅

                            <strong>
                                {language === "kannada"
                                    ? "ನಿಮ್ಮ ಖರೀದಿ ಪೂರ್ಣಗೊಂಡಿದೆ"
                                    : language === "hindi"
                                    ? "आपकी खरीद पूरी हो गई है"
                                    : "Your procurement is completed"}
                            </strong>

                        </div>

                    ) : (

                        <>
                            <strong>
                                {queue.peopleAhead}
                            </strong>

                            <span>
                                {language === "kannada"
                                    ? "ರೈತರು ನಿಮ್ಮ ಮುಂದೆ ಇದ್ದಾರೆ"
                                    : language === "hindi"
                                    ? "किसान आपके आगे हैं"
                                    : "farmers are ahead of you"}
                            </span>
                        </>

                    )}

                </div>

                <p className="live-text">

                    🔄

                    {language === "kannada"
                        ? " ಸರದಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತದೆ"
                        : language === "hindi"
                        ? " कतार अपने आप अपडेट होती है"
                        : " Queue updates automatically"}

                </p>

            </div>
        </div>
    );
}

export default Queue;