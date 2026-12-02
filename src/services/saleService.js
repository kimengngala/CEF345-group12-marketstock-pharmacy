const { ValidationError } = require("../errors");
function requirePositiveWholeNumber(field, value) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new ValidationError(`${field} must be a positive whole number`);
  }
}

function saleService(repo) {
  function create(input) {
    const { customerId, userId, paymentMethod, items } = input || {};

    if (!Array.isArray(items) || items.length === 0) {
      throw new ValidationError("Sale items cannot be empty");
    }

    requirePositiveWholeNumber("userId", userId);

    const allowedMethods = ["cash", "mobile_money", "credit"];

    if (!allowedMethods.includes(paymentMethod)) {
      throw new ValidationError("Invalid payment method");
    }

    if (paymentMethod === "credit") {
      requirePositiveWholeNumber("customerId", customerId);
    }

    for (const item of items) {
      if (!item || typeof item !== "object") {
        throw new ValidationError("Invalid sale item");
      }

      requirePositiveWholeNumber("productId", item.productId);
      requirePositiveWholeNumber("quantity", item.quantity);
    }

    return repo.createSale({
      customerId,
      userId,
      paymentMethod,
      items,
    });
  }

  function getDailyProfit(date) {
    return repo.getDailyProfit(date);
  }

  return { create, getDailyProfit };
}

module.exports = { saleService };
