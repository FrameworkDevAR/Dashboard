import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core
import Responsive           from "../../Core/Responsive";
import Store                from "../../Core/Store";

// Components
import IconLink             from "../Link/IconLink";



// Styles
const Close = Styled(IconLink).attrs(({ inSideBar }) => ({ inSideBar }))`
    --link-size: 28px;

    position: ${(props) => props.inSideBar ? "fixed" : "absolute"};
    top: 12px;
    left: ${(props) => props.inSideBar ? "var(--sidebar-width)" : "100%"};
    z-index: calc(var(--z-navigation) + 1);
    border-radius: 0 var(--border-radius) var(--border-radius) 0;
    background-color: ${(props) => props.inSideBar ? "var(--sidebar-background, var(--primary-color))" : "var(--navigation-background, var(--content-color))"};

    @media (min-width: ${Responsive.WIDTH_FOR_MENU}px) {
        display: none;
    }
`;



/**
 * The Menu Close
 * @param {object} props
 * @returns {React.ReactElement}
 */
function MenuClose(props) {
    const { inSideBar } = props;

    const { closeMenu } = Store.useAction("core");


    // Do the Render
    return <Close
        className={inSideBar ? "menu-close-side" : ""}
        variant="black"
        icon="close"
        inSideBar={inSideBar}
        onClick={closeMenu}
    />;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
MenuClose.propTypes = {
    inSideBar : PropTypes.bool,
};

export default MenuClose;
