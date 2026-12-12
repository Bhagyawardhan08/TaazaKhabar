const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validationRules = {
  username: {
    required: 'Full name is required',
    validate: (val: string) =>
      val.trim().length >= 2 || 'Name must be at least 2 characters',
  },
  email: {
    required: 'Email is required',
    validate: (val: string) =>
      EMAIL_REGEX.test(val.trim()) || 'Enter a valid email address',
  },
  password: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters',
    },
  },
  loginPassword: {
    required: 'Password is required',
    minLength: {
      value: 6,
      message: 'Password must be at least 6 characters',
    },
  },
  confirmPassword: (getPassword: () => string) => ({
    required: 'Confirm password is required',
    validate: (val: string) =>
      val === getPassword() || 'Passwords must match',
  }),
};