import type { Translation } from "./vi";

export const en: Translation = {
  app: {
    loading: "Loading…",
    unreachable: "The server cannot be reached.",
    retry: "Try again",
    supportCode: "Support code: {{correlationId}}",
  },
  language: {
    switch: "VI",
    switchLabel: "Chuyển sang tiếng Việt",
  },
  signIn: {
    title: "Sign in",
    username: "Username",
    usernameRequired: "Enter the username.",
    password: "Password",
    passwordRequired: "Enter the password.",
    submit: "Sign in",
    pending: "Signing in…",
    invalidCredentials: "The username or password is wrong.",
    failed: "Could not sign in.",
    ended: "Your sign-in has ended.",
  },
  switchUser: {
    action: "Switch user",
    pending: "Signing out…",
    failed: "Not signed out yet.",
  },
  shell: {
    menu: "Main menu",
    clinicFailed: "The Clinic name did not load",
  },
  role: {
    ADMIN: "Admin",
    VETERINARIAN: "Veterinarian",
    CUSTOMER_SERVICE_STAFF: "Customer Service Staff",
    CUSTOMER: "Customer",
  },
  home: {
    title: "Home",
    greeting: "Hello, {{username}}",
    noFeatures: "There is nothing here for your role yet.",
  },
  customers: {
    title: "Customers",
    comingSoon: "Customer lookup is being built.",
  },
};
