const fs = require('fs');
const path = require('path');

// 确保目标目录存在
const targetDir = path.join(__dirname, '../public/pdfjs');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// 复制worker文件
const sourceFile = path.join(__dirname, '../node_modules/pdfjs-dist/build/pdf.worker.min.js');
const targetFile = path.join(targetDir, 'pdf.worker.min.js');

fs.copyFileSync(sourceFile, targetFile);
console.log('PDF.js worker file copied successfully!'); 