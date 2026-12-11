import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core & Utils
import Responsive           from "../../Core/Responsive";
import Utils                from "../../Utils/Utils";

// Components
import DialogAction         from "./DialogAction";
import Button               from "../Form/Button";



// Constants
const SMALL_QUERY = "(max-width: 500px)";

// Styles
const Footer = Styled.footer`
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: var(--dialog-footer);
    padding: 0 var(--dialog-padding);
    gap: 8px;

    .btn {
        white-space: nowrap;
    }

    @media ${SMALL_QUERY} {
        padding: 0 16px;
    }
`;

const Primary = Styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
`;

const Secondary = Styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
`;



/**
 * The Dialog Footer Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function DialogFooter(props) {
    const {
        isHidden, className, onAction,
        primary, primaryVariant, primaryIcon, onSubmit,
        secondary, secondaryVariant, secondaryIcon, secondaryLoading, onSecondary,
        tertiary, tertiaryVariant, tertiaryIcon, tertiaryLoading, onTertiary,
        cancel, cancelVariant, cancelIcon, dontClose, onClose, onCancel,
        isLoading, isDisabled, children,
    } = props;

    // In a small screen the other buttons only show their icon, so the footer fits in one row
    const isSmall = Responsive.useMediaQuery(SMALL_QUERY);

    // Handles the Submit
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit();
    };

    const items   = [];
    const actions = [];
    for (const [ key, child ] of Utils.getVisibleChildren(children).entries()) {
        if (child.type === DialogAction) {
            actions.push(React.cloneElement(child, {
                key, onAction, onlyIcon : isSmall,
            }));
        } else {
            items.push(React.cloneElement(child, { key }));
        }
    }


    // A delete is the only primary that is not a confirmation, so it gets its own icon
    let mainIcon = primaryIcon;
    if (!mainIcon) {
        mainIcon = primaryVariant === "error" ? "delete" : "check";
    }


    if (isHidden) {
        return <React.Fragment />;
    }

    // While the Dialog loads only the Cancel is shown, so nothing is done with what is not there
    return <Footer className={className}>
        <Secondary>
            {!isLoading && <>
                {actions}
                {items}
                <Button
                    isHidden={!secondary}
                    variant={secondaryVariant}
                    icon={secondaryIcon}
                    message={isSmall && secondaryIcon ? "" : secondary}
                    tooltip={isSmall && secondaryIcon ? secondary : ""}
                    isLoading={secondaryLoading}
                    isDisabled={secondaryLoading}
                    onClick={onSecondary}
                />
                <Button
                    isHidden={!tertiary}
                    variant={tertiaryVariant}
                    icon={tertiaryIcon}
                    message={isSmall && tertiaryIcon ? "" : tertiary}
                    tooltip={isSmall && tertiaryIcon ? tertiary : ""}
                    isLoading={tertiaryLoading}
                    isDisabled={isDisabled || tertiaryLoading}
                    onClick={onTertiary}
                />
            </>}
        </Secondary>
        <Primary>
            <Button
                isHidden={!primary || isLoading}
                variant={primaryVariant}
                icon={mainIcon}
                message={primary}
                isDisabled={isDisabled}
                onClick={handleSubmit}
            />
            <Button
                isHidden={dontClose}
                variant={cancelVariant}
                icon={cancelIcon}
                message={cancel}
                onClick={onCancel || onClose}
            />
        </Primary>
    </Footer>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
DialogFooter.propTypes = {
    isHidden         : PropTypes.bool,
    className        : PropTypes.string,
    onAction         : PropTypes.func,
    primary          : PropTypes.string,
    primaryVariant   : PropTypes.string,
    primaryIcon      : PropTypes.string,
    onSubmit         : PropTypes.func,
    secondary        : PropTypes.string,
    secondaryVariant : PropTypes.string,
    secondaryIcon    : PropTypes.string,
    secondaryLoading : PropTypes.bool,
    onSecondary      : PropTypes.func,
    tertiary         : PropTypes.string,
    tertiaryVariant  : PropTypes.string,
    tertiaryIcon     : PropTypes.string,
    tertiaryLoading  : PropTypes.bool,
    onTertiary       : PropTypes.func,
    cancel           : PropTypes.string,
    cancelVariant    : PropTypes.string,
    cancelIcon       : PropTypes.string,
    dontClose        : PropTypes.bool,
    onClose          : PropTypes.func,
    onCancel         : PropTypes.func,
    isLoading        : PropTypes.bool,
    isDisabled       : PropTypes.bool,
    children         : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
DialogFooter.defaultProps = {
    isHidden         : false,
    className        : "",
    primaryVariant   : "primary",
    secondaryVariant : "outlined",
    secondaryLoading : false,
    tertiaryVariant  : "outlined",
    cancel           : "GENERAL_CANCEL",
    cancelVariant    : "outlined-gray",
    cancelIcon       : "close",
    dontClose        : false,
    isLoading        : false,
    isDisabled       : false,
};

export default DialogFooter;
