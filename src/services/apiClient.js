import axios from "axios";

export const apiClient = axios.create({
  baseURL: "http://localhost:4000", // your json-server port
  headers: {
    "Content-Type": "application/json",
  },
});
