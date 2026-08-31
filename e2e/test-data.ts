// Purposeful seed data for Meridian Textiles Ltd — see
// backend/tools/seed-e2e-data.sql for how this is provisioned directly in
// the database (there is no signup flow in this app, by design).

export const PASSWORD = 'Passw0rd!123';

export const USERS = {
  hrAdmin: {
    email: 'ayesha.raza@meridiantextiles.pk',
    password: PASSWORD,
    fullName: 'Ayesha Raza',
    role: 'HRAdmin',
    employeeId: 1,
  },
  manager: {
    email: 'bilal.ahmed@meridiantextiles.pk',
    password: PASSWORD,
    fullName: 'Bilal Ahmed',
    role: 'Manager',
    employeeId: 2,
  },
  employee: {
    email: 'hassan.tariq@meridiantextiles.pk',
    password: PASSWORD,
    fullName: 'Hassan Tariq',
    role: 'Employee',
    employeeId: 3,
  },
  payrollAdmin: {
    email: 'omar.sheikh@meridiantextiles.pk',
    password: PASSWORD,
    fullName: 'Omar Sheikh',
    role: 'PayrollAdmin',
    employeeId: 4,
  },
} as const;

export const LEAVE_REQUEST = {
  leaveTypeName: 'Annual Leave',
  startDate: '2026-09-14',
  endDate: '2026-09-16',
  reason: "Cousin's wedding out of town",
};

export const PAYROLL_PERIOD = {
  start: '2026-08-01',
  end: '2026-08-31',
};

export const NEW_EMPLOYEE = {
  employeeCode: 'MER-0005',
  firstName: 'Sana',
  lastName: 'Malik',
  email: 'sana.malik@meridiantextiles.pk',
  joinDate: '2026-08-31',
};
