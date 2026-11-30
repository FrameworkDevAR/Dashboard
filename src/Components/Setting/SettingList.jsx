import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core & Utils
import NLS                  from "../../Core/NLS";
import Utils                from "../../Utils/Utils";
import useDrag              from "../../Hooks/Drag";

// Components
import NoneAvailable        from "../Common/NoneAvailable";
import Button               from "../Form/Button";



// Styles
const Container = Styled.div`
    max-width: var(--setting-width);

    &:first-child > header {
        margin-top: 0;
    }
`;

const Header = Styled.header`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 24px 0 8px 0;
`;

const Title = Styled.h3`
    margin: 0;
    color: var(--setting-title-color);
    font-size: var(--setting-title-size);
    font-weight: 500;
`;

const List = Styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;



/**
 * The Setting List, a sortable list of Items shown next to the Setting Options
 * @param {object} props
 * @returns {React.ReactElement}
 */
function SettingList(props) {
    const {
        isHidden, className, message, addMessage, noneMessage,
        isAddDisabled, items, onAdd, onSort, children,
    } = props;


    // The Current State
    const [ , setOrder ] = React.useState(0);


    // Handles the Item Grab
    const handleGrab = (e, itemID, index) => {
        const node = e.target.parentElement;
        pick(e, node, node.parentElement, itemID, index);
    };

    // Handles the Drop
    const handleDrop = async () => {
        if (!orderChanged()) {
            return;
        }
        const list = items.map(({ id }) => id);
        swap(list);

        // The Items are sorted in place too, as the list is drawn from them and
        // the new order has to stay while the server is saving it, so it is drawn again
        swap(items);
        setOrder((order) => order + 1);
        await onSort(list);
    };

    // The Drag
    const { pick, orderChanged, swap } = useDrag(handleDrop);


    // Clone the Children, in the order of the Items, which a drop changes before the
    // parent draws them again
    const order  = items.map(({ id }) => id);
    const sorted = React.Children.toArray(children).sort((a, b) => (
        order.indexOf(a.props.elemID) - order.indexOf(b.props.elemID)
    ));
    const list = Utils.cloneChildren(sorted, (child, index) => {
        return { index, onGrab : onSort ? handleGrab : undefined };
    });


    // Do the Render
    if (isHidden) {
        return <React.Fragment />;
    }
    return <Container className={className}>
        {Boolean(message || onAdd) && <Header>
            <Title>{NLS.get(message)}</Title>
            <Button
                isHidden={!onAdd}
                variant="outlined"
                message={addMessage}
                icon="add"
                isDisabled={isAddDisabled}
                onClick={onAdd}
            />
        </Header>}

        <NoneAvailable
            isHidden={list.length > 0}
            message={noneMessage}
        />
        {list.length > 0 && <List>{list}</List>}
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
SettingList.propTypes = {
    isHidden      : PropTypes.bool,
    className     : PropTypes.string,
    message       : PropTypes.string,
    addMessage    : PropTypes.string,
    noneMessage   : PropTypes.string.isRequired,
    isAddDisabled : PropTypes.bool,
    items         : PropTypes.array.isRequired,
    onAdd         : PropTypes.func,
    onSort        : PropTypes.func,
    children      : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
SettingList.defaultProps = {
    isHidden      : false,
    className     : "",
    addMessage    : "GENERAL_ADD",
    isAddDisabled : false,
};

export default SettingList;
