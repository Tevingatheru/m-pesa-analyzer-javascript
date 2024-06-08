import { PDFUtil } from './pdf/pdf.js';

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log("Received message:", request, " name: ", request.fileName);
  if (request.fileName) {
    var file = request.file;
    var allowedExtensions = /\.pdf$/i;
    console.log("Received file:", file);
    if (!allowedExtensions.exec(request.fileName)) {
      console.log("Invalid file type", request);
      alert("Invalid file type");
      sendResponse({ success: false, message: "Invalid file type" });
      return false;
    }
    // if(!isMpesaStatement(file)) {
    //   alert("Invalid file. Please select a M-Pesa Statement");
    //   return;
    // }
  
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

function isMpesaStatement(file) {
  var process = new PDFUtil();
  const fileReader = new FileReader();

  fileReader.readAsArrayBuffer(file);

  fileReader.onload = async () => {
    const arrayBuffer = fileReader.result;
    let wordFound = false;
    const loadingTask = process.getPdf({ data: arrayBuffer });
    const proxy = await loadingTask.promise;
    const pageOne = await proxy.getPage(1);
    const textContent = await pageOne.getTextContent();

    if (textContent.items.some(item => item.str.toLowerCase() === searchWord.toLowerCase())) {
      wordFound = true;
    }
    if (wordFound) {
      console.log("The word '" + searchWord + "' was found in the PDF.");
    } else {
      console.log("The word '" + searchWord + "' was not found in the PDF.");
    }
    console.log("PDF processed successfully!", proxy, loadingTask);
  };

  fileReader.onerror = (error) => {
    console.error("Error reading PDF file:", error);
  };
  
  return wordFound;
}