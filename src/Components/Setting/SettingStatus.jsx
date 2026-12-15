import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";
import Setting              from "../../Hooks/Setting";

// Components
import Icon                 from "../Common/Icon";
import CircularLoader       from "../Loader/CircularLoader";



// Styles
const Saving = Styled(CircularLoader)`
    padding: 0;
    z-index: auto;
`;

const Result = Styled(Icon).attrs(({ isError }) => ({ isError }))`
    font-size: 18px;
    color: ${(props) => props.isError ? "var(--error-color)" : "var(--success-color)"};
`;



/**
 * The Setting Status
 * @param {object} props
 * @returns {React.ReactElement}
 */
function SettingStatus(props) {
    const { status } = props;


    // Do the Render
    return <>
        <Saving
            isHidden={status !== Setting.Status.SAVING}
            variant="primary"
            isTiny
        />
        <Result
            isHidden={status !== Setting.Status.SUCCESS && status !== Setting.Status.ERROR}
            icon={status === Setting.Status.ERROR ? "close" : "check"}
            isError={status === Setting.Status.ERROR}
        />
    </>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
SettingStatus.propTypes = {
    status : PropTypes.string,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
SettingStatus.defaultProps = {
    status : "",
};

export default SettingStatus;
