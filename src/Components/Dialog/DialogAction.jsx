import React                from "react";
import PropTypes            from "prop-types";

// Core
import Action               from "../../Core/Action";
import NLS                  from "../../Core/NLS";

// Components
import Button               from "../Form/Button";



/**
 * The Dialog Action Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function DialogAction(props) {
    const { action, message, onlyIcon, onAction } = props;

    const act  = Action.get(action);
    const text = NLS.get(message || act.message);

    return <Button
        variant="primary"
        icon={act.icon}
        message={onlyIcon && act.icon ? "" : text}
        tooltip={onlyIcon && act.icon ? text : ""}
        onClick={() => onAction(act)}
    />;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
DialogAction.propTypes = {
    isHidden : PropTypes.bool,
    message  : PropTypes.oneOfType([ PropTypes.number, PropTypes.string ]),
    action   : PropTypes.string.isRequired,
    onlyIcon : PropTypes.bool,
    onAction : PropTypes.func,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
DialogAction.defaultProps = {
    isHidden : false,
    onlyIcon : false,
};

export default DialogAction;
