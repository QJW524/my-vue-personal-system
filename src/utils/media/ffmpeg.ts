import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg"
import { v4 as uuidv4 } from "uuid";
import { trimParams } from '@/types/common'

let instance: any = null;
let currentFile: null | File
let inputName = "";
let outputName = "";

export const getInstance = async () => {
  if (!instance) {
    instance = createFFmpeg({
      log: true,
    });
  }
  if (!instance.isLoaded()) {
    try {
      await instance.load();
    } catch (err) {
      console.log(err);

      return null;
    }
  }
  instance.setLogger(({ type, message }) => {
      // console.log(`MyOutput [FFmpeg ${type}] ${message}`);
  });

  return instance;
};
export const deleteUsedFile = async () => {
  // 删除使用过的文件以释放内存
  instance.FS("unlink", currentFile?.name);
  instance.FS("unlink", outputName);
};
export const getProcessFile = async (type = "video") => {
  let outType = "video/mp4";
  if (type === "audio") {
    outType = "audio/mp3";
  }
  // 这里有坑
  const data = instance.FS("readFile", outputName);
  const blob = new Blob([data.buffer], { type: outType });
  const processFile = new File([blob], inputName, { type: outType });
  currentFile = processFile;
  return URL.createObjectURL(blob);
};
export const downloadFile = async (url, name) => {
  let blob = await (await fetch(url)).blob();
  let link = document.createElement("a");

  if (name !== undefined) link.download = name;
  else link.download = url.split("/").pop() || "file";

  link.href = URL.createObjectURL(blob);
  link.click();
};
export const cutFile = async (file: File, data: trimParams, onProgress?: (progress: number) => void) => {
  try {
    await initFile(file);
    // 添加进度监听
    instance.setProgress(({ ratio }) => {
      if(onProgress) onProgress(Math.min(1, ratio)); // ratio是0-1之间的进度值
    });

    // 运行 FFmpeg 命令
    await instance.run(
      "-i",
      inputName,
      "-ss",
      `${data.startTime}`,
      "-t",
      `${data.trimDuration}`,
      "-r",
      "30",
      "-preset",
      "ultrafast",
      outputName
    );
    let url = await getProcessFile();
    await deleteUsedFile();
    return url;
  } catch (error: any) {
    console.error("🚨🚨 ~ 发生错误:", error.message);
  } finally {
    instance.setProgress(null); // 清理回调
  }
};
export const filterFile = async (file: File) => {
  try {
      await initFile(file)
      // 运行 FFmpeg 命令
      await instance.run('-i', inputName, '-vf', 'hue=s=0', outputName)
      await getProcessFile()
      await deleteUsedFile()
  } catch (error: any) {
      console.error('🚨🚨 ~ 发生错误:', error.message)
  }
}
export const initFile = async (file: File) => {
  await getInstance();
  let result = await fetchFile(file);
  inputName = file.name;
  outputName = `${createUUid()}${getFileExtension(file.name)}`;
  // 写入输入文件到 FFmpeg MEMFS
  instance.FS("writeFile", file.name, result);
};
export const getFileExtension = (filename) => {
  filename = filename.toLowerCase();
  let pos = filename.lastIndexOf(".");
  if (pos === -1) {
    // 无后缀文件
    return "";
  }

  let parts = filename.split(".");
  let penultimate = parts[parts.length - 2];
  if (parts.length >= 3 && penultimate === "tar") {
    // 双后缀压缩文件
    return ".tar." + parts[parts.length - 1];
  }

  // 其他文件
  return filename.substring(pos);
};

export const createUUid = () => {
  // 生成一个新的 UUID
  const newUUID = uuidv4();
  return newUUID;
};