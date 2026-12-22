# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vue 3 with Vite and Tailwind CSS 4. The interface runs on mock data (`src/mock.js`); the API is not connected yet.

## Users

- **Primary: admins checking accuracy.** They open records to compare the stored numbers with the form photos.
- **Secondary: regular users.** They sign in to see their own submissions. The API limits them to their own suara.

## Product Purpose

Read-only monitoring of the vote forms that field users capture with the OCR Suara mobile app: the suara summary, the party pages (suara rincian) and the berita acara of each polling station (TPS).

## Capabilities and Constraints

- Pages: login, home (list of suara), suara detail (with rincian and berita acara on the same page), setting (admins only), change password.
- Monitoring only: no adding or editing of suara, rincian or berita acara, and no OCR.
- Backend: `../ocr-suara-api`, documented in `../ocr-suara-api/docs/ocr-suara-api.yaml`.
- The list endpoint returns TPS number, kelurahan/desa, status, submitter and submitted time. It has no vote numbers.
- The list can be filtered by status and by user, and is paged. There is no text search.
- Statuses are Draft and Complete. Berita acara is null until a suara is complete.
- Form photos need the bearer token, so a plain `<img src>` does not work.
- A value of 0 can mean "zero", "struck out" or "unreadable".

## Brand Commitments

- Name: Suara. The color scheme matches the mobile app (`../ocr-suara-mobile/lib/theme/app_colors.dart`).
- Icons, where needed, are Material Design icons.
- Interface words follow the mobile app: English labels with the Indonesian names printed on the forms.

## Product Principles

1. The form is the source of truth: every number sits one click from the photo it was read from.
2. Show the stored numbers as they are. No tally checks and no warnings about totals that do not match.
3. Nothing on a record looks editable.
