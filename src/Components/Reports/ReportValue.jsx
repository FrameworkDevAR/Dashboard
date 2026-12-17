import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";
import Responsive           from "../../Core/Responsive";

// Components
import Icon                 from "../Common/Icon";
import Html                 from "../Common/Html";
import IconLink             from "../Link/IconLink";



// Constants
const COLORS = [
    { color : "rgb(22, 163, 74)",  background : "rgba(22, 163, 74, 0.12)"  },
    { color : "rgb(234, 88, 12)",  background : "rgba(234, 88, 12, 0.12)"  },
    { color : "rgb(124, 58, 237)", background : "rgba(124, 58, 237, 0.12)" },
    { color : "rgb(37, 99, 235)",  background : "rgba(37, 99, 235, 0.12)"  },
    { color : "rgb(24, 145, 170)", background : "rgba(24, 145, 170, 0.12)" },
];

// Styles
const Container = Styled.div.attrs(({ withLinks, isSmall, isInline, color }) => ({ withLinks, isSmall, isInline, color }))`
    --value-color: ${(props) => props.color};

    position: relative;
    display: flex;
    align-items: center;
    min-width: 0;
    padding: ${(props) => props.isSmall ? "6px 10px" : "16px 24px 16px 20px"};
    gap: var(--main-gap);
    border: 1px solid transparent;
    border-radius: var(--main-radius);
    background-color: var(--content-color);
    transition: border-color 0.2s, box-shadow 0.2s;

    ${(props) => props.withLinks && `
        cursor: pointer;

        &:hover {
            border-color: color-mix(in srgb, var(--value-color) 45%, transparent);
            box-shadow: 0 4px 14px color-mix(in srgb, var(--value-color) 14%, transparent);
        }
        &:hover .value-arrow {
            opacity: 1;
            transform: translateX(0);
        }
    `}

    @media (max-width: ${Responsive.WIDTH_FOR_DETAILS}px) {
        padding: ${(props) => props.isSmall ? "6px 10px" : "16px"};
    }

    ${(props) => props.isInline && `
        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            gap: 8px;
        }
    `}
`;

const Content = Styled.div.attrs(({ isInline }) => ({ isInline }))`
    display: flex;
    flex-direction: column;
    flex-grow: 2;
    gap: 2px;
    min-width: 0;

    ${(props) => props.isInline && `
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 12px;

        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;
        }
    `}
`;

const Header = Styled.header.attrs(({ isInline }) => ({ isInline }))`
    display: flex;
    align-items: center;
    gap: 8px;

    ${(props) => props.isInline && `
        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            flex-wrap: wrap;
            gap: 2px;
        }
    `}
`;

const Title = Styled(Html).attrs(({ isSmall, isInline }) => ({ isSmall, isInline }))`
    font-size: ${(props) => props.isSmall ? "14px" : "16px"};
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px 8px;

    b {
        white-space: nowrap;
    }

    ${(props) => props.isInline && `
        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            font-size: 13px;
        }
    `}
`;

const Help = Styled(Icon)`
    font-size: 18px;
    cursor: pointer;
`;

const Action = Styled(IconLink)`
    position: absolute;
    bottom: 12px;
    right: 12px;
`;

const Amount = Styled.div.attrs(({ color, isSmall, isInline }) => ({ color, isSmall, isInline }))`
    display: flex;
    align-items: center;
    justify-content: flex-start;
    flex-grow: 2;
    font-size: ${(props) => props.isSmall ? "22px" : "28px"};
    font-weight: 600;
    color: ${(props) => props.color};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    ${(props) => props.isInline && `
        flex-grow: 0;
        flex-shrink: 0;
        font-size: 32px;
        line-height: 1;

        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            font-size: 24px;
        }
    `}
`;

const Detail = Styled.span`
    margin-left: 8px;
    font-family: var(--google-font);
    font-size: 14px;
    font-weight: 400;
    color: var(--font-lighter);
`;

const Iconography = Styled(Icon).attrs(({ color, background, isSmall, isInline }) => ({ color, background, isSmall, isInline }))`
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${(props) => props.isSmall ? "42px" : "56px"};
    height: ${(props) => props.isSmall ? "42px" : "56px"};
    border-radius: var(--border-radius-medium);
    color: ${(props) => props.color};
    background-color: ${(props) => props.background};

    ${(props) => props.isInline && `
        @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
            width: 36px;
            height: 36px;
        }
    `}
`;

const Arrow = Styled(Icon)`
    flex-shrink: 0;
    font-size: 18px;
    color: var(--value-color);
    opacity: 0;
    transform: translateX(-4px);
    transition: opacity 0.2s, transform 0.2s;

    @media (max-width: ${Responsive.WIDTH_FOR_MOBILE}px) {
        display: none;
    }
`;

const Unread = Styled.div`
    position: absolute;
    top: 6px;
    right: 6px;
    padding: 2px 6px;
    font-size: 12px;
    color: white;
    background-color: rgb(255, 0, 51);
    border-radius: var(--border-radius);
`;



/**
 * The Report Value
 * @param {object} props
 * @returns {React.ReactElement}
 */
function ReportValue(props) {
    const {
        index, label, icon, value, detail, unread, tooltip,
        withLinks, isSmall, isInline, amountColor, color : customColor, url, onClick,
        action, actionTooltip, onAction,
    } = props;

    // A given color replaces the one of the index, with its background as the others
    const { color, background } = customColor ? {
        color      : customColor,
        background : `color-mix(in srgb, ${customColor} 12%, transparent)`,
    } : COLORS[index % COLORS.length];


    // Handle the Click
    const handleClick = () => {
        if (withLinks && onClick && url) {
            onClick(url);
        }
    };


    // Do the Render
    return <Container
        withLinks={withLinks}
        isSmall={isSmall}
        isInline={isInline}
        color={color}
        onClick={handleClick}
    >
        <Iconography
            icon={icon}
            color={color}
            background={background}
            size={isSmall ? "22" : "28"}
            isSmall={isSmall}
            isInline={isInline}
        />
        <Content isInline={isInline}>
            <Header isInline={isInline}>
                <Title message={label} isSmall={isSmall} isInline={isInline} />
                {!!tooltip && <Help
                    icon="help"
                    tooltip={tooltip}
                    tooltipWidth={300}
                    tooltipDelay={0.1}
                    tooltipBreaks
                    size="16"
                />}
            </Header>

            <Amount
                color={amountColor || color}
                isSmall={isSmall}
                isInline={isInline}
                title={String(value)}
            >
                {value}
                {!!detail && <Detail>{detail}</Detail>}
            </Amount>
        </Content>
        {withLinks && !action && <Arrow className="value-arrow" icon="next" />}
        {!!unread && <Unread>{unread}</Unread>}
        {!!action && <Action
            variant="black"
            icon={action}
            tooltip={actionTooltip}
            onClick={onAction}
        />}
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
ReportValue.propTypes = {
    index         : PropTypes.number,
    color         : PropTypes.string,
    label         : PropTypes.string.isRequired,
    icon          : PropTypes.string.isRequired,
    value         : PropTypes.oneOfType([ PropTypes.number, PropTypes.string ]).isRequired,
    detail        : PropTypes.string,
    unread        : PropTypes.oneOfType([ PropTypes.number, PropTypes.string ]),
    tooltip       : PropTypes.string,
    withLinks     : PropTypes.bool,
    isSmall       : PropTypes.bool,
    isInline      : PropTypes.bool,
    amountColor   : PropTypes.string,
    url           : PropTypes.string,
    onClick       : PropTypes.func,
    action        : PropTypes.string,
    actionTooltip : PropTypes.string,
    onAction      : PropTypes.func,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
ReportValue.defaultProps = {
    index : 0,
};

export default ReportValue;
