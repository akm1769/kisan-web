import React, { useEffect, useState } from "react";

function Booking() {

    const [language, setLanguage] = useState(
        localStorage.getItem("language") || "kannada"
    );

    const [centres, setCentres] = useState([]);

    const [selectedCentre, setSelectedCentre] =
        useState("");

    const [date, setDate] =
        useState("");

    const [time, setTime] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const [booking, setBooking] =
        useState(null);


    // =========================================
    // GET FARMER
    // =========================================

    const farmer = JSON.parse(
        localStorage.getItem("farmer")
    );


    // =========================================
    // LANGUAGE CHANGE
    // =========================================

    useEffect(() => {

        const handleLanguageChange = () => {

            setLanguage(
                localStorage.getItem("language") ||
                "kannada"
            );

        };

        window.addEventListener(
            "languageChanged",
            handleLanguageChange
        );

        window.addEventListener(
            "storage",
            handleLanguageChange
        );

        return () => {

            window.removeEventListener(
                "languageChanged",
                handleLanguageChange
            );

            window.removeEventListener(
                "storage",
                handleLanguageChange
            );

        };

    }, []);


    // =========================================
    // LOAD CENTRES
    // =========================================

    useEffect(() => {

        fetch(
            "http://localhost:5000/api/centres"
        )
            .then(response =>
                response.json()
            )
            .then(data => {

                setCentres(data);

            })
            .catch(() => {

                setError(
                    language === "kannada"
                        ? "ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
                        : language === "hindi"
                            ? "सर्वर से कनेक्ट नहीं हो सका"
                            : "Unable to connect to server"
                );

            });

    }, [language]);


    // =========================================
    // SELECTED CENTRE
    // =========================================

    const selectedCentreData =
        centres.find(
            centre =>
                centre.id === selectedCentre
        );


    // =========================================
    // SUBMIT BOOKING
    // =========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setMessage("");
        setError("");
        setBooking(null);


        if (!farmer) {

            setError(
                language === "kannada"
                    ? "ದಯವಿಟ್ಟು ಮೊದಲು ನೋಂದಾಯಿಸಿ"
                    : language === "hindi"
                        ? "कृपया पहले पंजीकरण करें"
                        : "Please register first"
            );

            return;

        }


        if (
            !selectedCentre ||
            !date ||
            !time
        ) {

            setError(
                language === "kannada"
                    ? "ದಯವಿಟ್ಟು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ"
                    : language === "hindi"
                        ? "कृपया सभी विवरण भरें"
                        : "Please fill all fields"
            );

            return;

        }


        try {

            const response =
                await fetch(
                    "http://localhost:5000/api/bookings",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            farmerId:
                                farmer.id,

                            centreId:
                                selectedCentre,

                            date,

                            time

                        })

                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setError(
                    data.message ||
                    (
                        language === "kannada"
                            ? "ಬುಕಿಂಗ್ ವಿಫಲವಾಗಿದೆ"
                            : language === "hindi"
                                ? "बुकिंग विफल हुई"
                                : "Booking failed"
                    )
                );

                return;

            }


            setBooking(
                data.booking
            );


            setMessage(
                data.message
            );

        } catch (error) {

            setError(
                language === "kannada"
                    ? "ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
                    : language === "hindi"
                        ? "सर्वर से कनेक्ट नहीं हो सका"
                        : "Unable to connect to server"
            );

        }

    };


    // =========================================
    // RENDER
    // =========================================

    return (

        <div className="booking-page">

            <div className="booking-card">

                <h1>
                    📅
                </h1>


                <h2>

                    {language === "kannada"
                        ? "ನಿಮ್ಮ ಸಮಯ ಕಾಯ್ದಿರಿಸಿ"
                        : language === "hindi"
                            ? "अपना स्लॉट बुक करें"
                            : "Book Your Slot"}

                </h2>


                <p className="subtitle">

                    {language === "kannada"
                        ? "ಖರೀದಿ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡುವ ಸಮಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ"
                        : language === "hindi"
                            ? "खरीद केंद्र पर आने का समय चुनें"
                            : "Choose a time to visit the procurement centre"}

                </p>


                <form
                    onSubmit={handleSubmit}
                >

                    {/* CENTRE */}

                    <label>

                        {language === "kannada"
                            ? "ಖರೀದಿ ಕೇಂದ್ರ"
                            : language === "hindi"
                                ? "खरीद केंद्र"
                                : "Procurement Centre"}

                    </label>


                    <select
                        value={selectedCentre}
                        onChange={(event) => {

                            setSelectedCentre(
                                event.target.value
                            );

                            setTime("");

                        }}
                    >

                        <option value="">

                            {language === "kannada"
                                ? "ಕೇಂದ್ರ ಆಯ್ಕೆಮಾಡಿ"
                                : language === "hindi"
                                    ? "केंद्र चुनें"
                                    : "Select centre"}

                        </option>


                        {centres.map(
                            centre => (

                                <option
                                    key={centre.id}
                                    value={centre.id}
                                >

                                    {centre.name}
                                    {" - "}
                                    {centre.location}

                                </option>

                            )
                        )}

                    </select>


                    {/* DATE */}

                    <label>

                        {language === "kannada"
                            ? "ದಿನಾಂಕ"
                            : language === "hindi"
                                ? "तारीख"
                                : "Date"}

                    </label>


                    <input
                        type="date"
                        value={date}
                        min={
                            new Date()
                                .toISOString()
                                .split("T")[0]
                        }
                        onChange={(event) =>
                            setDate(
                                event.target.value
                            )
                        }
                    />


                    {/* TIME */}

                    <label>

                        {language === "kannada"
                            ? "ಸಮಯ"
                            : language === "hindi"
                                ? "समय"
                                : "Time"}

                    </label>


                    <select
                        value={time}
                        onChange={(event) =>
                            setTime(
                                event.target.value
                            )
                        }
                        disabled={!selectedCentreData}
                    >

                        <option value="">

                            {language === "kannada"
                                ? "ಸಮಯ ಆಯ್ಕೆಮಾಡಿ"
                                : language === "hindi"
                                    ? "समय चुनें"
                                    : "Select time"}

                        </option>


                        {selectedCentreData &&
                            selectedCentreData.slots.map(
                                slot => (

                                    <option
                                        key={slot}
                                        value={slot}
                                    >

                                        {slot}

                                    </option>

                                )
                            )}

                    </select>


                    {/* BOOK BUTTON */}

                    <button
                        type="submit"
                    >

                        {language === "kannada"
                            ? "ಸಮಯ ಕಾಯ್ದಿರಿಸಿ"
                            : language === "hindi"
                                ? "स्लॉट बुक करें"
                                : "BOOK SLOT"}

                    </button>

                </form>


                {/* SUCCESS */}

                {message && booking && (

                    <div className="booking-success">

                        <h3>

                            ✓{" "}

                            {language === "kannada"
                                ? "ಸಮಯ ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ"
                                : language === "hindi"
                                    ? "स्लॉट बुक हो गया"
                                    : "Slot Booked"}

                        </h3>


                        <p>

                            <strong>

                                {language === "kannada"
                                    ? "ಕೇಂದ್ರ"
                                    : language === "hindi"
                                        ? "केंद्र"
                                        : "Centre"}

                            </strong>

                            <br />

                            {booking.centreName}

                        </p>


                        <p>

                            <strong>

                                {language === "kannada"
                                    ? "ದಿನಾಂಕ"
                                    : language === "hindi"
                                        ? "तारीख"
                                        : "Date"}

                            </strong>

                            <br />

                            {booking.date}

                        </p>


                        <p>

                            <strong>

                                {language === "kannada"
                                    ? "ಸಮಯ"
                                    : language === "hindi"
                                        ? "समय"
                                        : "Time"}

                            </strong>

                            <br />

                            {booking.time}

                        </p>


                        <div className="queue-number">

                            {language === "kannada"
                                ? "ನಿಮ್ಮ ಸರದಿ ಸಂಖ್ಯೆ"
                                : language === "hindi"
                                    ? "आपका कतार नंबर"
                                    : "Your Queue Number"}


                            <strong>

                                #{booking.queueNumber}

                            </strong>

                        </div>

                    </div>

                )}


                {/* ERROR */}

                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}

            </div>

        </div>

    );

}


export default Booking;