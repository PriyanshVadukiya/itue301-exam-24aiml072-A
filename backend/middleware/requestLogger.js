module.exports = (req, res, next) => {
  res.on('finish', () => {
    const responseTime = Date.now() - res.locals.startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTime} ms]`);
  });
  res.locals.startTime = Date.now();
  next();
};
