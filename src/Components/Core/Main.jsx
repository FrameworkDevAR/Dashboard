import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core
import Responsive           from "../../Core/Responsive";
import Store                from "../../Core/Store";
import Utils                from "../../Utils/Utils";



// Constants
const ANIMATION_TIME = 200;
const ACTION_ELEMS   = [
    ".board-card", ".pills", ".details", ".dialog", ".backdrop", ".menu-content",
    "a", "button", "input", "textarea", "select", "label", "li", "tbody", "th",
].join(", ");

// Styles
const Content = Styled.main.attrs(({ withNavigation, isCollapsed, withDetails, wideDetails, largeDetails, isTransparent, withScroll, isAnimated }) => ({ withNavigation, isCollapsed, withDetails, wideDetails, largeDetails, isTransparent, withScroll, isAnimated }))`
    --main-navigation: ${(props) => props.withNavigation ? (props.isCollapsed ? "calc(var(--navigation-small-width) + 16px)" : "var(--navigation-width)") : "0px"};
    --main-details: ${(props) => props.withDetails ? `calc(${props.wideDetails ? "var(--details-width-wide)" : (props.largeDetails ? "var(--details-width-large)" : "var(--details-width)")} + var(--main-margin))` : "0px"};

    display: flex;
    flex-grow: 2;
    flex-direction: column;
    height: var(--main-height, var(--full-height));
    width: calc(100vw - var(--sidebar-width) - var(--main-navigation) - var(--main-details) - var(--main-margin));
    ${(props) => props.isAnimated && `transition: width ${ANIMATION_TIME}ms ease;`}
    margin-right: var(--main-margin);
    margin-bottom: var(--main-margin);
    border-radius: var(--main-radius);
    background-color: ${(props) => props.isTransparent ? "transparent" : "var(--content-color)"};
    ${(props) => props.withScroll && "overflow: auto;"}

    @media (max-width: ${Responsive.WIDTH_FOR_DETAILS}px) {
        width: calc(100vw - var(--sidebar-width) - var(--main-navigation) - var(--main-margin));
    }

    &:has(> .main-header-filter) {
        --header-height: calc(var(--main-padding) + var(--filter-height));
        --page-height: calc(var(--main-height) - var(--header-height) - var(--main-padding));
    }
    &:has(> .main-header-filter .filter-wrapped) {
        --header-height: calc(var(--main-padding) + var(--filter-height) + var(--main-gap) / 2 + 30px);
    }

    @media (max-width: ${Responsive.WIDTH_FOR_MENU}px) {
        width: 100vw !important;
        overflow: auto;

        &:has(> .main-header-filter) {
            --header-height: calc(var(--main-padding) / 2 + var(--filter-height));
        }
        &:has(> .main-header-filter .filter-wrapped) {
            --header-height: calc(var(--main-padding) / 2 + var(--filter-height) + var(--main-gap) / 2 + 30px);
        }
    }
`;



/**
 * The Main Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function Main(props) {
    const {
        className, withNavigation, withDetails, wideDetails, largeDetails,
        isTransparent, withScroll, onUnselect, children,
    } = props;

    const isForMenu   = Responsive.useIsForMenu();
    const showDetails = Responsive.useShowDetails(withDetails);
    const { smallNav } = Store.useState("core");


    // The References
    const mainRef        = React.useRef(null);
    const unselectRef    = React.useRef(null);
    const timerRef       = React.useRef(0);
    const interactionRef = React.useRef(false);

    // The Current State
    const isCollapsed = smallNav && !isForMenu;
    const panels      = `${showDetails}-${isCollapsed}`;
    const [ shownPanels, setShownPanels ] = React.useState(panels);
    const [ isAnimated,  setAnimated    ] = React.useState(false);

    // The width only animates when the user shows or hides the Details or the Navigation, so
    // it does not animate when a page sets them while it loads. It is set while rendering, so
    // the transition is there when the width changes
    if (panels !== shownPanels) {
        setShownPanels(panels);
        setAnimated(interactionRef.current);
    }

    // Listens to the interactions of the user since the page was shown
    React.useEffect(() => {
        const handleInteraction = () => {
            interactionRef.current = true;
        };
        window.addEventListener("pointerdown", handleInteraction, true);
        window.addEventListener("keydown", handleInteraction, true);
        return () => {
            window.removeEventListener("pointerdown", handleInteraction, true);
            window.removeEventListener("keydown", handleInteraction, true);
        };
    }, []);

    // Removes the transition once the animation ends
    React.useEffect(() => {
        if (isAnimated) {
            Utils.setTimeout(timerRef, () => setAnimated(false), ANIMATION_TIME);
        }
        return () => Utils.clearTimeout(timerRef);
    }, [ isAnimated, shownPanels ]);

    // Unselects with a click on an empty part of the page, which can also be in the header or in
    // the menu around this component, and not on a card or on something that does more
    const canUnselect = Boolean(onUnselect);
    unselectRef.current = onUnselect;
    React.useEffect(() => {
        if (!canUnselect) {
            return undefined;
        }

        // An element that was removed by the click is no longer in the page
        const isEmptyPart = (target) => {
            const page = mainRef.current?.parentElement?.closest("main") || mainRef.current;
            return Boolean(page?.contains(target) && !target.closest(ACTION_ELEMS));
        };

        // A drag that starts in the Details and ends outside also gives a click, so the
        // place where the mouse was pressed has to be empty too
        let isPressed = false;
        const handlePress = (e) => {
            isPressed = isEmptyPart(e.target);
        };
        const handleClick = (e) => {
            if (isPressed && isEmptyPart(e.target)) {
                unselectRef.current(e);
            }
        };

        window.addEventListener("mousedown", handlePress, true);
        window.addEventListener("click", handleClick);
        return () => {
            window.removeEventListener("mousedown", handlePress, true);
            window.removeEventListener("click", handleClick);
        };
    }, [ canUnselect ]);


    // Do the Render
    return <Content
        ref={mainRef}
        className={`main ${className}`}
        withNavigation={withNavigation}
        isCollapsed={isCollapsed}
        withDetails={showDetails}
        largeDetails={largeDetails}
        wideDetails={wideDetails}
        isTransparent={isTransparent}
        withScroll={withScroll}
        isAnimated={isAnimated}
    >
        {children}
    </Content>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
Main.propTypes = {
    className      : PropTypes.string,
    withNavigation : PropTypes.bool,
    withDetails    : PropTypes.bool,
    wideDetails    : PropTypes.bool,
    largeDetails   : PropTypes.bool,
    isTransparent  : PropTypes.bool,
    withScroll     : PropTypes.bool,
    onUnselect     : PropTypes.func,
    children       : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
Main.defaultProps = {
    className      : "",
    withNavigation : true,
    withDetails    : false,
    wideDetails    : false,
    largeDetails   : false,
    isTransparent  : false,
    withScroll     : false,
};

export default Main;
