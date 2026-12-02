const express = require("express");

function saleRoutes(controller) {
  const router = express.Router();

  router.get("/daily-profit", controller.dailyProfit);
  router.post("/", controller.create);

  return router;
}

module.exports = { saleRoutes };
