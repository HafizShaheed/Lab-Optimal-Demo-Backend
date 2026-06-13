const moment = require('moment');

const calculateAge = (dob) => {
    const birthDate = moment(dob, 'YYYY-MM-DD');
    const today = moment();
    let age = today.diff(birthDate, 'years');
    return age;
};

module.exports = { calculateAge };
