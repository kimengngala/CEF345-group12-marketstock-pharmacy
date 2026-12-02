function saleController(service) {
  return {
    create(req, res) {
      const sale = service.create({
        ...req.body,
        userId: req.user.id,
      });

      res.status(201).json({
        message: "Sale recorded successfully",
        sale,
      });
    },
    dailyProfit(req, res) {
      const now = new Date();
      const date =
        req.query.date ||
        [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, "0"),
          String(now.getDate()).padStart(2, "0"),
        ].join("-");
      const report = service.getDailyProfit(date);

      res.json({
        date,
        ...report,
      });
    },
  };
}

module.exports = { saleController };
