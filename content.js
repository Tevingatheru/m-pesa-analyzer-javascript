import { PDFUtil } from './pdf/pdf.js';
const searchWord = "m-pesa";

document.getElementById("uploadButton").addEventListener("click", function () {
  const fileUpload = document.getElementById("fileUpload");
  const file = fileUpload.files[0];
  const pdfExtention = /\.pdf$/i;

  if (!file) {
    alert("Please select a file");
    return;
  } 
   if (!pdfExtention.exec(file.name)) {
    alert("Invalid file type. Please select a PDF");
    return;
  } 
   if(!isMpesaStatement(file)) {
    alert("Invalid file. Please select a M-Pesa Statement");
    return;
  }

  const message = {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    file: file
  };

  sendMessage(message);
});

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

function sendMessage(message) {
  var myExtensionId = chrome.runtime.id;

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
}

