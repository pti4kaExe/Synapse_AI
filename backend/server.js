const express = require('express');
const multer = require('multer');
const AdmZip = require('adm-zip');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/upload-multiple', upload.single('files'), (req, res) => {
    const zip = new AdmZip(req.file.path);
    const extractPath = 'uploads/extracted/';
    zip.extractAllTo(extractPath, true);

    const files = fs.readdirSync(extractPath);
    let stats = { steps: 0, count: 0 };

    // Проходим по всем файлам в архиве
    files.forEach(file => {
        if (file.includes('ACTIVITY')) {
            const filePath = path.join(extractPath, file);
            // Читаем файл синхронно для простоты
            const fileContent = fs.readFileSync(filePath, 'utf8');
            const lines = fileContent.split('\n');
            
            // Пропускаем заголовок (строка 0), парсим данные
            lines.slice(1).forEach(line => {
                const cols = line.split(',');
                if (cols[1]) { // Колонка 'steps' — это индекс 1
                    stats.steps += parseInt(cols[1]);
                    stats.count += 1;
                }
            });
        }
    });

    const avgSteps = stats.count > 0 ? (stats.steps / stats.count).toFixed(0) : 0;
    
    res.json({ success: true, averageSteps: avgSteps });
    
    // Очистка
    fs.rmSync(extractPath, { recursive: true, force: true });
    fs.unlinkSync(req.file.path);
});

app.listen(3000, '0.0.0.0', () => console.log('Сервер запущен'));