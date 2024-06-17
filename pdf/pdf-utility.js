var { pdfjsLib } = globalThis;

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "libs/pdfjs/build/pdf.worker.mjs";


export class PDFUtil {
    getPDFDocumentLoadingTask(file) {
        return pdfjsLib
            .getDocument(file);
    }

    getPDFPageProxy(pdfDocumentLoadingTask, pageNumber) {
        return pdfDocumentLoadingTask
            .promise.then(function (pdf) {
                return pdf.getPage(pageNumber);
            });
    }
}