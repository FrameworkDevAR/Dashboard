import React                from "react";
import PropTypes            from "prop-types";

// Core & Utils
import Utils                from "../../Utils/Utils";

// Components
import TableRowCnt          from "../Table/TableRowCnt";
import IconLink             from "../Link/IconLink";
import Icon                 from "../Common/Icon";
import CheckboxInput        from "../InputType/CheckboxInput";



/**
 * The Table Row Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function TableRow(props) {
    const {
        className, hasChecks, hasActions, noMenu, isEditable, isSelected, elemID,
        handleRowClick, handleRowDoubleClick, handleMenuOpen, columns, checked, setChecked,
        hasReorder, handleGrab, onMouseDown, children,
    } = props;

    // The References
    const linkRef = React.useRef(null);


    // Handles the Row Click
    const handleClick = (e) => {
        handleRowClick(elemID, e);
    };

    // Handles the Row Double Click, which also selects a word of the row, so it is unselected
    const handleDoubleClick = () => {
        if (handleRowDoubleClick) {
            Utils.unselectAll();
            handleRowDoubleClick(elemID);
        }
    };

    // Handles the Check
    const handleChange = (name, isChecked) => {
        if (isChecked) {
            setChecked([ ...checked, elemID ]);
        } else {
            setChecked(checked.filter((id) => id !== elemID));
        }
    };

    // Handles the Checkbox Click
    const handleCheckboxClick = (e) => {
        e.stopPropagation();
    };

    // Handles the Menu Click
    const handleMenuClick = (e) => {
        const bounds = Utils.getBounds(linkRef);
        handleMenuOpen(elemID, bounds.top, bounds.right, "left", bounds.height);
        e.stopPropagation();
        e.preventDefault();
    };

    // Handles the Context Menu
    const handleContextMenu = (e) => {
        handleMenuOpen(elemID, e.clientY, e.clientX, "right", 0);
        e.preventDefault();
        return false;
    };


    // Returns the Column of a Cell. One that spans some Columns takes the size of all of them,
    // or it would be as narrow as the first one
    const getColumn = (child, realIndex) => {
        const column = columns[realIndex] || {};
        const span   = Number(child.props.colSpan) || 1;
        if (span <= 1) {
            return column;
        }

        const spanned  = columns.slice(realIndex, realIndex + span);
        const grow     = spanned.reduce((total, col) => total + (Number(col.grow) || 1), 0);
        const minWidth = spanned.reduce((total, col) => total + (Number(col.minWidth) || 0), 0);
        const hasMax   = spanned.every((col) => Boolean(col.maxWidth));
        const maxWidth = spanned.reduce((total, col) => total + (Number(col.maxWidth) || 0), 0);

        return {
            ...column,
            grow     : String(grow),
            minWidth : minWidth ? String(minWidth) : "",
            maxWidth : hasMax ? String(maxWidth) : "",
            align    : child.props.align || "",
        };
    };

    // Clone the Children. Each one takes the Column at its position among all of them, as the
    // hidden ones are skipped but still have their Column
    const items = Utils.cloneChildren(children, (child, index, realIndex) => ({
        ...getColumn(child, realIndex), isEditable,
    }));
    if (isEditable) {
        items.sort((a, b) => a.props.position - b.props.position);
    }


    // Do the Render
    return <TableRowCnt
        className={className}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onMouseDown={onMouseDown}
        onContextMenu={handleContextMenu}
        hasChecks={hasChecks}
        hasActions={hasActions}
        isEditable={isEditable}
        isSelected={isSelected}
        hasReorder={hasReorder}
        hasHover
    >
        {hasChecks && <td>
            <CheckboxInput
                name="checked"
                isChecked={checked.includes(elemID)}
                onChange={handleChange}
                onClick={handleCheckboxClick}
            />
        </td>}

        {hasReorder && <td className="table-grip" onClick={(e) => e.stopPropagation()}>
            <Icon
                icon="drag"
                cursor="grab"
                onMouseDown={(e) => handleGrab(e, elemID)}
            />
        </td>}

        {items}

        {hasActions && noMenu && <td />}
        {hasActions && !noMenu && <td ref={linkRef}>
            <IconLink
                variant="light"
                icon="more"
                onClick={handleMenuClick}
                isSmall
                dontStop
            />
        </td>}
    </TableRowCnt>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
TableRow.propTypes = {
    className            : PropTypes.string,
    hasChecks            : PropTypes.bool,
    hasActions           : PropTypes.bool,
    noMenu               : PropTypes.bool,
    isEditable           : PropTypes.bool,
    isSelected           : PropTypes.bool,
    elemID               : PropTypes.oneOfType([ PropTypes.number, PropTypes.string ]),
    handleRowClick       : PropTypes.func,
    handleRowDoubleClick : PropTypes.func,
    onMouseDown          : PropTypes.func,
    handleMenuOpen       : PropTypes.func,
    columns              : PropTypes.array,
    checked              : PropTypes.array,
    setChecked           : PropTypes.func,
    hasReorder           : PropTypes.bool,
    handleGrab           : PropTypes.func,
    children             : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
TableRow.defaultProps = {
    hasChecks  : false,
    hasActions : false,
    noMenu     : false,
    isEditable : false,
    isSelected : false,
    hasReorder : false,
};

export default TableRow;
