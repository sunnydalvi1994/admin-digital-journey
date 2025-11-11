import { axiosInstance } from './https';

export async function fireApi({
  endpoint,
  method = 'post',
  payload = null,
  extraHeaders = {},
  params = {},
  isEncryptParams = false,
  config = {}
}) {
  //   loaderControl.show(); // 🔹 start loader

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...extraHeaders
    };

    // 🔹 If encryption is required, modify endpoint or params accordingly
    const finalEndpoint = isEncryptParams ? `${endpoint}/encrypt` : endpoint;

    // 🔹 Prepare request body (can add encryption logic here)
    const requestBody = payload;

    const response = await axiosInstance.request({
      url: finalEndpoint,
      method,
      headers,
      params,
      data: requestBody,
      //   transformRequest: [(data) => data], // prevents auto JSON.stringify
      responseType: 'arraybuffer', // ensures we can handle PDFs, ZIPs, etc.
      ...config
    });

    const contentType = response.headers['content-type'] || '';
    const rawData = response.data;

    // 🔹 Handle binary / file downloads
    if (
      contentType.includes('application/zip') ||
      contentType.includes('application/octet-stream') ||
      contentType.includes('multipart/form-data')
    ) {
      return {
        success: true,
        data: new Blob([rawData]),
        type: contentType
      };
    }

    if (contentType.includes('application/pdf')) {
      return {
        success: true,
        data: new Blob([rawData], { type: 'application/pdf' }),
        type: 'pdf'
      };
    }

    // 🔹 Convert buffer to string
    const decodedText = new TextDecoder().decode(rawData);

    // 🔹 Try parsing JSON
    try {
      const jsonData = JSON.parse(decodedText);
      return { success: true, data: jsonData, type: 'json' };
    } catch {
      return { success: true, data: decodedText, type: 'text' };
    }
  } catch (error) {
    // 🔹 Handle 403 (logout scenario)
    if (error?.response?.status === 403) {
      setTimeout(() => {
        sessionStorage.clear();
        window.location.reload();
      }, 500);
    }

    // 🔹 Try extracting readable error message
    let serverMessage = null;
    try {
      if (error?.response?.data) {
        const decoded = new TextDecoder().decode(error.response.data);
        const parsed = JSON.parse(decoded);
        serverMessage = parsed?.message || parsed?.error || null;
      }
    } catch {
      // ignore
    }

    return {
      success: false,
      message:
        serverMessage ||
        error?.response?.data?.message ||
        error?.message ||
        'Server not responding',
      status: error?.response?.status || 500,
      endpoint
    };
  } finally {
    // loaderControl.hide(); // 🔹 stop loader
  }
}
