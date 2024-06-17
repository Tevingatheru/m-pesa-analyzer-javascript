
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  try {
    console.log("Received message:", request, " name: ", request.fileName);
    if (request.fileName) {
      var file = request.file;
      var allowedExtensions = /\.pdf$/i;
      console.log("Received file:", file);
      if (!allowedExtensions.exec(request.fileName)) {
        console.log("Invalid file type", request);
        alert("Invalid file type");
        sendResponse({ success: false, message: "Invalid file type." });
        return false;
      }
  
      processFile(file)
        .then(() => {
          sendResponse({ success: true, message: "File processed successfully", file: request.file.fileName });
        })
        .catch((error) => {
          sendResponse({ success: false, message: error.message });
        });
  
      return true;
    } else {
      sendResponse({ success: false, message: "Bad request." });
    }
  } catch (error) {
    throw new Error("Failed to generate table.");
  }
});

function processFile(file) {
  return new Promise((resolve, reject) => {
    try {
      console.log(`Processing file: ${file}`);
      resolve();

    } catch (error) {
      reject(error);
    }
  });
}
