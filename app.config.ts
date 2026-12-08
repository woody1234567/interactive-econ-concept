export default defineAppConfig({
  ui: {
    colors: {
      primary: 'indigo',
      secondary: 'amber',
      success: 'emerald',
      warning: 'amber',
      error: 'rose',
      neutral: 'stone'
    },
    tabs: {
      slots: {
        list: 'overflow-x-auto max-w-full',
        trigger: 'shrink-0',
        label: 'whitespace-nowrap'
      }
    }
  }
})
