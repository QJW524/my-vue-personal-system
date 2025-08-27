export const base64ToBlob = (data: string) => {
  // 将 base64 转换为blob
  const base64Data = data.split(",")[1];
  const byteCharacters: any = atob(base64Data);
  const byteArrays: any = [];

  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays.push(byteCharacters.charCodeAt(i));
  }

  const byteArray = new Uint8Array(byteArrays);
  const blob = new Blob([byteArray], { type: "image/png" });
  return blob;
};
export const blobToFile = (blob: Blob, fileName: string) => {
  return new File([blob], fileName, { type: "image/png" });
};
