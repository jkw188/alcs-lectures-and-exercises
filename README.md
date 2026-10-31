# ALCS Learning

Website học Cambridge International AS & A Level Computer Science 9618, dùng React + TypeScript + Vite. Nội dung website bằng tiếng Anh. Source đã tích hợp đầy đủ Chapter 3 Hardware từ DOCX: **12 chủ đề, 14 ví dụ, 48 bài tự luyện, đề luyện 7 câu, đáp án, 34 bảng và 26 hình**.

Chapter 1 **Information representation and multimedia** đã được tích hợp từ `sources/Chapter_01_Information_Representation_Multimedia_EN.docx`: **9 chủ đề, 11 ví dụ, 38 bài tự luyện, đề luyện 8 câu (67 điểm), đầy đủ đáp án, 5 bảng và 5 hình**. Hai phần đáp án có ID `section-11` (bài tự luyện) và `section-12` (đề luyện), tiếp tục dùng cơ chế khóa đáp án mặc định bên dưới.

Lưu ý bản nguồn Chapter 1: đáp án Exercise 15 ghi `0001 . 0001 0111 = 15.17`, trong khi mã BCD và phép tính `0.66 + 0.51` cho kết quả `1.17`. Nội dung nhập giữ nguyên DOCX để giáo viên duyệt lỗi trong tài liệu gốc.

## Chạy tại máy

Cài Node.js 24 LTS, mở thư mục dự án bằng VS Code rồi chạy:

```bash
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite hiển thị. Kiểm tra bản production:

```bash
npm run check:content
npm run build
npm run preview
```

Không mở trực tiếp `index.html` bằng `file://`. Không cần database hoặc biến môi trường bí mật.

## Chức năng

- Thư viện chương tự sinh từ dữ liệu, sắp xếp theo số chương.
- Trang đọc với sidebar 12 chủ đề, nút Previous/Next và các tab học/đề/đáp án.
- Tìm toàn văn trong lý thuyết, câu hỏi và lời giải (`Ctrl+K` hoặc `Cmd+K`).
- Đánh dấu hoàn thành, ghi chú riêng từng chủ đề, giao diện sáng/tối.
- CSS hỗ trợ in trang nội dung đang mở. DOCX gốc chỉ giữ tại máy giáo viên, không phát hành trên website.
- Responsive, menu mục lục cho màn hình nhỏ, bảng cuộn ngang.

Tiến độ, ghi chú và theme được lưu trong localStorage của trình duyệt hiện tại. Chưa có đồng bộ tài khoản hoặc chấm điểm tự động. Hai tab Practice answers và Paper answers mặc định bị vô hiệu hóa; đáp án chưa mở cũng không xuất hiện trong tìm kiếm, điều hướng Previous/Next hoặc khi mở URL trực tiếp. Website không có nút tải DOCX, kể cả khi đã mở đáp án.

Giữ DOCX trong `sources/` đã được `.gitignore` bỏ qua. Importer không sao chép DOCX vào `public/`; kiểm tra nội dung không yêu cầu file nguồn trên GitHub Actions. Vite chặn chạy/build nếu phát hiện DOCX trong `public/`, vì mọi file ở đó sẽ được công khai. Trường `source` trong JSON chỉ ghi nhận đường dẫn nguồn cục bộ, không phải liên kết tải xuống.

Để mở từng phần đáp án sau khi dạy xong, thêm ID vào `releasedAnswerSections` trong `src/content.ts`, rồi build lại. Ví dụ với Chapter 3:

```ts
export const releasedAnswerSections: Record<string, string[]> = {
  "chapter-03": ["section-14"], // Practice answers
};
```

Thêm `"section-15"` vào cùng danh sách để mở cả Paper answers. ID của các chương khác nằm trong JSON tương ứng tại `src/content/`. Việc mở đáp án do giáo viên cấu hình, không tự mở theo tiến độ của học sinh.

Đây là khóa hiển thị trên website tĩnh, không phải kiểm soát truy cập: nội dung đáp án vẫn nằm trong bundle và trong `src/content/*.json` nếu repository công khai. Việc ngừng phát hành DOCX không bảo vệ các đáp án này. Cần loại đáp án khỏi bản phát hành và bảo vệ dữ liệu nguồn nếu muốn giữ kín hoàn toàn.

## Deploy GitHub Pages

1. Tạo repository GitHub và đưa **nội dung bên trong thư mục `alcs-learning`** lên thư mục gốc của repository. Nhớ đưa cả `.github/workflows/deploy.yml` và `package-lock.json` lên Git. Không đưa node_modules hoặc dist lên.
2. Dùng branch `main`. Nếu branch khác, sửa `on.push.branches` trong workflow.
3. Vào repository → **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. Push lên `main` hoặc chạy thủ công workflow **Deploy to GitHub Pages** trong tab Actions.
5. Chờ workflow hoàn thành; mở URL ở bước Deploy hoặc trong Settings → Pages.

`base: './'` kết hợp hash navigation giúp chạy với cả `https://username.github.io/` và `https://username.github.io/repository/`, không cần thay tên repository trong source. Ví dụ đường dẫn bài học có dạng `/#chapter-03/section-1` dưới URL website của bạn. Nếu dùng custom domain, cấu hình domain trong Settings → Pages theo GitHub.

Workflow có quyền `contents: read`, `pages: write`, `id-token: write`; không yêu cầu tạo access token riêng. Nếu repository của tổ chức chặn Actions/Pages, cần bật các chức năng tương ứng trong chính sách repository/tổ chức. Source này chưa được push hoặc deploy vào tài khoản GitHub của bạn.

Tham khảo chính thức: https://vite.dev/guide/static-deploy#github-pages

## Thêm chapter mới bằng Codex trong VS Code

`AGENTS.md` đã nằm ở thư mục gốc và có hướng dẫn xuyên suốt. Mở **đúng thư mục này** trong VS Code, đính kèm bản DOCX tiếng Anh vào cuộc trò chuyện Codex rồi gửi:

> Thêm toàn bộ chapter trong file tiếng Anh đính kèm vào website theo AGENTS.md. Giữ đầy đủ lý thuyết, hình, bảng, ví dụ, bài tập, đề và đáp án. Kiểm tra build và báo cáo thay đổi theo từng file.

Codex sẽ đọc file, lưu source, import nội dung, kiểm tra kết quả và cập nhật dữ liệu chương. Không cần đăng ký thêm card chương trong UI. Việc thêm chương diễn ra lúc phát triển bằng Codex; website đã deploy không có nút upload DOCX.

### Import thủ công

```bash
npm run import:chapter -- sources/Chapter_04_Processor_EN.docx 4 "Processor fundamentals"
npm run check:content
npm run build
```

Tên file bên trên là ví dụ; hãy thay bằng file thật. Importer dùng Heading 1 để chia chủ đề; nhận diện các phần cuối `Practice paper`, `Practice answers`, `Practice paper answers`, cùng các tên `Answers to practice exercises` và `Answers to practice paper` trong Chapter 1. Với cấu trúc DOCX khác, cần rà soát/sửa đầu ra trước khi publish. Importer không thay thế việc kiểm tra hình, công thức hoặc code; nội dung phức tạp có thể cần điều chỉnh. Khi cập nhật một chương đã có, giữ ID các section tương ứng để bảo toàn link và tiến độ.

## Cấu trúc

```text
src/
  App.tsx              Giao diện thư viện và trang đọc
  content.ts           Tự phát hiện chương và xử lý đường dẫn asset
  types.ts             Kiểu dữ liệu
  styles.css           Giao diện và responsive
  content/             JSON chứa nội dung chương
public/
  content/             Hình minh họa theo chương
sources/               DOCX đầu vào để import lại, chỉ giữ cục bộ và được Git bỏ qua
scripts/               Import và kiểm tra nội dung
.github/workflows/     Build và deploy GitHub Pages
AGENTS.md              Quy tắc cho Codex
```

Font DM Sans và Manrope dùng Google Fonts, có fallback sans-serif nếu mạng không tải được. Hình trong bài học đã lưu cùng source, không phụ thuộc URL ngoài. Đây là tài liệu học tập độc lập, không tự nhận là website chính thức của Cambridge.
