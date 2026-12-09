const Razorpay = require('razorpay');

let razorpayInstance = null;

/**
 * Returns a configured Razorpay client when real test/live keys are provided,
 * or null when running in local stub mode so payment flows can still be tested.
 */
function getRazorpayClient() {
  if (razorpayInstance) return razorpayInstance;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('placeholder')) {
    return null;
  }

  razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  return razorpayInstance;
}

module.exports = { getRazorpayClient };
