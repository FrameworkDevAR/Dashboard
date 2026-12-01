import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core & Utils
import NLS                  from "../../Core/NLS";
import Utils                from "../../Utils/Utils";

// Components
import Banner               from "../Common/Banner";
import Columns              from "../Form/Columns";



// Styles
const Content = Styled.div`
    display: flex;
    flex-direction: column;
    gap: var(--form-gap, var(--main-gap));
`;



/**
 * The Form Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function Form(props) {
    const { passedRef, className, error, noAutoFocus, onSubmit, children } = props;

    // The References
    const contentRef = React.useRef(null);
    const errorsRef  = React.useRef(0);


    // Shows the first error when the errors appear, as after a submit it can be outside
    // of the scroll of a long Form and nothing would say why it was not saved
    React.useEffect(() => {
        const node = contentRef.current;
        if (!node) {
            return;
        }
        const errors = node.querySelectorAll(".form-error, .inputfield-error");
        if (errors.length && !errorsRef.current) {
            errors[0].scrollIntoView({ block : "center", behavior : "smooth" });
        }
        errorsRef.current = errors.length;
    });

    // Sets the Content in both References
    const setContentRef = (node) => {
        contentRef.current = node;
        if (typeof passedRef === "function") {
            passedRef(node);
        } else if (passedRef) {
            passedRef.current = node;
        }
    };


    // Clone the Children
    const items   = [];
    let   isFirst = true;
    for (const [ key, child ] of Utils.getChildren(children).entries()) {
        const autoFocus = !noAutoFocus && child && (child.type === Columns || (!child.props.isHidden && !child.props.isDisabled)) && isFirst;

        items.push(React.cloneElement(child, { key, onSubmit, autoFocus }));
        if (autoFocus) {
            isFirst = false;
        }
    }


    // Do the Render
    return <Content ref={setContentRef} className={className}>
        <Banner
            className="form-error"
            isTight
            variant="error"
            message={Array.isArray(error) ? NLS.format(...error) : error}
        />
        {items}
    </Content>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
Form.propTypes = {
    passedRef   : PropTypes.any,
    className   : PropTypes.string,
    error       : PropTypes.oneOfType([ PropTypes.string, PropTypes.array ]),
    noAutoFocus : PropTypes.bool,
    onSubmit    : PropTypes.func,
    children    : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
Form.defaultProps = {
    className   : "",
    noAutoFocus : false,
};

export default Form;
