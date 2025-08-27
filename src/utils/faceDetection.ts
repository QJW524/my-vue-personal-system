import * as faceapi from "face-api.js";

export interface DetectedFace {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  croppedImage: string;
}

class FaceDetectionService {
  private isModelLoaded = false;
  private modelLoadPromise: Promise<void> | null = null;

  async loadModels(): Promise<void> {
    if (this.isModelLoaded) return;
    if (this.modelLoadPromise) return this.modelLoadPromise;

    this.modelLoadPromise = this._loadModels();
    return this.modelLoadPromise;
  }

  private async _loadModels(): Promise<void> {
    try {
      const startTime = new Date().getTime();
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
      const endTime = new Date().getTime();
      const loadTime = ((endTime - startTime) / 1000).toFixed(2);

      console.log(`${loadTime}s 加载模型耗时`);
      this.isModelLoaded = true;
      console.log("模型加载完成");
    } catch (error) {
      console.error("模型加载失败:", error);
      this.modelLoadPromise = null;
      throw new Error("模型加载失败，请刷新页面重试");
    }
  }

  async detectFaces(imageElement: HTMLImageElement): Promise<DetectedFace[]> {
    if (!this.isModelLoaded) {
      throw new Error("模型未加载，请先调用 loadModels()");
    }

    try {
      const startTime = new Date().getTime();
      const detections = await faceapi
        .detectAllFaces(imageElement, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      const endTime = new Date().getTime();
      const detectTime = ((endTime - startTime) / 1000).toFixed(2);
      console.log(`${detectTime}s 人脸检测耗时`);

      const faces: DetectedFace[] = detections.map((detection) => {
        const { box } = detection.detection;
        const confidence = detection.detection.score || 0;

        return {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          confidence,
          croppedImage: "",
        };
      });

      return faces;
    } catch (error) {
      console.error("人脸检测失败:", error);
      throw error;
    }
  }

  cropFaceFromImage(
    face: DetectedFace,
    imageElement: HTMLImageElement,
    padding = 20
  ): string {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx || !imageElement) return "";

    const cropX = Math.max(0, face.x - padding);
    const cropY = Math.max(0, face.y - padding);
    const cropWidth = Math.min(
      face.width + padding * 2,
      imageElement.naturalWidth - cropX
    );
    const cropHeight = Math.min(
      face.height + padding * 2,
      imageElement.naturalHeight - cropY
    );

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    ctx.drawImage(
      imageElement,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    return canvas.toDataURL();
  }

  cropAllFaces(
    faces: DetectedFace[],
    imageElement: HTMLImageElement
  ): DetectedFace[] {
    return faces.map((face) => ({
      ...face,
      croppedImage: this.cropFaceFromImage(face, imageElement),
    }));
  }

  isModelsLoaded(): boolean {
    return this.isModelLoaded;
  }

  dispose(): void {
    this.isModelLoaded = false;
    this.modelLoadPromise = null;
    console.log("人脸检测服务已清理");
  }
}

export const faceDetectionService = new FaceDetectionService();
export type { FaceDetectionService };
