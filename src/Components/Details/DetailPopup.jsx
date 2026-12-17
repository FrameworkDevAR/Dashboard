import React                from "react";
import ReactDOM             from "react-dom";
import PropTypes            from "prop-types";
import Styled, { keyframes } from "styled-components";

// Core
import NLS                  from "../../Core/NLS";

// Components
import Icon                 from "../Common/Icon";
import Button               from "../Form/Button";
import IconLink             from "../Link/IconLink";



// Animations
const open = keyframes`
    from { opacity: 0; transform: translateX(16px); }
    to   { opacity: 1; transform: translateX(0); }
`;

// Styles
const Container = Styled.section.attrs(({ isMoving }) => ({ isMoving }))`
    box-sizing: border-box;
    position: fixed;
    display: flex;
    background-color: var(--content-color);
    border: 1px solid var(--border-color-medium);
    border-radius: var(--main-radius);
    box-shadow:
        rgba(17, 24, 32, 0.08) 0 2px 4px,
        rgba(17, 24, 32, 0.24) 0 16px 40px -8px;
    z-index: 3;
    transition: ${(props) => props.isMoving ? "top 0.2s" : "none"};
    animation: ${open} 0.2s ease-out;
`;

const Tip = Styled.span.attrs(({ isMoving }) => ({ isMoving }))`
    position: absolute;
    right: -7px;
    width: 12px;
    height: 12px;
    background-color: var(--content-color);
    border-top: 1px solid var(--border-color-medium);
    border-right: 1px solid var(--border-color-medium);
    border-top-right-radius: 3px;
    transform: rotate(45deg);
    transition: ${(props) => props.isMoving ? "top 0.2s" : "none"};
`;

const Content = Styled.div`
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    min-width: 0;
    padding: 0 var(--details-spacing) var(--details-spacing);
    border-radius: var(--main-radius);
    overflow: auto;
`;

const Header = Styled.header`
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: var(--details-spacing) 0 8px;
    background-color: var(--content-color);
    z-index: 2;
`;

const Title = Styled.h3`
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 18px;
    font-weight: 500;
`;

const TitleIcon = Styled(Icon)`
    font-size: 22px;
`;

const Remove = Styled(Button)`
    margin-right: auto;
`;

const Footer = Styled.footer`
    position: sticky;
    bottom: calc(-1 * var(--details-spacing));
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: var(--main-gap) 0 calc(-1 * var(--details-spacing));
    padding: var(--main-gap) 0;
    background-color: var(--content-color);
    z-index: 2;
`;



/**
 * The Detail Popup
 * @param {object} props
 * @returns {React.ReactElement}
 */
function DetailPopup(props) {
    const {
        open : isOpen, anchorRef, itemRef, itemKey, icon, title,
        onSave, onRemove, onClose, children,
    } = props;


    // The Current State
    const [ bounds, setBounds ] = React.useState(null);
    const [ tipTop, setTipTop ] = React.useState(-1);
    const [ isMoving, setMoving ] = React.useState(false);

    const panelRef = React.useRef(null);


    // The Popup sits to the left of the Details that hold the anchor, as tall as its
    // content and next to the item that opened it, but always inside the Details, so it
    // follows the item when the Details scroll and the content or the window change their size
    React.useLayoutEffect(() => {
        const details = anchorRef.current ? anchorRef.current.closest(".details") : null;
        if (!isOpen || !details) {
            return undefined;
        }

        const update = () => {
            const rect   = details.getBoundingClientRect();
            const height = panelRef.current ? panelRef.current.offsetHeight : 0;
            const item   = itemRef.current && itemRef.current.isConnected ? itemRef.current.getBoundingClientRect() : null;
            const top    = Math.max(rect.top, Math.min(item ? item.top - 16 : rect.top, rect.bottom - height));

            // The right edge lines up with the one of the Page before the Details, and the
            // Tip points to the middle of the item, without leaving the rounded corners
            const page  = details.previousElementSibling;
            const right = page ? page.getBoundingClientRect().right : rect.left - 12;
            let   tip   = -1;
            if (item) {
                tip = Math.max(16, Math.min(item.top + item.height / 2 - top - 6, height - 28));
            }
            setTipTop(tip);
            setBounds({
                top,
                right     : window.innerWidth - right,
                width     : rect.width,
                maxHeight : rect.height,
            });
        };

        // Only a change of the item or of the content slides the Popup, as a slide while
        // the Details scroll makes it fall behind
        const follow = () => {
            setMoving(false);
            update();
        };
        setMoving(true);
        update();

        const observer = new ResizeObserver(update);
        observer.observe(details);
        if (panelRef.current) {
            observer.observe(panelRef.current);
        }
        details.addEventListener("scroll", follow);
        window.addEventListener("resize", follow);
        return () => {
            observer.disconnect();
            details.removeEventListener("scroll", follow);
            window.removeEventListener("resize", follow);
        };
    }, [ isOpen, itemKey ]);

    // Closes the Popup with a click in the Details that is not in one of their Cards
    React.useEffect(() => {
        const details = anchorRef.current ? anchorRef.current.closest(".details") : null;
        if (!isOpen || !details) {
            return undefined;
        }
        const handleDown = (e) => {
            if (!e.target.closest(".details-card")) {
                onClose();
            }
        };
        details.addEventListener("mousedown", handleDown);
        return () => details.removeEventListener("mousedown", handleDown);
    }, [ isOpen, onClose ]);

    // Closes the Popup with the Escape key
    React.useEffect(() => {
        if (!isOpen) {
            return undefined;
        }
        const handleKey = (e) => {
            if (e.key === "Escape") {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [ isOpen, onClose ]);


    // Do the Render
    if (!isOpen) {
        return <React.Fragment />;
    }

    // It goes in the root and not in the body, which does not have the fonts of the App
    return ReactDOM.createPortal(<Container
        ref={panelRef}
        style={bounds || { visibility : "hidden" }}
        isMoving={isMoving}
    >
        {tipTop >= 0 && <Tip style={{ top : tipTop }} isMoving={isMoving} />}
        <Content>
            <Header>
                <Title>
                    <TitleIcon icon={icon} />
                    {NLS.get(title)}
                </Title>
                <IconLink
                    variant="black"
                    icon="close"
                    onClick={onClose}
                    isSmall
                />
            </Header>
            {children}
            <Footer>
                <Remove
                    isHidden={!onRemove}
                    variant="outlined-error"
                    icon="delete"
                    message="GENERAL_REMOVE"
                    onClick={onRemove}
                />
                <Button
                    variant="primary"
                    icon="save"
                    message="GENERAL_SAVE"
                    onClick={onSave}
                />
                <Button
                    variant="outlined-gray"
                    icon="close"
                    message="GENERAL_CANCEL"
                    onClick={onClose}
                />
            </Footer>
        </Content>
    </Container>, document.getElementById("root"));
}

/**
 * The Property Types
 * @type {object} propTypes
 */
DetailPopup.propTypes = {
    open      : PropTypes.bool.isRequired,
    anchorRef : PropTypes.object.isRequired,
    itemRef   : PropTypes.object.isRequired,
    itemKey   : PropTypes.string,
    icon      : PropTypes.string,
    title     : PropTypes.string,
    onSave    : PropTypes.func.isRequired,
    onRemove  : PropTypes.func,
    onClose   : PropTypes.func.isRequired,
    children  : PropTypes.any,
};

export default DetailPopup;
