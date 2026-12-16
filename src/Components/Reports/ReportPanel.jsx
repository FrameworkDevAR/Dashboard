import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";
import NLS                  from "../../Core/NLS";

// Components
import Icon                 from "../Common/Icon";



// Styles
const Container = Styled.section.attrs(({ isDouble, fullHeight }) => ({ isDouble, fullHeight }))`
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding: 24px;
    border-radius: var(--main-radius);
    background-color: var(--content-color);

    ${(props) => props.isDouble && `
        grid-column: 1 / -1;
    `}
    ${(props) => props.fullHeight && `
        flex-grow: 2;
    `}
`;

const Header = Styled.header`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 24px;
`;

const Title = Styled.h3`
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--title-color);
    font-size: 16px;
    font-weight: 600;
`;

const Grid = Styled.div.attrs(({ fullHeight }) => ({ fullHeight }))`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--main-margin);

    ${(props) => props.fullHeight && `
        flex-grow: 1;
        align-items: stretch;
    `}

    @media (max-width: 1100px) {
        grid-template-columns: minmax(0, 1fr);
    }
`;



/**
 * The Report Panel
 * @param {object} props
 * @returns {React.ReactElement}
 */
function ReportPanel(props) {
    const { message, icon, action, isDouble, fullHeight, children } = props;


    // Do the Render
    return <Container isDouble={isDouble} fullHeight={fullHeight}>
        <Header>
            <Title>
                {!!icon && <Icon icon={icon} size="20" />}
                {NLS.get(message)}
            </Title>
            {action}
        </Header>
        {children}
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
ReportPanel.propTypes = {
    message    : PropTypes.string.isRequired,
    icon       : PropTypes.string,
    action     : PropTypes.node,
    isDouble   : PropTypes.bool,
    fullHeight : PropTypes.bool,
    children   : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
ReportPanel.defaultProps = {
    isDouble   : false,
    fullHeight : false,
};

// The Grid of the Panels, two per row, and one in a narrow screen, which can fill the height left
ReportPanel.Grid = Grid;

export default ReportPanel;
