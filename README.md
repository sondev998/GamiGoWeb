# GamiGoWeb

Ứng dụng chơi game trực tuyến của GamiGo, sử dụng **SvelteKit 2, Svelte 5, TypeScript và server-side rendering (SSR)** với adapter-node. Trang chủ và kho game được render từ API GamiGo ngay trên server. Game chạy trong trình duyệt, sử dụng ZIP và icon đã upload lên Dashboard.

## Chạy local

Yêu cầu Node.js 22.13 trở lên. Nhấp đúp `GamiGoWeb/start_web.bat`. Web mặc định kết nối Dashboard đã triển khai tại `https://gamigodasboard.onrender.com`. Để dùng Dashboard local, khởi động Dashboard và đặt `GAMIGO_API_URL=http://127.0.0.1:3001` trước khi chạy Web.

- GamiGoWeb: `http://127.0.0.1:3002`
- Game chạy ở `http://localhost:3002` để có origin riêng và lưu được `localStorage`. Với Vite, cả hai địa chỉ dùng cổng 5174.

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

Iframe chỉ cho phép kết nối đến tài nguyên của build hiện tại. Khi có origin game riêng, game có thể dùng `localStorage` trên origin đó. Các game dùng chung kho lưu trữ, vì vậy hãy đặt tiền tố theo ID game cho mỗi khóa và chỉ dùng cấu hình này với build đáng tin cậy. Giữ hostname và cổng của game ổn định để các bản build mới đọc được dữ liệu đã lưu. Build được lưu cache tối đa 160 MB trong bộ nhớ và tải lại khi cần.

## Triển khai Node.js hosting

Build bằng `npm ci` rồi `npm run build`. Start command `npm start` (entry `build-web/index.js`). SvelteKit sinh file tạm vào `.svelte-kit-generated/`, thư mục output là `build-web/`. Đặt các biến môi trường:

| Biến | Giá trị |
| --- | --- |
| `GAMIGO_API_URL` | Origin của Dashboard/API, ví dụ `https://api.example.com` |
| `GAMIGO_SOURCE_SECRET` | Khóa ký nguồn game dùng chung nếu chạy nhiều instance web |
| `HOST` | `0.0.0.0` |
| `PORT` | Cổng do hosting cấp |
| `ORIGIN` | Origin HTTPS công khai của web, ví dụ `https://play.example.com` |
| `GAMIGO_GAME_ORIGIN` | Origin HTTPS riêng để phục vụ game, ví dụ `https://games.example.com`. Cần đặt biến này để bật lưu cục bộ trên hosting. |

Trỏ cả hai hostname vào GamiGoWeb và giữ nguyên header `Host` khi chuyển tiếp yêu cầu. Trên hostname game, cấu hình proxy chỉ chuyển tiếp đường dẫn `/game-assets/`. Dùng hostname dành riêng cho build game và giới hạn cookie của web vào hostname của web. Nếu chưa cấu hình `GAMIGO_GAME_ORIGIN`, iframe trên hosting tiếp tục dùng sandbox chặn storage.

GamiGoWeb gọi API từ server, nên không cần bật CORS trên Dashboard. Khi thay đổi build game, tải lại trang chơi để nhận phiên bản mới.
