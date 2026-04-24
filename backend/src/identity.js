const DEFAULT_IDENTITY = {
  fullName: 'Saksham Sinha',
  dob: '26022004',
  emailId: 'ss2766@srmist.edu.in',
  collegeRollNumber: 'RA2311004010365',
};

function normalizeFullName(fullName) {
  return fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_');
}

function getIdentity() {
  const fullName = process.env.FULL_NAME?.trim() || DEFAULT_IDENTITY.fullName;
  const dob = process.env.DOB_DDMMYYYY?.trim() || DEFAULT_IDENTITY.dob;
  const emailId = process.env.EMAIL_ID?.trim() || DEFAULT_IDENTITY.emailId;
  const collegeRollNumber =
    process.env.COLLEGE_ROLL_NUMBER?.trim() || DEFAULT_IDENTITY.collegeRollNumber;

  return {
    user_id: `${normalizeFullName(fullName)}_${dob}`,
    email_id: emailId,
    college_roll_number: collegeRollNumber,
  };
}

module.exports = {
  DEFAULT_IDENTITY,
  getIdentity,
  normalizeFullName,
};
