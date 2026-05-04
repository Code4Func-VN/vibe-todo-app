---
version: alpha
name: Sổ Tay Việc Cần Làm
description: |
  Hệ thống design cho todo app — lấy cảm hứng từ Apple system UI:
  trung tính, nhẹ nhàng, ưu tiên đọc, tương phản nhẹ. Mục tiêu là cho
  người Việt cảm giác "quen thuộc như iOS Notes" thay vì "form web 2010".
colors:
  primary: "#0071e3"
  primary-hover: "#0077ed"
  danger: "#ff3b30"
  danger-hover: "#ff453a"
  ink: "#1d1d1f"
  ink-muted: "#6e6e73"
  surface: "#ffffff"
  surface-base: "#f5f5f7"
  border: "#d2d2d7"
  border-soft: "#e5e5ea"
  badge-high-bg: "#ffe5e5"
  badge-high-fg: "#c41e1e"
  badge-medium-bg: "#fff4e5"
  badge-medium-fg: "#c47919"
  badge-low-bg: "#e5f3ff"
  badge-low-fg: "#1e7ec4"
  error-bg: "#fff1f0"
typography:
  h1:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  body:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
  caption:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.3
  badge:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  "2xl": 24px
  "3xl": 32px
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
elevation:
  card: "0 1px 3px rgba(0,0,0,0.06)"
  none: "none"
components:
  button-primary:
    background: "{colors.primary}"
    backgroundHover: "{colors.primary-hover}"
    color: "{colors.surface}"
    radius: "{rounded.md}"
    paddingY: "{spacing.md}"
    paddingX: "{spacing.lg}"
    typography: "{typography.label}"
    minTouchTarget: 44px
  button-danger:
    background: "{colors.danger}"
    backgroundHover: "{colors.danger-hover}"
    color: "{colors.surface}"
    radius: "{rounded.md}"
    paddingY: "{spacing.md}"
    paddingX: "{spacing.lg}"
    typography: "{typography.caption}"
    minTouchTarget: 44px
  input:
    background: "{colors.surface}"
    border: "1px solid {colors.border}"
    radius: "{rounded.md}"
    paddingY: "{spacing.md}"
    paddingX: "{spacing.md}"
    typography: "{typography.body}"
    minTouchTarget: 44px
  card:
    background: "{colors.surface}"
    radius: "{rounded.lg}"
    padding: "{spacing.xl}"
    elevation: "{elevation.card}"
  badge:
    radius: "{rounded.sm}"
    paddingY: "3px"
    paddingX: "{spacing.sm}"
    typography: "{typography.badge}"
---

# Sổ Tay Việc Cần Làm — DESIGN.md

Tài liệu này là **single source of truth** cho thiết kế UI app. Mọi quyết định
về màu, spacing, typography phải tham chiếu về file này. Khi muốn đổi token,
sửa ở đây trước, rồi sync vào `src/ui.ts`. Đừng đổi ngược lại.

`design-reviewer` skill dùng file này làm baseline để chấm điểm UI hiện tại.

---

## Overview

App nhắc việc cá nhân, tone trung tính, sạch, đọc dễ. Người dùng mục tiêu là
dân văn phòng người Việt 22-45, đa số trên macOS hoặc iOS — nên thẩm mỹ bám
ngôn ngữ Apple system: **system font, palette nhẹ, không hoa hòe, micro-shadow
thay vì border đậm**.

Cảm xúc cần truyền tải: "yên tâm, gọn gàng". Tránh: gradient nặng, neon, rounded
quá đáng (>16px), shadow quá đậm (gây cảm giác cheap).

Density: **medium-comfortable**. Không dày đặc kiểu admin dashboard, cũng không
loãng kiểu landing page. List items có breathing room đủ để dùng tay (touch
target ≥44px ở mobile).

---

## Colors

Palette neo trên 3 nhóm:

- **Tương tác (`primary` `#0071e3`)**: xanh hệ thống Apple, dùng *duy nhất* cho
  primary action ("Thêm", submit). Không dùng làm nền lớn, không dùng làm text.
- **Cảnh báo (`danger` `#ff3b30`)**: đỏ hệ thống Apple, dùng cho destructive
  ("Xóa") và error message. Không dùng làm primary action, không dùng làm
  decoration.
- **Trung tính (`ink` `#1d1d1f`, `ink-muted` `#6e6e73`, `surface-base` `#f5f5f7`)**:
  3 sắc xám lạnh xây toàn bộ layout. `ink` cho text chính, `ink-muted` cho
  metadata/disabled (đạt WCAG AA 4.5:1 trên surface trắng), `surface-base`
  cho nền page (không phải trắng tinh).

### Badge palette (priority)

3 cặp bg/fg riêng cho high/medium/low. Đây là **dấu hiệu trực quan**, không
phải tương tác — cho nên dùng pastel + text đậm (contrast AA).

- High: bg `#ffe5e5`, fg `#c41e1e` — đỏ nhạt cảnh báo nhẹ
- Medium: bg `#fff4e5`, fg `#c47919` — cam đất, neutral nhất
- Low: bg `#e5f3ff`, fg `#1e7ec4` — xanh nhạt, êm

### Quy tắc

- **Tương phản WCAG AA bắt buộc**: text ≥4.5:1, large text ≥3:1, UI components
  ≥3:1. Bất cứ chỗ nào fail thì là bug.
- KHÔNG dùng `#000` thuần. Dùng `ink` `#1d1d1f` để mềm mắt.
- KHÔNG dùng `#fff` cho nền page. Dùng `surface-base` `#f5f5f7`.
- Hover state lệch primary 1 stop sáng hơn (không tối hơn) — match Apple.

---

## Typography

System font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
Lý do: zero render cost, font đã quen mắt user, chống thay đổi vendor.

5 cấp:

| Token | Size | Weight | Use case |
|---|---|---|---|
| `h1` | 28px | 600 | Page title duy nhất, top of page |
| `body` | 16px | 400 | Mặc định cho mọi text dài, todo title |
| `label` | 14px | 500 | Label form, button text |
| `caption` | 13px | 400 | Meta, button danger nhỏ |
| `badge` | 12px | 500 | Priority badge |

### Quy tắc

- **Không hơn 1 `h1`** trên 1 trang.
- Body 16px là sàn — không text quan trọng nào < 14px.
- Line-height tăng dần theo size: 1.2 (h1) → 1.5 (body) — đọc dài cần thoáng.
- Letter-spacing chỉ âm cho headline (`-0.01em`), không touch body.
- KHÔNG `text-transform: uppercase` cho prose tiếng Việt (mất dấu khó đọc).

---

## Layout

Container chính `max-width: 720px`, căn giữa, padding ngang 16px. Trên mobile
(<480px) padding nén còn 12px, content giãn full width.

### Spacing scale

| Token | Value | Use case |
|---|---|---|
| `xs` | 4px | Inline gap nhỏ trong badge |
| `sm` | 8px | Gap giữa form fields trong 1 group |
| `md` | 12px | Gap giữa form rows, padding input dọc |
| `lg` | 16px | Padding card ngang, gap giữa cards |
| `xl` | 20px | Padding card mặc định |
| `2xl` | 24px | Khoảng giữa h1 và content |
| `3xl` | 32px | Margin top body |

**Quy tắc 8px grid**: mọi spacing là bội của 4 (lý tưởng bội 8). Không có
spacing như `10px`, `15px`, `18px` — sẽ phá rhythm.

### Touch target

- Mọi target tương tác ≥44×44px ở mobile (HIG guideline). Áp dụng cho cả
  button danger trong list — không có exception.
- Checkbox 18×18 trong list được bao bởi clickable row (label wrapping) —
  vẫn đạt 44px effective.

### Responsive breakpoints

| Viewport | Width | Behavior |
|---|---|---|
| Mobile | 375px | Stack tất cả filters dọc, padding ngang 12px |
| Tablet | 768px | Filters horizontal, padding ngang 16px |
| Desktop | 1440px | Container 720px center, không dùng full width |

App không có sidebar / multi-column — single column ở mọi viewport.

---

## Elevation & Depth

1 cấp duy nhất: `card` `0 1px 3px rgba(0,0,0,0.06)`.

Lý do: app đơn giản, không cần modal/dropdown/tooltip nhiều cấp. Khi cần thêm
(toast, modal), đặt cấp mới ở đây trước rồi mới code.

KHÔNG dùng border làm separator chính — chỉ dùng cho input outline. Phân tách
section bằng card + spacing.

---

## Shapes

Radius scale 3 cấp + full:

| Token | Value | Use case |
|---|---|---|
| `sm` | 4px | Badge nhỏ |
| `md` | 8px | Input, button |
| `lg` | 12px | Card |
| `full` | 9999px | (reserved) avatar tròn nếu có sau này |

**Quy tắc**: nesting → child phải có radius ≤ parent. Card 12px → input bên
trong tối đa 12px (đang dùng 8px, OK).

---

## Components

### Button

Primary (`button-primary`) và Danger (`button-danger`). Không có secondary /
ghost / link button — app đủ đơn giản chưa cần.

- Primary: full-width trong form, đứng cuối column. Hover sáng hơn 1 stop.
- Danger: nhỏ, chỉ dùng trong list item ("Xóa"). KHÔNG dùng cho destructive
  cấp page (cần confirm modal — chưa có).

State bắt buộc: `default`, `hover`, `focus-visible` (outline 2px primary),
`disabled` (opacity 0.5, cursor not-allowed). State `loading` chưa có — khi cần
implement spinner inline.

### Input / Select / Textarea

Cùng chung token `input`. Border `1px solid border` mặc định. Focus: border
`primary` + outline soft (chưa implement, là gap).

Textarea `min-height: 60px`, resize vertical only.

### Card

Container chính của mỗi nhóm content. 3 cards theo thứ tự dọc:
1. Form thêm todo
2. Filter
3. List

KHÔNG nest card trong card.

### Badge

Inline, không clickable. Chỉ hiển thị priority. 3 variants high/medium/low —
không thêm variant khác (success/info/...) cho đến khi có nhu cầu thật.

### Form row

`display: flex; flex-direction: column; gap: 12px`. Label phải nằm trên input
(không bên cạnh) — friendly hơn cho mobile + tránh truncate.

### Empty state

Text duy nhất "Chưa có việc nào", màu `ink-muted`, padding 24px, center align.
Không có illustration / CTA — trade-off: gọn nhưng hơi khô.

---

## Do's and Don'ts

### Do

- ✅ Dùng `data-testid` cho mọi element interactive (đã có convention).
- ✅ Reuse spacing scale, không hard-code px lẻ.
- ✅ Thêm focus-visible outline cho mọi button + input (a11y).
- ✅ Dùng tiếng Việt có dấu, đầy đủ. KHÔNG viết tắt kiểu "k", "ko", "đc".
- ✅ Empty state luôn có copy giải thích, không để div trống.
- ✅ Error message ngắn gọn, prefix với context: "Tên việc không được trống"
  (chứ không phải "Field required").

### Don't

- ❌ KHÔNG thêm font ngoài system stack (cost render + flicker FOUT).
- ❌ KHÔNG dùng emoji làm icon UI (không nhất quán cross-platform).
- ❌ KHÔNG dùng màu ngoài palette để "highlight" — thay vào đó dùng badge.
- ❌ KHÔNG animate quá 200ms cho UI feedback (chậm = cảm giác lag).
- ❌ KHÔNG dùng `alert()` / `confirm()` browser native — phá flow visual.
- ❌ KHÔNG đặt button destructive cạnh button primary (nguy cơ tap nhầm).
- ❌ KHÔNG hardcode chuỗi "Tất cả", "Cao", v.v. ngoài 1 nơi — i18n sau này
  sẽ phải refactor (gap hiện tại, ghi nhận).

---

## Known gaps (không phải bug, là TODO)

- Chưa có focus-visible outline cho input/button → cần thêm.
- Chưa có loading state cho button khi submit → cần spinner inline.
- Chưa có dark mode token set → khi cần, fork color group thành `light` /
  `dark` rồi switch qua `prefers-color-scheme`.
- Chưa có icon system → khi cần dùng inline SVG, không icon font.
- Microcopy strings chưa centralize → chấp nhận trade-off cho đến khi i18n.
