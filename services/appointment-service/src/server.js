const { app, start } = require('./app');

const PORT = process.env.PORT || 8082;

start()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Appointment service listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start appointment service', err);
    process.exit(1);
  });

