import axios from 'axios';
import { API_URL } from './config';

// Базовый клиент
const apiClient = axios.create({
    // Для Android эмулятора
    baseURL: API_URL,
    // Для iOS симулятора или реального устройства замени на свой IP
    // baseURL: 'http://192.168.1.10:3000',
    timeout: 60000, // 60 секунд на загрузку больших файлов
});

export default apiClient;
