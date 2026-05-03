# Yêu Cầu Khách Hàng — Sổ Tay Việc Cần Làm

## Giới thiệu chung

**Tên ứng dụng**: Sổ Tay Việc Cần Làm (To-Do)

**Khách hàng dùng để làm gì**: Tôi cần một công cụ đơn giản để ghi lại những việc cần làm trong ngày — thêm việc, đánh dấu xong, xóa khi không cần. Hiện tại tôi đang ghi tay vào sổ và lộn xộn, hay quên. Muốn có app web mở lên là thấy ngay danh sách, click chuột vài cái là xong.

**Ai sẽ dùng**:
- Tôi (cá nhân) dùng trên máy tính để bàn ở văn phòng
- Sau này có thể có 1-2 đồng nghiệp dùng cùng (nhưng phiên bản đầu chỉ cần cho 1 người)

## Ràng buộc vận hành

- Phải chạy được trên máy local của tôi, không cần internet
- Mở trên trình duyệt (Chrome) là dùng được, không cần cài app
- Không lưu dữ liệu lên cloud — tất cả ở máy tôi
- Phiên bản đầu chỉ cần dùng được, chưa cần đẹp

## Không cần làm (phiên bản này)

- Không cần đăng nhập / mật khẩu
- Không cần đồng bộ giữa nhiều máy
- Không cần thông báo nhắc nhở (push notification, email)
- Không cần đính kèm ảnh/file
- Không cần chia việc thành các bước con
- Không cần chia sẻ việc cho người khác
- Chưa cần xem trên điện thoại

---

## Feature: Quản lý danh sách việc cần làm

### Mô tả ngắn

Cho tôi một danh sách việc cần làm: thêm vào được, đánh dấu xong được, xóa được, lọc xem được. Mở trang lên thấy danh sách ngay.

### Ai dùng feature này

- **Tôi (người dùng cuối)**: thao tác qua trình duyệt
- **Đồng nghiệp lập trình của tôi**: muốn gọi trực tiếp qua một cái "API" gì đó để viết script tự động (nó hiểu, tôi không cần hiểu)

### Câu chuyện người dùng

- Là người dùng, tôi muốn mở trang lên thấy ngay danh sách việc cần làm để khỏi phải bấm thêm
- Là người dùng, tôi muốn gõ tên việc vào ô và nhấn nút (hoặc Enter) để thêm nhanh
- Là người dùng, tôi muốn tick vào ô vuông để đánh dấu việc đã làm xong, và thấy ngay nó bị gạch ngang
- Là người dùng, tôi muốn nhấn nút xóa để bỏ một việc không cần nữa
- Là người dùng, tôi muốn lọc danh sách theo trạng thái (đã xong / chưa xong) và mức ưu tiên (cao / vừa / thấp), và thấy danh sách đổi ngay không cần load lại trang
- Là đồng nghiệp lập trình, tôi muốn gọi qua API để tạo/đọc/sửa/xóa việc bằng script, có format chuẩn dễ parse

### Việc cần có

**Trên giao diện**

- [ ] Trang mở lên là thấy danh sách việc cần làm ngay
- [ ] Có ô gõ tên việc (bắt buộc), ô gõ mô tả thêm (tùy chọn), ô chọn mức ưu tiên (cao / vừa / thấp)
- [ ] Nút "Thêm" — bấm vào thì việc mới hiện ngay trong danh sách
- [ ] Nếu để trống tên mà bấm "Thêm" → hiện báo lỗi "Tên việc không được trống", không thêm
- [ ] Nhấn Enter trong ô tên = bấm nút "Thêm"
- [ ] Mỗi dòng việc trong danh sách hiển thị: ô tích, tên việc, badge mức ưu tiên, nút xóa
- [ ] Tick vào ô → việc bị gạch ngang ngay (không cần reload)
- [ ] Tick lại lần nữa → bỏ gạch ngang, trở lại trạng thái chưa xong
- [ ] Nút xóa → việc biến khỏi danh sách ngay
- [ ] Có 2 ô lọc: trạng thái (Tất cả / Chưa xong / Đã xong) và mức ưu tiên (Tất cả / Cao / Vừa / Thấp)
- [ ] Đổi ô lọc → danh sách rút gọn ngay không cần load lại
- [ ] Việc mới thêm hiện ở trên cùng (mới nhất trên đầu)

**Cho đồng nghiệp lập trình (qua API)**

- [ ] Tạo việc mới (gửi lên: tên, mô tả nếu có, mức ưu tiên nếu có)
- [ ] Lấy danh sách việc — có thể lọc theo trạng thái + mức ưu tiên
- [ ] Lấy 1 việc cụ thể theo mã
- [ ] Sửa từng phần của việc (tên, mô tả, trạng thái, mức ưu tiên)
- [ ] Xóa 1 việc theo mã
- [ ] Format response phải nhất quán, dễ parse — đồng nghiệp nói "có nói thành công hay lỗi rõ ràng"

### Giao diện

**Có giao diện không?** Có

- Loại: trang web mở trên trình duyệt máy tính (Chrome)
- Mô tả khách:
  - Phía trên: tiêu đề "Sổ Tay Việc Cần Làm"
  - Khu vực thêm việc: ô gõ tên (to), ô mô tả (nhỏ hơn), dropdown mức ưu tiên, nút "Thêm" (to, dễ thấy)
  - Khu vực báo lỗi: chỗ hiện thông báo nếu nhập sai
  - Khu vực lọc: 2 dropdown đặt cạnh nhau
  - Danh sách: mỗi dòng 1 việc, các dòng đều nhau dễ nhìn
  - Cho phép xài chuột là chính, bàn phím (Enter) là phụ

### Các luồng quan trọng

- **Luồng 1: Thêm việc → đánh dấu xong → xóa**
  1. Người dùng mở trang
  2. Gõ tên việc, chọn mức ưu tiên, nhấn "Thêm"
  3. Việc mới hiện trong danh sách
  4. Người dùng tick vào ô → tên gạch ngang
  5. Người dùng nhấn nút xóa → việc biến khỏi danh sách

- **Luồng 2: Lọc kết hợp**
  1. Người dùng có sẵn 3 việc với mức ưu tiên khác nhau, một số đã xong
  2. Đổi lọc trạng thái = "Chưa xong" → danh sách rút gọn
  3. Đổi tiếp lọc mức ưu tiên = "Cao" → danh sách rút gọn thêm
  4. Reset cả 2 lọc về "Tất cả" → danh sách đầy đủ trở lại

- **Luồng 3: Báo lỗi nhập liệu**
  1. Người dùng để trống ô tên việc
  2. Bấm "Thêm"
  3. Hiện thông báo "Tên việc không được trống"
  4. KHÔNG có việc mới được tạo
  5. Người dùng gõ tên → bấm "Thêm" → việc tạo OK

- **Luồng 4: Đồng nghiệp gọi API trực tiếp**
  1. Đồng nghiệp gửi yêu cầu tạo việc qua công cụ command-line
  2. Hệ thống trả về kết quả có nói thành công + dữ liệu việc vừa tạo
  3. Đồng nghiệp gửi yêu cầu lấy danh sách → trả về dạng có thể parse được
  4. Cập nhật và xóa cũng tương tự, có rõ thành công hay lỗi gì

### Dữ liệu khách quan tâm

| Thông tin | Bắt buộc? | Mô tả thêm |
|-----------|-----------|------------|
| Tên việc | Có | Không được toàn khoảng trắng |
| Mô tả thêm | Không | Có thể để trống, có thể xóa sau khi đã ghi |
| Trạng thái xong/chưa | Tự động | Mặc định là "chưa xong" khi mới tạo |
| Mức ưu tiên | Có (mặc định "vừa") | Một trong 3: cao, vừa, thấp |
| Ngày tạo | Tự động | Hệ thống tự ghi |
| Ngày sửa cuối | Tự động | Hệ thống tự cập nhật khi có sửa |

### Quy tắc nghiệp vụ

- Tên việc không được trống (kể cả chỉ chứa khoảng trắng)
- Mức ưu tiên chỉ được là "cao", "vừa", hoặc "thấp" — không nhận giá trị khác
- Khi đổi mức ưu tiên hoặc tên/mô tả → tự động ghi lại "ngày sửa cuối"
- Đã đánh dấu xong vẫn được sửa (vì có thể nhầm)
- Có thể xóa mô tả (set về trống) nhưng không thể xóa tên việc (chỉ xóa cả việc)
- Việc mới luôn hiện đầu danh sách

### Tiêu chí nghiệm thu

- [ ] Mở trang trên Chrome → thấy danh sách (kể cả khi chưa có việc nào)
- [ ] Thêm việc với tên hợp lệ → việc mới hiện đầu danh sách
- [ ] Bấm "Thêm" với tên trống → hiện báo lỗi, không tạo việc
- [ ] Bấm "Thêm" với tên chỉ có khoảng trắng → hiện báo lỗi
- [ ] Tick ô → tên gạch ngang ngay
- [ ] Tick lại lần nữa → tên trở về bình thường
- [ ] Bấm xóa → việc biến khỏi danh sách
- [ ] Đổi lọc trạng thái → danh sách rút gọn đúng
- [ ] Đổi lọc mức ưu tiên → danh sách rút gọn đúng
- [ ] Lọc kết hợp 2 cái → kết quả đúng cả 2
- [ ] Đồng nghiệp test API: tạo/đọc/sửa/xóa đều có response rõ ràng (thành công hoặc lỗi cụ thể)
- [ ] Mọi tình huống nhập sai (ví dụ gửi mức ưu tiên không hợp lệ qua API) → có báo lỗi cụ thể, không gây crash
