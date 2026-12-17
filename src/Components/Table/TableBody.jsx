import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core & Utils
import Responsive           from "../../Core/Responsive";
import Utils                from "../../Utils/Utils";
import useDrag              from "../../Hooks/Drag";



// Styles
const TBody = Styled.tbody.attrs(({ hasFooter, notFixed }) => ({ hasFooter, notFixed }))`
    box-sizing: border-box;
    width: 100%;

    min-height: calc(
        var(--table-height)
        - var(--table-header-height)
        - var(--table-paging-height)
        - var(--table-tabs-height)
        - var(--table-alert-height)
        - var(--table-filter-height)
        - var(--table-extra-space)
    );

    ${(props) => props.notFixed && `
        min-height: auto;
        tr:last-child td {
            border-bottom: none;
        }
    `}

    ${(props) => !props.hasFooter && `
        border-bottom-left-radius: var(--table-border-radius);
        border-bottom-right-radius: var(--table-border-radius);
    `}

    @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
        border-radius: var(--table-border-radius);
    }
`;



/**
 * The Table Body Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function TableBody(props) {
    const {
        notFixed, isEditable, hasChecks,
        hasActions, hasPaging, hasFooter,
        handleRowClick, handleRowDoubleClick, handleMenuOpen, columns,
        checked, setChecked, hasReorder, onReorder, children,
    } = props;

    // The References
    const droppedRef = React.useRef(false);

    // The Current State, with the order of the Rows after a drop, until the new list comes
    const [ order, setOrder ] = React.useState([]);


    // Handles the Row Grab
    const handleGrab = (e, elemID) => {
        const node = e.currentTarget.closest("tr");
        pick(e, node, node.parentElement, elemID, elemIDs.indexOf(elemID));
    };

    // Handles the Drop. The mouse up also clicks the Row, which would open it
    const handleDrop = (elemID, newOrder) => {
        droppedRef.current = true;
        window.setTimeout(() => {
            droppedRef.current = false;
        });

        if (orderChanged()) {
            const newIDs = [ ...elemIDs ];
            swap(newIDs);
            setOrder(newIDs);
            onReorder(elemID, newOrder);
        }
    };

    // Handles the Row Click
    const handleClick = (elemID, e) => {
        if (!droppedRef.current) {
            handleRowClick(elemID, e);
        }
    };

    // The Drag
    const { pick, orderChanged, swap } = useDrag(handleDrop);


    // Clone the Children
    const items = Utils.cloneChildren(children, () => ({
        hasChecks, hasActions, isEditable,
        columns, checked, setChecked, hasReorder,
        handleRowClick : hasReorder ? handleClick : handleRowClick,
        handleRowDoubleClick, handleMenuOpen,
        handleGrab     : hasReorder ? handleGrab : null,
    }));
    if (order.length) {
        items.sort((a, b) => order.indexOf(a.props.elemID) - order.indexOf(b.props.elemID));
    }
    const elemIDs = items.map((item) => item.props.elemID);

    // A new list has the order that was saved, or the old one if it failed
    React.useEffect(() => {
        setOrder([]);
    }, [ children ]);


    // Do the Render
    return <TBody
        notFixed={notFixed}
        hasFooter={hasPaging || hasFooter}
    >
        {items}
    </TBody>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
TableBody.propTypes = {
    notFixed             : PropTypes.bool,
    isEditable           : PropTypes.bool,
    hasChecks            : PropTypes.bool,
    hasActions           : PropTypes.bool,
    hasPaging            : PropTypes.bool,
    hasFooter            : PropTypes.bool,
    handleRowClick       : PropTypes.func,
    handleRowDoubleClick : PropTypes.func,
    handleMenuOpen       : PropTypes.func,
    columns              : PropTypes.array,
    checked              : PropTypes.array,
    setChecked           : PropTypes.func,
    hasReorder           : PropTypes.bool,
    onReorder            : PropTypes.func,
    children             : PropTypes.node,
};

export default TableBody;
