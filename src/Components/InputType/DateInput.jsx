import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Core
import NLS                  from "../../Core/NLS";

// Components
import InputContent         from "../Input/InputContent";
import InputBase            from "../Input/InputBase";
import TextInput            from "./TextInput";
import Menu                 from "../Menu/Menu";
import MenuItem             from "../Menu/MenuItem";
import IconLink             from "../Link/IconLink";
import Icon                 from "../Common/Icon";



// Constants
const MODES = {
    fixed    : "GENERAL_DATE_FIXED",
    today    : "DATE_TODAY",
    past     : "GENERAL_DATE_PAST",
    future   : "GENERAL_DATE_FUTURE",
    variable : "GENERAL_VARIABLE",
};
const ICONS = {
    fixed    : "date",
    today    : "schedule",
    past     : "back",
    future   : "arrow-forward",
    variable : "variable",
};

// Styles
const Select = Styled.div`
    box-sizing: border-box;
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 1px;
    height: 20px;
    margin: -2px 4px -2px 0;
    padding: 0 2px 0 6px;
    border: 1px solid var(--input-border-color);
    border-radius: var(--border-radius);
    background-color: var(--lighter-gray);
    color: var(--font-light);
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
        border-color: var(--input-border-hover);
    }
`;

const Steps = Styled.div`
    flex-grow: 1;
    display: flex;
    align-items: center;
    align-self: stretch;
    max-width: 110px;
    margin: -1px auto -1px 0;
`;

const Step = Styled(IconLink)`
    flex-shrink: 0;
    align-self: stretch;
    height: auto;
    margin: 0;
`;

const Days = Styled(InputBase)`
    text-align: center;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
        appearance: none;
        margin: 0;
    }
`;

const Suffix = Styled.p`
    flex-shrink: 0;
    margin: 0;
    font-size: 12px;
    color: var(--input-label-color);
`;

const Children = Styled.div.attrs(({ withLabel }) => ({ withLabel }))`
    display: flex;
    align-items: center;
    margin-right: -6px;

    ${(props) => props.withLabel && "margin-top: -8px;"}
`;

const Space = Styled.div`
    flex-grow: 1;
`;



/**
 * Returns the Mode of the given value
 * @param {string} value
 * @returns {string}
 */
function getMode(value) {
    const text = String(value ?? "");
    if (text.includes("{")) {
        return "variable";
    }
    if (text === "0") {
        return "today";
    }
    if (/^-\d+$/.test(text)) {
        return "past";
    }
    if (/^\+?\d+$/.test(text)) {
        return "future";
    }
    return "fixed";
}



/**
 * The Date Input Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function DateInput(props) {
    const {
        inputRef, className, icon, isFocused, isDisabled, isSmall, withBorder, withLabel,
        id, name, value, placeholder, prefixText, withRelative, children,
        onChange, onInput, onClear, onFocus, onBlur, onKeyDown, onKeyUp,
    } = props;


    // The References
    const selectRef = React.useRef(null);
    const savedRef  = React.useRef({ fixed : "", days : "", variable : "" });

    // The Current State
    const [ mode, setMode ] = React.useState(() => getMode(value));
    const [ open, setOpen ] = React.useState(false);


    // An empty value keeps the Mode that was chosen, as the days and the variable start empty.
    // The value of each Mode is saved, so it comes back when the Mode is chosen again
    React.useEffect(() => {
        const text    = String(value ?? "");
        const newMode = text === "" ? mode : getMode(text);
        if (text !== "") {
            setMode(newMode);
        }
        if (newMode === "past" || newMode === "future") {
            savedRef.current.days = text.replace(/^[+-]/, "");
        } else if (newMode === "fixed" || newMode === "variable") {
            savedRef.current[newMode] = text;
        }
    }, [ value ]);


    // Variables
    const withVariable = React.Children.toArray(children).length > 0;
    const withDays     = mode === "past" || mode === "future";
    const days         = withDays ? String(value ?? "").replace(/^[+-]/, "") : "";


    // Returns the value for the given Mode and days, where the past ones go with a minus
    const getValue = (forMode, amount) => {
        if (amount === "") {
            return "";
        }
        return forMode === "past" ? `-${amount}` : `+${amount}`;
    };

    // Handles the Select Click, which is kept from the input so it does not focus it
    const handleSelect = (e) => {
        e.stopPropagation();
        if (!isDisabled) {
            setOpen(true);
        }
    };

    // Handles the Mode, which gets back the value it had, and the days go before and after today
    const handleMode = (newMode) => {
        setOpen(false);
        if (newMode === mode) {
            return;
        }

        const saved = savedRef.current;
        setMode(newMode);
        if (newMode === "today") {
            onChange(name, "0");
        } else if (newMode === "past" || newMode === "future") {
            onChange(name, getValue(newMode, saved.days));
        } else {
            onChange(name, saved[newMode]);
        }
    };

    // Handles the Change of the date or the variable
    const handleChange = (e) => {
        onChange(name, e.target.value);
    };

    // Handles the Input
    const handleInput = (e) => {
        if (onInput) {
            onInput(name, e.target.value);
        }
    };

    // Handles the Change of the days, which can not go under zero, as the Mode has the sign
    const handleDays = (e) => {
        const amount = parseInt(e.target.value, 10);
        onChange(name, getValue(mode, isNaN(amount) ? "" : String(Math.max(amount, 0))));
    };

    // Handles a Step of the days
    const handleStep = (amount) => {
        const result = Math.max((Number(days) || 0) + amount, 0);
        onChange(name, getValue(mode, String(result)));
    };

    // Handles the Clear, which goes back to a fixed date
    const handleClear = () => {
        setMode("fixed");
        onClear();
    };


    // Do the Render
    if (!withRelative) {
        return <TextInput {...props} />;
    }
    return <InputContent
        inputRef={inputRef}
        className={className}
        icon={icon}
        prefixText={prefixText}
        isFocused={isFocused}
        isDisabled={isDisabled}
        isSmall={isSmall}
        onClear={onClear ? handleClear : undefined}
        withBorder={withBorder}
        withLabel={withLabel}
        withPadding
    >
        <Select ref={selectRef} onClick={handleSelect}>
            {NLS.get(MODES[mode])}
            <Icon icon="expand" size="14" />
        </Select>

        {(mode === "fixed" || mode === "variable") && <InputBase
            inputRef={inputRef}
            type={mode === "fixed" ? "date" : "text"}
            id={id}
            name={name}
            value={value}
            placeholder={placeholder}
            isDisabled={isDisabled}
            onChange={handleChange}
            onInput={handleInput}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
        />}
        {mode === "variable" && <Children
            className="inputfield-children"
            withLabel={withLabel}
        >
            {children}
        </Children>}

        {withDays && <Steps>
            <Step
                variant="black"
                icon="minus"
                onClick={() => handleStep(-1)}
                isDisabled={isDisabled}
                isSmall
            />
            <Days
                inputRef={inputRef}
                type="number"
                id={id}
                name={name}
                value={days}
                minValue={0}
                isDisabled={isDisabled}
                onChange={handleDays}
                onFocus={onFocus}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
                onKeyUp={onKeyUp}
            />
            <Suffix>{NLS.get(days === "1" ? "GENERAL_DATE_DAY" : "GENERAL_DATE_DAYS")}</Suffix>
            <Step
                variant="black"
                icon="plus"
                onClick={() => handleStep(1)}
                isDisabled={isDisabled}
                isSmall
            />
        </Steps>}

        {mode === "today" && <Space />}

        <Menu
            open={open}
            targetRef={selectRef}
            direction="bottom right"
            gap={4}
            onClose={() => setOpen(false)}
        >
            {Object.keys(MODES).filter((key) => key !== "variable" || withVariable).map((key) => <MenuItem
                key={key}
                icon={ICONS[key]}
                message={MODES[key]}
                isSelected={mode === key}
                onClick={() => handleMode(key)}
            />)}
        </Menu>
    </InputContent>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
DateInput.propTypes = {
    inputRef     : PropTypes.any,
    className    : PropTypes.string,
    icon         : PropTypes.string,
    isFocused    : PropTypes.bool,
    isDisabled   : PropTypes.bool,
    isSmall      : PropTypes.bool,
    withBorder   : PropTypes.bool,
    withLabel    : PropTypes.bool,
    id           : PropTypes.string,
    name         : PropTypes.string,
    value        : PropTypes.oneOfType([ PropTypes.string, PropTypes.number ]),
    placeholder  : PropTypes.string,
    prefixText   : PropTypes.string,
    withRelative : PropTypes.bool,
    children     : PropTypes.any,
    onChange     : PropTypes.func.isRequired,
    onInput      : PropTypes.func,
    onClear      : PropTypes.func,
    onFocus      : PropTypes.func,
    onBlur       : PropTypes.func,
    onKeyDown    : PropTypes.func,
    onKeyUp      : PropTypes.func,
};

export default DateInput;
