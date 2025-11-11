import axios from 'axios';
import { baseURL } from './Constant';

// Create an Axios instance
export const axiosInstance = axios.create({
  baseURL: baseURL,
  //   timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json'
  }
});
