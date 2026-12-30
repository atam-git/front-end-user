# Decisions log

Decisions made by the product owner while building the User app prototype, and the reasons. Newest last.

| Decision | Reason |
|---|---|
| Drop the website Track page. Tracking happens in the user app | The page had no backend and a box asking for an order number. |
| Receiver tracking link (page for people without the app) is wanted, **not built yet** | Kept as B15. Build later. |
| Plan first, then build the full prototype. All data and field names rooted in the backend | Same method as the mover redesign. |
| Call the delivery person **mover** and the vendor **business partner** | The backend already uses these words. |
| A **Track** tab appears in the middle of the bar while any order is live. One live order opens directly. Several show a list | Same idea as the mover's Trip tab. A customer can have several live orders. |
| No live-order cards on Home | The Track tab covers it. Home keeps send, categories, voucher and recent orders. |
| Recent orders sit under "Order from a business partner" | Owner request. |
| Category icons are the original photo icons first, then new sticker art generated in ChatGPT in the new style | Photos did not match the new look. Sticker art is cut from a sheet, so ask for clean transparent files for the final app. |
| Light, dark and system theme live in Settings | Owner request. The old app is light only. |
| Demo user has realistic data (name, Lagos addresses, order numbers, plates, card) | Easier to judge the screens. |
| Item problems use the existing refund endpoint. Other problems use a support report | The backend already supports item-level refunds. |
| Prototype is complete enough for review. Do not commit or deploy yet | Owner has not asked. `sonic-user-redesign` is not a git repo. |

## Still open (need an answer)

- Questions Q2 to Q10 in `PLAN.md` (cancellation rule wording, insurance wording, and others).
- Who is the production host for the 404 page (`ErrorDocument` on Apache)?
- B25 wrong-code lockout: confirm 3 tries and 10 minutes.
- B26 receiver unreachable: confirm the 10 minute wait and who bears the fee.
- Splash screen and editing a saved address: build now or later?

## Offers removed from the nav (owner decision)

Offers are not launching yet and do not need their own page. The Offers tab and page are gone. Tab bar: Home, Orders, Account (plus Track while an order is live). Favourites and Offers (`/account/offers`: voucher plus Invite friends) are rows in Account. The Track tab shows again while an order is live. The welcome voucher shows as a plain banner on Home and is applied automatically at checkout. When offers launch, add a page then.
