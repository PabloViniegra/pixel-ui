Use for collecting a star rating, or with `readOnly` for showing a score.

- Fractions (4.3) are only drawn in `readOnly` mode; input is whole stars.
- `clearable` (default) lets the user reset to 0 by picking the same star again.
- Pass `name` to submit it with a form, and `required` to need a score. Inside a `Field` it takes the label and error; `invalid` shows the error state on its own. Show the numeric score and the count next to a read-only rating.
