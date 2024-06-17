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
    fileReader.readAsArrayBuffer(file);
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

    await tryExtractData(fileReader);
  } catch (error) {
    console.error(error);
    throw new Error("Failed to process PDF. \nError :", error.toString());
  }
});

function tryExtractData(fileReader) {
  return new Promise(async (resolve, reject) => {
    try {
      const tableData = await loadPdf(fileReader);
      console.log("tableData out: ", tableData);

      resolve(tableData);
    } catch (error) {
      reject(error);
    }
  });
}

async function loadPdf(fileReader) {
  console.log("file:", fileReader.result);
  if (fileReader.result === null) {
    throw new Error("fileReader is empty.");
  }
  fileReader.onload = async () => {
    const arrayBuffer = fileReader.result;
    console.log("loadPdf - arrayBuffer:", arrayBuffer);
    try {
      const pdfUtil = new PDFUtil();
      const loadingTask = pdfUtil.getPDFDocumentLoadingTask({ data: arrayBuffer });
      const pdfDoc = await loadingTask.promise;
      console.log("pdfDoc:", pdfDoc);
      const tableCoords = await findTable(pdfPromise);
      console.log("tableCoords: ", tableCoords);
      const tableData = await extractTableData(tableCoords, pdfPromise);
      console.log("tableData: ", tableData);
      return tableData;
    } catch (error) {
      throw new Error(error);
    }
  };

  fileReader.onerror = (error) => {
    console.error("Error reading PDF file:", error);
    reject(error);
  };

}

async function findTable(pdfDoc) {
  const numPages = pdfDoc.numPages;
  let tableCoords = null;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const content = await page.getTextContent();
    const items = content.items;

    // Example logic to find the table based on its unique characteristics
    // This will vary depending on the exact layout and appearance of your tables
    // You may need to adjust the logic to accurately identify your table

    // Placeholder for actual table detection logic
    if (tableCoords) break;
  }

  return tableCoords;
}

async function extractTableData(tableCoords, pdfDoc) {
  const numRows = Math.ceil(tableCoords.height / 10); // Assuming average row height is 10 units
  const numCols = Math.ceil(tableCoords.width / 15); // Assuming average column width is 15 units

  let tableData = [];

  for (let row = 0; row < numRows; row++) {
    let rowData = [];
    for (let col = 0; col < numCols; col++) {
      const x = tableCoords.x + col * 15; // Adjust based on actual column widths
      const y = tableCoords.y + row * 10; // Adjust based on actual row heights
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

