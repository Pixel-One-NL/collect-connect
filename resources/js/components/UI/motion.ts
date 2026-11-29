/**
 * Shared motion classes. Every transition uses the global ease-in-out curve
 * (see `--ease-in-out` in app.css); only opacity and transform are animated.
 */

/** Menus, selects, popovers, tooltips: fade + 4px rise + scale from 0.98. */
export const popupMotion =
    'transition-[opacity,transform] duration-(--duration-base) ' +
    'data-starting-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:scale-[0.98] ' +
    'data-ending-style:opacity-0 data-ending-style:translate-y-1 data-ending-style:scale-[0.98]';

/** Dialog panels: fade + scale from 0.98. */
export const dialogMotion =
    'transition-[opacity,transform] duration-(--duration-slow) ' +
    'data-starting-style:opacity-0 data-starting-style:scale-[0.98] ' +
    'data-ending-style:opacity-0 data-ending-style:scale-[0.98]';

/** Backdrops: fade only. */
export const backdropMotion =
    'transition-opacity duration-(--duration-slow) data-starting-style:opacity-0 data-ending-style:opacity-0';

/** Collapsible / accordion panels: height from the Base UI CSS variable + fade. */
export const collapseMotion =
    'overflow-hidden transition-[height,opacity] duration-(--duration-base) ' +
    'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0';
