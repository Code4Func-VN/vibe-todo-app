# Design Review Rubric

7 nhóm tiêu chí. Đi tuần tự cho từng screenshot. Với mỗi câu hỏi: nếu fail → log finding với severity tương ứng.

---

## 1. Tokens conformance (vs DESIGN.md)

> Mục tiêu: UI thực = baseline. Mọi giá trị hardcode lệch token là bug.

- [ ] Mọi color trong CSS có khớp 1 token trong `colors.*` của DESIGN.md? **major** nếu lệch.
- [ ] Mọi `border-radius` có khớp `rounded.*`? **major** nếu lệch.
- [ ] Mọi `padding` / `margin` / `gap` có thuộc spacing scale (4/8/12/16/20/24/32)? **minor** nếu lệch ≤4px, **major** nếu lệch >4px.
- [ ] `font-family`, `font-size`, `font-weight`, `line-height` có khớp 1 typography token? **major** nếu lệch.
- [ ] `box-shadow` có khớp `elevation.*`? **major** nếu lệch.

**Cách đo**: đọc thẳng `src/ui.ts`, grep ra mọi giá trị px/hex, đối chiếu YAML frontmatter của DESIGN.md.

---

## 2. Visual hierarchy

> Mục tiêu: mắt người đi đúng thứ tự — title trước, content sau, action cuối.

- [ ] Page title `h1` lớn nhất, không có text nào bằng/lớn hơn? **major** nếu sai.
- [ ] Primary action nổi bật nhất trong card form? **major** nếu lẫn với input.
- [ ] Destructive action (Xóa) KHÔNG nổi hơn primary trong cùng cụm? **major** nếu phá quy luật.
- [ ] Metadata (badge priority, timestamp) nhỏ hơn body text rõ rệt? **minor** nếu cùng cấp.
- [ ] Empty state có text giải thích, không phải div trống? **major** nếu trống.

---

## 3. Spacing & alignment (pixel-level)

> Mục tiêu: rhythm 4/8px, không có giá trị "lạc loài".

- [ ] Mọi spacing là bội của 4? **minor** nếu lệch (eg `15px` thay `16px`).
- [ ] Item trong list có vertical rhythm đều? **minor** nếu khoảng cách thay đổi.
- [ ] Form fields cùng group có gap nhất quán? **minor** nếu mismatch.
- [ ] Element căn baseline đúng? Đặc biệt: badge phải align center theo todo title, không lệch lên/xuống. **major** nếu lệch >2px.
- [ ] Card padding đối xứng (top=bottom, left=right)? **minor** nếu asymmetric.

**Cách đo**: dùng Playwright `element.boundingBox()` để lấy `{x, y, width, height}` chính xác, không ước lượng bằng mắt.

---

## 4. Color contrast (WCAG AA)

> Mục tiêu: text đọc được trên mọi bg.

- [ ] Body text trên surface: contrast ≥4.5:1? **critical** nếu fail.
- [ ] Large text (≥18.66px hoặc 14px bold) trên bg: ≥3:1? **critical** nếu fail.
- [ ] Button text (primary/danger) trên bg: ≥4.5:1? **critical** nếu fail.
- [ ] Badge text trên bg badge: ≥4.5:1? **critical** nếu fail.
- [ ] Placeholder text trong input: ≥4.5:1 (KHÔNG dùng quá nhạt)? **major** nếu fail.
- [ ] Error message: ≥4.5:1 + có icon/prefix để không phụ thuộc màu? **major** nếu chỉ dựa màu.
- [ ] Disabled state vẫn ≥3:1? **major** nếu mờ quá đọc không được.

**Cách đo**: extract hex từ DESIGN.md, dùng formula WCAG (relative luminance ratio). Hoặc dùng `npx pa11y` trên server đang chạy.

---

## 5. Touch target & focus

> Mục tiêu: tap được trên mobile, navigate được bằng keyboard.

- [ ] Mọi interactive element có ≥44×44px tap region ở viewport 375? **critical** nếu fail.
- [ ] Button "Xóa" trong list item — dù visual nhỏ — có hit area 44px? **critical** nếu fail.
- [ ] Checkbox 18×18 có row clickable bao quanh tới 44px? **major** nếu không.
- [ ] Mọi button + input có `:focus-visible` outline ≥2px? **major** nếu thiếu (a11y bắt buộc).
- [ ] Tab order tự nhiên (form fields → submit → list)? **major** nếu lộn xộn.
- [ ] KHÔNG có `outline: none` mà thiếu replacement? **critical** nếu có (tắt focus = mù keyboard user).

**Cách đo**: Playwright `element.boundingBox()` rồi check ≥44. Cho focus-visible, check CSS `:focus-visible` selector tồn tại.

---

## 6. State coverage

> Mục tiêu: mọi state được thiết kế, không có state "tạm bợ".

Mỗi component interactive cần có:

- [ ] **Default** — state ban đầu.
- [ ] **Hover** — feedback chuột (desktop). **minor** nếu thiếu.
- [ ] **Focus-visible** — outline keyboard. **major** nếu thiếu.
- [ ] **Active/Pressed** — feedback tap. **minor** nếu thiếu.
- [ ] **Disabled** — opacity + cursor. **major** nếu chỉ ẩn không indicate.
- [ ] **Loading** — spinner inline khi async (nếu có). **major** nếu submit button không có feedback.
- [ ] **Error** — message kèm visual cue (color + icon/prefix). **major** nếu chỉ text đỏ.
- [ ] **Empty** — copy giải thích + (optional) CTA. **major** nếu div trống.

App-level states cũng review:

- [ ] Trang khi chưa có todo nào (empty list).
- [ ] Trang có 1 todo.
- [ ] Trang có ≥10 todos (overflow scroll, pagination?).
- [ ] Submit thất bại (server 400/500).
- [ ] Network mất (offline).

---

## 7. Responsive

> Mục tiêu: dùng được ở 375 / 768 / 1440 — không vỡ, không cắt.

- [ ] **375px**: không có horizontal scroll? **critical** nếu có.
- [ ] **375px**: filter 2 select stack dọc, không tràn? **major** nếu cramped.
- [ ] **375px**: todo title dài tự wrap, không truncate cứng? **major** nếu cắt mất.
- [ ] **375px**: button "Xóa" + checkbox + title không chen chúc? **major** nếu touch target overlap.
- [ ] **768px**: filters horizontal, layout hợp lý? **minor** nếu loãng.
- [ ] **1440px**: container max 720px, không full-width loãng? **minor** nếu spread.
- [ ] Text không tràn container ở bất kỳ viewport? **critical** nếu tràn.
- [ ] Image/SVG (nếu có) responsive, không stretch méo? **major** nếu méo.

**Cách đo**: Playwright `page.setViewportSize()` cho từng size, screenshot, kiểm overflow bằng:
```js
await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
```

---

## Severity reference

| Level | Định nghĩa | Ví dụ |
|---|---|---|
| **critical** | UI broken hoặc a11y fail | Text contrast 2:1, overflow horizontal mobile, focus tắt hoàn toàn |
| **major** | Lệch DESIGN.md hoặc thiếu state quan trọng | Sai màu primary, thiếu focus-visible, button danger không có hover |
| **minor** | Lệch grid nhẹ, rhythm phá ít | Padding 15px thay 16px, gap không đều ±2px |
| **nit** | Cảm tính, không bug | Đề xuất tăng radius cho mềm mại hơn |

---

## Output cho design-fixer

Mỗi finding khi tạo issue phải đủ thông tin để `@design-fixer` fix mà không cần hỏi lại:

1. **Vị trí chính xác**: file + line.
2. **Token đối chiếu**: tên token trong DESIGN.md (eg `colors.primary`).
3. **Code change**: đưa thẳng diff hoặc snippet sau-fix.
4. **Verification step**: test e2e nào sẽ verify, hoặc viewport nào cần re-screenshot.

Issue thiếu 1 trong 4 → finding chưa hoàn chỉnh, đừng tạo.
