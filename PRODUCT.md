# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences with equal weight. A design may not serve one at the expense of the other.

- **Set completers:** restoring an old or incomplete set and missing a few specific pieces, often without knowing part numbers. Job: find the exact piece that is missing and order only that.
- **Experienced builders (AFOLs):** building their own creations, know part numbers and colours, and order larger quantities. Job: get many known parts into the cart quickly and accurately.

Customers are in the Netherlands and Belgium. Shop staff use a separate Filament admin at `/dashboard`.

## Product Purpose

Collect2Connect is a webshop for new, original loose LEGO® parts and minifigures, sold per piece. It exists so people buy only what they need. Success means a visitor finds the right piece in the right colour, trusts the price and stock shown, and completes the order.

## Positioning

- **Easy to find in Dutch:** search by name, colour, part number, element ID or set, without needing expert knowledge.
- **Set completion:** enter a set number and see which of its parts and minifigures are in stock.
- **One reliable shop:** one seller with synced stock and Dutch/Belgian service, instead of many marketplace sellers.
- **Price or assortment:** named by the owner as a reason to buy, but no evidence is recorded yet. Do not make specific price or range claims until it is.

## Operating Context

- Visitors may arrive with a physical brick (number moulded on it), a building instruction with a parts list, a set number, or only a name or colour.
- Main routes: parts, minifigures, sets, colours, new arrivals and search; then product, cart, checkout and payment.
- Supporting flows: account and order history, order tracking by order number and postcode, stock notifications, returns and online withdrawal, contact, FAQs, blog and newsletter.
- Catalogue data comes from Rebrickable; active articles and stock come from Bricqer. Staff manage pages, FAQs, blog, shipping rates and orders in the admin.

## Capabilities and Constraints

- Existing stack: Laravel, Inertia, React and Tailwind CSS; client-side rendered with server-rendered SEO tags.
- The storefront is in Dutch. Prices are in euros.
- Payment runs through Stripe Checkout: iDEAL, Bancontact and credit card per the shop's FAQ.
- Delivery is to the Netherlands and Belgium with PostNL. Rates depend on country and weight.
- Contact details, company numbers, same-day cut-off and free-shipping threshold are configuration (`config/shop.php`). Unset values are hidden, never replaced by placeholders.
- The withdrawal period is configurable, with a minimum of 14 days.
- Write LEGO® with the trademark symbol in customer-facing copy. Keep the notice that the LEGO Group does not sponsor or endorse the site.
- Keep legal and product-safety information, the EU guarantee notice and the online withdrawal route available.

## Brand Commitments

- **Name and logo:** Collect2Connect and the existing logo files, `public/images/coco-*.svg`.
- **Mascots:** the six brick-built illustrations in `public/images/mascots/` (astronaut, duiker, monteur, ontdekker, raket, ruimte).
- **Voice:** informal Dutch with je/jij; plain, short sentences that say what happens.

## Evidence on Hand

- Live catalogue figures supplied to the home page (pieces in stock, categories, lowest price). Use the live values, never hardcoded ones.
- Product, colour, set and stock data in the database.
- Shop copy in `resources/content/` (about, shipping, returns, legal pages, FAQs).
- No customer reviews, ratings, testimonials, press or case studies were found in the repository. Do not invent them.

## Product Principles

1. **Any starting point leads to the right piece.** A number, name, colour or set should all work.
2. **Guide newcomers without slowing experts.** Explain where help is needed; keep direct number entry and bulk ordering fast.
3. **Be honest about stock and price.** Show real values and hide what is unknown.
4. **Exactness prevents wrong orders.** Part, colour and quantity must be unmistakable before purchase.
5. **Promise only what the shop can prove.** Claims come from configuration, live data or confirmed facts.

## Accessibility & Inclusion

WCAG 2.2 AA is the required standard for the storefront. This is a requirement, not a statement that the current site has been audited. Never rely on colour alone to identify a LEGO colour; show its name.
