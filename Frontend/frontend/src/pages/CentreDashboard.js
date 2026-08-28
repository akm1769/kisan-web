import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import translations from "../translations";


function CentreDashboard({ language }) {

    const currentLanguage =
        language ||
        localStorage.getItem("language") ||
        "english";

    const t =
        translations[currentLanguage] ||
        translations.english;


    const [date, setDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [time, setTime] = useState(
        "08:00-09:00"
    );

    const [queue, setQueue] = useState([]);

    const [message, setMessage] =
        useState("");

    const [paymentAmount, setPaymentAmount] =
        useState("");

    const [paymentFarmer, setPaymentFarmer] =
        useState(null);


    // IMPORTANT:
    // This must match the centre ID used in Booking.js / backend.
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


            setQueue(
                Array.isArray(data) ? data : []
            );


            // Keep selected payment farmer updated
            if (paymentFarmer) {

                const paymentFarmerId =
                    paymentFarmer._id ||
                    paymentFarmer.id;


                const updatedPaymentFarmer =
                    data.find(
                        farmer =>
                            String(
                                farmer._id ||
                                farmer.id
                            ) ===
                            String(
                                paymentFarmerId
                            )
                    );


                if (updatedPaymentFarmer) {

                    setPaymentFarmer(
                        updatedPaymentFarmer
                    );

                }

            }

        } catch (error) {

            console.error(
                "Queue loading error:",
                error
            );

            setMessage(
                t.serverError ||
                "Unable to connect to server."
            );

        }

    }, [
        date,
        time,
        centreId,
        paymentFarmer,
        t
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

                                    centreId:
                                        centreId,

                                    date:
                                        date,

                                    time:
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


                setPaymentFarmer(null);

                setPaymentAmount("");


                await loadQueue();

            } catch (error) {

                console.error(
                    "Next farmer error:",
                    error
                );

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


            const farmerId =
                currentFarmer._id ||
                currentFarmer.id;


            try {

                const response =
                    await fetch(
                        `http://localhost:5000/api/queue/complete/${farmerId}`,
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

                console.error(
                    "Complete procurement error:",
                    error
                );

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

            if (!paymentFarmer) {

                setMessage(
                    "No farmer selected for payment."
                );

                return;

            }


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


            const farmerId =
                paymentFarmer._id ||
                paymentFarmer.id;


            try {

                const response =
                    await fetch(
                        `http://localhost:5000/api/payment/complete/${farmerId}`,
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

                console.error(
                    "Payment error:",
                    error
                );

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

                <h1>
                    🌾 {t.centre || "Procurement Centre"}
                </h1>


                <p className="centre-subtitle">
                    {t.mainCentre ||
                        "Main Procurement Centre"}
                </p>


                {/* DATE */}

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


                {/* TIME */}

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

                    {/* These values now match Booking.js */}

                    <option value="08:00-09:00">
                        08:00-09:00
                    </option>

                    <option value="09:00-10:00">
                        09:00-10:00
                    </option>

                    <option value="10:00-11:00">
                        10:00-11:00
                    </option>

                    <option value="11:00-12:00">
                        11:00-12:00
                    </option>

                </select>


                {/* CURRENT FARMER */}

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


                            <p>

                                {t.procurement ||
                                    "Procurement"}:

                                <strong
                                    style={{
                                        marginLeft:
                                            "6px"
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


                            <p>

                                {t.payment ||
                                    "Payment"}:

                                <strong
                                    style={{
                                        marginLeft:
                                            "6px"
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

                            <strong>—</strong>

                            <p>
                                {t.noFarmerServing ||
                                    "No farmer is being served"}
                            </p>

                        </>

                    )}

                </div>


                {/* PAYMENT SECTION */}

                {paymentFarmer && (

                    <div
                        className="current-box"
                        style={{
                            marginTop:
                                "20px"
                        }}
                    >

                        <h3>
                            💰 {t.payment || "Payment"}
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

                            {" ✓ "}

                            {t.completed ||
                                "Completed"}

                        </p>


                        <p>

                            {t.payment ||
                                "Payment"}:

                            {" "}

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

                        </p>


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


                        {paymentFarmer.paymentStatus ===
                            "Paid" && (

                            <div>

                                <p>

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
                                        {paymentFarmer.paymentAmount}

                                    </p>

                                )}

                            </div>

                        )}

                    </div>

                )}


                {/* NEXT FARMER */}

                <button
                    className="next-button"
                    onClick={
                        handleNextFarmer
                    }
                >

                    {t.nextFarmer ||
                        "NEXT FARMER"}

                </button>


                {/* MESSAGE */}

                {message && (

                    <div className="dashboard-message">

                        {message}

                    </div>

                )}


                {/* WAITING FARMERS */}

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
                                    key={
                                        farmer._id ||
                                        farmer.id
                                    }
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


                {/* COMPLETED FARMERS */}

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
                                    key={
                                        farmer._id ||
                                        farmer.id
                                    }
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