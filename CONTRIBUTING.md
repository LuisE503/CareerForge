# Contributing to CareerForge

Thanks for your interest in contributing! Here's how you can help.

## Getting Started

1. Fork and clone the repository
2. Serve locally: `npx -y http-server . -p 3000 -c-1`
3. Make your changes
4. Test in the browser
5. Submit a Pull Request

## How to Contribute

### Add a New CV Template
1. Open `js/templates.js`
2. Add a new `render[TemplateName](data)` function following the existing pattern
3. Add inline CSS styles in the `getStyles()` function
4. Register it in the `render()` switch statement
5. Add the template option to `index.html` and `js/app.js`

### Improve AI Prompts
1. Open `js/ai-reviewer.js`
2. Modify `SYSTEM_PROMPT` to improve suggestion quality
3. Test with several real bullet points

### Add a New Export Format
1. Open `js/export.js`
2. Add a new export function
3. Register the button in `index.html` and `js/app.js`

## Code Style

- Use vanilla JS (no frameworks or build tools)
- Use standard JSDoc-style comments (`/** */`)
- Keep functions small and focused
- Test in Chrome, Firefox, and Safari

## Bug Reports

Please open an issue with:
- Browser and OS version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
