// Configuration file - Store all user-configurable strings

// API server base URL (Server 2 - different origin)
export const API_BASE = "https://isa-lab5-api-server.onrender.com";
// For local testing use: "http://localhost:8000"

// Predefined patient data for insertion
export const PREDEFINED_PATIENTS = [
  { name: "Sara Brown", dateOfBirth: "1901-01-01" },
  { name: "John Smith", dateOfBirth: "1941-01-01" },
  { name: "Jack Ma", dateOfBirth: "1961-01-30" },
  { name: "Elon Musk", dateOfBirth: "1999-01-01" }
];

// User-facing messages
export const MESSAGES = {
  insertSuccess: "Patients inserted successfully!",
  querySuccess: "Query executed successfully!",
  error: "Error occurred",
  emptyQuery: "Please enter a SQL query",
  invalidQueryType: "Only SELECT and INSERT queries are allowed"
};