import axios from 'axios';

// Базовый клиент
const apiClient = axios.create({
    // Для Android эмулятора
    baseURL: 'http://10.0.2.2:3000',
    // Для iOS симулятора или реального устройства замени на свой IP
    // baseURL: 'http://192.168.1.10:3000',
    timeout: 60000, // 60 секунд на загрузку больших файлов
});

export default apiClient;