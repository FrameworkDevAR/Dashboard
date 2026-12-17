import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Components
import DetailCard           from "../Details/DetailCard";
import IconLink             from "../Link/IconLink";



// Styles
const Content = Styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
`;



/**
 * The Setting Item of a Setting List
 * @param {object} props
 * @returns {React.ReactElement}
 */
function SettingItem(props) {
    const {
        isHidden, isSelected, isDimmed, className, elemID, index,
        onGrab, onClick, onEdit, onDelete, actions, children,
    } = props;


    // Do the Render
    if (isHidden) {
        return <React.Fragment />;
    }
    return <DetailCard
        className={className}
        isSelected={isSelected}
        isDimmed={isDimmed}
        onSort={onGrab ? (e) => onGrab(e, elemID, index) : undefined}
        onClick={onClick || onEdit}
        actions={<>
            {actions}
            <IconLink
                isHidden={!onEdit}
                variant="black"
                icon="edit"
                onClick={onEdit}
                isSmall
            />
            <IconLink
                isHidden={!onDelete}
                variant="error"
                icon="delete"
                onClick={onDelete}
                isSmall
            />
        </>}
    >
        <Content>{children}</Content>
    </DetailCard>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
SettingItem.propTypes = {
    isHidden   : PropTypes.bool,
    isSelected : PropTypes.bool,
    isDimmed   : PropTypes.bool,
    className  : PropTypes.string,
    elemID     : PropTypes.oneOfType([ PropTypes.number, PropTypes.string ]).isRequired,
    index      : PropTypes.number,
    onGrab     : PropTypes.func,
    onClick    : PropTypes.func,
    onEdit     : PropTypes.func,
    onDelete   : PropTypes.func,
    actions    : PropTypes.any,
    children   : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
SettingItem.defaultProps = {
    isHidden  : false,
    className : "",
    index     : 0,
};

export default SettingItem;
