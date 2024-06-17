var { pdfjsLib } = globalThis;

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "libs/pdfjs/build/pdf.worker.mjs";


export class PDFUtil {
    getPdf(file) {
        return pdfjsLib
            .getDocument(file);
    }

    getPage(pdfDocumentLoadingTask, pageNumber) {
        return pdfDocumentLoadingTask
            .promise.then(function (pdf) {
                return pdf.getPage(pageNumber);
            });
    }
}