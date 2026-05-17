# BELGERY Heritage Catalogue Website

Upload the contents of this folder directly to the root of your GitHub repo.

Correct:
repo/index.html
repo/style.css
repo/script.js
repo/assets/...

Wrong:
repo/belgery-buffalo-heritage-site/index.html

## Google Sheet setup
The site reads this Google Sheet ID in `script.js`:
`1tCFM2lEP1WcjPkLpbv6faU_A1uV0w7JRgJFRBYbhOzU`

Your sheet must be public/readable. Use either:
- Share > Anyone with the link can view
- or File > Share > Publish to web > CSV

Required columns:
id, name, collection, price, description, image1, image2, image3, image4, available, featured, sortOrder

## Image rules
Put product images inside:
assets/products/

In Google Sheet, use only the file name:
work-bag-1.jpg

Do not write:
assets/products/work-bag-1.jpg

Collections are generated automatically from the `collection` column.
