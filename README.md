# BibleGuessr

BibleGuessr is a Next.js game where players guess the book, chapter, and verse of a Bible passage.

## Local setup

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build` and then `npm start`.

## Bible translations

To play, create `public/bible/bibleguessr_xml/` and supply a Zefania XML file for the translation you select. The full XML files are local inputs and are excluded from Git.

| Translation | File |
| --- | --- |
| Українська - Переклад Огієнка | `Bible_Ukraine.xml` |
| English - New King James Version | `Bible_English_NKJV.xml` |
| Русский - РБО | `Bible_Russian_RST_Strong.xml` |

The game serves files in `public/` to site visitors. Use files you have permission to distribute when deploying publicly. For the full New King James Version, see the [publisher’s permissions policy](https://www.harpercollinschristian.com/sales-and-rights/permissions/).

## Footer contacts

Copy `.env.example` to `.env.local` and fill in the contact URLs you want to show in the footer. Use a `mailto:` URL for Gmail. Empty entries are hidden. These links are visible to visitors when the site is built with the corresponding values.
