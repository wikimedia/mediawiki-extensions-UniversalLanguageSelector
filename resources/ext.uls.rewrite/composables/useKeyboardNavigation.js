'use strict';

const { ref, watch, computed, Ref } = require( 'vue' );

/**
 * Custom composable to handle basic keyboard navigation.
 *
 * @param {Ref} languages
 * @param {Ref} visible
 * @param {Function} onHighlight called when the highlight changes.
 * @param {number} [pageSize] how many items PageUp/PageDown jump by.
 * @param {Function} [isDisabled] called with a language code; languages for which it
 *  returns true cannot be chosen, so the keyboard skips them.
 * @return {Object} next, prev, nextPage, prevPage, selectedItem, setCurrentSelection
 */
function useKeyboardNavigation(
	languages, visible, onHighlight, pageSize = 10, isDisabled = () => false
) {
	const highlightedIndex = ref( -1 );

	const highlightedItem = computed( () => highlightedIndex.value >= 0 ? languages.value[ highlightedIndex.value ] : '' );

	/**
	 * Find the first language that can be chosen, starting at the given index.
	 *
	 * @param {number} start
	 * @param {number} step 1 to look forward, -1 to look backward
	 * @param {boolean} wrap whether to continue at the other end of the list
	 * @return {number} the index, or -1 if there is none
	 */
	const findEnabled = ( start, step, wrap ) => {
		const length = languages.value.length;

		for ( let i = 0; i < length; i++ ) {
			let index = start + step * i;

			if ( wrap ) {
				index = ( ( index % length ) + length ) % length;
			} else if ( index < 0 || index >= length ) {
				return -1;
			}

			if ( !isDisabled( languages.value[ index ] ) ) {
				return index;
			}
		}

		return -1;
	};

	// Page jumps clamp at the edges, so if nothing is found in the jump direction, look back.
	const findNearest = ( target, step ) => {
		const index = findEnabled( target, step, false );

		return index !== -1 ? index : findEnabled( target, -step, false );
	};

	const highlight = ( index ) => {
		if ( index === -1 ) {
			return;
		}

		highlightedIndex.value = index;

		onHighlight();
	};

	const next = () => {
		highlight( findEnabled( highlightedIndex.value + 1, 1, true ) );
	};

	const prev = () => {
		const start = highlightedIndex.value < 0 ?
			languages.value.length - 1 :
			highlightedIndex.value - 1;

		highlight( findEnabled( start, -1, true ) );
	};

	// Page jumps clamp at the list edges instead of wrapping, matching the
	// usual listbox behaviour for PageDown/PageUp.
	const nextPage = () => {
		if ( languages.value.length === 0 ) {
			return;
		}

		const target = Math.min(
			highlightedIndex.value + pageSize,
			languages.value.length - 1
		);

		highlight( findNearest( target, 1 ) );
	};

	const prevPage = () => {
		if ( languages.value.length === 0 ) {
			return;
		}

		const target = Math.max( highlightedIndex.value - pageSize, 0 );

		highlight( findNearest( target, -1 ) );
	};

	const highlightFirst = () => {
		highlight( findEnabled( 0, 1, false ) );
	};

	const setHighlightedItem = ( languageCode ) => {
		const index = languages.value.indexOf( languageCode );

		if ( index !== -1 ) {
			highlightedIndex.value = index;

			onHighlight();
		}
	};

	const clearHighlightedItem = () => {
		highlightedIndex.value = -1;
	};

	watch( visible, () => {
		highlightedIndex.value = -1;
	} );

	return {
		next,
		prev,
		nextPage,
		prevPage,
		highlightedItem,
		highlightedIndex,
		setHighlightedItem,
		highlightFirst,
		clearHighlightedItem
	};
}

module.exports = useKeyboardNavigation;
