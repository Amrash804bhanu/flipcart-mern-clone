// function isDate(val) {
//     // Cross realm comptatible
//     return Object.prototype.toString.call(val) === '[object Date]'
// }

// function isObj(val) {
//     return typeof val === 'object'
// }

// function stringifyValue(val) {
//     if (isObj(val) && !isDate(val)) {
//         return JSON.stringify(val)
//     } else {
//         return val
//     }
// }

// function buildForm({ action, params }) {
//     const form = document.createElement('form')
//     form.setAttribute('method', 'post')
//     form.setAttribute('action', action)

//     Object.keys(params).forEach(key => {
//         const input = document.createElement('input')
//         input.setAttribute('type', 'hidden')
//         input.setAttribute('name', key)
//         input.setAttribute('value', stringifyValue(params[key]))
//         form.appendChild(input)
//     })

//     return form
// }

// export function post(details) {
//     const form = buildForm(details)
//     document.body.appendChild(form)
//     form.submit()
//     form.remove()
// }

import React, { useState } from 'react';

// --- START: Original Helper Functions for Form Submission ---
// These functions are included here for context, but are only executed 
// if the payment is NOT mocked.

function isDate(val) {
    // Cross realm comptatible
    return Object.prototype.toString.call(val) === '[object Date]'
}

function isObj(val) {
    return typeof val === 'object'
}

function stringifyValue(val) {
    if (isObj(val) && !isDate(val)) {
        return JSON.stringify(val)
    } else {
        return val
    }
}

function buildForm({ action, params }) {
    const form = document.createElement('form')
    form.setAttribute('method', 'post')
    form.setAttribute('action', action)

    Object.keys(params).forEach(key => {
        const input = document.createElement('input')
        input.setAttribute('type', 'hidden')
        input.setAttribute('name', key)
        input.setAttribute('value', stringifyValue(params[key]))
        form.appendChild(input)
    })

    return form
}

export function post(details) {
    const form = buildForm(details)
    document.body.appendChild(form)
    form.submit()
    form.remove()
}
// --- END: Original Helper Functions ---


const PaymentPage = () => {
    const [mockMessage, setMockMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    // --- MOCK FUNCTIONALITY: Replace with your actual Axios call ---
    const simulateBackendCall = async (amount, email, phoneNo) => {
        // This is simulating the successful mock response from your backend controller
        // server/controllers/paymentController.js
        return {
            data: {
                success: true,
                paytmParams: {
                    ORDER_ID: 'MOCK-OID-' + Date.now(),
                    TXN_AMOUNT: JSON.stringify(amount),
                    MESSAGE: "THIS IS PAYMENT GATEWAYS WORK PAGE",
                    STATUS: "MOCK_GATEWAY_BYPASS"
                }
            }
        };
        
        // In a real app, this would be: 
        // const response = await axios.post('/api/v1/processPayment', { amount, email, phoneNo });
        // return response;
    };
    // -------------------------------------------------------------------


    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMockMessage(null);

        // Mock data that would come from your state/form
        const orderAmount = 100.00;
        const userEmail = "test@example.com";
        const userPhone = "9876543210";


        try {
            // 1. Call the backend to get payment parameters/checksum
            const response = await simulateBackendCall(orderAmount, userEmail, userPhone);
            const { paytmParams } = response.data;
            
            // 2. CRITICAL MOCK CHECK: Check the custom status flag from the backend
            if (paytmParams.STATUS === 'MOCK_GATEWAY_BYPASS') {
                
                // --- MOCK LOGIC EXECUTED ---
                console.log("Mock Payment initiated. Bypassing form submission.");
                setMockMessage(paytmParams.MESSAGE);
                
                // Since the backend's paytmResponse (callback) function already created 
                // a mock DB entry and redirected, we can simulate the final user redirect 
                // to the Order Status Page immediately after a brief pause.
                
                setTimeout(() => {
                    // Navigate to the mock order status page
                    window.location.href = `/order/${paytmParams.ORDER_ID}`; 
                }, 2000); 

            } else {
                // --- ORIGINAL LIVE PAYTM LOGIC EXECUTED ---
                
                // If it's a live environment, submit the hidden form
                console.log("Live Checksum received. Submitting form to Paytm...");
                post({
                    action: 'https://securegw-stage.paytm.in/order/process', 
                    params: paytmParams 
                });
            }

        } catch (error) {
            console.error("Error processing payment:", error);
            setLoading(false);
            setMockMessage("Payment failed to initialize.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout Summary</h1>
            
            {/* Display Mock Message if set */}
            {mockMessage && (
                <div className="p-4 mb-4 text-lg font-semibold text-white bg-green-500 rounded-lg shadow-md">
                    {mockMessage}
                </div>
            )}
            
            {/* Payment Card */}
            <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-2xl border border-gray-200">
                <p className="text-xl font-medium mb-4 text-gray-700">
                    Amount Due: <span className="text-3xl font-extrabold text-blue-600">₹100.00</span>
                </p>
                <p className="text-sm text-gray-500 mb-6">
                    Mocks active: Payment gateway disabled for development review.
                </p>

                <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className={`w-full py-3 rounded-xl text-white font-semibold transition duration-300 ${
                        loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl'
                    }`}
                >
                    {loading ? 'Processing...' : 'Place Order (Mock Payment)'}
                </button>
            </div>
            <p className='mt-4 text-sm text-gray-400'>Redirecting to /order/ after 2 seconds...</p>
        </div>
    );
};

export default PaymentPage;
