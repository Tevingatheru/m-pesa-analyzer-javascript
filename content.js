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

    const fileReader = new FileReader();
    var buffer = fileReader.readAsArrayBuffer(file);

    const isValidMpesaStatement = await isMpesaStatement(fileReader);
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
    const fileReader2 = new FileReader();
    var buffer2 = fileReader2.readAsArrayBuffer(file);
    const extracted = await tryExtractData(fileReader2);
  } catch (error) {
    console.error(error);
    throw new Error("Failed to process PDF. \nError :", error.toString());
  }
});

function tryExtractData(fileReader) {
  return new Promise((resolve, reject) => {
    var tableData;
    var pdfUtil = new PDFUtil();

    fileReader.onload = async () => {
      const arrayBuffer = fileReader.result;
      if (arrayBuffer === null) {
        throw new Error("FileReader is empty.");
      }

      console.log("loadPdf - arrayBuffer:", arrayBuffer);

      try {
        const loadingTask = pdfUtil.getPDFDocumentLoadingTask({ data: arrayBuffer });
        const pdfPromise = await loadingTask.promise;
        console.log("pdfDoc:", pdfPromise);
        const tableCoords = await findTable(pdfPromise);
        console.log("tableCoords: ", tableCoords);
        tableData = await extractTableData(tableCoords, pdfPromise);
        console.log("tableData: ", tableData);
        resolve();
      } catch (error) {
        throw new Error(error);
      }
    };

    fileReader.onerror = (error) => {
      console.error("Error reading PDF file:", error);
      reject(error);
    };
    console.log("tableData out: ", tableData);

    resolve(tableData);
  });
}

async function findTable(pdfDoc) {
  const numPages = pdfDoc.numPages;
  let tableCoords = null;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const items = content.items;
    
    let tableDetected = false;
    let currentRow = [];
    let currentColumn = [];
    let lastY = 0;
    let lastX = 0;

    items.forEach(item => {
      if (item.transform[5] > lastY && item.transform[5] - lastY > 2) {
        currentRow = [];
        tableDetected = true;
      }

      if (item.transform[4] !== 0 && item.transform[4] - lastX > 2) {
        currentColumn = [];
      }

      currentRow.push(item);
      currentColumn.push(item);

      lastY = item.transform[5];
      lastX = item.transform[4];
    });

    if (tableDetected) {
      tableCoords = { pageNum, items: currentRow };
      break;
    }
  }

  return tableCoords;
}

async function extractTableData(tableCoords, pdfDoc) {
  const numRows = Math.ceil(tableCoords.height / 10);
  const numCols = Math.ceil(tableCoords.width / 15); 

  let tableData = [];

  for (let row = 0; row < numRows; row++) {
    let rowData = [];
    for (let col = 0; col < numCols; col++) {
      const x = tableCoords.x + col * 15; 
      const y = tableCoords.y + row * 10; 
      const cell = await pdfDoc.getFormTextAtPoint(x, y);
      rowData.push(cell ? cell.text : '');
    }
    tableData.push(rowData);
  }

  return tableData;
}

function isMpesaStatement(fileReader) {
  return new Promise((resolve, reject) => {
    var pdfUtil = new PDFUtil();

    async function processMpesaPDF(arrayBuffer) {
      const documentLoadingTask = pdfUtil.getPDFDocumentLoadingTask({ data: arrayBuffer });
      const pageOne = await pdfUtil.getPDFPageProxy(documentLoadingTask, 1);
      const textContent = await pdfUtil.getTextContent(pageOne);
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
  });
}

function sendMessage(message) {
  try {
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
  } catch (error) {
    throw new Error("Failed to send data for visualization. \nError: ", error);
  }
}

