import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Components
import HyperLink            from "../Link/HyperLink";
import Icon                 from "../Common/Icon";



// Styles
const Container = Styled(HyperLink)`
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    max-width: 280px;
    padding: 6px 14px 6px 6px;
    border: 1px solid color-mix(in srgb, var(--file-color, var(--primary-color)) 22%, transparent);
    border-radius: var(--border-radius);
    background-color: color-mix(in srgb, var(--file-color, var(--primary-color)) 9%, transparent);
    background-image: none;
    transition: background-color 0.2s, border-color 0.2s;

    &&& {
        text-decoration: none;
    }
    &:hover {
        border-color: color-mix(in srgb, var(--file-color, var(--primary-color)) 36%, transparent);
        background-color: color-mix(in srgb, var(--file-color, var(--primary-color)) 15%, transparent);
    }
`;

const FileIcon = Styled.div`
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--border-radius-small);
    color: var(--file-color, var(--primary-color));
    background-color: color-mix(in srgb, var(--file-color, var(--primary-color)) 14%, transparent);
`;

const FileName = Styled.span`
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 13px;
    font-weight: 600;
    color: var(--title-color);
`;



/**
 * The File Chip
 * @param {object} props
 * @returns {React.ReactElement}
 */
function FileChip(props) {
    const { url, name, icon } = props;

    // The class and the icon of the name are what a Media Viewer reads to list the Files
    return <Container
        className="file-chip"
        isHidden={!url}
        href={url}
        target="_blank"
    >
        <FileIcon>
            <Icon icon={icon || "file"} size="20" />
        </FileIcon>
        <FileName data-icon={icon}>{name}</FileName>
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
FileChip.propTypes = {
    url  : PropTypes.string,
    name : PropTypes.string,
    icon : PropTypes.string,
};

export default FileChip;
