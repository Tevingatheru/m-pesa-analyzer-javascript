var { pdfjsLib } = globalThis;

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "libs/pdfjs/build/pdf.worker.mjs";


export class PDFUtil {
    getPDFDocumentLoadingTask(file) {
        try {
            return pdfjsLib
                .getDocument(file);
        } catch (error) {
            throw new Error(error);
        }
    }

    getPDFPageProxy(pdfDocumentLoadingTask, pageNumber) {
        try {
            return pdfDocumentLoadingTask
                .promise.then(function (pdf) {
                    return pdf.getPage(pageNumber);
                });
        } catch (error) {
            throw new Error(error);
        }
    }

    getTextContent(page) {
        try {            
            return page.getTextContent();
        } catch (error) {
            throw new Error(error);
        }
    }
}
