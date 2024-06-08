var { pdfjsLib } = globalThis;

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.3.136/pdf.worker.mjs";


function getPdf() {
    return pdfjsLib
        .getDocument(testUrl);
}

function getPage(pdfDocumentLoadingTask, pageNumber) {
    return pdfDocumentLoadingTask
        .promise.then(function (pdf) {
            return pdf.getPage(pageNumber);
        });
}

var pdf = getPdf(testUrl)
    .promise.then(function (pdf) {
        console.log("pdf: ", pdf);
    }, function (reason) {
        console.error(reason);
    });