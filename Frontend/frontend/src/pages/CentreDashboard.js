import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import translations from "../translations";


function CentreDashboard({ language }) {

    const t =
        translations[language] ||
        translations.english;


    const [date, setDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [time, setTime] = useState(
        "10:00 AM - 11:00 AM"
    );

    const [queue, setQueue] = useState([]);

    const [message, setMessage] =
        useState("");

    const [paymentAmount, setPaymentAmount] =
        useState("");

    // NEW:
    // Keeps the completed farmer selected
    // so payment option remains visible.
    const [paymentFarmer, setPaymentFarmer] =
        useState(null);

    const centreId = "C001";


    // =====================================================
    // LOAD QUEUE
    // =====================================================

    const loadQueue = useCallback(async () => {

        try {

            const response =
                await fetch(
                    `http://localhost:5000/api/centre/queue?centreId=${centreId}&date=${date}&time=${encodeURIComponent(time)}`
                );


            const data =
                await response.json();


            if (!response.ok) {

                setMessage(
                    data.message ||
                    t.unableLoadQueue ||
                    "Unable to load queue."
                );

                return;

            }


            setQueue(data);


            // ---------------------------------------------
            // KEEP PAYMENT FARMER UPDATED
            // ---------------------------------------------

            if (paymentFarmer) {

                const updatedPaymentFarmer =
                    data.find(
                        farmer =>
                            farmer.id ===
                            paymentFarmer.id
                    );


                if (updatedPaymentFarmer) {

                    setPaymentFarmer(
                        updatedPaymentFarmer
                    );

                }

            }

        } catch (error) {

            setMessage(
                t.serverError ||
                "Unable to connect to server."
            );

        }

    }, [
        date,
        time,
        t,
        paymentFarmer
    ]);


    // =====================================================
    // AUTO REFRESH
    // =====================================================

    useEffect(() => {

        loadQueue();


        const interval =
            setInterval(
                loadQueue,
                5000
            );


        return () =>
            clearInterval(interval);

    }, [loadQueue]);


    // =====================================================
    // CURRENT FARMER
    // =====================================================

    const currentFarmer =
        queue.find(
            farmer =>
                farmer.status === "Serving"
        );


    // =====================================================
    // WAITING FARMERS
    // =====================================================

    const waitingFarmers =
        queue.filter(
            farmer =>
                farmer.status === "Booked"
        );


    // =====================================================
    // COMPLETED FARMERS
    // =====================================================

    const completedFarmers =
        queue.filter(
            farmer =>
                farmer.status === "Completed"
        );


    // =====================================================
    // NEXT FARMER
    // =====================================================

    const handleNextFarmer =
        async () => {

            setMessage("");


            if (currentFarmer) {

                setMessage(
                    t.completeCurrentFirst ||
                    "Please complete the current farmer first."
                );

                return;

            }


            if (
                waitingFarmers.length === 0
            ) {

                setMessage(
                    t.noFarmersWaiting ||
                    "No farmers are waiting."
                );

                return;

            }


            try {

                const response =
                    await fetch(
                        "http://localhost:5000/api/queue/next",
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    centreId,

                                    date,

                                    time

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    setMessage(
                        data.message ||
                        t.unableNextFarmer ||
                        "Unable to call next farmer."
                    );

                    return;

                }


                setMessage(
                    `${t.nowServing || "Now serving"} #${data.booking.queueNumber}`
                );


                // Clear old payment selection
                setPaymentFarmer(null);

                setPaymentAmount("");


                await loadQueue();

            } catch (error) {

                setMessage(
                    t.unableUpdateQueue ||
                    "Unable to update queue."
                );

            }

        };


    // =====================================================
    // COMPLETE PROCUREMENT
    // =====================================================

    const handleComplete =
        async () => {

            if (!currentFarmer) {

                setMessage(
                    t.noCurrentFarmer ||
                    "No farmer is currently being served."
                );

                return;

            }


            try {

                const response =
                    await fetch(
                        `http://localhost:5000/api/queue/complete/${currentFarmer.id}`,
                        {
                            method: "PUT"
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    setMessage(
                        data.message ||
                        t.unableComplete ||
                        "Unable to complete procurement."
                    );

                    return;

                }


                // =================================================
                // IMPORTANT
                // Keep this farmer selected for payment.
                // =================================================

                setPaymentFarmer(
                    data.booking
                );


                setPaymentAmount("");


                setMessage(
                    t.procurementCompleted ||
                    "Procurement completed successfully. Payment can now be made."
                );


                await loadQueue();

            } catch (error) {

                setMessage(
                    t.unableComplete ||
                    "Unable to complete procurement."
                );

            }

        };


    // =====================================================
    // MARK PAYMENT AS PAID
    // =====================================================

    const handlePayment =
        async () => {

            // ---------------------------------------------
            // USE SELECTED PAYMENT FARMER
            // ---------------------------------------------

            if (!paymentFarmer) {

                setMessage(
                    t.noCurrentFarmer ||
                    "No farmer selected for payment."
                );

                return;

            }


            // ---------------------------------------------
            // PROCUREMENT CHECK
            // ---------------------------------------------

            if (
                paymentFarmer.procurementStatus !==
                "Completed"
            ) {

                setMessage(
                    t.completeProcurementFirst ||
                    "Complete procurement first."
                );

                return;

            }


            // ---------------------------------------------
            // ALREADY PAID
            // ---------------------------------------------

            if (
                paymentFarmer.paymentStatus ===
                "Paid"
            ) {

                setMessage(
                    t.paymentAlreadyCompleted ||
                    "Payment is already completed."
                );

                return;

            }


            // ---------------------------------------------
            // PAYMENT AMOUNT
            // ---------------------------------------------

            if (
                !paymentAmount ||
                Number(paymentAmount) <= 0
            ) {

                setMessage(
                    t.enterPaymentAmount ||
                    "Please enter a valid payment amount."
                );

                return;

            }


            try {

                const response =
                    await fetch(
                        `http://localhost:5000/api/payment/complete/${paymentFarmer.id}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    amount:
                                        Number(
                                            paymentAmount
                                        )

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    setMessage(
                        data.message ||
                        t.unablePayment ||
                        "Unable to update payment."
                    );

                    return;

                }


                // ---------------------------------------------
                // UPDATE SELECTED FARMER IMMEDIATELY
                // ---------------------------------------------

                setPaymentFarmer(
                    data.booking
                );


                setPaymentAmount("");


                setMessage(
                    t.paymentCompleted ||
                    "Payment marked as completed."
                );


                await loadQueue();

            } catch (error) {

                setMessage(
                    t.unablePayment ||
                    "Unable to update payment."
                );

            }

        };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="centre-page">

            <div className="centre-card">

                {/* =================================================
                    HEADER
                ================================================= */}

                <h1>
                    🌾 {t.centre || "Procurement Centre"}
                </h1>


                <p className="centre-subtitle">
                    {t.mainCentre ||
                        "Main Procurement Centre"}
                </p>


                {/* =================================================
                    DATE
                ================================================= */}

                <label>
                    {t.date || "Date"}
                </label>


                <input
                    type="date"
                    value={date}
                    onChange={(event) =>
                        setDate(
                            event.target.value
                        )
                    }
                />


                {/* =================================================
                    TIME
                ================================================= */}

                <label>
                    {t.timeSlot || "Time Slot"}
                </label>


                <select
                    value={time}
                    onChange={(event) =>
                        setTime(
                            event.target.value
                        )
                    }
                >

                    <option value="09:00 AM - 10:00 AM">
                        09:00 AM - 10:00 AM
                    </option>

                    <option value="10:00 AM - 11:00 AM">
                        10:00 AM - 11:00 AM
                    </option>

                    <option value="11:00 AM - 12:00 PM">
                        11:00 AM - 12:00 PM
                    </option>

                    <option value="02:00 PM - 03:00 PM">
                        02:00 PM - 03:00 PM
                    </option>

                    <option value="03:00 PM - 04:00 PM">
                        03:00 PM - 04:00 PM
                    </option>

                </select>


                {/* =================================================
                    CURRENT FARMER
                ================================================= */}

                <div className="current-box">

                    <p>
                        {t.nowServing ||
                            "NOW SERVING"}
                    </p>


                    {currentFarmer ? (

                        <>

                            <strong>
                                #{currentFarmer.queueNumber}
                            </strong>


                            <h3>
                                {currentFarmer.farmerName}
                            </h3>


                            <p>
                                📱 {currentFarmer.phone}
                            </p>


                            {/* PROCUREMENT STATUS */}

                            <p>

                                {t.procurement ||
                                    "Procurement"}:

                                <strong
                                    style={{
                                        fontSize: "16px",
                                        marginLeft: "6px",
                                        color:
                                            currentFarmer.procurementStatus ===
                                            "Completed"
                                                ? "#2d7049"
                                                : "#b7791f"
                                    }}
                                >

                                    {currentFarmer.procurementStatus ===
                                    "Completed"

                                        ? `✓ ${
                                            t.completed ||
                                            "Completed"
                                        }`

                                        : `⏳ ${
                                            t.pending ||
                                            "Pending"
                                        }`

                                    }

                                </strong>

                            </p>


                            {/* PAYMENT STATUS */}

                            <p>

                                {t.payment ||
                                    "Payment"}:

                                <strong
                                    style={{
                                        fontSize: "16px",
                                        marginLeft: "6px",
                                        color:
                                            currentFarmer.paymentStatus ===
                                            "Paid"
                                                ? "#2d7049"
                                                : "#b7791f"
                                    }}
                                >

                                    {currentFarmer.paymentStatus ===
                                    "Paid"

                                        ? `✓ ${
                                            t.paid ||
                                            "Paid"
                                        }`

                                        : `⏳ ${
                                            t.pending ||
                                            "Pending"
                                        }`

                                    }

                                </strong>

                            </p>


                            {/* =================================================
                                COMPLETE PROCUREMENT
                            ================================================= */}

                            {currentFarmer.procurementStatus !==
                                "Completed" && (

                                <button
                                    className="complete-button"
                                    onClick={
                                        handleComplete
                                    }
                                >

                                    ✓{" "}
                                    {t.completeProcurement ||
                                        "COMPLETE PROCUREMENT"}

                                </button>

                            )}

                        </>

                    ) : (

                        <>

                            <strong>
                                —
                            </strong>


                            <p>
                                {t.noFarmerServing ||
                                    "No farmer is being served"}
                            </p>

                        </>

                    )}

                </div>


                {/* =================================================
                    PAYMENT SECTION
                    ================================================= */}

                {paymentFarmer && (

                    <div
                        className="current-box"
                        style={{
                            marginTop: "20px",
                            background: "#fff8e8"
                        }}
                    >

                        <h3>
                            💰{" "}
                            {t.payment ||
                                "Payment"}
                        </h3>


                        <p>

                            <strong>
                                #{paymentFarmer.queueNumber}
                            </strong>

                            {" - "}

                            {paymentFarmer.farmerName}

                        </p>


                        <p>

                            {t.procurement ||
                                "Procurement"}:

                            {" "}

                            <strong
                                style={{
                                    color: "#2d7049"
                                }}
                            >
                                ✓{" "}
                                {t.completed ||
                                    "Completed"}
                            </strong>

                        </p>


                        <p>

                            {t.payment ||
                                "Payment"}:

                            {" "}

                            <strong
                                style={{
                                    color:
                                        paymentFarmer.paymentStatus ===
                                        "Paid"
                                            ? "#2d7049"
                                            : "#b7791f"
                                }}
                            >

                                {paymentFarmer.paymentStatus ===
                                "Paid"

                                    ? `✓ ${
                                        t.paid ||
                                        "Paid"
                                    }`

                                    : `⏳ ${
                                        t.pending ||
                                        "Pending"
                                    }`

                                }

                            </strong>

                        </p>


                        {/* PAYMENT INPUT */}

                        {paymentFarmer.paymentStatus !==
                            "Paid" && (

                            <>

                                <label>
                                    💰{" "}
                                    {t.paymentAmount ||
                                        "Payment Amount"}
                                </label>


                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    placeholder={
                                        t.enterAmount ||
                                        "Enter amount"
                                    }
                                    value={
                                        paymentAmount
                                    }
                                    onChange={
                                        (event) =>
                                            setPaymentAmount(
                                                event.target.value
                                            )
                                    }
                                />


                                <button
                                    className="complete-button"
                                    onClick={
                                        handlePayment
                                    }
                                >

                                    💰{" "}
                                    {t.markPaymentPaid ||
                                        "MARK PAYMENT PAID"}

                                </button>

                            </>

                        )}


                        {/* PAYMENT COMPLETED */}

                        {paymentFarmer.paymentStatus ===
                            "Paid" && (

                            <div
                                style={{
                                    marginTop: "12px"
                                }}
                            >

                                <p
                                    style={{
                                        color: "#2d7049",
                                        fontWeight: "bold"
                                    }}
                                >

                                    ✓{" "}
                                    {t.paymentCompletedText ||
                                        "Payment Completed"}

                                </p>


                                {paymentFarmer.paymentAmount !==
                                    null &&
                                    paymentFarmer.paymentAmount !==
                                        undefined && (

                                    <p>

                                        💰{" "}
                                        {t.amount ||
                                            "Amount"}:

                                        {" "}₹
                                        {
                                            paymentFarmer.paymentAmount
                                        }

                                    </p>

                                )}

                            </div>

                        )}

                    </div>

                )}


                {/* =================================================
                    NEXT FARMER
                ================================================= */}

                <button
                    className="next-button"
                    onClick={
                        handleNextFarmer
                    }
                >

                    {t.nextFarmer ||
                        "NEXT FARMER"}

                </button>


                {/* =================================================
                    MESSAGE
                ================================================= */}

                {message && (

                    <div className="dashboard-message">

                        {message}

                    </div>

                )}


                {/* =================================================
                    WAITING FARMERS
                ================================================= */}

                <div className="waiting-section">

                    <h2>
                        {t.waitingFarmers ||
                            "Waiting Farmers"}
                    </h2>


                    {waitingFarmers.length === 0 ? (

                        <p>
                            {t.noFarmersWaiting ||
                                "No farmers waiting."}
                        </p>

                    ) : (

                        waitingFarmers.map(
                            farmer => (

                                <div
                                    className="farmer-row"
                                    key={farmer.id}
                                >

                                    <strong>
                                        #{farmer.queueNumber}
                                    </strong>


                                    <span>
                                        {farmer.farmerName}
                                    </span>


                                    <small>
                                        {farmer.time}
                                    </small>

                                </div>

                            )
                        )

                    )}

                </div>


                {/* =================================================
                    COMPLETED FARMERS
                ================================================= */}

                <div className="waiting-section">

                    <h2>
                        {t.completedToday ||
                            "Completed Today"}
                    </h2>


                    {completedFarmers.length === 0 ? (

                        <p>
                            {t.noCompleted ||
                                "No completed procurements."}
                        </p>

                    ) : (

                        completedFarmers.map(
                            farmer => (

                                <div
                                    className="farmer-row"
                                    key={farmer.id}
                                >

                                    <strong>
                                        #{farmer.queueNumber}
                                    </strong>


                                    <span>
                                        {farmer.farmerName}
                                    </span>


                                    <small>

                                        {farmer.paymentStatus ===
                                        "Paid"

                                            ? `✓ ${
                                                t.paid ||
                                                "Paid"
                                            } ₹${
                                                farmer.paymentAmount ||
                                                0
                                            }`

                                            : `⏳ ${
                                                t.paymentPending ||
                                                "Payment Pending"
                                            }`}

                                    </small>

                                </div>

                            )
                        )

                    )}

                </div>

            </div>

        </div>

    );

}


export default CentreDashboard;