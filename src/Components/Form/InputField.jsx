import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core
import NLS                  from "../../Core/NLS";
import InputType            from "../../Core/InputType";

// Components
import Input                from "../Input/Input";
import InputContainer       from "../Input/InputContainer";
import InputLabel           from "../Input/InputLabel";
import InputError           from "../Input/InputError";
import InputCopy            from "../Input/InputCopy";
import Html                 from "../Common/Html";



// Styles
const FieldContent = Styled.div`
    position: relative;
    display: flex;
    align-items: center;
`;

const FieldTitle = Styled.div`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;

    .input-copy {
        margin: -10px -2px -6px 0;
    }
`;

const FieldHelper = Styled.p.attrs(({ isOutside }) => ({ isOutside }))`
    font-size: var(--font-size-small);
    margin: 4px 0 0 4px;
    color: var(--darkest-gray);

    ${(props) => props.isOutside && `
        margin: -2px 0 6px 0;
    `}
`;

const FieldSteps = Styled.ol.attrs(({ isOutside }) => ({ isOutside }))`
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 4px 0 0 4px;
    padding: 0;
    list-style: none;
    font-size: var(--font-size-small);
    color: var(--darkest-gray);

    ${(props) => props.isOutside && `
        margin: -2px 0 6px 0;
    `}
`;

const FieldStep = Styled.li`
    display: flex;
    gap: 6px;
`;

const FieldNumber = Styled.span`
    flex-shrink: 0;
    font-weight: 600;
`;



/**
 * The Input Field Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function InputField(props) {
    const {
        passedRef, isHidden, className, type, name,
        label, labelTooltip, icon, postIcon, prefixText, suffixText, value,
        error, helperText, helperBelow, helperSteps, width, fullWidth, isFilter, isRequired,
        onChange, onInput, onFocus, onBlur,
        autoFocus, withLabel, shrinkLabel, bigLabel, outsideLabel, sideLabel,
        rightToggle, rightInput, atBottom, errorBackground, disabledBackground, isDisabled,
        suggestID, hasClear, forceClear, hideClear, onClear,
        hasCopy, copyValue, onCopy,
    } = props;


    // The References
    const fieldRef     = React.useRef(null);
    const inputRef     = passedRef || fieldRef;
    const containerRef = React.useRef(null);
    const blurRef      = React.useRef(null);

    // The Current State
    const [ isFocused, setFocus ] = React.useState(false);


    // The Input got Focus
    // A pending blur is cancelled, as the Input is focused again
    const handleFocus = (e) => {
        if (blurRef.current) {
            window.clearTimeout(blurRef.current);
            blurRef.current = null;
        }

        setFocus(true);
        if (onFocus) {
            onFocus(e);
        }
    };

    // The Input lost Focus
    const handleBlur = (e) => {
        blurRef.current = window.setTimeout(() => {
            blurRef.current = null;
            setFocus(false);
            if (onBlur) {
                onBlur(e);
            }
        }, 200);
    };

    // Handles the Change
    const handleChange = (name, value, secName, secValue, data) => {
        if (onChange) {
            onChange(name, value, secName, secValue, data);
        }
    };

    // Handles the Input
    const handleInput = (name, value) => {
        if (onInput) {
            onInput(name, value);
        }
    };

    // Handles the Clear
    const handleClear = (clearValue = "") => {
        let params = [ name, clearValue ];
        if (suggestID) {
            params = [ name, clearValue, suggestID, 0 ];
        } else if (type === "file") {
            params = [ name, clearValue, `${name}Name`, "" ];
        }

        if (onClear) {
            onClear(...params);
        } else {
            handleChange(...params);
        }
    };


    // AutoFocus
    React.useEffect(() => {
        const node = inputRef.current;
        if (autoFocus && node) {
            // @ts-ignore
            node.focus();
        }
    }, []);

    // Clear the Blur Timer
    React.useEffect(() => {
        return () => {
            if (blurRef.current) {
                window.clearTimeout(blurRef.current);
            }
        };
    }, []);


    // Variables
    // The label is shown over the border of the Input, unless it is asked outside of it or at its side.
    // An Input with no label takes the same style, so it is as tall as one that has it
    const hasLabel      = Boolean(label && InputType.hasLabel(type));
    const hasOutside    = Boolean(hasLabel && (outsideLabel || sideLabel));
    const withOutside   = Boolean(outsideLabel || sideLabel);
    const canFocus      = InputType.canFocus(type);
    const isValueFilled = InputType.isValueFilled(type, value);
    const hasValue      = InputType.hasValue(type, value);
    const showsEmpty    = InputType.showsEmpty(type, props);
    const withTransform = !shrinkLabel && InputType.canShrink(type);
    const withValue     = Boolean(isValueFilled || isFocused || showsEmpty);
    const withInsideCnt = hasOutside || !hasLabel || isValueFilled || isFocused
        || shrinkLabel || showsEmpty;
    const withClear     = forceClear || (hasValue && !hideClear && (hasClear || InputType.hasClear(type)));
    const hasError      = Boolean(error);
    const hasHelperText = !hasError && Boolean(helperText);
    const helperAbove   = hasOutside && !helperBelow;
    const hasSteps      = !hasError && Boolean(helperSteps && helperSteps.length);
    const stepsAbove    = hasOutside || !hasLabel;


    // Handles the Label Click, which focuses the input as a real label does
    const handleLabel = () => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };


    // The Copy of an Input with the Label outside goes next to it, as it would cover the text
    const copyInLabel = Boolean(hasCopy && hasOutside && hasLabel);
    const labelElem   = hasLabel && <InputLabel
        className="inputfield-label"
        isRequired={isRequired}
        withTransform={!hasOutside && withTransform}
        withValue={hasOutside || withValue}
        isFocused={!hasOutside && isFocused}
        isBigger={bigLabel}
        isOutside={hasOutside}
        message={label}
        tooltip={labelTooltip}
        onClick={(hasOutside && canFocus) ? handleLabel : undefined}
    />;


    // Do the Render
    if (isHidden) {
        return <React.Fragment />;
    }
    return <InputContainer
        className={`inputfield inputfield-${type} ${className}`}
        dataName={name}
        width={width}
        fullWidth={fullWidth}
        isFilter={isFilter}
        hasError={hasError}
        bigLabel={bigLabel}
        outsideLabel={withOutside}
        sideLabel={sideLabel}
        bottomSpace={rightToggle}
        rightInput={rightInput}
        atBottom={atBottom}
        disabledBackground={Boolean(disabledBackground && isDisabled)}
    >
        {(hasLabel && copyInLabel) ? <FieldTitle className="inputfield-title">
            {labelElem}
            <InputCopy
                className="input-copy"
                copyValue={copyValue}
                inputValue={String(value)}
                onCopy={onCopy}
            />
        </FieldTitle> : labelElem}
        {(hasHelperText && helperAbove) && <FieldHelper className="inputfield-helper" isOutside>
            {NLS.get(helperText)}
        </FieldHelper>}
        {(hasSteps && stepsAbove) && <FieldSteps className="inputfield-steps" isOutside>
            {helperSteps.map((step, index) => <FieldStep key={step}>
                <FieldNumber>{`${index + 1}.`}</FieldNumber>
                <Html variant="span" message={step} />
            </FieldStep>)}
        </FieldSteps>}
        <FieldContent className="inputfield-content" ref={containerRef}>
            <Input
                {...props}
                className="inputfield-input"
                inputRef={inputRef}
                isFocused={isFocused}
                onChange={handleChange}
                onInput={handleInput}
                onFocus={handleFocus}
                onBlur={handleBlur}
                icon={withInsideCnt ? icon : undefined}
                postIcon={withInsideCnt ? postIcon : undefined}
                prefixText={withInsideCnt ? prefixText : undefined}
                suffixText={withInsideCnt ? suffixText : undefined}
                onClear={withClear ? handleClear : undefined}
                withLabel={withLabel || (hasLabel && !hasOutside)}
                withInsideCnt={withInsideCnt}
            />
            <InputCopy
                isHidden={!hasCopy || copyInLabel}
                copyValue={copyValue}
                inputValue={String(value)}
                onCopy={onCopy}
                isFloating
            />
        </FieldContent>
        <InputError
            error={error}
            useBackground={errorBackground}
        />
        {(hasHelperText && !helperAbove && !rightToggle) && <FieldHelper className="inputfield-helper">
            {NLS.get(helperText)}
        </FieldHelper>}
        {(hasSteps && !stepsAbove && !rightToggle) && <FieldSteps className="inputfield-steps">
            {helperSteps.map((step, index) => <FieldStep key={step}>
                <FieldNumber>{`${index + 1}.`}</FieldNumber>
                <Html variant="span" message={step} />
            </FieldStep>)}
        </FieldSteps>}
    </InputContainer>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
InputField.propTypes = {
    passedRef         : PropTypes.any,
    isHidden          : PropTypes.bool,
    className         : PropTypes.string,
    id                : PropTypes.string,
    type              : PropTypes.string,
    inputType         : PropTypes.string,
    name              : PropTypes.string,
    label             : PropTypes.string,
    labelTooltip      : PropTypes.string,
    placeholder       : PropTypes.string,
    title             : PropTypes.string,
    getAfterTitle     : PropTypes.func,
    icon              : PropTypes.string,
    postIcon          : PropTypes.string,
    postIconColor     : PropTypes.string,
    postTooltip       : PropTypes.string,
    prefixText        : PropTypes.string,
    strongPrefix      : PropTypes.bool,
    suffixText        : PropTypes.string,
    value             : PropTypes.any,
    isChecked         : PropTypes.bool,
    allowMultiple     : PropTypes.bool,
    step              : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    noNewLines        : PropTypes.bool,
    minValue          : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    withSteps         : PropTypes.bool,
    withRelative      : PropTypes.bool,
    maxValue          : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    maxAmount         : PropTypes.number,
    maxLength         : PropTypes.number,
    autoComplete      : PropTypes.string,
    spellCheck        : PropTypes.string,
    isRequired        : PropTypes.bool,
    isDisabled        : PropTypes.bool,
    isLoading         : PropTypes.bool,
    isValid           : PropTypes.bool,
    getDisabled       : PropTypes.func,
    getPrefix         : PropTypes.func,
    getContent        : PropTypes.func,
    onChange          : PropTypes.func,
    onInput           : PropTypes.func,
    onPaste           : PropTypes.func,
    onFocus           : PropTypes.func,
    onBlur            : PropTypes.func,
    onSubmit          : PropTypes.func,
    onKeyDown         : PropTypes.func,
    onKeyUp           : PropTypes.func,
    onMedia           : PropTypes.func,
    suggestID         : PropTypes.string,
    suggestFetch      : PropTypes.func,
    suggestParams     : PropTypes.object,
    suggestWidth      : PropTypes.number,
    keepSuggestions   : PropTypes.bool,
    suggestOnFocus    : PropTypes.bool,
    suggestHint       : PropTypes.string,
    addButton         : PropTypes.string,
    error             : PropTypes.oneOfType([ PropTypes.string, PropTypes.array ]),
    errors            : PropTypes.object,
    helperText        : PropTypes.string,
    helperBelow       : PropTypes.bool,
    helperSteps       : PropTypes.array,
    counterText       : PropTypes.string,
    options           : PropTypes.oneOfType([ PropTypes.string, PropTypes.array ]),
    extraOptions      : PropTypes.oneOfType([ PropTypes.string, PropTypes.array ]),
    descriptions      : PropTypes.oneOfType([ PropTypes.string, PropTypes.array ]),
    showDescription   : PropTypes.bool,
    inlineDescription : PropTypes.bool,
    createOption      : PropTypes.string,
    onCreate          : PropTypes.func,
    customOption      : PropTypes.string,
    onCustom          : PropTypes.func,
    showCreate        : PropTypes.bool,
    buttonMessage     : PropTypes.string,
    onButton          : PropTypes.func,
    withIcons         : PropTypes.bool,
    iconSize          : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    width             : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    minWidth          : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    fullWidth         : PropTypes.bool,
    isFilter          : PropTypes.bool,
    shrinkLabel       : PropTypes.bool,
    bigLabel          : PropTypes.bool,
    outsideLabel      : PropTypes.bool,
    sideLabel         : PropTypes.bool,
    withLabel         : PropTypes.bool,
    withBorder        : PropTypes.bool,
    rightToggle       : PropTypes.bool,
    rightInput        : PropTypes.bool,
    atBottom          : PropTypes.bool,
    disabledBackground : PropTypes.bool,
    dashedBorder      : PropTypes.bool,
    withLine          : PropTypes.bool,
    smallGap          : PropTypes.bool,
    withHeader        : PropTypes.bool,
    withEditor        : PropTypes.bool,
    isSmall           : PropTypes.bool,
    errorBackground   : PropTypes.bool,
    generateCode      : PropTypes.bool,
    codeSets          : PropTypes.string,
    codeLength        : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    defaultText       : PropTypes.string,
    emptyText         : PropTypes.string,
    amountText        : PropTypes.string,
    noneText          : PropTypes.string,
    noneValue         : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    withCustom        : PropTypes.bool,
    customFirst       : PropTypes.bool,
    customText        : PropTypes.string,
    customKey         : PropTypes.string,
    hasClear          : PropTypes.bool,
    forceClear        : PropTypes.bool,
    hideClear         : PropTypes.bool,
    onClear           : PropTypes.func,
    allowEmpty        : PropTypes.bool,
    isSortable        : PropTypes.bool,
    onSort            : PropTypes.func,
    extraIcon         : PropTypes.string,
    getExtraIcon      : PropTypes.func,
    onExtraIcon       : PropTypes.func,
    autoFocus         : PropTypes.bool,
    startMonday       : PropTypes.bool,
    withHolidays      : PropTypes.bool,
    onlyImages        : PropTypes.bool,
    accept            : PropTypes.string,
    maxSize           : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    onError           : PropTypes.func,
    columns           : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    rows              : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    maxRows           : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    hasCopy           : PropTypes.bool,
    copyValue         : PropTypes.string,
    onCopy            : PropTypes.func,
    children          : PropTypes.any,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
InputField.defaultProps = {
    isHidden           : false,
    className          : "",
    type               : InputType.TEXT,
    inputType          : InputType.TEXT,
    placeholder        : "",
    autoComplete       : "off",
    isRequired         : false,
    isDisabled         : false,
    options            : [],
    extraOptions       : [],
    suggestParams      : {},
    fullWidth          : false,
    isFilter           : false,
    shrinkLabel        : false,
    outsideLabel       : false,
    sideLabel          : false,
    bigLabel           : false,
    isSmall            : false,
    errorBackground    : false,
    disabledBackground : true,
    withCustom         : false,
    customFirst        : false,
    customText         : "",
    customKey          : "",
    hasClear           : false,
    forceClear         : false,
    hideClear          : false,
    allowEmpty         : false,
    isSortable         : false,
    autoFocus          : false,
    onlyImages         : false,
    hasCopy            : false,
};

export default InputField;
