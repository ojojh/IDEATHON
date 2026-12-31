/**
 * CampusConnect · PEC Chandigarh — Branch & Email Detection Utilities
 *
 * Enforces the rule:
 * "Ensure that student IDs (which contain branch name) other than CRs
 *  shouldn't be given admin access."
 */

const BRANCH_MAP = {
  cse: 'CSE',
  ece: 'ECE',
  ee: 'EE',
  ele: 'EE',
  me: 'ME',
  mech: 'ME',
  ce: 'CE',
  civil: 'CE',
  ae: 'AE',
  aero: 'AE',
  mme: 'MME',
  met: 'MME',
  meta: 'MME',
  pie: 'PIE',
  prod: 'PIE',
  ds: 'DS',
  ai: 'AI',
  mnc: 'MnC',
  vlsi: 'VLSI',
};

const SID_BRANCH_CODES = {
  '01': 'AE',
  '02': 'CE',
  '03': 'CSE',
  '04': 'EE',
  '05': 'ECE',
  '06': 'MME',
  '07': 'ME',
  '08': 'PIE',
  '09': 'DS',
  '10': 'AI',
  '11': 'VLSI',
};

const ALL_BRANCHES = [
  'CSE',
  'ECE',
  'EE',
  'ME',
  'CE',
  'AE',
  'MME',
  'PIE',
  'DS',
  'AI',
  'VLSI',
];

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function isValidPecEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@pec\.edu\.in$/i.test(normalized);
}

/**
 * Inspects an email ID to detect whether it looks like a PEC Student ID
 * (contains a branch code like bt24cse, bt23ece, 24103001, etc.).
 */
function inspectStudentEmail(email) {
  const normalized = normalizeEmail(email);
  const local = normalized.split('@')[0] || '';

  // Pattern 1: e.g. arjun.bt24cse, priya_bt23ece, rahul.mt24ae, sneha.cse24
  const branchTextMatch = local.match(
    /(?:^|[._-])(?:bt|mt|phd)?(\d{2})?(cse|ece|ele|ee|mech|me|civil|ce|aero|ae|meta|mme|met|prod|pie|vlsi|mnc|ds|ai)(\d{2})?(?:[._-]|$)/i
  );

  // Explicit faculty-style pattern check: dr.name.cse or prof.name.ece are faculty if prefixed
  const looksLikeFacultyPrefix = /^(dr|prof|hod|dean|registrar|creator|admin)\./i.test(local);

  // Pattern 2: Numeric PEC SID e.g. 24103001 or 22105135 or sid24103001
  const sidMatch = local.match(/(?:sid)?(\d{2})1(\d{2})(\d{3,4})/i);

  if (sidMatch && !looksLikeFacultyPrefix) {
    const year = `20${sidMatch[1]}`;
    const code = sidMatch[2];
    const branch = SID_BRANCH_CODES[code] || 'CSE';
    return {
      isStudentId: true,
      detectedBranch: branch,
      admissionYear: year,
      pattern: 'numeric_sid',
    };
  }

  // Pattern 3: explicit student degree tag btXXbranch / mtXXbranch
  const degreeBranchMatch = local.match(/(?:bt|mt|be)(\d{2})(cse|ece|ele|ee|mech|me|civil|ce|aero|ae|meta|mme|met|prod|pie|vlsi|mnc|ds|ai)/i);
  if (degreeBranchMatch) {
    const year = `20${degreeBranchMatch[1]}`;
    const key = degreeBranchMatch[2].toLowerCase();
    return {
      isStudentId: true,
      detectedBranch: BRANCH_MAP[key] || key.toUpperCase(),
      admissionYear: year,
      pattern: 'degree_branch',
    };
  }

  if (branchTextMatch && !looksLikeFacultyPrefix) {
    const key = branchTextMatch[2].toLowerCase();
    const yr = branchTextMatch[1] || branchTextMatch[3];
    return {
      isStudentId: true,
      detectedBranch: BRANCH_MAP[key] || key.toUpperCase(),
      admissionYear: yr ? `20${yr}` : null,
      pattern: 'branch_token',
    };
  }

  return {
    isStudentId: false,
    detectedBranch: null,
    admissionYear: null,
    pattern: null,
  };
}

module.exports = {
  ALL_BRANCHES,
  BRANCH_MAP,
  SID_BRANCH_CODES,
  normalizeEmail,
  isValidPecEmail,
  inspectStudentEmail,
};
