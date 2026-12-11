import React                from "react";
import PropTypes            from "prop-types";
import pdfWorker            from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Components
import CircularLoader       from "../Loader/CircularLoader";

// Styles
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";



/**
 * Loads the given Component of react-pdf, as pdf.js is a big part of the bundle
 * @param {string} name
 * @returns {Promise<object>}
 */
function loadPDF(name) {
    return import("react-pdf").then((module) => {
        // The Worker is taken from the package, as the one of the CDN has to match the version
        // react-pdf installs and is asked for over http, which the browser refuses to load
        module.pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
        return { default : module[name] };
    });
}

// The Components of react-pdf, which only load when a PDF is shown
export const Document = React.lazy(() => loadPDF("Document"));
export const Page     = React.lazy(() => loadPDF("Page"));



/**
 * The PDF Viewer Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function PDFViewer(props) {
    const { className, source, error, currentPage, maxWidth, onLoad, onError } = props;

    // The Current State
    const [ isMounted,   setMounted   ] = React.useState(false);
    const [ isProtected, setProtected ] = React.useState(false);

    // Handles the Mounted state
    React.useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    // Handles the Loaded Event
    const handleLoaded = (data) => {
        if (isMounted && onLoad) {
            onLoad(data.numPages);
        }
    };

    // Handles a PDF with a Password, which is shown as an Error, as react-pdf
    // asks for it with a prompt of the browser as soon as the PDF loads
    const handlePassword = () => {
        setProtected(true);
        if (onError) {
            onError();
        }
    };


    // Do the Render
    if (!source) {
        return <React.Fragment />;
    }
    if (isProtected) {
        return <div className={className}>{error}</div>;
    }
    return <React.Suspense fallback={<CircularLoader withSpacing />}>
        <Document
            className={className}
            file={source}
            error={error}
            onLoadSuccess={handleLoaded}
            onLoadError={onError}
            onPassword={handlePassword}
            loading={<CircularLoader withSpacing />}
        >
            <Page
                pageNumber={currentPage}
                width={maxWidth}
            />
        </Document>
    </React.Suspense>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
PDFViewer.propTypes = {
    className   : PropTypes.string,
    source      : PropTypes.string,
    error       : PropTypes.any,
    currentPage : PropTypes.number,
    maxWidth    : PropTypes.number,
    onLoad      : PropTypes.func,
    onError     : PropTypes.func,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
PDFViewer.defaultProps = {
    currentPage : 1,
    maxWidth    : 800,
};

export default PDFViewer;
