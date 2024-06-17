import { PDFUtil } from './pdf/pdf-utility.js';
const searchWord = "m-pesa";
let proxy;
document.getElementById("uploadButton").addEventListener("click", async function () {
  const fileUpload = document.getElementById("fileUpload");
  const file = fileUpload.files[0];
  const pdfExtention = /\.pdf$/i;

  try {
    if (!file) {
      alert("Please select a file");
      return;
    }
    if (!pdfExtention.exec(file.name)) {
      alert("Invalid file type. Please select a PDF");
      return;
    }
    const isValidMpesaStatement = await isMpesaStatement(file); // Wait for the promise to resolve
    if (!isValidMpesaStatement) {
      alert("Invalid file. Please select a M-Pesa Statement");
      return;
    }

    const message = {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      
    };

    sendMessage(message);
  } catch (error) {
    console.error(error);
    throw new Error("Failed to process PDF. \nError :", error.toString());
  }
});

function isMpesaStatement(file) {
  return new Promise((resolve, reject) => {
    var process = new PDFUtil();
    const fileReader = new FileReader();
    let wordFound = false;
    fileReader.readAsArrayBuffer(file);

    fileReader.onload = async () => {
      const arrayBuffer = fileReader.result;
      const loadingTask = process.getPDFDocumentLoadingTask({ data: arrayBuffer });
      proxy = await loadingTask.promise;
      const pageOne = await proxy.getPage(1);
      const textContent = await pageOne.getTextContent();
      console.log("pageOne:", pageOne);

      if (textContent.items.some(item => item.str.toLowerCase() === searchWord.toLowerCase())) {
        wordFound = true;
      }
      if (wordFound) {
        console.log("The word '" + searchWord + "' was found in the PDF.");
      } else {
        console.log("The word '" + searchWord + "' was not found in the PDF.");
      }
      console.log("PDF processed successfully!", proxy, loadingTask);
      resolve(wordFound);
    };

    fileReader.onerror = (error) => {
      console.error("Error reading PDF file:", error);
      reject(error);
    };
  })
}

function sendMessage(message) {
  try {
    var myExtensionId = chrome.runtime.id;
    console.log("Send", message);
    chrome.runtime.sendMessage(myExtensionId, message, function (response) {
      try {
        if (chrome.runtime.lastError) {
          console.error("runtime: ", chrome.runtime.lastError.message);
        } else {
          console.log("Received response:", response);
        }
      } catch (error) {
        console.error("runtime error: ", error);
      }
    });
  } catch (error) {
    throw new Error("Failed to send data for visualization. \nError: ", error);
  }
}

