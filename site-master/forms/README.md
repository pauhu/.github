# Form master

The English master for site forms. Sites post straight to the form backend with this form, so visitors never see the backend's own page or its notice line.

- `form.css`: form styles (16px inputs, 44px targets, visible "(required)").
- `gform.js`: sends the form, 15 s timeout, double-send guard, thanks and error messages. Without script the form posts plainly.

Sites build their forms from these files. Change the form here first.
