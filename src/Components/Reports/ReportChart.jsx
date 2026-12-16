import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";
import { Chart, registerables } from "chart.js";
import { Bar, Line }        from "react-chartjs-2";



// Register the parts of Chart.js once
Chart.register(...registerables);

// Styles
const Container = Styled.div.attrs(({ height }) => ({ height }))`
    position: relative;
    flex-grow: 1;
    height: ${(props) => props.height}px;
    min-height: ${(props) => props.height}px;
`;

// Constants
const MAX_LABEL = 28;



/**
 * Adds an Opacity to an hsl Color
 * @param {string} color
 * @param {number} opacity
 * @returns {string}
 */
function addOpacity(color, opacity) {
    // The Canvas does not read every color of the CSS, so the opacity is added to the color itself
    if (color.startsWith("hsl(") || color.startsWith("rgb(")) {
        return color.replace(/^(hsl|rgb)\(/, "$1a(").replace(")", `, ${opacity})`);
    }
    return color;
}

/**
 * Returns a number with the thousands separated, as 1.234
 * @param {number} value
 * @returns {string}
 */
function formatNumber(value) {
    return Number(value).toLocaleString("es-AR");
}

/**
 * Returns a label cut to fit in an axis
 * @param {string} text
 * @returns {string}
 */
function shortLabel(text) {
    return text.length > MAX_LABEL ? `${text.substring(0, MAX_LABEL)}…` : text;
}

/**
 * Returns the function that fills the area of a line, fading to the bottom
 * @param {string} color
 * @returns {Function}
 */
function getLineFill(color) {
    return (context) => {
        const { ctx, chartArea } = context.chart;
        // The area is only known once the Chart is laid out
        if (!chartArea) {
            return addOpacity(color, 0.15);
        }
        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        gradient.addColorStop(0, addOpacity(color, 0.28));
        gradient.addColorStop(1, addOpacity(color, 0));
        return gradient;
    };
}



/**
 * The Chart of a Report: a line for the totals in time, and horizontal bars for the best ones
 * @param {object} props
 * @returns {React.ReactElement}
 */
function ReportChart(props) {
    const { isLine, labels, amounts, label, prefix, color, height } = props;

    // The Dashboard sets the appearance as a class of the body
    const isDark = document.body.classList.contains("dark-mode");


    const textColor    = isDark ? "rgb(176, 176, 177)" : "rgb(110, 112, 118)";
    const gridColor    = isDark ? "rgb(52, 53, 56)"    : "rgb(236, 237, 241)";
    const tooltipColor = isDark ? "rgb(240, 240, 241)" : "rgb(33, 34, 38)";
    const tooltipText  = isDark ? "rgb(33, 34, 38)"    : "rgb(255, 255, 255)";

    // The Canvas does not inherit the font, and it is set in the root and not in the body
    const rootElem   = document.getElementById("root") || document.body;
    const fontFamily = window.getComputedStyle(rootElem).fontFamily;

    const data = React.useMemo(() => {
        let dataset = {
            label,
            data                 : amounts,
            borderRadius         : 4,
            borderSkipped        : "start",
            maxBarThickness      : 18,
            backgroundColor      : addOpacity(color, 0.85),
            hoverBackgroundColor : color,
        };
        if (isLine) {
            dataset = {
                label,
                data                      : amounts,
                // Monotone, so the curve never goes past the values, like below zero on a Sunday
                cubicInterpolationMode    : "monotone",
                fill                      : true,
                borderWidth               : 2,
                pointRadius               : 0,
                pointHoverRadius          : 5,
                pointHoverBorderWidth     : 2,
                pointHoverBorderColor     : isDark ? "rgb(33, 34, 38)" : "white",
                pointHoverBackgroundColor : color,
                borderColor               : color,
                backgroundColor           : getLineFill(color),
            };
        }
        return { labels, datasets : [ dataset ] };
    }, [ JSON.stringify(labels), JSON.stringify(amounts), label, isLine, isDark, color ]);

    const options = React.useMemo(() => {
        const font       = { family : fontFamily, size : 12 };
        const valueAxis  = {
            beginAtZero : true,
            border      : { display : false },
            grid        : { color : gridColor, drawTicks : false },
            ticks       : {
                color     : textColor,
                font,
                padding   : 8,
                precision : 0,
                callback  : (value) => formatNumber(value),
            },
        };
        const labelAxis = {
            border : { display : false },
            grid   : { display : false },
            ticks  : {
                color         : textColor,
                font,
                padding       : 8,
                autoSkip      : true,
                maxRotation   : 0,
                maxTicksLimit : isLine ? 12 : undefined,
                callback(value) {
                    return shortLabel(String(this.getLabelForValue(Number(value))));
                },
            },
        };

        return {
            responsive          : true,
            maintainAspectRatio : false,
            indexAxis           : isLine ? "x" : "y",
            interaction         : { mode : "index", intersect : false },
            layout              : { padding : { top : 8 } },
            plugins             : {
                legend  : { display : false },
                tooltip : {
                    backgroundColor : tooltipColor,
                    titleColor      : tooltipText,
                    bodyColor       : tooltipText,
                    titleFont       : { ...font, weight : "600" },
                    bodyFont        : font,
                    padding         : 10,
                    cornerRadius    : 6,
                    displayColors   : false,
                    caretSize       : 0,
                    callbacks       : {
                        label : (context) => `${prefix}${formatNumber(context.raw)}`,
                    },
                },
            },
            scales : isLine ? { x : labelAxis, y : valueAxis } : { x : valueAxis, y : labelAxis },
        };
    }, [ isDark, isLine, prefix ]);


    // Do the Render
    return <Container height={height}>
        {isLine ? <Line data={data} options={options} /> : <Bar data={data} options={options} />}
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
ReportChart.propTypes = {
    isLine  : PropTypes.bool,
    labels  : PropTypes.array.isRequired,
    amounts : PropTypes.array.isRequired,
    label   : PropTypes.string,
    prefix  : PropTypes.string,
    color   : PropTypes.string,
    height  : PropTypes.number,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
ReportChart.defaultProps = {
    isLine : false,
    label  : "",
    prefix : "",
    color  : "rgb(37, 99, 235)",
    height : 320,
};

export default ReportChart;
