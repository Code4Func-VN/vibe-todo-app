# Yêu Cầu Khách Hàng

> File này viết bằng **ngôn ngữ khách hàng/PM** — KHÔNG kỹ thuật.
> Khách nói gì viết nấy. Thuật ngữ kỹ thuật (framework, DB, API endpoint, schema) → để cho `architecture.md` sau.
>
> Cập nhật cách dùng:
> - User/PM viết hoặc paste yêu cầu vào đây
> - Mỗi feature mới = thêm 1 section `## Feature: <tên>`, KHÔNG tạo file mới
> - Sau khi update → "thiết kế hệ thống" + "lên kế hoạch" để regenerate `architecture.md` + `plan.md`

---

## Giới thiệu chung

**Tên ứng dụng**: [tên]
**Khách hàng dùng để làm gì**: [1-2 đoạn, mô tả vấn đề + ai dùng + tại sao cần]
**Ai sẽ dùng**: [user, admin, đối tác, ...]

## Ràng buộc vận hành (không phải kỹ thuật)

> Chỗ này khách nói: "phải chạy offline", "phải tích hợp với hệ thống X", "không được lưu dữ liệu lên cloud".
> KHÔNG ghi: "dùng React", "DB Postgres" — đó là việc của architect.

- [vd: Phải chạy được trên máy local, không phụ thuộc internet]
- [vd: Phải hiển thị trên trình duyệt máy tính, chưa cần mobile]

## Không cần làm (Out of Scope)

> Khách nói rõ những gì KHÔNG có trong phiên bản này.

- [vd: Không cần đăng nhập]
- [vd: Không cần thông báo qua email]

---

## Feature: [Tên feature]

### Mô tả ngắn
[1 đoạn — feature này làm gì cho ai, giải quyết gì]

### Ai dùng feature này
- **[Loại người dùng]**: [làm gì]

### Câu chuyện người dùng (User Stories)
> "Là [vai], tôi muốn [làm gì] để [được lợi gì]"

- Là [...], tôi muốn [...] để [...]
- ...

### Việc cần có
> Liệt kê chức năng chính ở góc nhìn người dùng.
> KHÔNG ghi technical: chỉ ghi "có nút X", "thấy danh sách Y", "lọc theo Z".

- [ ] [Việc 1, mô tả ở góc nhìn user]
- [ ] [Việc 2]

### Giao diện
**Có giao diện không?** có / không

Nếu có:
- Loại: trang web trên trình duyệt / app điện thoại / cả hai
- Mô tả các phần chính khách muốn thấy:
  - [vd: "Phía trên có ô gõ và nút thêm"]
  - [vd: "Bên dưới là danh sách, mỗi dòng có ô tích, tên việc, nút xóa"]
  - [vd: "Có 2 ô lọc"]

### Các luồng quan trọng (User journeys)
> Tả lại theo từng bước người dùng. Sẽ map sang test E2E sau.

- **Luồng 1**: [tên ngắn]
  1. Người dùng [làm gì]
  2. Hệ thống [phản hồi gì]
  3. ...

- **Luồng 2**: ...

### Dữ liệu khách quan tâm
> Khách thường nghĩ về "thông tin gì cần lưu", không phải table/column. Ghi theo cách họ mô tả.

| Thông tin | Bắt buộc? | Mô tả thêm |
|-----------|-----------|------------|
| [vd: Tên việc] | Có | Khách bảo "không được để trống" |
| [vd: Mô tả thêm] | Không | "Dài, có thể bỏ trống" |

### Quy tắc nghiệp vụ
> Những điều bắt buộc theo nghiệp vụ. Không viết kỹ thuật.

- [vd: "Tên việc không được toàn khoảng trắng"]
- [vd: "Phải chọn 1 trong 3 mức ưu tiên"]
- [vd: "Đã đánh dấu xong rồi vẫn cho sửa"]

### Tiêu chí nghiệm thu
> "Coi như xong khi nào?" — góc nhìn user.

- [ ] [vd: Mở trang lên thấy danh sách]
- [ ] [vd: Thêm 1 việc thấy hiện ngay]
- [ ] [vd: Tick xong việc thấy gạch ngang]
- [ ] [vd: Lọc theo trạng thái thấy đúng]

---

## Feature: [Feature 2]

[Format y như feature 1]
