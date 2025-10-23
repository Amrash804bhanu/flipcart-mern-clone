const asyncErrorHandler = require('../middlewares/asyncErrorHandler');
// const paytm = require('paytm-checksum');
// const https = require('https');
const Payment = require('../models/paymentModel');
const ErrorHandler = require('../utils/errorHandler');
const { v4: uuidv4 } = require('uuid');

// --- ⚠️ MOCK CONFIGURATION ⚠️ ---
// Define the specific message you want to display
const MOCK_MESSAGE = "THIS IS PAYMENT GATEWAYS WORK PAGE";
const MOCK_ORDER_PREFIX = "MOCK-OID-";
// ------------------------------------

// Process Payment (MOCK MODE)
// This function normally generates the Checksum and returns parameters to the frontend.
// Now, it returns a static mock response.
exports.processPayment = asyncErrorHandler(async (req, res, next) => {

    const { amount, email, phoneNo } = req.body;

    const MOCK_ORDER_ID = MOCK_ORDER_PREFIX + uuidv4();

    console.log(`\n--- MOCKING PAYMENT INITIATION ---`);
    console.log(`Mock Order ID: ${MOCK_ORDER_ID}`);
    console.log(`Mock Amount: ${amount}`);
    
    // The structure returned below must satisfy the frontend's expected object 
    // to prevent it from crashing when trying to access properties like 'paytmParams'.

    // We still return 'paytmParams' but inject the MOCK_MESSAGE inside it 
    // for the frontend to easily detect and display.
    let paytmParams = {
        ORDER_ID: MOCK_ORDER_ID,
        TXN_AMOUNT: JSON.stringify(amount),
        MESSAGE: MOCK_MESSAGE, // Custom field to hold your mock message
        STATUS: "MOCK_GATEWAY_BYPASS"
    };
    
    // The frontend should check for the STATUS == "MOCK_GATEWAY_BYPASS" 
    // and display the MESSAGE instead of proceeding to the payment page.
    
    res.status(200).json({
        success: true,
        paytmParams
    });
});

// Paytm Callback (MOCK MODE)
// This function normally verifies the Checksum and calls the Order Status API.
// Now, it redirects the user to a mock order page immediately.
exports.paytmResponse = (req, res, next) => {

    // -----------------------------------------------------
    // ⚠️ WARNING: THIS FUNCTION IS ENTIRELY MOCKED/DISABLED ⚠️
    // -----------------------------------------------------

    console.log("\n--- MOCKING PAYMENT CALLBACK/WEBHOOK ---");
    console.log("Original Checksum verification and Status API call logic is bypassed.");

    // Since we are not verifying the checksum or calling the API, 
    // we assume the transaction was successful in the mock environment.
    
    const mockOrderDetails = {
        orderId: req.body.ORDERID || "MOCK_ORDER_UNKNOWN",
        resultInfo: {
            resultStatus: "TXN_SUCCESS",
            resultMsg: MOCK_MESSAGE // Display the mock message in the result too
        }
    };

    // We create a mock payment entry using the expected structure
    // but use mock IDs.
    const mockDataForDB = {
        resultInfo: mockOrderDetails.resultInfo,
        txnId: 'MOCK_TXN_' + uuidv4(),
        bankTxnId: 'MOCK_BANK_TXN_000',
        orderId: mockOrderDetails.orderId,
        txnAmount: req.body.TXNAMOUNT || "100.00",
        txnType: 'SALE',
        gatewayName: 'MOCK_PAYTM',
        bankName: 'MOCK_BANK',
        mid: req.body.MID || process.env.PAYTM_MID,
        paymentMode: 'MOCK_MODE',
        refundAmt: '0.00',
        txnDate: new Date().toISOString()
    };
    
    // Save the mock transaction to the database to ensure the frontend can fetch status
    addPayment(mockDataForDB);

    // Redirect the user to the mock order page
    // Note: The host must be defined in the .env as CLIENT_URL for a reliable redirect.
    const clientHost = process.env.CLIENT_URL || `https://${req.get("host")}`;
    res.redirect(`${clientHost}/order/${mockOrderDetails.orderId}`);
}

// NOTE: This function remains untouched but will receive mock data from paytmResponse
const addPayment = async (data) => {
    try {
        // Ensure the data structure matches the Payment model before creating
        await Payment.create(data);
        console.log(`Mock Payment Entry Created for Order: ${data.orderId}`);
    } catch (error) {
        console.log("Payment Failed to Save Mock Data!", error.message);
    }
}

// NOTE: This function remains untouched
exports.getPaymentStatus = asyncErrorHandler(async (req, res, next) => {

    const payment = await Payment.findOne({ orderId: req.params.id });

    if (!payment) {
        return next(new ErrorHandler("Payment Details Not Found", 404));
    }

    const txn = {
        id: payment.txnId,
        status: payment.resultInfo.resultStatus,
        message: payment.resultInfo.resultMsg // Ensure your payment status page displays this message
    }

    res.status(200).json({
        success: true,
        txn,
    });
});