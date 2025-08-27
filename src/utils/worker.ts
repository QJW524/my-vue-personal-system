self.onmessage = async (event) => {
  // 发送开始事件
  self.postMessage({ type: "start" });
  const startTime = new Date().getTime(); // 记录开始时间
  setInterval(() => {
    const endTime = new Date().getTime(); // 记录结束时间
    const timeTaken = endTime - startTime; // 计算耗时

    // 发送结果和结束事件
    self.postMessage({
      type: "end",
      data: event.data,
      timeTaken,
    });
  }, 3000);
};
