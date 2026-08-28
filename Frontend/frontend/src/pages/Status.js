import React, {
    useCallback,
    useEffect,
    useState
} from "react";


function Status() {

    const language =
        localStorage.getItem("language") ||
        "kannada";


    const farmer =
        JSON.parse(
            localStorage.getItem("farmer")
        );


    const farmerId =
        farmer?.id;


    const [status, setStatus] =
        useState(null);


    const [error, setError] =
        useState("");


    // =========================================
    // LOAD STATUS
    // =========================================

    const loadStatus =
        useCallback(async () => {

            if (!farmerId) {
                return;
            }


            try {

                const response =
                    await fetch(
                        `http://localhost:5000/api/status/${farmerId}`
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    setError(
                        data.message ||
                        (
                            language === "kannada"
                                ? "ಸ್ಥಿತಿ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
                                : language === "hindi"
                                ? "स्थिति प्राप्त नहीं हो सकी"
                                : "Unable to load status"
                        )
                    );

                    return;
                }


                setStatus(data);

                setError("");


            } catch (error) {

                setError(
                    language === "kannada"
                        ? "ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
                        : language === "hindi"
                        ? "सर्वर से कनेक्ट नहीं हो सका"
                        : "Unable to connect to server"
                );

            }

        }, [farmerId, language]);


    // =========================================
    // AUTO REFRESH
    // =========================================

    useEffect(() => {

        loadStatus();


        const interval =
            setInterval(
                loadStatus,
                5000
            );


        return () =>
            clearInterval(interval);

    }, [loadStatus]);


    // =========================================
    // ERROR
    // =========================================

    if (error) {

        return (

            <div className="status-page">

                <div className="status-card">

                    <p className="error-message">
                        {error}
                    </p>

                </div>

            </div>

        );

    }


    // =========================================
    // LOADING
    // =========================================

    if (!status) {

        return (

            <div className="status-page">

                <div className="status-card">

                    <h2>

                        {language === "kannada"
                            ? "ಮಾಹಿತಿ ಪಡೆಯಲಾಗುತ್ತಿದೆ..."
                            : language === "hindi"
                            ? "जानकारी प्राप्त की जा रही है..."
                            : "Loading status..."}

                    </h2>

                </div>

            </div>

        );

    }


    // =========================================
    // STATUS VALUES
    // =========================================

    const procurementCompleted =
        status.procurementStatus ===
        "Completed";


    const paymentPaid =
        status.paymentStatus ===
        "Paid";


    // =========================================
    // PAGE
    // =========================================

    return (

        <div className="status-page">

            <div className="status-card">

                <div className="status-icon">
                    🌾
                </div>


                <h1>

                    {language === "kannada"
                        ? "ನನ್ನ ಸ್ಥಿತಿ"
                        : language === "hindi"
                        ? "मेरी स्थिति"
                        : "My Status"}

                </h1>


                <p className="status-centre">

                    {status.booking.centreName}

                </p>


                {/* =================================
                    PROCUREMENT STATUS
                ================================= */}

                <div className="status-item">

                    <div>

                        <span>

                            {language === "kannada"
                                ? "ಖರೀದಿ ಸ್ಥಿತಿ"
                                : language === "hindi"
                                ? "खरीद स्थिति"
                                : "Procurement"}

                        </span>

                    </div>


                    <strong
                        className={
                            procurementCompleted
                                ? "completed"
                                : "pending"
                        }
                    >

                        {procurementCompleted

                            ? (
                                language === "kannada"
                                    ? "✓ ಪೂರ್ಣಗೊಂಡಿದೆ"
                                    : language === "hindi"
                                    ? "✓ पूरी हुई"
                                    : "✓ Completed"
                            )

                            : (
                                language === "kannada"
                                    ? "⏳ ಬಾಕಿ ಇದೆ"
                                    : language === "hindi"
                                    ? "⏳ लंबित"
                                    : "⏳ Pending"
                            )

                        }

                    </strong>

                </div>


                {/* =================================
                    PAYMENT STATUS
                ================================= */}

                <div className="status-item">

                    <div>

                        <span>

                            {language === "kannada"
                                ? "ಪಾವತಿ ಸ್ಥಿತಿ"
                                : language === "hindi"
                                ? "भुगतान स्थिति"
                                : "Payment"}

                        </span>

                    </div>


                    <strong
                        className={
                            paymentPaid
                                ? "completed"
                                : "pending"
                        }
                    >

                        {paymentPaid

                            ? (
                                language === "kannada"
                                    ? "✓ ಪಾವತಿಸಲಾಗಿದೆ"
                                    : language === "hindi"
                                    ? "✓ भुगतान हो गया"
                                    : "✓ Paid"
                            )

                            : (
                                language === "kannada"
                                    ? "⏳ ಬಾಕಿ ಇದೆ"
                                    : language === "hindi"
                                    ? "⏳ लंबित"
                                    : "⏳ Pending"
                            )

                        }

                    </strong>

                </div>


                {/* =================================
                    BOOKING INFORMATION
                ================================= */}

                <div className="booking-info">

                    <p>

                        <strong>

                            {language === "kannada"
                                ? "ದಿನಾಂಕ"
                                : language === "hindi"
                                ? "तारीख"
                                : "Date"}

                        </strong>


                        <br />


                        {status.booking.date}

                    </p>


                    <p>

                        <strong>

                            {language === "kannada"
                                ? "ಸರದಿ ಸಂಖ್ಯೆ"
                                : language === "hindi"
                                ? "कतार नंबर"
                                : "Queue Number"}

                        </strong>


                        <br />


                        #{status.booking.queueNumber}

                    </p>

                </div>


                {/* =================================
                    AUTO UPDATE
                ================================= */}

                <p className="auto-update">

                    🔄{" "}

                    {language === "kannada"
                        ? "ಮಾಹಿತಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತದೆ"
                        : language === "hindi"
                        ? "जानकारी अपने आप अपडेट होती है"
                        : "Information updates automatically"}

                </p>

            </div>

        </div>

    );

}


export default Status;