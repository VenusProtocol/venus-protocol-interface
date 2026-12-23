export const isAnotherDialogOpen = (ignoredSelector?: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], dialog[open]')).some(
    element => {
      if ((ignoredSelector && element.closest(ignoredSelector)) || element.hidden) {
        return false;
      }

      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden';
    },
  );
