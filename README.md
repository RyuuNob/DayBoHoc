# DạyBòHọc

Bảng giảng Toán và Vật lý THPT trên trình duyệt. Không cần tài khoản ứng dụng hay khóa API. Dùng Chrome hoặc Edge phiên bản mới trên máy tính.

## Dùng trong một buổi dạy

- Chọn **Bài giảng mới** để đặt tên, chọn môn, ngày học, học sinh, nền và khổ giấy. **Quản lý** cho phép mở lại và tìm bài theo tên, học sinh, môn hoặc ngày.
- Nháy đúp vào khoảng trống để viết. Chọn **T** hoặc **ƒx**, sau đó bấm vị trí muốn chèn. Nháy đúp nội dung có sẵn để sửa. Kéo khối để di chuyển, kéo chấm góc để đổi cỡ. Dùng Esc hoặc nút ✓ để kết thúc.
- Phím dưới Esc (phím dấu huyền) chuyển giữa văn bản và công thức. Shift + phím đó mở **Cú pháp**. Nếu bộ gõ Windows làm thay đổi lệnh, dùng Win + Space để chọn bàn phím English trong lúc nhập toán. Có thể đặt phím khác trong **Cài đặt**.
- Ví dụ gõ **can(x+1)**, **ps(-b+can(delta),2a)**, **vt(AB)**, **he(x+y=5,x-y=1)**. Gõ Enter trong công thức để xuống dòng. Bắt đầu dòng mới bằng dấu bằng để căn thẳng. Với nhiều lệnh trên một dòng, thêm khoảng trắng giữa các tên.
- **Cú pháp** cho tạo lệnh riêng bằng chữ không dấu, có thể thêm số ở cuối. Ví dụ đặt ctv thành v=v0+at. **Công thức** lọc theo môn và lớp.
- Nhấn F8 hoặc **Giảng dạy** để mở cửa sổ thứ hai. Cho phép cửa sổ bật lên. Trong Google Meet chọn **Chia sẻ một cửa sổ** rồi chọn **DạyBòHọc · Trình chiếu**. Kiểm tra lại cửa sổ trước khi trình bày. Ghi chú riêng, thư viện và giao diện chỉnh sửa chỉ ở cửa sổ chính. Cuộn hoặc phóng to bảng để thay đổi vùng trình chiếu.
- F2 mở máy tính. Bấm **Hiện cho học sinh** để thêm máy vào phần trình chiếu. Thử MENU → (−) có chữ A → 2 → 2 → 1 → = → (−) → 5 → = → 6 → =. Dùng ▼ để xem nghiệm tiếp theo. Kéo xuống dưới bàn phím để phát lại.
- Ctrl + V dán ảnh. **Tài liệu** mở ảnh hoặc PDF trên máy. Kéo để cắt đề, kiểm tra chữ OCR rồi chèn. Chọn **Viết lên trang này** hoặc **Chèn toàn bộ PDF vào bài** để lưu trang vào bài giảng. PDF gốc không bị đổi. Trang được kết xuất thành ảnh.
- **Hình học** chèn tam giác, đường thẳng, vật thể 3D. Kéo điểm để đổi hình, đưa điểm của hình này tới điểm của hình khác để gắn vào. Alt khi kéo để bỏ gắn. Với mô hình 3D, kéo để xoay, Shift + kéo để di chuyển. Chọn mô hình Vật lý trong **Mô phỏng**, sau đó bấm **Chạy**.
- Ctrl + Enter thêm trang sau trang hiện tại. Ctrl + Z / Y hoàn tác hoặc làm lại khi đã thoát ô gõ. Biểu tượng tải xuống cho phép in, lưu PDF, xuất và nhập một bài JSON. Để xuất PDF, chọn **Lưu dưới dạng PDF** trong hộp thoại in.

## Lưu trữ

IndexedDB lưu trên từng trình duyệt và địa chỉ web. Sau khi tải xong bộ nhớ đệm, có thể mở lại ngoại tuyến trên cùng thiết bị. Cửa sổ riêng tư, xóa dữ liệu web hoặc đổi địa chỉ có thể làm mất quyền truy cập bài. Dùng **Cài đặt → Sao lưu tất cả** trước khi chuyển từ bản xem thử sang GitHub Pages và **Khôi phục** ở địa chỉ mới. Khôi phục toàn bộ sẽ thay dữ liệu hiện có. Chỉ nhập bản sao tin cậy. Không đưa tệp sao lưu hoặc đề riêng vào kho GitHub. Tránh mở đồng thời nhiều cửa sổ giáo viên cùng sửa một bài.

## Giới hạn của phiên bản này

- Máy tính là bản mô phỏng phục vụ giảng dạy độc lập, không phải firmware Casio. Có các phép tính khoa học, phép tính phân số, một phần giải phương trình, hệ, thống kê, bảng giá trị và các chế độ khác. Một số phím phụ, menu, bảng tính, cách nhập và độ chính xác khác máy thật. Kiểm tra lại trên máy thật trước khi dạy trình tự mới.
- Sổ công thức, hình học và mô phỏng là thư viện khởi đầu. Các mô phỏng mang tính minh họa. Chưa có hệ dựng hình và ràng buộc đầy đủ cho mọi bài toán. Công thức hiển thị hỗ trợ bộ cú pháp của ứng dụng.
- OCR tiếng Việt xử lý cục bộ bằng Tesseract, có thể đọc sai chữ, công thức và chữ viết tay. Luôn soát lại với ảnh gốc. Tài liệu dài có thể dùng nhiều RAM.
- Thử nghiệm tự động với Chromium trên Linux. Chưa kiểm tra trực tiếp bộ gõ Windows 11, cuộc gọi Google Meet hay máy tính cầm tay thật.

## GitHub Pages

Bản web đã dựng nằm trong thư mục **docs**. Đẩy dự án lên nhánh main, sau đó chọn **Settings → Pages → Deploy from a branch → main → /docs → Save**. Mã nguồn dùng đường dẫn tương đối để chạy dưới thư mục con. Chỉ docs được phát làm trang web. Kho công khai cho phép xem toàn bộ mã nguồn.

Để sửa dự án, dùng Node.js 22.12+ hoặc 24 và npm.

```sh
npm ci
npm run dev
```

Dựng lại từ mã nguồn, kiểm tra và xem bản đã dựng.

```sh
npm run build
npx playwright install chromium
npm test
npm run preview
```

Nếu máy có /usr/bin/chromium, kiểm thử dùng trình duyệt này. Các tệp OCR và phông PDF được sao chép từ gói npm trong quá trình dựng. Sau khi sửa, lưu cả thay đổi của thư mục docs khi cập nhật Pages. Không mở trực tiếp index.html bằng giao thức file.

