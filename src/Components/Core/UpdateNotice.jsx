import React                from "react";
import PropTypes            from "prop-types";

// Core
import NLS                  from "../../Core/NLS";
import ServiceWorker        from "../../Utils/ServiceWorker";

// Dashboard
import Icon                 from "../Common/Icon";
import Button               from "../Form/Button";

// Styled
import Styled, {
    keyframes,
} from "styled-components";



// Styles
const slideIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(16px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const Container = Styled.div`
    box-sizing: border-box;
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: 280px;
    max-width: calc(100vw - 32px);
    display: flex;
    gap: 14px;
    padding: 16px;
    background-color: var(--content-color);
    border: 1px solid var(--border-color-light);
    border-radius: var(--border-radius-medium);
    box-shadow: var(--box-shadow);
    animation: ${slideIn} 0.3s ease-out;
    z-index: var(--z-snackbar, 2);

    @media (max-width: 500px) {
        right: 16px;
        bottom: 16px;
    }
`;

const Badge = Styled.div`
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    font-size: 22px;
    color: var(--primary-color);
    background-color: var(--accent-color);
    border-radius: 50%;
`;

const Content = Styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

const Title = Styled.h4`
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    font-family: var(--title-font);
    color: var(--title-color);
`;

const Text = Styled.p`
    margin: 0;
    font-size: 13px;
    line-height: 1.45;
    color: var(--subtitle-color);
`;

const Actions = Styled.div`
    display: flex;
    gap: 8px;
    margin-top: 10px;
`;



/**
 * The Update Notice, a card at the bottom right corner that announces a new release
 * @param {object} props
 * @returns {React.ReactElement}
 */
function UpdateNotice(props) {
    const { isHidden, onUpdate } = props;

    // The release comes from the Service Worker of the Dashboard, unless the App gives
    // its own, as one that registers the worker with another module
    const hasUpdate = React.useSyncExternalStore(
        // @ts-ignore
        ServiceWorker.subscribe,
        ServiceWorker.getHasUpdate,
    );

    // The Current State
    const [ isClosed, setIsClosed ] = React.useState(false);


    // Do the Render
    const isShown = isHidden === undefined ? hasUpdate : !isHidden;

    if (!isShown || isClosed) {
        return <React.Fragment />;
    }
    return <Container role="status">
        <Badge>
            <Icon icon="refresh" />
        </Badge>
        <Content>
            <Title>{NLS.get("RELEASES_UPDATE_TITLE")}</Title>
            <Text>{NLS.get("RELEASES_UPDATE_TEXT")}</Text>
            <Actions>
                <Button
                    variant="primary"
                    message="GENERAL_UPDATE"
                    onClick={onUpdate || ServiceWorker.applyUpdate}
                    isSmall
                />
                <Button
                    variant="cancel"
                    message="RELEASES_UPDATE_LATER"
                    onClick={() => setIsClosed(true)}
                    isSmall
                />
            </Actions>
        </Content>
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
UpdateNotice.propTypes = {
    isHidden : PropTypes.bool,
    onUpdate : PropTypes.func,
};

export default UpdateNotice;
