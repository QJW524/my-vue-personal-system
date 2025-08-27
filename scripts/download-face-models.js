import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const modelsDir = path.join(__dirname, '../public/models')

// 确保models目录存在
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true })
}

// 需要下载的模型文件
const modelFiles = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1'
]

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights'

// 下载文件的函数
function downloadFile(filename) {
  return new Promise((resolve, reject) => {
    const url = `${baseUrl}/${filename}`
    const filePath = path.join(modelsDir, filename)

    console.log(`下载: ${filename}`)

    const file = fs.createWriteStream(filePath)

    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file)
        file.on('finish', () => {
          file.close()
          console.log(`✓ ${filename} 下载完成`)
          resolve()
        })
      } else {
        reject(new Error(`下载失败: ${response.statusCode}`))
      }
    }).on('error', (err) => {
      fs.unlink(filePath, () => {}) // 删除不完整的文件
      reject(err)
    })
  })
}

// 下载所有模型文件
async function downloadAllModels() {
  console.log('开始下载face-api.js模型文件...')

  for (const filename of modelFiles) {
    try {
      await downloadFile(filename)
    } catch (error) {
      console.error(`下载 ${filename} 失败:`, error.message)
    }
  }

  console.log('模型文件下载完成!')
}

downloadAllModels()