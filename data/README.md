# Dữ liệu study notes

```
data/
  manifest.js          danh mục (category) và thứ tự service
  services/<id>.js     một file cho mỗi service: kiến thức, mẹo thi, so sánh
  patterns.js          các pattern kiến trúc
  vocab.js             từ vựng tiếng Anh hay gặp trong đề
```

Mỗi file gọi `SAA.add(kind, value)`, với `value` là object viết theo cú pháp JSON. Dữ liệu không nằm trong file `.json` vì mở `index.html` bằng double-click (`file://`) thì trình duyệt chặn `fetch()`. `data.js` ở thư mục gốc nạp các file này rồi chuyển cho `app.js` hiển thị.

Thêm service mới: tạo `data/services/<id>.js`, rồi thêm `<id>` vào category phù hợp trong `manifest.js`. Thứ tự trong manifest là thứ tự trên sidebar.

## Service

```js
SAA.add("service", {
  "id": "vpc",                 // trùng tên file, dùng cho URL #vpc
  "name": "VPC",
  "fullName": "Amazon Virtual Private Cloud",
  "priority": 3,               // 3 = rất hay ra, 2 = hay ra, 1 = nên biết
  "summary": "...",
  "sections": [                // Kiến thức chính, chia theo nhóm chủ đề
    { "title": "Đi ra internet", "items": [ /* item */ ] }
  ],
  "tips": [                    // Mẹo làm bài thi
    { "q": "Tình huống trong đề", "a": "Đáp án" },
    { "text": "Mẹo không theo dạng tình huống → đáp án" }
  ],
  "compare": [                 // Dễ nhầm với
    { "name": "Security Group vs NACL", "diff": "..." }
  ]
});
```

`title` của section có thể bỏ trống. Khi đó nhóm hiện ra không có tiêu đề (dùng cho service chỉ có một nhóm).

### Item trong section

```js
// Ý thường: có label thì hiện 2 cột (nhãn | nội dung). Dùng text, list, hoặc cả hai (text hiện trước).
{ "label": "NAT Gateway", "text": "..." }
{ "label": "NAT Gateway", "list": ["ý 1", "ý 2"] }

// Bảng: cột đầu tự in đậm
{ "type": "table", "label": "NAT Gateway vs NAT Instance", "note": "ghi chú (tùy chọn)",
  "columns": ["Tiêu chí", "NAT Gateway", "NAT Instance"],
  "rows": [["Quản lý", "AWS quản lý", "Tự quản lý"]] }
```

Các trường nội dung của service và pattern được dùng HTML đơn giản như `<b>`. Riêng `vocab.js` chỉ dùng text thuần.

## Quy tắc khi thêm kiến thức mới (ví dụ sau khi làm đề)

1. **Không nối vào cuối.** Tìm section phù hợp và đặt ý vào đó. Nếu ý đã có (cùng nhãn hoặc cùng chủ đề) thì gộp vào ý cũ, hoặc thêm dòng vào bảng có sẵn.
2. **Phân loại trước khi ghi:**
   - Kiến thức "là gì, hoạt động ra sao" → `sections`.
   - Tình huống trong đề, bẫy, câu "đáp án X → sai", "X không làm được Y" → `tips`.
   - Hai thứ dễ nhầm với nhau → `compare`.
   - Kiến trúc nhiều dịch vụ ghép lại → `patterns.js`.
3. **Ý thuộc nhiều service** thì chỉ viết đầy đủ ở một nơi (service chính). Nơi còn lại, nếu cần, chỉ ghi ngắn và trỏ sang.
4. Section quá dài (khoảng trên 8 item) là dấu hiệu nên tách nhóm. Service quá lớn thì cân nhắc tách thành service riêng.

## Pattern

```js
{
  "id": "static-site",
  "group": "Web & Frontend",
  "title": "...",
  "flow": [{ "label": "Người dùng" }, { "label": "CloudFront", "service": "cloudfront" }],
  "desc": "...",
  "when": "...",
  "services": ["vpc"]          // tùy chọn: service liên quan nhưng không nằm trong flow
}
```

Pattern hiện trong trang của mọi service có mặt trong `flow` (có `service`) hoặc trong `services`.

## Vocab

```js
[{ "group": "Hạ tầng & hệ thống", "items": [
  { "term": "workload", "meaning": "...", "example": "...", "hint": "(tùy chọn)", "services": ["ec2"] }
] }]
```

`services` để trống thì từ chỉ hiện ở Dashboard.
