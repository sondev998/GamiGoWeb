# GamiGoWeb

Ứng dụng chơi game trực tuyến của GamiGo, sử dụng **SvelteKit 2, Svelte 5, TypeScript và server-side rendering (SSR)** với adapter-node. Trang chủ và kho game được render từ API GamiGo ngay trên server. Game chạy trong trình duyệt, sử dụng ZIP và icon đã upload lên Dashboard.

## Chạy local

Yêu cầu Node.js 22.13 trở lên. Nhấp đúp `GamiGoWeb/start_web.bat`. Web mặc định kết nối Dashboard đã triển khai tại `https://gamigodasboard.onrender.com`. Để dùng Dashboard local, khởi động Dashboard và đặt `GAMIGO_API_URL=http://127.0.0.1:3001` trước khi chạy Web.

- GamiGoWeb: `http://127.0.0.1:3002`

Chạy chế độ phát triển trong thư mục GamiGoWeb:

```powershell
npm ci
npm run dev
```

Vite sử dụng cổng 5174. Với bản production:

```powershell
npm run check
npm run build
$env:PORT = '3002'
$env:HOST = '127.0.0.1'
$env:ORIGIN = 'http://127.0.0.1:3002'
npm start
```

## Chức năng

- Trang chủ hiển thị 4 game mới nhất và 5 game nổi bật theo lượt chơi thực tế.
- Kho game có tìm kiếm tên, sắp xếp mới nhất hoặc nổi bật.
- Trang chơi tải ZIP, kiểm tra kích thước và SHA-256, phục vụ tài nguyên từ ZIP và chạy `index.html` trong iframe sandbox. Có tải lại và toàn màn hình.
- Chơi với tư cách khách.

Iframe dùng origin sandbox và chỉ cho phép kết nối đến tài nguyên của build hiện tại. Game cần hỗ trợ môi trường HTML5 sandbox, không phụ thuộc truy cập cookie/storage của trang web hoặc dịch vụ SDK bên ngoài. Build được lưu cache tối đa 160 MB trong bộ nhớ, phân biệt theo máy chủ và tải lại khi cần, không có database riêng.

## Triển khai Node.js hosting

Build bằng `npm ci` rồi `npm run build`. Start command `npm start` (entry `build-web/index.js`). SvelteKit sinh file tạm vào `.svelte-kit-generated/`, thư mục output là `build-web/`. Đặt các biến môi trường:

| Biến | Giá trị |
| --- | --- |
| `GAMIGO_API_URL` | Origin của Dashboard/API, ví dụ `https://api.example.com` |
| `GAMIGO_SOURCE_SECRET` | Khóa ký nguồn game dùng chung nếu chạy nhiều instance web |
| `HOST` | `0.0.0.0` |
| `PORT` | Cổng do hosting cấp |
| `ORIGIN` | Origin HTTPS công khai của web, ví dụ `https://play.example.com` |

GamiGoWeb gọi API từ server, nên không cần bật CORS trên Dashboard. Khi thay đổi build game, tải lại trang chơi để nhận phiên bản mới.
