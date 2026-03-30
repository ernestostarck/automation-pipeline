import { api } from "../shared/api";

export async function triggerUploadAutomation(file, writeBack = true) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("processType", "auto");
  formData.append("writeBack", String(writeBack));

  const { data } = await api.post("api/automation/run", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    },
    timeout: 300000
  });
  return data;
}

export async function triggerRemoteAutomation(sourceUrl, writeBack = true) {
  const { data } = await api.post("api/automation/run", {
    sourceUrl,
    processType: "auto",
    writeBack
  }, {
    timeout: 300000
  });
  return data;
}
