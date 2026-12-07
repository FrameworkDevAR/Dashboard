import React                from "react";
import Styled               from "styled-components";



// Styles
const Container = Styled.li`
    position: relative;
    flex-shrink: 0;
    align-self: stretch;
    width: 10px;
    margin: calc(var(--pills-space) * -1) 0;
    background-color: var(--content-color);

    &::before,
    &::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        width: calc(var(--pills-height) / 2);
        z-index: -1;
        pointer-events: none;
    }
    &::before {
        right: 100%;
        background: radial-gradient(ellipse 100% 50% at 0 50%, transparent 98%, var(--content-color) 100%);
    }
    &::after {
        left: 100%;
        background: radial-gradient(ellipse 100% 50% at 100% 50%, transparent 98%, var(--content-color) 100%);
    }
`;



/**
 * The Tab Separator Component
 * @returns {React.ReactElement}
 */
function TabSeparator() {
    // The Tab List gives its props to every child, which are not needed here
    return <Container role="separator" />;
}

export default TabSeparator;
