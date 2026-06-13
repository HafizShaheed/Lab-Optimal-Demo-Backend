const getOTP = () => {
  return Math.floor(1000 + Math.random() * 9000);
};

function padNumber(number) {
  return String(number).padStart(2, '0');
}

function generateInvoiceNumber(customerID) {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = padNumber(now.getMonth() + 1);
  const day = padNumber(now.getDate());
  const hours = padNumber(now.getHours());
  const minutes = padNumber(now.getMinutes());
  const seconds = padNumber(now.getSeconds());

  return `SR-${customerID}${year}${month}${day}${hours}${minutes}${seconds}`;
}

function calculateAge(birthdate) {
  const birthDateObj = new Date(birthdate);
  const currentDate = new Date();

  // Calculate the difference in years
  const age = currentDate.getFullYear() - birthDateObj.getFullYear();

  // Check if the birthday has occurred this year
  if (
    currentDate.getMonth() < birthDateObj.getMonth() ||
    (currentDate.getMonth() === birthDateObj.getMonth() &&
      currentDate.getDate() < birthDateObj.getDate())
  ) {
    return age - 1; // Subtract 1 if birthday hasn't occurred yet
  }

  return age;
}

function generateRandomPassword(length) {
  var charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+";
  var password = "";
  for (var i = 0; i < length; i++) {
      var randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
  }
  return password;
}

module.exports = { getOTP, generateInvoiceNumber, calculateAge, generateRandomPassword };
