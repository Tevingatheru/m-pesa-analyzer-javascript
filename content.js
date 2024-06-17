import { PDFUtil } from './pdf/pdf-utility.js';
const searchWord = "m-pesa";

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

    const isValidMpesaStatement = await isMpesaStatement(file, new FileReader());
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

function isMpesaStatement(file, fileReader) {
  return new Promise((resolve, reject) => {
    var pdfUtil = new PDFUtil();
    fileReader.readAsArrayBuffer(file);

    async function processMpesaPDF(arrayBuffer) {
      const documentLoadingTask = pdfUtil.getPDFDocumentLoadingTask({ data: arrayBuffer });      
      const pageOne = await pdfUtil.getPDFPageProxy(documentLoadingTask, 1);
      const textContent = await getTextContent(pageOne);
      return textContent;
    }

    async function getTextContent(page) {
      const textContent = await page.getTextContent();
      return textContent;
    }

    fileReader.onload = async () => {
      const arrayBuffer = fileReader.result;
      const textContent = await processMpesaPDF(arrayBuffer);
      const wordFound = checkWordFound(textContent);
      resolve(wordFound);
    };

    function checkWordFound(textContent) {
      return textContent.items.some(item => item.str.toLowerCase() === searchWord.toLowerCase());
    }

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

