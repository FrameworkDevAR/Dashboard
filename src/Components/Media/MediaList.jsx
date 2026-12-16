import React                from "react";
import PropTypes            from "prop-types";
import Styled               from "styled-components";

// Utils
import Action               from "../../Core/Action";
import NLS                  from "../../Core/NLS";
import useMediaDrag         from "../../Hooks/MediaDrag";

// Components
import NoneAvailable        from "../Common/NoneAvailable";
import CircularLoader       from "../Loader/CircularLoader";
import Breadcrumb           from "../Header/Breadcrumb";
import InputField           from "../Form/InputField";
import MediaGrid            from "../Media/MediaGrid";
import MediaTable           from "../Media/MediaTable";
import TabList              from "../Tab/TabList";
import TabItem              from "../Tab/TabItem";
import ViewTabs             from "../Tab/ViewTabs";



// Constants
const GAP_SPACE   = 16;
const DROP_MARGIN = 16;
const CRUMB_SPACE = 28 + GAP_SPACE;
const DROP_SPACE  = 60 + DROP_MARGIN + GAP_SPACE;
const TIP_SPACE   = 42 + GAP_SPACE;
const ADDED_TIME  = 1500;
const TWO_ROWS    = 148 * 2 + 12 + 4 * 2;

// Styles
const Container = Styled.div.attrs(({ inDialog, isCentered, isGrown }) => ({ inDialog, isCentered, isGrown }))`
    display: flex;
    flex-direction: column;
    gap: ${GAP_SPACE}px;
    color: var(--media-main-color);

    ${(props) => props.inDialog ? `
        --media-height: calc(var(--dialog-content, var(--dialog-body)) - 2px);
        min-height: ${TWO_ROWS + CRUMB_SPACE}px;
    ` : `
        --media-height: calc(var(--main-height) - var(--main-padding) - var(--header-height) - 2px);
    `}

    ${(props) => props.isGrown && "flex-grow: 1;"}
    ${(props) => props.isCentered && `
        flex-grow: 1;
        justify-content: center;
        align-items: center;
    `}
`;

const Middle = Styled.div`
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
`;

const Crumb = Styled(Breadcrumb)`
    flex-grow: 2;
`;

const Toolbar = Styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

const Search = Styled(InputField)`
    width: 220px;
    flex-shrink: 0;
`;



/**
 * The Media List Component
 * @param {object} props
 * @returns {React.ReactElement}
 */
function MediaList(props) {
    const {
        className, isLoading, onAction, onDrop,
        canEdit, canSelect, canDrag, inDialog, withSpace, withTip,
        selectedPath, selectedPaths, items, path, none, noneSearch,
        sort, onSort, search, onSearch, total, hasMore, isLoadingMore, onMore,
    } = props;


    // The References
    const containerRef = React.useRef(null);
    const knownRef     = React.useRef({ path : null, search : "", paths : [] });
    const loadingRef   = React.useRef(isLoading);
    const scrolledRef  = React.useRef(null);

    // The Current State
    const [ openElem,   setOpenElem   ] = React.useState(null);
    const [ isOpening,  setOpening    ] = React.useState(false);
    const [ isFinding,  setFinding    ] = React.useState(false);
    const [ addedPaths, setAddedPaths ] = React.useState([]);
    const [ view,     setView     ] = React.useState(localStorage.getItem("dashboard-media-view") || "grid");
    const [ ownSort,  setOwnSort  ] = React.useState(localStorage.getItem("dashboard-media-sort") || "name");

    // The sort is given when the Items come in pages, as the server sorts them
    const currentSort = onSort ? sort : ownSort;

    // The Back and the Directories are always first, no matter the sort. The names are
    // compared like the server does, so the Items that it sorted keep their order
    const sortedItems = React.useMemo(() => [ ...items ].sort((a, b) => {
        if (a.isBack !== b.isBack) {
            return a.isBack ? -1 : 1;
        }
        if (a.isDir !== b.isDir) {
            return a.isDir ? -1 : 1;
        }
        if (currentSort === "time" && a.modifiedTime !== b.modifiedTime) {
            return b.modifiedTime - a.modifiedTime;
        }
        return a.name.localeCompare(b.name, undefined, { numeric : true, sensitivity : "base" });
    }), [ items, currentSort ]);

    // Variables
    // A Directory that is being opened shows the loader instead of the one it leaves
    // While searching the Toolbar stays, so the search keeps its focus with no results, and
    // the search shows that it is loading instead of the list
    const isSearching = Boolean(search) || isFinding;
    const showLoader  = Boolean(isLoading && !isFinding && (!items.length || isOpening));
    const showNone    = Boolean(!isLoading && !items.length);
    const showItems   = Boolean(items.length && !showLoader);
    const showToolbar = showItems || isSearching;
    const amount     = total ?? items.filter((elem) => !elem.isBack).length;
    const isGrid     = view === "grid";

    // The items leave the space of the Breadcrumb, the Drop Zone and the Tip
    const extraSpace = CRUMB_SPACE + (withSpace ? DROP_SPACE : 0) + (withTip ? TIP_SPACE : 0);


    // Handles the Drop, the Directory loads while the File is moved
    const handleDrop = (fromElem, toElem) => {
        setOpenElem(toElem);
        onDrop(fromElem, toElem);
    };

    // The Drag Hook
    const {
        isMoving, dragIndex, dropIndex, movedIndex,
        dragStyle, ghostStyle, handleGrab, resetDrag,
    } = useMediaDrag(sortedItems, isGrid, canDrag, handleDrop);


    // Handles the Action, keeping the Directory that is being opened. The Items go with it in
    // the order that they are shown
    const handleAction = (action, elem, e) => {
        if ((action.isSelect || action.isView) && (elem.isDir || elem.isBack)) {
            setOpenElem(elem);
            setOpening(true);
        }
        if (onAction) {
            onAction(action, elem, e, sortedItems);
        }
    };

    // Handles the Search, which shows its loader from the first key until the Items arrive
    const handleSearch = (name, value) => {
        setFinding(true);
        onSearch(value);
    };

    // Handles the View, which is remembered
    const handleView = (newView) => {
        setView(newView);
        localStorage.setItem("dashboard-media-view", newView);
    };

    // Handles the Sort, which is remembered. When there are more Items to load they load
    // again sorted, which shows the loader as when opening a Directory
    const handleSort = (newSort) => {
        setOwnSort(newSort);
        localStorage.setItem("dashboard-media-sort", newSort);
        if (!onSort || newSort === currentSort) {
            return;
        }
        if (hasMore) {
            setOpening(true);
        }
        onSort(newSort);
    };

    // Returns true if the elem was just added
    const isAdded = (elem) => addedPaths.includes(elem.path);

    // Returns true if the elem is selected
    const isSelected = (elem) => {
        if (!canSelect || elem.isBack) {
            return false;
        }
        if (selectedPaths && selectedPaths.length && selectedPaths.includes(elem.path)) {
            return true;
        }
        if (selectedPath && selectedPath === elem.path) {
            return true;
        }
        return false;
    };

    // Handles the Breadcrumb links
    const handleBreadcrumb = (href) => {
        if (onAction) {
            const path = href === "/" ? "" : href;
            setOpening(true);
            onAction(Action.get("VIEW"), { isDir : true, path });
        }
    };

    // The Directory stops loading when the content is fetched. It only happens when a load
    // ends, as the items can change on any render and that would end the one being opened
    React.useEffect(() => {
        const wasLoading = loadingRef.current;
        loadingRef.current = isLoading;
        if (wasLoading && !isLoading) {
            setOpenElem(null);
            setOpening(false);
            setFinding(false);
            resetDrag();
        }
    }, [ isLoading ]);

    // Marks the Items added to the Directory since it was loaded, to animate them. The ones
    // that a search shows were not added, so a new search starts again
    React.useEffect(() => {
        if (isLoading) {
            return;
        }
        const paths     = items.map((elem) => elem.path);
        const known     = knownRef.current;
        const newSearch = search || "";
        if (known.path === path && known.search === newSearch) {
            const added = paths.filter((elemPath) => !known.paths.includes(elemPath));
            if (added.length) {
                setAddedPaths(added);
            }
        }
        knownRef.current = { path, search : newSearch, paths };
    }, [ isLoading, items ]);

    // Removes the mark once the animation ends
    React.useEffect(() => {
        if (!addedPaths.length) {
            return undefined;
        }
        const timer = window.setTimeout(() => setAddedPaths([]), ADDED_TIME);
        return () => window.clearTimeout(timer);
    }, [ addedPaths ]);

    // Scrolls to the selected Item, as the list can start with it out of the view. It is done
    // once for each Directory that loads, as doing it again moves the list while scrolling it
    React.useEffect(() => {
        if (isLoading || !containerRef.current || scrolledRef.current === path) {
            return;
        }
        scrolledRef.current = path;
        const index = sortedItems.findIndex((elem) => isSelected(elem));
        if (index < 0) {
            return;
        }
        containerRef.current.querySelector(`.media-item-${index}`)?.scrollIntoView({
            block : "center",
        });
    }, [ isLoading, sortedItems ]);

    // Asks for more Items once the last one is seen, which also happens when the ones that
    // came do not fill the list
    React.useEffect(() => {
        if (!hasMore || !onMore || isLoading || isLoadingMore || !containerRef.current) {
            return undefined;
        }
        const last = containerRef.current.querySelector(`.media-item-${sortedItems.length - 1}`);
        if (!last) {
            return undefined;
        }
        const observer = new IntersectionObserver(([ entry ]) => {
            if (entry.isIntersecting) {
                observer.disconnect();
                onMore();
            }
        });
        observer.observe(last);
        return () => observer.disconnect();
    }, [ hasMore, isLoading, isLoadingMore, sortedItems, isGrid ]);


    // Do the Render
    return <Container
        ref={containerRef}
        className={className}
        inDialog={inDialog}
        isCentered={(showLoader || showNone) && !isSearching}
        isGrown={showNone && isSearching}
    >
        {showToolbar && <Toolbar>
            <Crumb
                route={path}
                amount={NLS.pluralize("MEDIA_AMOUNT", amount)}
                onClick={handleBreadcrumb}
            />
            {isLoadingMore && <CircularLoader variant="primary" isTiny />}
            {!!onSearch && <Search
                name="search"
                icon="search"
                placeholder="GENERAL_SEARCH"
                value={search}
                onChange={handleSearch}
                isLoading={isFinding}
                hasClear
                isSmall
            />}
            <TabList selected={currentSort} onClick={handleSort}>
                <TabItem
                    icon="sort-alpha"
                    value="name"
                    tooltip="MEDIA_SORT_NAME"
                    tooltipWidth={140}
                />
                <TabItem
                    icon="time"
                    value="time"
                    tooltip="MEDIA_SORT_TIME"
                    tooltipWidth={140}
                />
            </TabList>
            <ViewTabs view={view} onView={handleView} />
        </Toolbar>}

        {showLoader && <CircularLoader />}
        {showNone && isSearching && <Middle>
            {noneSearch || <NoneAvailable message="GENERAL_NONE_RESULTS" />}
        </Middle>}
        {showNone && !isSearching && (none || <NoneAvailable message="MEDIA_NONE_AVAILABLE" />)}
        {showItems && <>
            {isGrid ? <MediaGrid
                items={sortedItems}
                inDialog={inDialog}
                canEdit={canEdit}
                extraSpace={extraSpace}
                isSelected={isSelected}
                isAdded={isAdded}
                openElem={openElem}
                isMoving={isMoving}
                dragIndex={dragIndex}
                dropIndex={dropIndex}
                movedIndex={movedIndex}
                dragStyle={dragStyle}
                onAction={handleAction}
                onGrab={handleGrab}
            /> : <MediaTable
                items={sortedItems}
                inDialog={inDialog}
                canEdit={canEdit}
                extraSpace={extraSpace}
                isSelected={isSelected}
                isAdded={isAdded}
                openElem={openElem}
                isMoving={isMoving}
                dragIndex={dragIndex}
                dropIndex={dropIndex}
                movedIndex={movedIndex}
                ghostStyle={ghostStyle}
                onAction={handleAction}
                onGrab={handleGrab}
            />}
        </>}
    </Container>;
}

/**
 * The Property Types
 * @type {object} propTypes
 */
MediaList.propTypes = {
    className     : PropTypes.string,
    onAction      : PropTypes.func,
    onDrop        : PropTypes.func,
    isLoading     : PropTypes.bool,
    canSelect     : PropTypes.bool,
    canEdit       : PropTypes.bool,
    canDrag       : PropTypes.bool,
    inDialog      : PropTypes.bool,
    withSpace     : PropTypes.bool,
    withTip       : PropTypes.bool,
    selectedPath  : PropTypes.string,
    selectedPaths : PropTypes.arrayOf(PropTypes.string),
    items         : PropTypes.array,
    path          : PropTypes.string,
    none          : PropTypes.any,
    noneSearch    : PropTypes.any,
    sort          : PropTypes.string,
    onSort        : PropTypes.func,
    search        : PropTypes.string,
    onSearch      : PropTypes.func,
    total         : PropTypes.number,
    hasMore       : PropTypes.bool,
    isLoadingMore : PropTypes.bool,
    onMore        : PropTypes.func,
};

/**
 * The Default Properties
 * @type {object} defaultProps
 */
MediaList.defaultProps = {
    className : "",
    isLoading : false,
    canSelect : false,
    canEdit   : false,
    canDrag   : false,
    inDialog  : false,
    withSpace : true,
    withTip   : false,
};

export default MediaList;
