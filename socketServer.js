const db = require("./models");
const Customer = db.Customer;
const Notification = db.Notification;

module.exports = (socketIO) => {

  socketIO.on('connection', (socket) => {
    socket.on('storeUserInfo', async ({ userId, email }) => {
      try {
        if (userId) {
          await Customer.update({ socketId: socket.id }, { where: { id: userId } });
        }
      } catch (error) {
        console.error('Error updating user socketId:', error);
      }
    });

    socket.on('customerStatusChange', async ({ email, status, userId }) => {

      const user = await Customer.findByPk(userId);
      const socketId = user.socketId;

      if (socketId) {
        let message =
          status === "ACTIVE"
            ? "We are pleased to inform you that your account has been successfully activated."
            : status === "INACTIVE"
              ? "We regret to inform you that your account has been deactivated. If you have any questions or need assistance, please contact our support team. Thank you!"
              : "";
        socketIO.to(socketId).emit('notification', { status, message });
      }
    });

    socket.on('OrderStatusChange', async ({ status, userId, name }) => {
      const user = await Customer.findByPk(userId);
      const socketId = user.socketId;

      if (socketId) {
        let message;
        switch (status) {
          case "CREATED":
            message = `Your order has been successfully placed with the following invoice number: ${name}. We will process your order promptly. Thank you for choosing our services!`;
            break;
          case "IN PROGRESS":
            message = `Your test ${name} is currently underway. Our team is diligently working on it. We'll keep you updated on the progress. Thank you for your cooperation.`;
            break;
          case "PENDING":
            message = `Your test ${name} is currently under review. We will notify you as soon as there is an update on its status. Thank you for your patience.`;
            break;
          case "COMPLETED":
            message = `We're pleased to inform you that your ${name} results have been successfully uploaded and are now available for review.`;
            break;
          default:
            message = `New product notification`;
        }

        socketIO.to(socketId).emit('notification', { status, message });
      }
    });

    socket.on('practitionerClientRelation', async ({ status, userId, practitionerName }) => {
      const user = await Customer.findByPk(userId);
      const socketId = user.socketId;
      if (socketId) {
        let message;
        switch (status) {
          case "REQUESTED":
            message = `You have a new practitioner request from ${practitionerName}.`;
            break;
          default:
            message = `New product notification`;
        }

        socketIO.to(socketId).emit('notification', { status, message });
      }
    });




    socket.on('disconnect', async () => {
      await Customer.update({ socketId: "" }, { where: { socketId: socket.id } });
      console.log('🔥: A user disconnected');
    });

  });

  async function emitReminderNotification(customerId, recommendationName) {
    try {

      const customer = await Customer.findByPk(customerId);
      const socketId = customer.socketId;

      await Notification.create({
        activity: `Reminder: Complete the Recommendation "${recommendationName}" to improve your health`,
        practitionerEmail: customer.email
      })
      socketIO.to(socketId).emit('notification', { status: 'Reminder', message: `Reminder: Complete the Recommendation "${recommendationName}" to improve your health` });
    } catch (err) {
      console.log("emitReminderNotification Error",err)
    }
  };

  module.exports.emitReminderNotification = emitReminderNotification;
}
